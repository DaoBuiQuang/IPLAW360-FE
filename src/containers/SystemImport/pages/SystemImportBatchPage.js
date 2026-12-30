import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import dayjs from "dayjs";
import Swal from "sweetalert2";
import { Alert, Button, Checkbox, Input, Modal, Pagination, Select, Spin, Tag } from "antd";
import {
  CheckCircle2,
  Edit3,
  FileDown,
  History,
  RefreshCw,
  RotateCcw,
  Search,
  Send,
  XCircle,
} from "lucide-react";
import callAPI from "../../../utils/api";
import { isAdminRole } from "../../../features/accountRoles";
import { showError, showSuccess, showWarning } from "../../../components/commom/Notification";
import {
  APPLIED_BATCH_STATUSES,
  MATCH_STATUS_META,
  formatAuditActionLabel,
  formatFriendlyImportError,
  isBatchLockedStatus,
  renderStatusTag,
} from "../../AutoFillImport/autoFillConstants";
import { fetchAutoFillSettings } from "../../AutoFillImport/autoFillSettingsService";
import { downloadCsvFile } from "../../AutoFillImport/autoFillParser";
import { ImportPageHeader, TraineeImportGuard } from "../../AutoFillImport/components/ImportBatchStepper";
import DeleteBatchButton from "../../AutoFillImport/components/DeleteBatchButton";
import SystemImportRowModal from "../components/SystemImportRowModal";
import SystemImportMissingRefsPanel from "../components/SystemImportMissingRefsPanel";
import {
  SYSTEM_ACTION_OPTIONS,
  applySystemImportBatch,
  bulkReviewSystemImportItems,
  fetchSystemImportAuditLogs,
  fetchSystemImportBatchDetail,
  formatSystemActionLabel,
  getSystemEntityMeta,
  parseJsonObject,
  rejectSystemImportBatch,
  reviewSystemImportItem,
  reviseSystemImportBatch,
  submitSystemImportBatch,
} from "../systemImportConfig";

const FILTER_TABS = [
  { key: "ALL", label: "Tất cả" },
  { key: "NEED_ACTION", label: "Cần xử lý" },
  { key: "MATCH_NEW", label: "Thêm mới" },
  { key: "MATCH_EXACT", label: "Cập nhật" },
  { key: "MATCH_UNCHANGED", label: "Không đổi" },
];

const formatCountryOptionLabel = (c) => {
  const name = String(c?.tenQuocGia || "").trim();
  const code = String(c?.maQuocGia || "").trim();
  if (!name) return code;
  if (!code || name.toLowerCase().includes(`(${code.toLowerCase()})`)) return name;
  return `${name} (${code})`;
};

function SystemImportBatchPage() {
  const { batchId, stage } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const auth = useSelector((state) => state.auth || {});
  const requireApproval = useSelector((state) => Boolean(state.ui?.autoFillSettings?.requireApproval));
  const roleLower = String(auth.role || "").trim().toLowerCase();
  const isApprover = isAdminRole(auth.role) || roleLower === "manager";

  const [batch, setBatch] = useState(null);
  const [summary, setSummary] = useState({
    total: 0,
    selectedForApplyCount: 0,
    byMatchStatus: {},
    byTrangThaiDoiSoat: {},
  });
  const [items, setItems] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [pageIndex, setPageIndex] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [activeTab, setActiveTab] = useState("ALL");
  const [searchInput, setSearchInput] = useState("");
  const [searchText, setSearchText] = useState("");
  const [loading, setLoading] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);
  const [selectedRowIds, setSelectedRowIds] = useState([]);
  const [editingItem, setEditingItem] = useState(null);
  const [auditModalOpen, setAuditModalOpen] = useState(false);
  const [auditLogs, setAuditLogs] = useState([]);
  const [auditLoading, setAuditLoading] = useState(false);
  const [lookups, setLookups] = useState({
    countries: [],
    partners: [],
    industries: [],
    staffs: [],
  });
  const lookupLoadedTypeRef = useRef(null);

  const entityType = batch?.loaiDoiTuong || "DOI_TAC";
  const meta = getSystemEntityMeta(entityType);
  const locked = isBatchLockedStatus(batch);
  const isApplied = Boolean(batch && APPLIED_BATCH_STATUSES.includes(batch.trangThaiBatch));

  const queryParams = useMemo(() => {
    const params = { pageIndex, pageSize };
    if (searchText) params.searchText = searchText;
    if (activeTab === "NEED_ACTION") {
      // Backend filter hỗ trợ từng status; ở tab Cần xử lý ta ưu tiên lấy rộng hoặc lọc sau khi gọi
      params.pageSize = 200;
      params.pageIndex = 1;
    } else if (["MATCH_NEW", "MATCH_EXACT", "MATCH_UNCHANGED"].includes(activeTab)) {
      params.matchStatus = activeTab;
    }
    return params;
  }, [activeTab, pageIndex, pageSize, searchText]);

  const loadLookupsOnce = useCallback(async (targetType) => {
    if (!targetType || lookupLoadedTypeRef.current === targetType) return;
    lookupLoadedTypeRef.current = targetType;
    try {
      const countryPromise = callAPI({ method: "post", endpoint: "/country/list", data: {} });
      if (targetType === "KHACH_HANG") {
        const [countriesRes, partnersRes, industriesRes, staffsRes] = await Promise.all([
          countryPromise,
          callAPI({ method: "post", endpoint: "/partner/all", data: {} }),
          callAPI({ method: "post", endpoint: "/industry/list", data: {} }),
          callAPI({ method: "post", endpoint: "/staff/basiclist", data: {} }),
        ]);
        setLookups({
          countries: (Array.isArray(countriesRes) ? countriesRes : []).map((c) => ({
            value: c.maQuocGia,
            label: formatCountryOptionLabel(c),
          })),
          partners: (Array.isArray(partnersRes) ? partnersRes : []).map((p) => ({
            value: p.maDoiTac,
            label: `${p.maDoiTac} — ${p.tenDoiTac}`,
          })),
          industries: (Array.isArray(industriesRes) ? industriesRes : []).map((i) => ({
            value: i.maNganhNghe,
            label: i.tenNganhNghe,
          })),
          staffs: (Array.isArray(staffsRes) ? staffsRes : []).map((s) => ({
            value: s.maNhanSu,
            label: `${s.hoTen} (${s.maNhanSu})`,
          })),
        });
      } else {
        const countriesRes = await countryPromise;
        setLookups((prev) => ({
          ...prev,
          countries: (Array.isArray(countriesRes) ? countriesRes : []).map((c) => ({
            value: c.maQuocGia,
            label: formatCountryOptionLabel(c),
          })),
        }));
      }
    } catch {
      lookupLoadedTypeRef.current = null;
    }
  }, []);

  const loadDetail = useCallback(async () => {
    if (!batchId) return;
    setLoading(true);
    try {
      const data = await fetchSystemImportBatchDetail(batchId, queryParams);
      setBatch(data);
      setSummary(
        data?.summary || {
          total: 0,
          selectedForApplyCount: 0,
          byMatchStatus: {},
          byTrangThaiDoiSoat: {},
        }
      );
      const rawItems = Array.isArray(data?.items) ? data.items : [];
      if (activeTab === "NEED_ACTION") {
        const filtered = rawItems.filter(
          (i) =>
            i.matchStatus === "ROW_ERROR" ||
            i.matchStatus === "MATCH_CONFLICT" ||
            i.trangThaiDoiSoat === "LOI" ||
            i.trangThaiDoiSoat === "CAN_TRA_SOAT"
        );
        setItems(filtered);
        setTotalItems(filtered.length);
      } else {
        setItems(rawItems);
        setTotalItems(Number(data?.pagination?.totalItems || rawItems.length));
      }
      setSelectedRowIds([]);
      if (data?.loaiDoiTuong) loadLookupsOnce(data.loaiDoiTuong);
    } catch (err) {
      showError("Không tải được lô dữ liệu", formatFriendlyImportError(err));
    } finally {
      setLoading(false);
    }
  }, [batchId, queryParams, activeTab, loadLookupsOnce]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const refreshLookups = useCallback(async () => {
    lookupLoadedTypeRef.current = null;
    await loadLookupsOnce(entityType);
  }, [entityType, loadLookupsOnce]);

  const byMs = summary?.byMatchStatus || {};
  const byTs = summary?.byTrangThaiDoiSoat || {};
  const needActionCount = Math.max(
    (byMs.ROW_ERROR || 0) + (byMs.MATCH_CONFLICT || 0),
    (byTs.LOI || 0) + (byTs.CAN_TRA_SOAT || 0)
  );

  const tabCount = (key) => {
    if (key === "ALL") return summary.total || 0;
    if (key === "NEED_ACTION") return needActionCount;
    return byMs[key] || 0;
  };

  const activeStepKey = useMemo(() => {
    if (isApplied) return "result";
    if (stage === "approve" && requireApproval) return "approve";
    if (stage === "match") return "match";
    if (stage === "result") return "result";
    if (batch?.trangThaiBatch === "CHO_PHE_DUYET" && requireApproval) return "approve";
    return "review";
  }, [isApplied, stage, requireApproval, batch?.trangThaiBatch]);

  const selectableItems = useMemo(
    () => items.filter((i) => !locked && i.trangThaiDoiSoat !== "DA_AP_DUNG"),
    [items, locked]
  );

  const allChecked =
    selectableItems.length > 0 && selectableItems.every((i) => selectedRowIds.includes(i.id));
  const someChecked =
    !allChecked && selectableItems.some((i) => selectedRowIds.includes(i.id));

  const toggleAll = (checked) => {
    setSelectedRowIds(checked ? selectableItems.map((i) => i.id) : []);
  };

  const toggleRow = (id, checked) => {
    setSelectedRowIds((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return [...next];
    });
  };

  const handleQuickToggleApply = async (item, checked) => {
    if (locked || item.matchStatus === "ROW_ERROR") return;
    setActionBusy(true);
    try {
      await reviewSystemImportItem(item.id, { selectedForApply: checked });
      await loadDetail();
    } catch (err) {
      showError("Không cập nhật được dòng", formatFriendlyImportError(err));
    } finally {
      setActionBusy(false);
    }
  };

  const handleQuickActionChange = async (item, nextAction) => {
    if (locked) return;
    if (nextAction === "GHI_DE_CO_CHON_LOC") {
      setEditingItem(item);
      return;
    }
    setActionBusy(true);
    try {
      await reviewSystemImportItem(item.id, {
        hanhDongDuKien: nextAction,
        selectedForApply: nextAction !== "BO_QUA",
      });
      await loadDetail();
    } catch (err) {
      showError("Không đổi được hướng xử lý", formatFriendlyImportError(err));
    } finally {
      setActionBusy(false);
    }
  };

  const handleApplySuggestedCode = async (item, suggestedCode) => {
    if (locked || !suggestedCode) return;
    const payload = parseJsonObject(item.normalizedPayloadJson) || {};
    setActionBusy(true);
    try {
      await reviewSystemImportItem(item.id, {
        normalizedPayloadJson: { ...payload, [meta.codeField]: suggestedCode },
        hanhDongDuKien: "TAO_MOI",
        selectedForApply: true,
        targetEntityId: null,
      });
      showSuccess("Đã đổi mã gợi ý", `Dòng ${item.dongSo || ""} → ${suggestedCode}`);
      await loadDetail();
    } catch (err) {
      showError("Không đổi được mã gợi ý", formatFriendlyImportError(err));
    } finally {
      setActionBusy(false);
    }
  };

  const handleBulkAction = async (payload, successMsg) => {
    if (selectedRowIds.length === 0) return;
    setActionBusy(true);
    try {
      await bulkReviewSystemImportItems(batch.id, { itemIds: selectedRowIds, ...payload });
      showSuccess(successMsg);
      await loadDetail();
    } catch (err) {
      showError("Thao tác hàng loạt thất bại", formatFriendlyImportError(err));
    } finally {
      setActionBusy(false);
    }
  };

  const handleSubmit = async () => {
    setActionBusy(true);
    try {
      await submitSystemImportBatch(batch.id);
      showSuccess("Đã trình phê duyệt", "Lô dữ liệu đã được gửi tới Quản lý.");
      await fetchAutoFillSettings(dispatch);
      navigate(`/system/import/batch/${batch.id}/approve`, { replace: true });
      await loadDetail();
    } catch (err) {
      const blocking = err?.response?.data?.blockingItems;
      showError("Chưa thể trình phê duyệt", formatFriendlyImportError(err));
      if (Array.isArray(blocking) && blocking.length > 0) {
        setActiveTab("NEED_ACTION");
      }
    } finally {
      setActionBusy(false);
    }
  };

  const handleApply = async () => {
    const confirm = await Swal.fire({
      icon: "question",
      title: `Cập nhật ${meta.label} vào hệ thống?`,
      text: `Sẽ áp dụng ${summary.selectedForApplyCount || 0} dòng đã chọn.`,
      showCancelButton: true,
      confirmButtonText: "Xác nhận cập nhật",
      cancelButtonText: "Hủy",
      confirmButtonColor: "#009999",
    });
    if (!confirm.isConfirmed) return;

    setActionBusy(true);
    try {
      const res = await applySystemImportBatch(batch.id);
      if (entityType === "KHACH_HANG") {
        localStorage.removeItem("customerListState");
      }
      showSuccess("Cập nhật thành công", res?.message || "Dữ liệu đã được lưu vào hệ thống.");
      await fetchAutoFillSettings(dispatch);
      navigate(`/system/import/batch/${batch.id}/result`, { replace: true });
      await loadDetail();
    } catch (err) {
      const errCode = err?.response?.data?.code;
      if (err?.response?.status === 403 && errCode === "APPROVAL_REQUIRED_CHANGED") {
        await fetchAutoFillSettings(dispatch);
        showWarning("Chế độ phê duyệt vừa được bật", "Vui lòng trình phê duyệt để Quản lý duyệt.");
        await loadDetail();
        return;
      }
      if (err?.response?.status === 409 && errCode === "APPLY_CONFLICT") {
        showError(
          "Dữ liệu đã thay đổi trên hệ thống",
          `${formatFriendlyImportError(err)} Hãy mở hiệu chỉnh lại để đối chiếu mới.`
        );
        return;
      }
      showError("Cập nhật thất bại", formatFriendlyImportError(err));
    } finally {
      setActionBusy(false);
    }
  };

  const handleReject = async () => {
    const res = await Swal.fire({
      icon: "warning",
      title: "Từ chối lô nhập liệu",
      input: "textarea",
      inputPlaceholder: "Nhập lý do từ chối...",
      showCancelButton: true,
      confirmButtonText: "Từ chối & trả về",
      cancelButtonText: "Hủy",
      confirmButtonColor: "#dc2626",
      inputValidator: (v) => (!v || !v.trim() ? "Vui lòng nhập lý do từ chối" : undefined),
    });
    if (!res.isConfirmed) return;

    setActionBusy(true);
    try {
      await rejectSystemImportBatch(batch.id, res.value.trim());
      showSuccess("Đã từ chối lô dữ liệu");
      await fetchAutoFillSettings(dispatch);
      navigate(`/system/import/batch/${batch.id}/review`, { replace: true });
      await loadDetail();
    } catch (err) {
      showError("Không từ chối được lô", formatFriendlyImportError(err));
    } finally {
      setActionBusy(false);
    }
  };

  const handleRevise = async () => {
    setActionBusy(true);
    try {
      await reviseSystemImportBatch(batch.id, "Mở hiệu chỉnh lại");
      showSuccess("Đã mở lại hiệu chỉnh");
      await fetchAutoFillSettings(dispatch);
      navigate(`/system/import/batch/${batch.id}/review`, { replace: true });
      await loadDetail();
    } catch (err) {
      showError("Không mở lại được lô", formatFriendlyImportError(err));
    } finally {
      setActionBusy(false);
    }
  };

  const handleExportIssuesCsv = async () => {
    try {
      const data = await fetchSystemImportBatchDetail(batch.id, { pageIndex: 1, pageSize: 500 });
      const rows = (Array.isArray(data?.items) ? data.items : [])
        .filter((i) => i.matchStatus === "ROW_ERROR" || i.matchStatus === "MATCH_CONFLICT" || i.loiChiTiet || i.luuYTraSoat)
        .map((i) => {
          const p = parseJsonObject(i.normalizedPayloadJson) || {};
          return [
            i.dongSo || "",
            p[meta.codeField] || i.targetEntityCode || "",
            p[meta.nameField] || "",
            MATCH_STATUS_META[i.matchStatus]?.label || i.matchStatus || "",
            i.loiChiTiet || "",
            i.luuYTraSoat || "",
          ];
        });
      if (rows.length === 0) {
        showWarning("Không có dòng lỗi hoặc cảnh báo nào");
        return;
      }
      downloadCsvFile(
        `Loi_${entityType}_${batch.maBatch || batch.id}.csv`,
        ["Dòng", "Mã", "Tên", "Đối chiếu", "Lỗi", "Lưu ý"],
        rows
      );
    } catch (err) {
      showError("Không xuất được CSV", formatFriendlyImportError(err));
    }
  };

  const handleOpenAudit = async () => {
    setAuditModalOpen(true);
    setAuditLoading(true);
    try {
      const res = await fetchSystemImportAuditLogs(batch.id);
      setAuditLogs(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      showError("Không tải được nhật ký", formatFriendlyImportError(err));
    } finally {
      setAuditLoading(false);
    }
  };

  return (
    <TraineeImportGuard>
      <div className="p-4 md:p-6 bg-slate-50 min-h-screen text-slate-800 text-left">
        <ImportPageHeader
          title={`Lô nhập ${meta.label}`}
          batch={batch}
          activeStepKey={activeStepKey}
          basePath="/system/import"
          pendingPath="/system/import?status=CHO_PHE_DUYET"
          rightExtra={
            <>
              <Button size="small" onClick={() => navigate("/system/import")}>
                Danh sách lô
              </Button>
              <Button size="small" icon={<History size={13} />} onClick={handleOpenAudit}>
                Nhật ký
              </Button>
              <DeleteBatchButton
                batch={batch}
                endpointPrefix="/system-import/batches"
                onDeleted={() => {
                  fetchAutoFillSettings(dispatch);
                  navigate("/system/import");
                }}
              />
            </>
          }
        />

        {batch?.trangThaiBatch === "BI_TU_CHOI" && (
          <Alert
            type="error"
            showIcon
            className="mb-4"
            message="Lô đã bị từ chối"
            description={batch.lyDoTuChoi || "Vui lòng hiệu chỉnh lại trước khi gửi duyệt."}
            action={
              <Button size="small" icon={<RotateCcw size={13} />} loading={actionBusy} onClick={handleRevise}>
                Mở hiệu chỉnh lại
              </Button>
            }
          />
        )}

        {isApplied && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="text-emerald-600 mt-0.5 shrink-0" size={20} />
              <div className="text-xs space-y-0.5">
                <div className="text-sm font-bold text-emerald-800">
                  Đã cập nhật {batch?.soBanGhiDaApDung ?? 0} bản ghi {meta.label.toLowerCase()} vào hệ thống
                </div>
                <div className="text-emerald-700">
                  Mã giao dịch: <b className="font-mono">{batch?.commitCode || "—"}</b>
                  {batch?.appliedAt && ` • Thời gian: ${dayjs(batch.appliedAt).format("DD/MM/YYYY HH:mm")}`}
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <Button type="primary" style={{ backgroundColor: "#009999" }} onClick={() => navigate(meta.listPath)}>
                Mở danh sách {meta.label}
              </Button>
            </div>
          </div>
        )}

        {entityType === "KHACH_HANG" && !isApplied && batch?.id && (
          <SystemImportMissingRefsPanel
            batchId={batch.id}
            summary={summary}
            items={items}
            lookups={lookups}
            locked={locked}
            onResolved={loadDetail}
            onPartnerCreated={refreshLookups}
          />
        )}

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
            <div className="flex flex-wrap items-center gap-1.5">
              {FILTER_TABS.map((t) => (
                <Button
                  key={t.key}
                  size="small"
                  type={activeTab === t.key ? "primary" : "default"}
                  style={activeTab === t.key ? { backgroundColor: "#009999" } : undefined}
                  onClick={() => {
                    setActiveTab(t.key);
                    setPageIndex(1);
                  }}
                >
                  {t.label} ({tabCount(t.key)})
                </Button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Input
                size="small"
                allowClear
                style={{ width: 210 }}
                prefix={<Search size={13} className="text-slate-400" />}
                placeholder="Tìm mã hoặc lưu ý..."
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  if (!e.target.value) {
                    setPageIndex(1);
                    setSearchText("");
                  }
                }}
                onPressEnter={() => {
                  setPageIndex(1);
                  setSearchText(searchInput.trim());
                }}
              />
              <Button size="small" icon={<FileDown size={13} />} onClick={handleExportIssuesCsv}>
                Xuất CSV lỗi
              </Button>
              <Button size="small" icon={<RefreshCw size={13} />} onClick={loadDetail}>
                Tải lại
              </Button>
            </div>
          </div>

          {!locked && selectedRowIds.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 bg-teal-50 border border-teal-200 rounded-lg px-3 py-2 text-xs">
              <span className="font-semibold text-[#009999]">
                Đã chọn {selectedRowIds.length} dòng:
              </span>
              <Button
                size="small"
                disabled={actionBusy}
                onClick={() =>
                  handleBulkAction(
                    { selectedForApply: true },
                    `Đã chọn áp dụng ${selectedRowIds.length} dòng`
                  )
                }
              >
                Áp dụng
              </Button>
              <Button
                size="small"
                disabled={actionBusy}
                onClick={() =>
                  handleBulkAction(
                    { hanhDongDuKien: "BO_QUA", selectedForApply: false },
                    `Đã bỏ qua ${selectedRowIds.length} dòng`
                  )
                }
              >
                Bỏ qua
              </Button>
              <Button
                size="small"
                disabled={actionBusy}
                onClick={() =>
                  handleBulkAction(
                    { hanhDongDuKien: "CAP_NHAT_BO_SUNG", selectedForApply: true },
                    `Đã chuyển ${selectedRowIds.length} dòng sang Bổ sung ô trống`
                  )
                }
              >
                Bổ sung ô trống
              </Button>
            </div>
          )}

          <Spin spinning={loading}>
            <div className="overflow-x-auto border rounded-lg max-h-[580px]">
              <table className="w-full text-xs border-collapse">
                <thead className="sticky top-0 bg-slate-100 z-10 text-slate-700">
                  <tr className="border-b">
                    <th className="p-2 text-center w-9">
                      <Checkbox
                        checked={allChecked}
                        indeterminate={someChecked}
                        disabled={locked || selectableItems.length === 0}
                        onChange={(e) => toggleAll(e.target.checked)}
                      />
                    </th>
                    <th className="p-2 text-center w-12">Dòng</th>
                    <th className="p-2 text-center w-16">Áp dụng</th>
                    <th className="p-2 text-left min-w-[115px]">Mã</th>
                    <th className="p-2 text-left min-w-[210px]">Tên {meta.label}</th>
                    <th className="p-2 text-left min-w-[120px]">Quốc gia</th>
                    {entityType === "KHACH_HANG" && (
                      <th className="p-2 text-left min-w-[130px]">Đối tác</th>
                    )}
                    <th className="p-2 text-center min-w-[120px]">Đối chiếu</th>
                    <th className="p-2 text-center min-w-[145px]">Hướng xử lý</th>
                    <th className="p-2 text-left min-w-[220px]">Thay đổi / Cảnh báo</th>
                    <th className="p-2 text-center w-20">Sửa</th>
                  </tr>
                </thead>
                <tbody>
                  {items.length === 0 ? (
                    <tr>
                      <td colSpan={entityType === "KHACH_HANG" ? 11 : 10} className="p-8 text-center text-slate-400">
                        Không có dòng dữ liệu nào phù hợp bộ lọc.
                      </td>
                    </tr>
                  ) : (
                    items.map((item) => {
                      const payload = parseJsonObject(item.normalizedPayloadJson) || {};
                      const diff = parseJsonObject(item.diffJson) || {};
                      const snapshot = parseJsonObject(item.currentDbSnapshotJson) || {};
                      const suggestedNewCode = snapshot?.suggestedNewCode || "";
                      const fillCount = Array.isArray(diff.fillEmptyFields) ? diff.fillEmptyFields.length : 0;
                      const diffCount = Array.isArray(diff.valueDiffFields) ? diff.valueDiffFields.length : 0;
                      const disabledRow = locked || item.trangThaiDoiSoat === "DA_AP_DUNG" || actionBusy;

                      return (
                        <tr key={item.id} className="border-b hover:bg-slate-50 align-top">
                          <td className="p-2 text-center">
                            <Checkbox
                              checked={selectedRowIds.includes(item.id)}
                              disabled={disabledRow}
                              onChange={(e) => toggleRow(item.id, e.target.checked)}
                            />
                          </td>
                          <td className="p-2 text-center text-slate-500">{item.dongSo || "—"}</td>
                          <td className="p-2 text-center">
                            <Checkbox
                              checked={Boolean(item.selectedForApply)}
                              disabled={disabledRow || item.matchStatus === "ROW_ERROR"}
                              onChange={(e) => handleQuickToggleApply(item, e.target.checked)}
                            />
                          </td>
                          <td className="p-2 font-mono font-semibold text-slate-800">
                            {payload[meta.codeField] || item.targetEntityCode || "—"}
                          </td>
                          <td className="p-2 break-words">{payload[meta.nameField] || "—"}</td>
                          <td className="p-2">{payload.maQuocGia || "—"}</td>
                          {entityType === "KHACH_HANG" && (
                            <td className="p-2 break-words">{payload.maDoiTac || "—"}</td>
                          )}
                          <td className="p-2 text-center">
                            {renderStatusTag(item.matchStatus, MATCH_STATUS_META)}
                          </td>
                          <td className="p-2 text-center">
                            {disabledRow ? (
                              <Tag className="m-0">{formatSystemActionLabel(item.hanhDongDuKien)}</Tag>
                            ) : (
                              <Select
                                size="small"
                                className="w-full text-left"
                                value={item.hanhDongDuKien}
                                onChange={(val) => handleQuickActionChange(item, val)}
                                options={SYSTEM_ACTION_OPTIONS}
                              />
                            )}
                          </td>
                          <td className="p-2 space-y-1 text-[11px]">
                            {(fillCount > 0 || diffCount > 0) && (
                              <div className="flex flex-wrap gap-1">
                                {fillCount > 0 && (
                                  <Tag color="blue" className="m-0 text-[10px]">
                                    +{fillCount} ô trống
                                  </Tag>
                                )}
                                {diffCount > 0 && (
                                  <Tag color="orange" className="m-0 text-[10px]">
                                    {diffCount} ô khác
                                  </Tag>
                                )}
                              </div>
                            )}
                            {item.loiChiTiet && (
                              <div className="text-red-600 break-words">{item.loiChiTiet}</div>
                            )}
                            {item.luuYTraSoat && (
                              <div className="text-amber-700 break-words">{item.luuYTraSoat}</div>
                            )}
                            {!disabledRow && item.matchStatus === "MATCH_CONFLICT" && suggestedNewCode && (
                              <Button
                                size="small"
                                type="dashed"
                                className="border-teal-500 text-[#009999] mt-1"
                                onClick={() => handleApplySuggestedCode(item, suggestedNewCode)}
                              >
                                Dùng mã {suggestedNewCode}
                              </Button>
                            )}
                          </td>
                          <td className="p-2 text-center">
                            <Button
                              size="small"
                              icon={<Edit3 size={12} />}
                              onClick={() => setEditingItem(item)}
                            >
                              {locked ? "Xem" : "Sửa"}
                            </Button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </Spin>

          {activeTab !== "NEED_ACTION" && totalItems > 0 && (
            <div className="flex justify-end">
              <Pagination
                size="small"
                current={pageIndex}
                pageSize={pageSize}
                total={totalItems}
                showSizeChanger
                pageSizeOptions={["20", "50", "100", "200"]}
                showTotal={(total) => `Tổng ${total} dòng`}
                onChange={(p, s) => {
                  setPageIndex(p);
                  setPageSize(s);
                }}
              />
            </div>
          )}

          {/* Thanh hành động cuối trang */}
          {batch && !isApplied && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
              <div className="text-xs text-slate-600">
                Đang chọn áp dụng: <b>{summary.selectedForApplyCount || 0}</b> / {summary.total || 0} dòng
                {needActionCount > 0 && (
                  <span className="ml-2 text-red-600 font-semibold">
                    • Còn {needActionCount} dòng lỗi / cần rà soát
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {requireApproval && batch.trangThaiBatch === "CHO_PHE_DUYET" ? (
                  isApprover ? (
                    <>
                      <Button danger icon={<XCircle size={14} />} loading={actionBusy} onClick={handleReject}>
                        Từ chối
                      </Button>
                      <Button icon={<RotateCcw size={14} />} loading={actionBusy} onClick={handleRevise}>
                        Mở hiệu chỉnh
                      </Button>
                      <Button
                        type="primary"
                        style={{ backgroundColor: "#009999" }}
                        icon={<CheckCircle2 size={14} />}
                        loading={actionBusy}
                        onClick={handleApply}
                      >
                        Phê duyệt &amp; Cập nhật
                      </Button>
                    </>
                  ) : (
                    <Tag color="processing" className="text-xs py-1 px-2 m-0">
                      Đang chờ Quản lý phê duyệt
                    </Tag>
                  )
                ) : requireApproval && !locked ? (
                  <Button
                    type="primary"
                    style={{ backgroundColor: "#009999" }}
                    icon={<Send size={14} />}
                    loading={actionBusy}
                    onClick={handleSubmit}
                  >
                    Trình phê duyệt
                  </Button>
                ) : !requireApproval && !isApplied ? (
                  <Button
                    type="primary"
                    style={{ backgroundColor: "#009999" }}
                    icon={<CheckCircle2 size={14} />}
                    loading={actionBusy}
                    onClick={handleApply}
                  >
                    Cập nhật vào hệ thống
                  </Button>
                ) : null}
              </div>
            </div>
          )}
        </div>

        <SystemImportRowModal
          open={Boolean(editingItem)}
          item={editingItem}
          entityType={entityType}
          lookups={lookups}
          locked={locked || editingItem?.trangThaiDoiSoat === "DA_AP_DUNG"}
          onCancel={() => setEditingItem(null)}
          onSaved={async () => {
            setEditingItem(null);
            showSuccess("Đã lưu chỉnh sửa dòng dữ liệu");
            await loadDetail();
          }}
        />

        <Modal
          open={auditModalOpen}
          onCancel={() => setAuditModalOpen(false)}
          title="Nhật ký thao tác lô dữ liệu"
          footer={<Button onClick={() => setAuditModalOpen(false)}>Đóng</Button>}
          width={680}
        >
          <Spin spinning={auditLoading}>
            {auditLogs.length === 0 ? (
              <div className="p-6 text-center text-slate-400 text-xs">Chưa có nhật ký.</div>
            ) : (
              <div className="space-y-2 max-h-[420px] overflow-y-auto text-xs">
                {auditLogs.map((log) => (
                  <div key={log.id} className="border rounded-lg p-2.5 bg-slate-50">
                    <div className="flex justify-between gap-2 font-semibold text-slate-700">
                      <span>{formatAuditActionLabel(log.action)}</span>
                      <span className="text-[11px] font-normal text-slate-400">
                        {log.createdAt ? dayjs(log.createdAt).format("DD/MM/YYYY HH:mm:ss") : "—"}
                      </span>
                    </div>
                    <div className="text-slate-500 mt-0.5">
                      Thực hiện: {log.actorMaNhanSu || "—"} ({log.actorRole || "—"})
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Spin>
        </Modal>
      </div>
    </TraineeImportGuard>
  );
}

export default SystemImportBatchPage;
