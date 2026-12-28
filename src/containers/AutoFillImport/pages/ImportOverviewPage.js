import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import Swal from "sweetalert2";
import { Button, Spin, Switch, Tag } from "antd";
import { RefreshCw, UploadCloud } from "lucide-react";
import callAPI from "../../../utils/api";
import { isAdminRole } from "../../../features/accountRoles";
import { showError, showSuccess } from "../../../components/commom/Notification";
import {
  APPLIED_BATCH_STATUSES,
  BATCH_STATUS_META,
  DIRECT_ERROR_BATCH_STATUSES,
  DIRECT_IN_PROGRESS_BATCH_STATUSES,
  PENDING_BATCH_STATUSES,
  REJECTED_BATCH_STATUSES,
  formatFriendlyImportError,
  formatSourceLabel,
  renderStatusTag,
  resolveBatchNextRoute,
} from "../autoFillConstants";
import { fetchAutoFillSettings, updateAutoFillSettings } from "../autoFillSettingsService";
import { ImportPageHeader, TraineeImportGuard } from "../components/ImportBatchStepper";
import DeleteBatchButton from "../components/DeleteBatchButton";

function ImportOverviewPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const auth = useSelector((state) => state.auth || {});
  const autoFillSettings = useSelector((state) => state.ui?.autoFillSettings || {});
  const isAdmin = isAdminRole(auth.role);
  const requireApproval = Boolean(autoFillSettings.requireApproval);

  const [loading, setLoading] = useState(false);
  const [togglingApproval, setTogglingApproval] = useState(false);
  const [batches, setBatches] = useState([]);

  const fetchBatches = useCallback(async () => {
    setLoading(true);
    try {
      const res = await callAPI({
        method: "get",
        endpoint: "/autofill/batches",
        params: { pageIndex: 1, pageSize: 50 },
      });
      setBatches(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      showError("Không tải được danh sách lô", formatFriendlyImportError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  const handleRefresh = useCallback(() => {
    fetchBatches();
    fetchAutoFillSettings(dispatch);
  }, [fetchBatches, dispatch]);

  useEffect(() => {
    fetchBatches();
    fetchAutoFillSettings(dispatch);
  }, [fetchBatches, dispatch]);

  const handleToggleApproval = async (nextChecked) => {
    if (!isAdmin || !autoFillSettings.supported) return;
    if (!nextChecked) {
      const localPending = batches.filter((b) => b.trangThaiBatch === "CHO_PHE_DUYET").length;
      const pendingCount = Math.max(Number(autoFillSettings.pendingApprovalCount || 0), localPending);
      if (pendingCount > 0) {
        const result = await Swal.fire({
          icon: "warning",
          title: "Xác nhận tắt bước phê duyệt",
          text: `Hiện còn ${pendingCount} lô đang chờ phê duyệt. Bạn vẫn muốn tắt bước duyệt?`,
          showCancelButton: true,
          confirmButtonText: "Vẫn tắt",
          cancelButtonText: "Hủy",
          confirmButtonColor: "#009999",
        });
        if (!result.isConfirmed) return;
      }
    }

    setTogglingApproval(true);
    try {
      await updateAutoFillSettings(dispatch, nextChecked);
      showSuccess(
        nextChecked ? "Đã bật bước phê duyệt" : "Đã tạm tắt bước phê duyệt",
        nextChecked
          ? "Nhân sự cần trình Quản lý duyệt trước khi ghi dữ liệu."
          : "Nhân sự hiệu chỉnh xong sẽ tự động nhập thẳng vào hệ thống."
      );
    } catch (err) {
      showError("Không cập nhật được cài đặt", formatFriendlyImportError(err));
    } finally {
      setTogglingApproval(false);
    }
  };

  const metrics = useMemo(() => {
    const inProgressStatuses = requireApproval
      ? PENDING_BATCH_STATUSES
      : DIRECT_IN_PROGRESS_BATCH_STATUSES;
    const errorStatuses = requireApproval ? REJECTED_BATCH_STATUSES : DIRECT_ERROR_BATCH_STATUSES;

    const pendingBatches = batches.filter((b) => inProgressStatuses.includes(b.trangThaiBatch)).length;
    const needReviewRows = batches.reduce((s, b) => s + Number(b.soBanGhiCanTraSoat || 0), 0);
    const appliedRows = batches
      .filter((b) => APPLIED_BATCH_STATUSES.includes(b.trangThaiBatch))
      .reduce((s, b) => s + Number(b.soBanGhiDaApDung || 0), 0);
    const rejectedOrErrorBatches = batches.filter((b) =>
      errorStatuses.includes(b.trangThaiBatch)
    ).length;
    return { pendingBatches, needReviewRows, appliedRows, rejectedOrErrorBatches };
  }, [batches, requireApproval]);

  return (
    <TraineeImportGuard>
      <div className="p-4 md:p-6 bg-slate-50 min-h-screen text-slate-800 text-left">
        <ImportPageHeader
          title="Tổng quan Quản lý nhập liệu"
          rightExtra={
            <div className="flex items-center gap-2">
              <Button size="small" icon={<RefreshCw size={13} />} onClick={handleRefresh}>
                Làm mới
              </Button>
              <Button
                size="small"
                type="primary"
                icon={<UploadCloud size={14} />}
                style={{ backgroundColor: "#009999" }}
                onClick={() => navigate("/vn/import/upload")}
              >
                Tải tệp nhập liệu
              </Button>
            </div>
          }
        />

        {isAdmin && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm px-4 py-3 mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-slate-800">
                  Phê duyệt trước khi nhập liệu
                </span>
                <Tag color={requireApproval ? "green" : "cyan"} className="m-0">
                  {requireApproval ? "Đang bật" : "Đang tắt"}
                </Tag>
                {autoFillSettings.supported === false && (
                  <Tag color="warning" className="m-0">
                    Chưa hỗ trợ trên máy chủ
                  </Tag>
                )}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                {requireApproval
                  ? "Nhân sự cần trình Quản lý phê duyệt trước khi dữ liệu được ghi vào hệ thống."
                  : "Nhân sự hiệu chỉnh xong sẽ tự động nhập thẳng vào hệ thống và báo kết quả."}
              </div>
            </div>
            <Switch
              checked={requireApproval}
              loading={togglingApproval}
              disabled={autoFillSettings.supported === false}
              checkedChildren="Bật"
              unCheckedChildren="Tắt"
              onChange={handleToggleApproval}
            />
          </div>
        )}

        <Spin spinning={loading}>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
              <div className="text-xs text-slate-500">
                {requireApproval ? "Chờ phê duyệt" : "Đang hiệu chỉnh"}
              </div>
              <div className="text-2xl font-bold text-[#009999] mt-1">{metrics.pendingBatches}</div>
            </div>
            <div className="bg-white rounded-xl border border-amber-200 p-4 shadow-sm">
              <div className="text-xs text-amber-700">Dòng cần rà soát</div>
              <div className="text-2xl font-bold text-amber-600 mt-1">{metrics.needReviewRows}</div>
            </div>
            <div className="bg-white rounded-xl border border-emerald-200 p-4 shadow-sm">
              <div className="text-xs text-emerald-700">Đã cập nhật hệ thống</div>
              <div className="text-2xl font-bold text-emerald-600 mt-1">{metrics.appliedRows}</div>
            </div>
            <div className="bg-white rounded-xl border border-rose-200 p-4 shadow-sm">
              <div className="text-xs text-rose-700">
                {requireApproval ? "Bị từ chối / Lỗi" : "Lô có lỗi"}
              </div>
              <div className="text-2xl font-bold text-rose-600 mt-1">{metrics.rejectedOrErrorBatches}</div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-sm font-bold text-slate-800">Nhập liệu một cửa tự động</div>
              <div className="text-xs text-slate-500 mt-0.5">
                Tải lên tệp Công báo A, Công báo B, Công văn Cục SHTT hoặc Đơn nhãn hiệu cũ — hệ thống tự nhận diện loại dữ liệu.
              </div>
            </div>
            <Button
              type="primary"
              icon={<UploadCloud size={15} />}
              style={{ backgroundColor: "#009999" }}
              onClick={() => navigate("/vn/import/upload")}
            >
              Tải tệp nhập liệu
            </Button>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="text-sm font-bold text-slate-800 m-0">Các lô nhập liệu gần đây</h3>
              <div className="flex flex-wrap gap-2">
                {requireApproval && (
                  <Button size="small" onClick={() => navigate("/vn/import/queue/pending")}>
                    Chờ phê duyệt
                  </Button>
                )}
                <Button size="small" onClick={() => navigate("/vn/import/history")}>
                  Lịch sử Import
                </Button>
                <Button size="small" onClick={() => navigate("/vn/import/errors")}>
                  Báo cáo lỗi
                </Button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-[#009999] text-white border-b">
                    <th className="p-2.5 text-left">Mã lô</th>
                    <th className="p-2.5 text-left">Nguồn</th>
                    <th className="p-2.5 text-left">Tên tệp</th>
                    <th className="p-2.5 text-center">Tổng dòng</th>
                    <th className="p-2.5 text-center">Cần rà soát</th>
                    <th className="p-2.5 text-center">Đã ghi</th>
                    <th className="p-2.5 text-center">Trạng thái</th>
                    <th className="p-2.5 text-left">Thời gian</th>
                    <th className="p-2.5 text-center">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {batches.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="p-6 text-center text-slate-400">
                        Chưa có lô nhập liệu nào.
                      </td>
                    </tr>
                  ) : (
                    batches.slice(0, 15).map((b) => (
                      <tr key={b.id} className="border-b hover:bg-slate-50">
                        <td className="p-2.5 font-mono font-semibold text-[#009999]">{b.maBatch}</td>
                        <td className="p-2.5">{formatSourceLabel(b.nguonDuLieu)}</td>
                        <td className="p-2.5 max-w-[220px] truncate" title={b.tenFileNguon}>
                          {b.tenFileNguon || "—"}
                        </td>
                        <td className="p-2.5 text-center">{b.tongSoBanGhi ?? 0}</td>
                        <td className="p-2.5 text-center text-amber-600 font-semibold">
                          {b.soBanGhiCanTraSoat ?? 0}
                        </td>
                        <td className="p-2.5 text-center text-emerald-600 font-semibold">
                          {b.soBanGhiDaApDung ?? 0}
                        </td>
                        <td className="p-2.5 text-center">
                          {renderStatusTag(b.trangThaiBatch, BATCH_STATUS_META)}
                        </td>
                        <td className="p-2.5 text-slate-500">
                          {b.createdAt ? dayjs(b.createdAt).format("DD/MM/YYYY HH:mm") : "—"}
                        </td>
                        <td className="p-2.5 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => navigate(resolveBatchNextRoute(b, requireApproval))}
                            className="px-2.5 py-1 rounded border border-[#009999] text-[#009999] hover:bg-teal-50 text-xs font-medium"
                          >
                            Mở
                          </button>
                          <DeleteBatchButton batch={b} onDeleted={fetchBatches} />
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </Spin>
      </div>
    </TraineeImportGuard>
  );
}

export default ImportOverviewPage;
