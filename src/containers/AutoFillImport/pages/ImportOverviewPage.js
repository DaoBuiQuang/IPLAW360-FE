import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import { Button, Spin } from "antd";
import { ArrowRight, FileDown, RefreshCw } from "lucide-react";
import callAPI from "../../../utils/api";
import { showError } from "../../../components/commom/Notification";
import { IMPORT_TYPES, downloadTemplateXlsx } from "../autoFillParser";
import {
  APPLIED_BATCH_STATUSES,
  BATCH_STATUS_META,
  PENDING_BATCH_STATUSES,
  REJECTED_BATCH_STATUSES,
  formatFriendlyImportError,
  renderStatusTag,
  resolveBatchNextRoute,
} from "../autoFillConstants";
import { ImportPageHeader, TraineeImportGuard } from "../components/ImportBatchStepper";

function ImportOverviewPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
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

  useEffect(() => {
    fetchBatches();
  }, [fetchBatches]);

  const metrics = useMemo(() => {
    const pendingBatches = batches.filter((b) => PENDING_BATCH_STATUSES.includes(b.trangThaiBatch)).length;
    const needReviewRows = batches.reduce((s, b) => s + Number(b.soBanGhiCanTraSoat || 0), 0);
    const appliedRows = batches
      .filter((b) => APPLIED_BATCH_STATUSES.includes(b.trangThaiBatch))
      .reduce((s, b) => s + Number(b.soBanGhiDaApDung || 0), 0);
    const rejectedOrErrorBatches = batches.filter((b) =>
      REJECTED_BATCH_STATUSES.includes(b.trangThaiBatch)
    ).length;
    return { pendingBatches, needReviewRows, appliedRows, rejectedOrErrorBatches };
  }, [batches]);

  return (
    <TraineeImportGuard>
      <div className="p-4 md:p-6 bg-slate-50 min-h-screen text-slate-800 text-left">
        <ImportPageHeader
          title="Tổng quan Quản lý nhập liệu"
          rightExtra={
            <Button size="small" icon={<RefreshCw size={13} />} onClick={fetchBatches}>
              Làm mới
            </Button>
          }
        />

        <Spin spinning={loading}>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
              <div className="text-xs text-slate-500">Chờ phê duyệt</div>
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
              <div className="text-xs text-rose-700">Bị từ chối / Lỗi</div>
              <div className="text-2xl font-bold text-rose-600 mt-1">{metrics.rejectedOrErrorBatches}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-4">
            {Object.values(IMPORT_TYPES).map((t) => (
              <div
                key={t.code}
                className="bg-white rounded-xl border border-slate-200 hover:border-[#009999] transition shadow-sm p-4 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-orange-50 text-orange-700 border border-orange-200">
                      {t.shortTitle}
                    </span>
                    <span className="text-xs text-slate-400">{t.targetCode}</span>
                  </div>
                  <h2 className="text-sm font-bold text-slate-800 mb-3">{t.title}</h2>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => downloadTemplateXlsx(t.code)}
                    className="text-xs text-slate-600 hover:text-[#009999] flex items-center gap-1"
                  >
                    <FileDown size={14} /> Tải mẫu
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(`/vn/import/upload/${t.code}`)}
                    className="px-3 py-1.5 rounded-lg bg-[#009999] hover:bg-[#007a7a] text-white text-xs font-semibold flex items-center gap-1"
                  >
                    Tạo lô <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="text-sm font-bold text-slate-800 m-0">Các lô nhập liệu gần đây</h3>
              <div className="flex flex-wrap gap-2">
                <Button size="small" onClick={() => navigate("/vn/import/queue/pending")}>
                  Chờ phê duyệt
                </Button>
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
                  <tr className="bg-slate-100 text-slate-700 border-b">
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
                        <td className="p-2.5">{b.nguonDuLieu}</td>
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
                          <button
                            type="button"
                            onClick={() => navigate(resolveBatchNextRoute(b))}
                            className="px-2.5 py-1 rounded border border-[#009999] text-[#009999] hover:bg-teal-50 text-xs font-medium"
                          >
                            Mở
                          </button>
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
