import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import dayjs from "dayjs";
import { Button, Spin } from "antd";
import { Eye, RefreshCw, RotateCcw } from "lucide-react";
import callAPI from "../../../utils/api";
import { showError, showInfo } from "../../../components/commom/Notification";
import {
  BATCH_STATUS_META,
  PENDING_BATCH_STATUSES,
  REJECTED_BATCH_STATUSES,
  formatFriendlyImportError,
  formatSourceLabel,
  renderStatusTag,
} from "../autoFillConstants";
import { fetchAutoFillSettings } from "../autoFillSettingsService";
import { ImportPageHeader, TraineeImportGuard } from "../components/ImportBatchStepper";
import DeleteBatchButton from "../components/DeleteBatchButton";

function ImportQueuePage() {
  const { tab } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const autoFillSettings = useSelector((state) => state.ui?.autoFillSettings || {});
  const isRejectedView = tab === "rejected";

  const [loading, setLoading] = useState(false);
  const [batches, setBatches] = useState([]);

  useEffect(() => {
    if (!autoFillSettings.loaded) {
      fetchAutoFillSettings(dispatch);
    }
  }, [dispatch, autoFillSettings.loaded]);

  useEffect(() => {
    if (autoFillSettings.loaded && !autoFillSettings.requireApproval) {
      navigate("/vn/import/overview", { replace: true });
    }
  }, [autoFillSettings.loaded, autoFillSettings.requireApproval, navigate]);

  const fetchBatches = useCallback(async () => {
    if (!autoFillSettings.loaded || !autoFillSettings.requireApproval) return;
    setLoading(true);
    try {
      const res = await callAPI({
        method: "get",
        endpoint: "/autofill/batches",
        params: { pageIndex: 1, pageSize: 50 },
      });
      setBatches(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      showError("Không tải được danh sách hàng đợi", formatFriendlyImportError(err));
    } finally {
      setLoading(false);
    }
  }, [autoFillSettings.loaded, autoFillSettings.requireApproval]);

  useEffect(() => {
    fetchBatches();
  }, [fetchBatches]);

  const filtered = useMemo(() => {
    const allowed = isRejectedView ? REJECTED_BATCH_STATUSES : PENDING_BATCH_STATUSES;
    return batches.filter((b) => allowed.includes(b.trangThaiBatch));
  }, [batches, isRejectedView]);

  const handleRevise = async (batchId) => {
    setLoading(true);
    try {
      try {
        await callAPI({ method: "post", endpoint: `/autofill/batches/${batchId}/revise`, data: {} });
      } catch (err) {
        if (err?.response?.status !== 404) throw err;
      }
      showInfo("Đã mở lại lô để hiệu chỉnh");
      navigate(`/vn/import/batch/${batchId}/review`);
    } catch (err) {
      showError("Không mở hiệu chỉnh được", formatFriendlyImportError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <TraineeImportGuard>
      <div className="p-4 md:p-6 bg-slate-50 min-h-screen text-slate-800 text-left">
        <ImportPageHeader
          title={isRejectedView ? "Danh sách lô bị từ chối" : "Danh sách lô chờ phê duyệt"}
          rightExtra={
            <div className="flex gap-2">
              <Button
                size="small"
                type={!isRejectedView ? "primary" : "default"}
                style={!isRejectedView ? { backgroundColor: "#009999" } : undefined}
                onClick={() => navigate("/vn/import/queue/pending")}
              >
                Chờ phê duyệt
              </Button>
              <Button
                size="small"
                type={isRejectedView ? "primary" : "default"}
                danger={isRejectedView}
                onClick={() => navigate("/vn/import/queue/rejected")}
              >
                Bị từ chối
              </Button>
              <Button size="small" icon={<RefreshCw size={13} />} onClick={fetchBatches} />
            </div>
          }
        />

        <Spin spinning={loading}>
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-[#009999] text-white border-b">
                  <th className="p-2.5 text-left">Mã lô</th>
                  <th className="p-2.5 text-left">Nguồn / Tệp</th>
                  <th className="p-2.5 text-center">Lần sửa</th>
                  <th className="p-2.5 text-left">Người nộp</th>
                  <th className="p-2.5 text-center">Số dòng</th>
                  <th className="p-2.5 text-center">Trạng thái</th>
                  <th className="p-2.5 text-left">Lý do trả về</th>
                  <th className="p-2.5 text-left">Thời gian</th>
                  <th className="p-2.5 text-center">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="p-6 text-center text-slate-400">
                      Không có lô nào.
                    </td>
                  </tr>
                ) : (
                  filtered.map((b) => (
                    <tr key={b.id} className="border-b hover:bg-slate-50">
                      <td className="p-2.5 font-mono font-semibold text-[#009999]">{b.maBatch}</td>
                      <td className="p-2.5">
                        <div>{formatSourceLabel(b.nguonDuLieu)}</div>
                        <div className="text-[11px] text-slate-500">{b.tenFileNguon || "—"}</div>
                      </td>
                      <td className="p-2.5 text-center">Lần {b.revision || 1}</td>
                      <td className="p-2.5">{b.maNhanSuTrinh || b.maNhanSuTao || "—"}</td>
                      <td className="p-2.5 text-center">{b.tongSoBanGhi ?? 0}</td>
                      <td className="p-2.5 text-center">
                        {renderStatusTag(b.trangThaiBatch, BATCH_STATUS_META)}
                      </td>
                      <td className="p-2.5 text-rose-600">{b.lyDoTuChoi || "—"}</td>
                      <td className="p-2.5 text-slate-500">
                        {b.createdAt ? dayjs(b.createdAt).format("DD/MM/YYYY HH:mm") : "—"}
                      </td>
                      <td className="p-2.5 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <Button
                            size="small"
                            icon={<Eye size={13} />}
                            onClick={() => navigate(`/vn/import/batch/${b.id}/approve`)}
                          >
                            Xem duyệt
                          </Button>
                          {["BI_TU_CHOI", "CHO_RA_SOAT", "CHO_DOI_SOAT", "CHO_DUYET"].includes(
                            b.trangThaiBatch
                          ) && (
                              <Button
                                size="small"
                                icon={<RotateCcw size={13} />}
                                onClick={() => handleRevise(b.id)}
                              >
                                Sửa lại
                              </Button>
                            )}
                          <DeleteBatchButton batch={b} onDeleted={fetchBatches} />
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Spin>
      </div>
    </TraineeImportGuard>
  );
}

export default ImportQueuePage;
