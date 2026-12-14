import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import dayjs from "dayjs";
import { Alert, Button, Checkbox, Input, Modal, Select, Spin, Tooltip } from "antd";
import { FileDown, Send, ShieldCheck } from "lucide-react";
import callAPI from "../../../utils/api";
import { isAdminRole } from "../../../features/accountRoles";
import {
  showError,
  showInfo,
  showSuccess,
  showWarning,
} from "../../../components/commom/Notification";
import { IMPORT_TYPES, SOURCE_TO_IMPORT_CODE, downloadCsvFile } from "../autoFillParser";
import {
  ACTION_OPTIONS,
  APPLIED_BATCH_STATUSES,
  CUSTOMER_RESOLUTION_META,
  GUQ_RESOLUTION_META,
  REVIEW_STATUS_META,
  formatActionLabel,
  formatFriendlyImportError,
  formatReviewStatusLabel,
  isBatchLockedStatus,
  renderStatusTag,
} from "../autoFillConstants";
import { ImportPageHeader, TraineeImportGuard } from "../components/ImportBatchStepper";

const STAGE_META = {
  match: { stepNum: 3, title: "Đối chiếu dữ liệu hồ sơ" },
  review: { stepNum: 4, title: "Kiểm tra & Hiệu chỉnh dữ liệu" },
  approve: { stepNum: 6, title: "Phê duyệt cập nhật" },
  result: { stepNum: 7, title: "Kết quả cập nhật dữ liệu" },
};

function ImportBatchProcessPage() {
  const { batchId, stage } = useParams();
  const navigate = useNavigate();
  const activeStage = STAGE_META[stage] ? stage : "match";
  const stageMeta = STAGE_META[activeStage];

  const auth = useSelector((state) => state.auth || {});
  const isApprover =
    isAdminRole(auth.role) || String(auth.role || "").trim().toLowerCase() === "manager";

  const [loading, setLoading] = useState(false);
  const [batch, setBatch] = useState(null);
  const [notFoundMsg, setNotFoundMsg] = useState("");
  const [editedItems, setEditedItems] = useState({});
  const [applySummary, setApplySummary] = useState(null);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [customerOptions, setCustomerOptions] = useState([]);
  const [customerSearchLoading, setCustomerSearchLoading] = useState(false);
  const customerSearchTimerRef = useRef(null);

  const resolvedTypeCode =
    batch?.loaiImportCode || SOURCE_TO_IMPORT_CODE[batch?.nguonDuLieu] || "IMP-01";
  const typeMeta = IMPORT_TYPES[resolvedTypeCode] || IMPORT_TYPES["IMP-01"];
  const isImp04 =
    resolvedTypeCode === "IMP-04" ||
    ["TO_KHAI_EFILING", "TO_KHAI_CU", "EXCEL"].includes(batch?.nguonDuLieu);

  const searchCustomers = useCallback((keyword = "") => {
    if (customerSearchTimerRef.current) {
      clearTimeout(customerSearchTimerRef.current);
    }
    customerSearchTimerRef.current = setTimeout(async () => {
      setCustomerSearchLoading(true);
      try {
        const res = await callAPI({
          method: "post",
          endpoint: "/customers/by-name",
          data: { searchText: keyword || "", limit: 25 },
        });
        const list = Array.isArray(res) ? res : res?.data || [];
        setCustomerOptions(
          list.map((c) => ({
            value: c.id,
            label: `${c.maKhachHang || "—"} — ${c.tenKhachHang || ""}`,
            maKhachHang: c.maKhachHang,
            tenKhachHang: c.tenKhachHang,
          }))
        );
      } catch {
        setCustomerOptions([]);
      } finally {
        setCustomerSearchLoading(false);
      }
    }, 300);
  }, []);

  useEffect(() => {
    if (isImp04 && activeStage === "review") {
      searchCustomers("");
    }
    return () => {
      if (customerSearchTimerRef.current) {
        clearTimeout(customerSearchTimerRef.current);
      }
    };
  }, [isImp04, activeStage, searchCustomers]);

  const loadBatchDetail = useCallback(async () => {
    if (!batchId) return;
    setLoading(true);
    setNotFoundMsg("");
    try {
      const detail = await callAPI({
        method: "get",
        endpoint: `/autofill/batches/${batchId}`,
      });
      setBatch(detail);
      const inferred =
        detail?.loaiImportCode || SOURCE_TO_IMPORT_CODE[detail?.nguonDuLieu] || "IMP-01";
      const dateKey = (IMPORT_TYPES[inferred] || IMPORT_TYPES["IMP-01"]).primaryDateKey;

      const map = {};
      (detail?.items || []).forEach((it) => {
        const payload = it.normalizedPayloadJson || {};
        map[it.id] = {
          selectedForApply:
            it.selectedForApply !== undefined
              ? Boolean(it.selectedForApply)
              : it.hanhDongDuKien !== "BO_QUA" && it.trangThaiDoiSoat !== "LOI",
          hanhDongDuKien: it.hanhDongDuKien || "CAP_NHAT_BO_SUNG",
          proposedPrimaryVal: payload[dateKey] || payload.soBang || payload.tenNhanHieu || "",
          lyDoHieuChinh: it.lyDoHieuChinh || "",
          luuYTraSoat: it.luuYTraSoat || "",
          idKhachHang: payload.idKhachHang ?? null,
          createNewCustomerIfMissing: payload.createNewCustomerIfMissing !== false,
          autoCreateGUQIfMissing: payload.autoCreateGUQIfMissing !== false,
          ignoreRefPrefixForCustomer: Boolean(payload.ignoreRefPrefixForCustomer),
          dirty: false,
        };
      });
      setEditedItems(map);
    } catch (err) {
      setBatch(null);
      setNotFoundMsg(formatFriendlyImportError(err, "Không tìm thấy lô nhập liệu này."));
    } finally {
      setLoading(false);
    }
  }, [batchId]);

  useEffect(() => {
    loadBatchDetail();
  }, [loadBatchDetail]);

  const items = useMemo(() => batch?.items || [], [batch]);
  const locked = isBatchLockedStatus(batch);
  const alreadyApplied = batch && APPLIED_BATCH_STATUSES.includes(batch.trangThaiBatch);

  const updateEditedField = (itemId, patch) => {
    setEditedItems((prev) => ({
      ...prev,
      [itemId]: { ...(prev[itemId] || {}), ...patch, dirty: true },
    }));
  };

  const persistDirtyItems = async () => {
    if (!batch) return;
    const dirtyIds = Object.keys(editedItems).filter((id) => editedItems[id]?.dirty);
    for (const id of dirtyIds) {
      const it = items.find((x) => String(x.id) === String(id));
      if (!it || it.trangThaiDoiSoat === "DA_AP_DUNG") continue;
      const ed = editedItems[id];
      const payload = { ...(it.normalizedPayloadJson || {}) };
      if (ed.proposedPrimaryVal !== undefined && typeMeta.primaryDateKey) {
        payload[typeMeta.primaryDateKey] = ed.proposedPrimaryVal;
      }
      if (isImp04) {
        payload.idKhachHang = ed.idKhachHang || null;
        payload.createNewCustomerIfMissing = ed.idKhachHang
          ? false
          : Boolean(ed.createNewCustomerIfMissing);
        payload.autoCreateGUQIfMissing = Boolean(ed.autoCreateGUQIfMissing);
        payload.ignoreRefPrefixForCustomer = Boolean(ed.ignoreRefPrefixForCustomer);
      }

      let nextStatus = it.trangThaiDoiSoat;
      if (ed.hanhDongDuKien === "BO_QUA" || !ed.selectedForApply) {
        nextStatus = "TU_CHOI";
      } else if (nextStatus === "TU_CHOI" || nextStatus === "CAN_TRA_SOAT") {
        nextStatus = "DA_DUYET";
      }

      await callAPI({
        method: "put",
        endpoint: `/autofill/items/${id}/review`,
        data: {
          normalizedPayloadJson: payload,
          hanhDongDuKien: ed.selectedForApply ? ed.hanhDongDuKien : "BO_QUA",
          trangThaiDoiSoat: nextStatus,
          selectedForApply: ed.selectedForApply,
          lyDoHieuChinh: ed.lyDoHieuChinh,
          luuYTraSoat: ed.luuYTraSoat,
        },
      });
    }
  };

  const handleSaveDraft = async () => {
    if (!batch) return;
    setLoading(true);
    try {
      await persistDirtyItems();
      showSuccess("Đã lưu hiệu chỉnh");
      await loadBatchDetail();
    } catch (err) {
      showError("Lưu hiệu chỉnh thất bại", formatFriendlyImportError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitForApproval = async () => {
    if (!batch) return;
    const selectedCount = items.filter((it) => editedItems[it.id]?.selectedForApply).length;
    if (selectedCount === 0) {
      showWarning("Chưa chọn dòng nào", "Vui lòng chọn ít nhất 1 dòng hợp lệ.");
      return;
    }
    setLoading(true);
    try {
      await persistDirtyItems();
      try {
        await callAPI({ method: "post", endpoint: `/autofill/batches/${batch.id}/submit`, data: {} });
        if (isApprover) {
          showSuccess("Đã khóa dữ liệu, sẵn sàng phê duyệt");
        } else {
          showSuccess("Đã gửi phê duyệt", `Lô ${batch.maBatch} đã chuyển Quản lý duyệt.`);
        }
      } catch (subErr) {
        if (subErr?.response?.status === 404) {
          for (const it of items) {
            const ed = editedItems[it.id];
            if (ed?.selectedForApply && !["DA_DUYET", "DA_AP_DUNG"].includes(it.trangThaiDoiSoat)) {
              await callAPI({
                method: "put",
                endpoint: `/autofill/items/${it.id}/review`,
                data: { trangThaiDoiSoat: "DA_DUYET" },
              });
            }
          }
          showInfo("Đã chuyển chờ duyệt", `Lô ${batch.maBatch} đã sẵn sàng phê duyệt.`);
        } else {
          throw subErr;
        }
      }
      navigate(isApprover ? `/vn/import/batch/${batch.id}/approve` : "/vn/import/queue/pending");
    } catch (err) {
      showError("Không gửi duyệt được", formatFriendlyImportError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleApproveAndApply = async () => {
    if (!batch || !isApprover) return;
    setLoading(true);
    try {
      const eligibleIds = [];
      for (const it of items) {
        const ed = editedItems[it.id];
        if (!ed?.selectedForApply || ed?.hanhDongDuKien === "BO_QUA" || it.trangThaiDoiSoat === "DA_AP_DUNG") {
          continue;
        }
        eligibleIds.push(it.id);
        if (it.trangThaiDoiSoat !== "DA_DUYET" && !locked) {
          await callAPI({
            method: "put",
            endpoint: `/autofill/items/${it.id}/review`,
            data: { trangThaiDoiSoat: "DA_DUYET" },
          });
        }
      }

      const res = await callAPI({
        method: "post",
        endpoint: `/autofill/batches/${batch.id}/apply`,
        data: { itemIds: eligibleIds },
      });
      setApplySummary(res);
      showSuccess("Đã phê duyệt & cập nhật hệ thống", res?.message || "");
      await loadBatchDetail();
      navigate(`/vn/import/batch/${batch.id}/result`);
    } catch (err) {
      const status = err?.response?.status;
      const msg = formatFriendlyImportError(err);
      if (status === 409) showError("Phát hiện xung đột dữ liệu", msg);
      else if (status === 403) showError("Không đủ thẩm quyền phê duyệt", msg);
      else showError("Phê duyệt thất bại", msg);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmReject = async () => {
    if (!batch) return;
    if (!rejectReason.trim()) {
      showWarning("Thiếu lý do từ chối", "Vui lòng nhập lý do trả về.");
      return;
    }
    setLoading(true);
    try {
      try {
        await callAPI({
          method: "post",
          endpoint: `/autofill/batches/${batch.id}/reject`,
          data: { lyDoTuChoi: rejectReason.trim() },
        });
      } catch (rejErr) {
        if (rejErr?.response?.status === 404) {
          for (const it of items) {
            if (it.trangThaiDoiSoat !== "DA_AP_DUNG") {
              await callAPI({
                method: "put",
                endpoint: `/autofill/items/${it.id}/review`,
                data: {
                  trangThaiDoiSoat: "CAN_TRA_SOAT",
                  luuYTraSoat: `Từ chối: ${rejectReason.trim()}`,
                },
              });
            }
          }
        } else {
          throw rejErr;
        }
      }
      showWarning("Đã trả về lô nhập liệu", `Lý do: ${rejectReason.trim()}`);
      setRejectModalOpen(false);
      setRejectReason("");
      navigate("/vn/import/queue/rejected");
    } catch (err) {
      showError("Không thể từ chối lô", formatFriendlyImportError(err));
    } finally {
      setLoading(false);
    }
  };

  const getRowCustomerOptions = (preview, snapshot, selectedId) => {
    const merged = [...customerOptions];
    const extra = preview?.matchedCustomer || (snapshot?.idKhachHang ? {
      id: snapshot.idKhachHang,
      maKhachHang: snapshot.maKhachHang,
      tenKhachHang: snapshot.tenKhachHang,
    } : null);
    if (extra?.id && !merged.some((o) => o.value === extra.id)) {
      merged.unshift({
        value: extra.id,
        label: `${extra.maKhachHang || "—"} — ${extra.tenKhachHang || ""}`,
      });
    }
    if (selectedId && !merged.some((o) => o.value === selectedId)) {
      merged.unshift({ value: selectedId, label: `Khách hàng #${selectedId}` });
    }
    return merged;
  };

  const renderResolutionSummary = (it) => {
    const payload = it.normalizedPayloadJson || {};
    const preview = it.currentDbSnapshotJson?.resolutionPreview;
    if (!preview) {
      return (
        <div className="space-y-0.5 text-[11px] text-slate-600">
          <div>{payload.tenChuDonTrenDon || payload.tenKhachHang || "—"}</div>
          {payload.maThamChieuToKhai && (
            <div className="text-slate-400">Ref: {payload.maThamChieuToKhai}</div>
          )}
        </div>
      );
    }
    const custCode =
      preview.matchedCustomer?.maKhachHang || preview.proposedCustomer?.maKhachHang;
    const custName =
      preview.matchedCustomer?.tenKhachHang ||
      preview.proposedCustomer?.tenKhachHang ||
      payload.tenChuDonTrenDon;
    const guqCode = preview.matchedGUQ?.soGUQ || preview.proposedGUQ?.soGUQ;
    return (
      <div className="space-y-1 text-[11px]">
        <div className="flex items-center gap-1 flex-wrap">
          {renderStatusTag(preview.customerStatus, CUSTOMER_RESOLUTION_META)}
          {custCode && <span className="font-mono font-semibold">{custCode}</span>}
        </div>
        {custName && <div className="text-slate-600 truncate max-w-[230px]">{custName}</div>}
        {preview.proposedMaHoSoVuViec && (
          <div className="text-slate-500">
            Mã HS: <span className="font-mono font-medium">{preview.proposedMaHoSoVuViec}</span>
          </div>
        )}
        <div className="flex items-center gap-1 flex-wrap">
          {renderStatusTag(preview.guqStatus, GUQ_RESOLUTION_META)}
          {guqCode && <span className="font-mono text-slate-600">{guqCode}</span>}
        </div>
      </div>
    );
  };

  return (
    <TraineeImportGuard>
      <div className="p-4 md:p-6 bg-slate-50 min-h-screen text-slate-800 text-left">
        <ImportPageHeader
          title={stageMeta.title}
          batch={batch}
          activeStep={stageMeta.stepNum}
        />

        <Spin spinning={loading} tip="Đang tải dữ liệu lô...">
          {notFoundMsg ? (
            <div className="bg-white rounded-xl border p-6 space-y-3">
              <Alert type="error" showIcon message={notFoundMsg} />
              <Button onClick={() => navigate("/vn/import/overview")}>Về Tổng quan</Button>
            </div>
          ) : !batch ? null : (
            <>
              {activeStage === "match" && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                    <div className="p-3 rounded-lg border bg-slate-50">
                      <div className="text-xs text-slate-500">Tổng số dòng</div>
                      <div className="text-lg font-bold">{batch.tongSoBanGhi ?? items.length}</div>
                    </div>
                    <div className="p-3 rounded-lg border bg-emerald-50 border-emerald-200">
                      <div className="text-xs text-emerald-700">Hợp lệ / Khớp</div>
                      <div className="text-lg font-bold text-emerald-700">{batch.soBanGhiHopLe ?? 0}</div>
                    </div>
                    <div className="p-3 rounded-lg border bg-amber-50 border-amber-200">
                      <div className="text-xs text-amber-700">Cần rà soát</div>
                      <div className="text-lg font-bold text-amber-700">{batch.soBanGhiCanTraSoat ?? 0}</div>
                    </div>
                    <div className="p-3 rounded-lg border bg-cyan-50 border-cyan-200">
                      <div className="text-xs text-cyan-800">Đã ghi</div>
                      <div className="text-lg font-bold text-cyan-800">{batch.soBanGhiDaApDung ?? 0}</div>
                    </div>
                    <div className="p-3 rounded-lg border bg-rose-50 border-rose-200">
                      <div className="text-xs text-rose-700">Dòng lỗi</div>
                      <div className="text-lg font-bold text-rose-700">{batch.soBanGhiLoi ?? 0}</div>
                    </div>
                  </div>

                  <div className="overflow-x-auto max-h-[480px]">
                    <table className="w-full text-xs border-collapse">
                      <thead className="sticky top-0 bg-slate-100 z-10">
                        <tr className="border-b text-slate-700">
                          <th className="p-2 text-center">Dòng</th>
                          <th className="p-2 text-left">Số đơn</th>
                          <th className="p-2 text-left">Hồ sơ trong hệ thống</th>
                          {isImp04 && <th className="p-2 text-left">Khách hàng / Mã HS / GUQ</th>}
                          <th className="p-2 text-left">Hướng xử lý</th>
                          <th className="p-2 text-center">Trạng thái</th>
                          <th className="p-2 text-left">Lưu ý</th>
                        </tr>
                      </thead>
                      <tbody>
                        {items.map((it) => (
                          <tr key={it.id} className="border-b hover:bg-slate-50">
                            <td className="p-2 text-center">{it.dongSo}</td>
                            <td className="p-2 font-mono font-semibold">{it.soDon || "—"}</td>
                            <td className="p-2">
                              {it.maDonDangKyMatched ? (
                                <button
                                  type="button"
                                  onClick={() => navigate(`/applicationdetail/${it.maDonDangKyMatched}`)}
                                  className="text-[#009999] underline font-medium"
                                >
                                  {it.maDonDangKyMatched}
                                </button>
                              ) : (
                                <span className="text-slate-400">Chưa có</span>
                              )}
                            </td>
                            {isImp04 && <td className="p-2 min-w-[210px]">{renderResolutionSummary(it)}</td>}
                            <td className="p-2">{formatActionLabel(it.hanhDongDuKien)}</td>
                            <td className="p-2 text-center">
                              {renderStatusTag(it.trangThaiDoiSoat, REVIEW_STATUS_META)}
                            </td>
                            <td className="p-2 text-amber-700">{it.luuYTraSoat || "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="flex justify-between pt-2">
                    <Button onClick={() => navigate("/vn/import/overview")}>Về Tổng quan</Button>
                    <Button
                      type="primary"
                      style={{ backgroundColor: "#009999" }}
                      onClick={() => navigate(`/vn/import/batch/${batch.id}/review`)}
                    >
                      Kiểm tra &amp; Hiệu chỉnh
                    </Button>
                  </div>
                </div>
              )}

              {activeStage === "review" && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
                  <div className="overflow-x-auto max-h-[520px]">
                    <table className="w-full text-xs border-collapse">
                      <thead className="sticky top-0 bg-slate-100 z-10">
                        <tr className="border-b text-slate-700">
                          <th className="p-2 text-center">Chọn</th>
                          <th className="p-2 text-center">Dòng</th>
                          <th className="p-2 text-left">Số đơn / Hồ sơ</th>
                          <th className="p-2 text-left">Dữ liệu hiện có</th>
                          <th className="p-2 text-left">Dữ liệu đề xuất</th>
                          {isImp04 && <th className="p-2 text-left">Khách hàng &amp; GUQ</th>}
                          <th className="p-2 text-left">Xử lý</th>
                          <th className="p-2 text-left">Lý do / Ghi chú</th>
                          <th className="p-2 text-center">Trạng thái</th>
                        </tr>
                      </thead>
                      <tbody>
                        {items.map((it) => {
                          const ed = editedItems[it.id] || {};
                          const payload = it.normalizedPayloadJson || {};
                          const snapshot = it.currentDbSnapshotJson || {};
                          const rowLocked = locked || it.trangThaiDoiSoat === "DA_AP_DUNG";
                          const currentDbVal =
                            snapshot[typeMeta.primaryDateKey] ||
                            snapshot.trangThaiDon ||
                            (it.maDonDangKyMatched ? "Đã có hồ sơ" : "Chưa có");
                          return (
                            <tr key={it.id} className="border-b hover:bg-slate-50">
                              <td className="p-2 text-center">
                                <Checkbox
                                  checked={Boolean(ed.selectedForApply)}
                                  disabled={rowLocked}
                                  onChange={(e) =>
                                    updateEditedField(it.id, { selectedForApply: e.target.checked })
                                  }
                                />
                              </td>
                              <td className="p-2 text-center">{it.dongSo}</td>
                              <td className="p-2">
                                <div className="font-mono font-semibold">{it.soDon || "—"}</div>
                                <div className="text-[11px] text-slate-500">
                                  {it.maDonDangKyMatched || (isImp04 ? "Tạo mới" : "Chưa khớp hồ sơ")}
                                </div>
                              </td>
                              <td className="p-2 text-slate-500">
                                {currentDbVal}
                                {it.soBang && <div className="text-[11px]">Bằng: {it.soBang}</div>}
                              </td>
                              <td className="p-2 min-w-[165px]">
                                <Input
                                  size="small"
                                  disabled={rowLocked}
                                  value={ed.proposedPrimaryVal ?? ""}
                                  placeholder={payload.soCongVan || typeMeta.primaryDateLabel}
                                  onChange={(e) =>
                                    updateEditedField(it.id, { proposedPrimaryVal: e.target.value })
                                  }
                                />
                              </td>
                              {isImp04 && (
                                <td className="p-2 min-w-[240px] space-y-1.5">
                                  {renderResolutionSummary(it)}
                                  <Select
                                    size="small"
                                    className="w-full"
                                    allowClear
                                    showSearch
                                    filterOption={false}
                                    loading={customerSearchLoading}
                                    disabled={rowLocked}
                                    value={ed.idKhachHang || undefined}
                                    placeholder="Chọn khách hàng sẵn có (để trống = tự xử lý)"
                                    options={getRowCustomerOptions(
                                      snapshot.resolutionPreview,
                                      snapshot,
                                      ed.idKhachHang
                                    )}
                                    onSearch={searchCustomers}
                                    onChange={(val) =>
                                      updateEditedField(it.id, {
                                        idKhachHang: val || null,
                                        createNewCustomerIfMissing: val
                                          ? false
                                          : ed.createNewCustomerIfMissing,
                                      })
                                    }
                                  />
                                  <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px]">
                                    {!ed.idKhachHang && (
                                      <Checkbox
                                        disabled={rowLocked}
                                        checked={Boolean(ed.createNewCustomerIfMissing)}
                                        onChange={(e) =>
                                          updateEditedField(it.id, {
                                            createNewCustomerIfMissing: e.target.checked,
                                          })
                                        }
                                      >
                                        Tự tạo KH
                                      </Checkbox>
                                    )}
                                    <Checkbox
                                      disabled={rowLocked}
                                      checked={Boolean(ed.autoCreateGUQIfMissing)}
                                      onChange={(e) =>
                                        updateEditedField(it.id, {
                                          autoCreateGUQIfMissing: e.target.checked,
                                        })
                                      }
                                    >
                                      Tự tạo GUQ
                                    </Checkbox>
                                    {snapshot.resolutionPreview?.customerStatus ===
                                      "CONFLICT_PREFIX_MISMATCH" && (
                                      <Checkbox
                                        disabled={rowLocked}
                                        checked={Boolean(ed.ignoreRefPrefixForCustomer)}
                                        onChange={(e) =>
                                          updateEditedField(it.id, {
                                            ignoreRefPrefixForCustomer: e.target.checked,
                                          })
                                        }
                                      >
                                        Bỏ tiền tố tờ khai (sinh mã mới)
                                      </Checkbox>
                                    )}
                                  </div>
                                </td>
                              )}
                              <td className="p-2 min-w-[165px]">
                                <Select
                                  size="small"
                                  className="w-full"
                                  disabled={rowLocked}
                                  value={ed.hanhDongDuKien || "CAP_NHAT_BO_SUNG"}
                                  options={ACTION_OPTIONS}
                                  onChange={(val) =>
                                    updateEditedField(it.id, {
                                      hanhDongDuKien: val,
                                      selectedForApply: val !== "BO_QUA",
                                    })
                                  }
                                />
                              </td>
                              <td className="p-2 min-w-[210px]">
                                {it.luuYTraSoat && (
                                  <div className="text-[11px] text-amber-700 leading-snug mb-1">
                                    {it.luuYTraSoat}
                                  </div>
                                )}
                                <Input
                                  size="small"
                                  disabled={rowLocked}
                                  placeholder="Ghi lý do nếu sửa..."
                                  value={ed.lyDoHieuChinh || ""}
                                  onChange={(e) =>
                                    updateEditedField(it.id, {
                                      lyDoHieuChinh: e.target.value,
                                    })
                                  }
                                />
                              </td>
                              <td className="p-2 text-center">
                                {renderStatusTag(it.trangThaiDoiSoat, REVIEW_STATUS_META)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <div className="flex flex-wrap justify-between gap-2 pt-2">
                    <Button onClick={() => navigate(`/vn/import/batch/${batch.id}/match`)}>
                      Quay lại
                    </Button>
                    <div className="flex flex-wrap gap-2">
                      <Button disabled={locked} onClick={handleSaveDraft}>
                        Lưu nháp
                      </Button>
                      <Button
                        type="primary"
                        icon={<Send size={14} />}
                        style={{ backgroundColor: "#009999" }}
                        disabled={locked}
                        onClick={handleSubmitForApproval}
                      >
                        Trình phê duyệt
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {activeStage === "approve" && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3 rounded-lg bg-slate-50 border text-xs">
                    <div>
                      <span className="text-slate-500">Người trình:</span>{" "}
                      <b>{batch.maNhanSuTrinh || batch.maNhanSuTao || "—"}</b>
                    </div>
                    <div>
                      <span className="text-slate-500">Tệp nguồn:</span>{" "}
                      <b>{batch.tenFileNguon || "—"}</b>
                    </div>
                    <div>
                      <span className="text-slate-500">Ngày tạo:</span>{" "}
                      <b>{batch.createdAt ? dayjs(batch.createdAt).format("DD/MM/YYYY HH:mm") : "—"}</b>
                    </div>
                  </div>

                  {!isApprover && (
                    <Alert
                      type="info"
                      showIcon
                      message="Lô này cần Quản lý hoặc Ban giám đốc phê duyệt để cập nhật vào hệ thống."
                    />
                  )}

                  {batch.lyDoTuChoi && (
                    <Alert
                      type="error"
                      showIcon
                      message={`Lý do từ chối trước đó: ${batch.lyDoTuChoi}`}
                    />
                  )}

                  <div className="overflow-x-auto max-h-[420px]">
                    <table className="w-full text-xs border-collapse">
                      <thead className="sticky top-0 bg-slate-100 z-10">
                        <tr className="border-b">
                          <th className="p-2 text-center">Dòng</th>
                          <th className="p-2 text-left">Số đơn</th>
                          <th className="p-2 text-left">Hồ sơ</th>
                          {isImp04 && <th className="p-2 text-left">Khách hàng / Mã HS / GUQ</th>}
                          <th className="p-2 text-left">Xử lý</th>
                          <th className="p-2 text-left">Giá trị cập nhật</th>
                          <th className="p-2 text-center">Trạng thái</th>
                        </tr>
                      </thead>
                      <tbody>
                        {items.map((it) => (
                          <tr key={it.id} className="border-b">
                            <td className="p-2 text-center">{it.dongSo}</td>
                            <td className="p-2 font-mono font-semibold">{it.soDon || "—"}</td>
                            <td className="p-2">{it.maDonDangKyMatched || (isImp04 ? "Tạo mới" : "Chưa khớp hồ sơ")}</td>
                            {isImp04 && <td className="p-2 min-w-[210px]">{renderResolutionSummary(it)}</td>}
                            <td className="p-2">{formatActionLabel(it.hanhDongDuKien)}</td>
                            <td className="p-2">
                              {it.normalizedPayloadJson?.[typeMeta.primaryDateKey] ||
                                it.normalizedPayloadJson?.soBang ||
                                it.normalizedPayloadJson?.tenNhanHieu ||
                                "—"}
                            </td>
                            <td className="p-2 text-center">
                              {renderStatusTag(it.trangThaiDoiSoat, REVIEW_STATUS_META)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="flex flex-wrap justify-between gap-2 pt-2">
                    <Button onClick={() => navigate("/vn/import/queue/pending")}>
                      Quay lại
                    </Button>
                    <Tooltip
                      title={
                        isApprover ? "" : "Chỉ Quản lý hoặc Admin có quyền phê duyệt"
                      }
                    >
                      <span className="flex gap-2">
                        <Button
                          danger
                          disabled={!isApprover || alreadyApplied}
                          onClick={() => setRejectModalOpen(true)}
                        >
                          Từ chối
                        </Button>
                        <Button
                          type="primary"
                          icon={<ShieldCheck size={15} />}
                          style={{ backgroundColor: "#009999" }}
                          disabled={!isApprover || alreadyApplied}
                          onClick={handleApproveAndApply}
                        >
                          Phê duyệt &amp; Cập nhật
                        </Button>
                      </span>
                    </Tooltip>
                  </div>
                </div>
              )}

              {activeStage === "result" && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div className="p-3 rounded-lg border bg-emerald-50 border-emerald-200">
                      <div className="text-xs text-emerald-700">Đã cập nhật</div>
                      <div className="text-xl font-bold text-emerald-700">
                        {batch.soBanGhiDaApDung ?? 0}
                      </div>
                    </div>
                    <div className="p-3 rounded-lg border bg-slate-50">
                      <div className="text-xs text-slate-500">Tổng dòng</div>
                      <div className="text-xl font-bold">{batch.tongSoBanGhi ?? items.length}</div>
                    </div>
                    <div className="p-3 rounded-lg border bg-amber-50 border-amber-200">
                      <div className="text-xs text-amber-700">Bỏ qua / Rà soát</div>
                      <div className="text-xl font-bold text-amber-700">
                        {batch.soBanGhiCanTraSoat ?? 0}
                      </div>
                    </div>
                    <div className="p-3 rounded-lg border bg-teal-50 border-teal-200">
                      <div className="text-xs text-teal-800">Mã lô / Giao dịch</div>
                      <div className="text-sm font-mono font-bold text-[#009999] mt-1">
                        {batch.commitCode || batch.maBatch}
                      </div>
                    </div>
                  </div>

                  {applySummary?.message && (
                    <Alert
                      type="success"
                      showIcon
                      message={applySummary.message}
                      description={
                        (applySummary.autoCreatedCustomersCount > 0 ||
                          applySummary.autoCreatedGUQsCount > 0) ? (
                          <span>
                            Đã tự tạo {applySummary.autoCreatedCustomersCount || 0} khách hàng mới và{" "}
                            {applySummary.autoCreatedGUQsCount || 0} giấy ủy quyền mới.
                          </span>
                        ) : null
                      }
                    />
                  )}

                  <div className="overflow-x-auto max-h-[420px]">
                    <table className="w-full text-xs border-collapse">
                      <thead className="sticky top-0 bg-slate-100">
                        <tr className="border-b">
                          <th className="p-2 text-center">Dòng</th>
                          <th className="p-2 text-left">Số đơn</th>
                          <th className="p-2 text-left">Hồ sơ hệ thống</th>
                          {isImp04 && <th className="p-2 text-left">Khách hàng / Mã HS / GUQ</th>}
                          <th className="p-2 text-center">Trạng thái</th>
                          <th className="p-2 text-left">Thời điểm ghi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {items.map((it) => {
                          const resItem = Array.isArray(applySummary?.results)
                            ? applySummary.results.find((r) => r.itemId === it.id)
                            : null;
                          const resolvedMatter =
                            resItem?.maHoSoVuViec ||
                            it.diffJson?.maHoSoVuViec?.after ||
                            it.currentDbSnapshotJson?.resolutionPreview?.proposedMaHoSoVuViec;
                          const resolvedKH =
                            resItem?.maKhachHang ||
                            it.currentDbSnapshotJson?.resolutionPreview?.matchedCustomer?.maKhachHang ||
                            it.currentDbSnapshotJson?.resolutionPreview?.proposedCustomer?.maKhachHang;
                          const resolvedGUQ =
                            resItem?.soGUQ ||
                            it.currentDbSnapshotJson?.resolutionPreview?.matchedGUQ?.soGUQ ||
                            it.currentDbSnapshotJson?.resolutionPreview?.proposedGUQ?.soGUQ;
                          return (
                            <tr key={it.id} className="border-b">
                              <td className="p-2 text-center">{it.dongSo}</td>
                              <td className="p-2 font-mono">{it.soDon || "—"}</td>
                              <td className="p-2">
                                {it.maDonDangKyMatched ? (
                                  <button
                                    type="button"
                                    onClick={() => navigate(`/applicationdetail/${it.maDonDangKyMatched}`)}
                                    className="text-[#009999] underline font-medium"
                                  >
                                    {it.maDonDangKyMatched}
                                  </button>
                                ) : (
                                  "—"
                                )}
                              </td>
                              {isImp04 && (
                                <td className="p-2 text-[11px] space-y-0.5">
                                  <div>KH: <b>{resolvedKH || "—"}</b> | HS: <b>{resolvedMatter || "—"}</b></div>
                                  <div className="text-slate-600">GUQ: {resolvedGUQ || "—"}</div>
                                </td>
                              )}
                              <td className="p-2 text-center">
                                {renderStatusTag(it.trangThaiDoiSoat, REVIEW_STATUS_META)}
                              </td>
                              <td className="p-2 text-slate-500">
                                {it.appliedAt ? dayjs(it.appliedAt).format("DD/MM/YYYY HH:mm") : "—"}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <div className="flex flex-wrap justify-between gap-2 pt-2">
                    <Button
                      icon={<FileDown size={14} />}
                      onClick={() =>
                        downloadCsvFile(
                          `KetQua_${batch.maBatch}.csv`,
                          ["Dòng", "Số đơn", "Hồ sơ", "Trạng thái", "Lưu ý"],
                          items.map((it) => [
                            it.dongSo,
                            it.soDon || "",
                            it.maDonDangKyMatched || "",
                            formatReviewStatusLabel(it.trangThaiDoiSoat),
                            it.luuYTraSoat || "",
                          ])
                        )
                      }
                    >
                      Tải kết quả
                    </Button>
                    <div className="flex gap-2">
                      <Button onClick={() => navigate("/vn/import/errors")}>Báo cáo lỗi</Button>
                      <Button
                        type="primary"
                        style={{ backgroundColor: "#009999" }}
                        onClick={() => navigate("/vn/import/history")}
                      >
                        Lịch sử Import
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </Spin>

        <Modal
          open={rejectModalOpen}
          title="Từ chối &amp; Trả về hiệu chỉnh"
          onCancel={() => setRejectModalOpen(false)}
          onOk={handleConfirmReject}
          okText="Xác nhận trả về"
          cancelText="Hủy"
          okButtonProps={{ danger: true }}
        >
          <Input.TextArea
            rows={3}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="Nhập lý do để nhân viên nhập liệu kiểm tra lại..."
          />
        </Modal>
      </div>
    </TraineeImportGuard>
  );
}

export default ImportBatchProcessPage;
