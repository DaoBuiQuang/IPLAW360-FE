import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Select, Spin } from "antd";
import { FileDown } from "lucide-react";
import callAPI from "../../../utils/api";
import { showError } from "../../../components/commom/Notification";
import { downloadCsvFile } from "../autoFillParser";
import {
  REVIEW_STATUS_META,
  formatFriendlyImportError,
  formatReviewStatusLabel,
  formatSourceLabel,
  renderStatusTag,
} from "../autoFillConstants";
import { ImportPageHeader, TraineeImportGuard } from "../components/ImportBatchStepper";

const isImageErr = (it) => /không tải được ảnh/i.test(String(it?.luuYTraSoat || ""));

function ImportErrorReportPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [batches, setBatches] = useState([]);
  const [selectedBatchId, setSelectedBatchId] = useState(null);
  const [items, setItems] = useState([]);

  const fetchBatches = useCallback(async () => {
    setLoading(true);
    try {
      const res = await callAPI({
        method: "get",
        endpoint: "/autofill/batches",
        params: { pageIndex: 1, pageSize: 50 },
      });
      const list = Array.isArray(res?.data) ? res.data : [];
      setBatches(list);
      const firstIssue =
        list.find((b) => Number(b.soBanGhiCanTraSoat || 0) > 0 || Number(b.soBanGhiLoi || 0) > 0) ||
        list[0];
      if (firstIssue?.id) setSelectedBatchId(firstIssue.id);
    } catch (err) {
      showError("Không tải được danh sách lô", formatFriendlyImportError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBatches();
  }, [fetchBatches]);

  useEffect(() => {
    if (!selectedBatchId) {
      setItems([]);
      return;
    }
    setLoading(true);
    callAPI({ method: "get", endpoint: `/autofill/batches/${selectedBatchId}` })
      .then((detail) => setItems(Array.isArray(detail?.items) ? detail.items : []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [selectedBatchId]);

  const errorRows = useMemo(
    () =>
      items.filter(
        (it) =>
          it.trangThaiDoiSoat === "CAN_TRA_SOAT" ||
          it.trangThaiDoiSoat === "LOI" ||
          it.hanhDongDuKien === "BO_QUA" ||
          isImageErr(it)
      ),
    [items]
  );

  const selectedBatch = batches.find((b) => b.id === selectedBatchId);

  return (
    <TraineeImportGuard>
      <div className="p-4 md:p-6 bg-slate-50 min-h-screen text-slate-800 text-left">
        <ImportPageHeader title="Báo cáo lỗi &amp; Dữ liệu cần rà soát" />

        <Spin spinning={loading}>
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-700">Chọn lô:</span>
                <Select
                  style={{ minWidth: 300 }}
                  placeholder="Chọn một lô..."
                  value={selectedBatchId || undefined}
                  onChange={setSelectedBatchId}
                  options={batches.map((b) => ({
                    value: b.id,
                    label: `${b.maBatch} (${formatSourceLabel(b.nguonDuLieu)} • Cần rà soát: ${b.soBanGhiCanTraSoat || 0})`,
                  }))}
                />
              </div>

              <div className="flex gap-2">
                {selectedBatchId && (
                  <Button onClick={() => navigate(`/vn/import/batch/${selectedBatchId}/review`)}>
                    Mở hiệu chỉnh
                  </Button>
                )}
                <Button
                  icon={<FileDown size={14} />}
                  disabled={errorRows.length === 0}
                  onClick={() =>
                    downloadCsvFile(
                      `BaoCaoLoi_${selectedBatch?.maBatch || "autofill"}.csv`,
                      ["Dòng số", "Số đơn", "Trạng thái", "Chi tiết"],
                      errorRows.map((it) => [
                        it.dongSo,
                        it.soDon || "",
                        formatReviewStatusLabel(it.trangThaiDoiSoat),
                        it.luuYTraSoat || "Cần rà soát thủ công",
                      ])
                    )
                  }
                >
                  Xuất lỗi
                </Button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100 border-b text-slate-700">
                    <th className="p-2.5 text-center">Dòng</th>
                    <th className="p-2.5 text-left">Số đơn</th>
                    <th className="p-2.5 text-center">Trạng thái</th>
                    <th className="p-2.5 text-left">Chi tiết lỗi / Lưu ý</th>
                    <th className="p-2.5 text-left">Hướng xử lý</th>
                  </tr>
                </thead>
                <tbody>
                  {errorRows.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-6 text-center text-slate-400">
                        Không có dòng nào cần rà soát trong lô này.
                      </td>
                    </tr>
                  ) : (
                    errorRows.map((it) => (
                      <tr key={it.id} className="border-b hover:bg-slate-50">
                        <td className="p-2.5 text-center">{it.dongSo}</td>
                        <td className="p-2.5 font-mono">{it.soDon || "—"}</td>
                        <td className="p-2.5 text-center">
                          {renderStatusTag(it.trangThaiDoiSoat, REVIEW_STATUS_META)}
                        </td>
                        <td className="p-2.5 text-amber-700">
                          {it.luuYTraSoat || "Chưa khớp hồ sơ hoặc bỏ qua"}
                        </td>
                        <td className="p-2.5 text-slate-600">
                          {isImageErr(it) && it.maDonDangKyMatched ? (
                            <button
                              type="button"
                              onClick={() => navigate(`/applicationdetail/${it.maDonDangKyMatched}`)}
                              className="text-[#009999] underline font-medium bg-transparent border-0 p-0 cursor-pointer"
                            >
                              Mở hồ sơ để bổ sung ảnh
                            </button>
                          ) : it.maDonDangKyMatched ? (
                            "Kiểm tra lại ngày/thông tin ở màn Hiệu chỉnh."
                          ) : (
                            "Kiểm tra lại số đơn trên hệ thống Cục SHTT hoặc chọn Tạo mới."
                          )}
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

export default ImportErrorReportPage;
