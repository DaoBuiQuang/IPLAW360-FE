import React, { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";
import dayjs from "dayjs";
import { Alert, Button, Dropdown, Input, Pagination, Select, Spin, Tag } from "antd";
import { ChevronDown, FileDown, FolderOpen, RefreshCw, Search, UploadCloud } from "lucide-react";
import {
  BATCH_STATUS_META,
  formatFriendlyImportError,
  renderStatusTag,
} from "../../AutoFillImport/autoFillConstants";
import { fetchAutoFillSettings } from "../../AutoFillImport/autoFillSettingsService";
import { ImportPageHeader, TraineeImportGuard } from "../../AutoFillImport/components/ImportBatchStepper";
import DeleteBatchButton from "../../AutoFillImport/components/DeleteBatchButton";
import {
  SYSTEM_ENTITY_META,
  downloadSystemImportTemplate,
  fetchSystemImportBatches,
  resolveSystemBatchNextRoute,
} from "../systemImportConfig";

const STATUS_FILTER_OPTIONS = [
  { value: "", label: "Tất cả trạng thái" },
  { value: "CHO_DOI_SOAT", label: "Đang hiệu chỉnh" },
  { value: "CHO_PHE_DUYET", label: "Chờ phê duyệt" },
  { value: "BI_TU_CHOI", label: "Bị từ chối" },
  { value: "DA_AP_DUNG", label: "Đã cập nhật hệ thống" },
  { value: "LOI", label: "Lỗi xử lý" },
];

const TYPE_TABS = [
  { key: "", label: "Tất cả" },
  { key: "DOI_TAC", label: "Đối tác" },
  { key: "KHACH_HANG", label: "Khách hàng" },
];

function SystemImportOverviewPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const requireApproval = useSelector((state) => Boolean(state.ui?.autoFillSettings?.requireApproval));
  const pendingSystemCount = useSelector((state) =>
    Number(state.ui?.autoFillSettings?.pendingSystemApprovalCount || 0)
  );

  const [entityFilter, setEntityFilter] = useState(searchParams.get("type") || "");
  const [statusFilter, setStatusFilter] = useState(searchParams.get("status") || "");
  const [searchInput, setSearchInput] = useState("");
  const [searchText, setSearchText] = useState("");
  const [pageIndex, setPageIndex] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [rows, setRows] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [loading, setLoading] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const qpStatus = searchParams.get("status");
    const qpType = searchParams.get("type");
    if (qpStatus !== null) setStatusFilter(qpStatus);
    if (qpType !== null) setEntityFilter(qpType);
  }, [searchParams]);

  const loadBatches = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");
    setUnavailable(false);
    try {
      const res = await fetchSystemImportBatches({
        loaiDoiTuong: entityFilter,
        trangThaiBatch: statusFilter,
        searchText,
        pageIndex,
        pageSize,
      });
      setRows(Array.isArray(res?.data) ? res.data : []);
      setTotalItems(Number(res?.pagination?.totalItems || 0));
    } catch (err) {
      if (err?.response?.status === 404) {
        setUnavailable(true);
      } else {
        setErrorMsg(formatFriendlyImportError(err, "Không tải được danh sách lô nhập dữ liệu."));
      }
      setRows([]);
      setTotalItems(0);
    } finally {
      setLoading(false);
    }
  }, [entityFilter, statusFilter, searchText, pageIndex, pageSize]);

  useEffect(() => {
    loadBatches();
  }, [loadBatches]);

  const handleSelectTypeTab = (nextType) => {
    setEntityFilter(nextType);
    setPageIndex(1);
    const nextParams = new URLSearchParams(searchParams);
    if (nextType) nextParams.set("type", nextType);
    else nextParams.delete("type");
    setSearchParams(nextParams, { replace: true });
  };

  const handleStatusChange = (val) => {
    const nextVal = val || "";
    setStatusFilter(nextVal);
    setPageIndex(1);
    const nextParams = new URLSearchParams(searchParams);
    if (nextVal) nextParams.set("status", nextVal);
    else nextParams.delete("status");
    setSearchParams(nextParams, { replace: true });
  };

  const handleSearch = () => {
    setPageIndex(1);
    setSearchText(searchInput.trim());
  };

  const templateMenuItems = [
    {
      key: "DOI_TAC",
      label: "Tệp mẫu Đối tác (.xlsx)",
      onClick: () => downloadSystemImportTemplate("DOI_TAC"),
    },
    {
      key: "KHACH_HANG",
      label: "Tệp mẫu Khách hàng (.xlsx)",
      onClick: () => downloadSystemImportTemplate("KHACH_HANG"),
    },
  ];

  return (
    <TraineeImportGuard>
      <div className="p-4 md:p-6 bg-slate-50 min-h-screen text-slate-800 text-left">
        <ImportPageHeader
          title="Nhập dữ liệu Hệ thống"
          activeStep={0}
          basePath="/system/import"
          pendingPath="/system/import?status=CHO_PHE_DUYET"
          rightExtra={
            <>
              <Dropdown menu={{ items: templateMenuItems }} trigger={["click"]}>
                <Button icon={<FileDown size={14} />}>
                  Tải tệp mẫu <ChevronDown size={13} className="inline ml-1" />
                </Button>
              </Dropdown>
              <Button
                type="primary"
                style={{ backgroundColor: "#009999" }}
                icon={<UploadCloud size={14} />}
                onClick={() => navigate("/system/import/upload/DOI_TAC")}
              >
                Nhập Đối tác
              </Button>
              <Button
                type="primary"
                style={{ backgroundColor: "#0f766e" }}
                icon={<UploadCloud size={14} />}
                onClick={() => navigate("/system/import/upload/KHACH_HANG")}
              >
                Nhập Khách hàng
              </Button>
            </>
          }
        />

        <Alert
          type="info"
          showIcon
          className="mb-4"
          message="Nên nhập Đối tác trước khi nhập Khách hàng để hệ thống tự khớp đối tác."
        />

        {unavailable ? (
          <Alert
            type="warning"
            showIcon
            message="Tính năng nhập Excel Hệ thống chưa sẵn sàng"
            description="Vui lòng liên hệ quản trị viên hoặc tiếp tục thao tác tại danh sách thường."
            action={
              <div className="flex gap-2">
                <Button size="small" onClick={() => navigate("/partnerlist")}>
                  Danh sách Đối tác
                </Button>
                <Button size="small" onClick={() => navigate("/customerlist")}>
                  Danh sách Khách hàng
                </Button>
              </div>
            }
          />
        ) : (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
              <div className="flex flex-wrap items-center gap-1.5">
                {TYPE_TABS.map((tab) => (
                  <Button
                    key={tab.key || "ALL"}
                    size="small"
                    type={entityFilter === tab.key ? "primary" : "default"}
                    style={entityFilter === tab.key ? { backgroundColor: "#009999" } : undefined}
                    onClick={() => handleSelectTypeTab(tab.key)}
                  >
                    {tab.label}
                  </Button>
                ))}
                {requireApproval && pendingSystemCount > 0 && (
                  <Button
                    size="small"
                    className="border-amber-300 text-amber-700 bg-amber-50"
                    onClick={() => handleStatusChange("CHO_PHE_DUYET")}
                  >
                    Chờ phê duyệt ({pendingSystemCount})
                  </Button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Select
                  size="small"
                  style={{ width: 175 }}
                  value={statusFilter}
                  onChange={handleStatusChange}
                  options={STATUS_FILTER_OPTIONS}
                />
                <Input
                  size="small"
                  allowClear
                  style={{ width: 220 }}
                  prefix={<Search size={13} className="text-slate-400" />}
                  placeholder="Tìm mã lô, tên tệp..."
                  value={searchInput}
                  onChange={(e) => {
                    setSearchInput(e.target.value);
                    if (!e.target.value) {
                      setPageIndex(1);
                      setSearchText("");
                    }
                  }}
                  onPressEnter={handleSearch}
                />
                <Button size="small" icon={<RefreshCw size={13} />} onClick={loadBatches}>
                  Làm mới
                </Button>
              </div>
            </div>

            {errorMsg && <Alert type="error" showIcon message={errorMsg} />}

            <Spin spinning={loading}>
              <div className="overflow-x-auto border rounded-lg">
                <table className="w-full text-xs border-collapse">
                  <thead className="bg-slate-100 text-slate-700">
                    <tr className="border-b">
                      <th className="p-2.5 text-left min-w-[155px]">Mã lô</th>
                      <th className="p-2.5 text-center w-[105px]">Loại dữ liệu</th>
                      <th className="p-2.5 text-left min-w-[200px]">Tệp nguồn</th>
                      <th className="p-2.5 text-center w-[64px]">Tổng</th>
                      <th className="p-2.5 text-center w-[64px]">Hợp lệ</th>
                      <th className="p-2.5 text-center w-[72px]">Cần rà</th>
                      <th className="p-2.5 text-center w-[56px]">Lỗi</th>
                      <th className="p-2.5 text-center w-[68px]">Đã lưu</th>
                      <th className="p-2.5 text-center min-w-[140px]">Trạng thái</th>
                      <th className="p-2.5 text-left min-w-[140px]">Người tạo / Ngày</th>
                      <th className="p-2.5 text-center min-w-[140px]">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.length === 0 ? (
                      <tr>
                        <td colSpan={11} className="p-8 text-center text-slate-400">
                          Chưa có lô nhập dữ liệu nào. Bấm “Nhập Đối tác” hoặc “Nhập Khách hàng” để bắt đầu.
                        </td>
                      </tr>
                    ) : (
                      rows.map((batch) => {
                        const meta = SYSTEM_ENTITY_META[batch.loaiDoiTuong] || {
                          shortLabel: batch.loaiDoiTuong || "—",
                          tagColor: "default",
                        };
                        return (
                          <tr key={batch.id} className="border-b hover:bg-slate-50">
                            <td className="p-2.5 font-mono font-semibold text-[#009999]">
                              {batch.maBatch}
                            </td>
                            <td className="p-2.5 text-center">
                              <Tag color={meta.tagColor} className="m-0">
                                {meta.shortLabel}
                              </Tag>
                            </td>
                            <td className="p-2.5">
                              <div className="font-medium text-slate-800 break-words">
                                {batch.tenFileNguon}
                              </div>
                              {batch.ghiChu && (
                                <div className="text-[11px] text-slate-400 truncate max-w-[260px]" title={batch.ghiChu}>
                                  {batch.ghiChu}
                                </div>
                              )}
                            </td>
                            <td className="p-2.5 text-center font-medium">{batch.tongSoBanGhi ?? 0}</td>
                            <td className="p-2.5 text-center text-emerald-700 font-medium">
                              {batch.soBanGhiHopLe ?? 0}
                            </td>
                            <td className="p-2.5 text-center text-amber-700 font-medium">
                              {batch.soBanGhiCanTraSoat ?? 0}
                            </td>
                            <td className="p-2.5 text-center text-red-600 font-medium">
                              {batch.soBanGhiLoi ?? 0}
                            </td>
                            <td className="p-2.5 text-center text-[#009999] font-semibold">
                              {batch.soBanGhiDaApDung ?? 0}
                            </td>
                            <td className="p-2.5 text-center">
                              {renderStatusTag(batch.trangThaiBatch, BATCH_STATUS_META)}
                            </td>
                            <td className="p-2.5 text-[11px] text-slate-600">
                              <div>{batch.maNhanSuTao || "—"}</div>
                              <div className="text-slate-400">
                                {batch.createdAt ? dayjs(batch.createdAt).format("DD/MM/YYYY HH:mm") : "—"}
                              </div>
                            </td>
                            <td className="p-2.5 text-center">
                              <div className="flex items-center justify-center gap-1.5">
                                <Button
                                  size="small"
                                  icon={<FolderOpen size={13} />}
                                  onClick={() => navigate(resolveSystemBatchNextRoute(batch, requireApproval))}
                                >
                                  Mở
                                </Button>
                                <DeleteBatchButton
                                  batch={batch}
                                  endpointPrefix="/system-import/batches"
                                  onDeleted={() => {
                                    loadBatches();
                                    fetchAutoFillSettings(dispatch);
                                  }}
                                />
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </Spin>

            {totalItems > 0 && (
              <div className="flex justify-end pt-2">
                <Pagination
                  size="small"
                  current={pageIndex}
                  pageSize={pageSize}
                  total={totalItems}
                  showSizeChanger
                  pageSizeOptions={["10", "20", "50"]}
                  showTotal={(total) => `Tổng ${total} lô`}
                  onChange={(p, s) => {
                    setPageIndex(p);
                    setPageSize(s);
                  }}
                />
              </div>
            )}
          </div>
        )}
      </div>
    </TraineeImportGuard>
  );
}

export default SystemImportOverviewPage;
