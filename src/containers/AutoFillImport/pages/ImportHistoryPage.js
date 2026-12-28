import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import { Button, Input, Modal, Select, Spin } from "antd";
import { FileDown, History, Search } from "lucide-react";
import callAPI from "../../../utils/api";
import { showError } from "../../../components/commom/Notification";
import { downloadCsvFile } from "../autoFillParser";
import {
  BATCH_STATUS_META,
  formatAuditActionLabel,
  formatAuditDetailVi,
  formatBatchStatusLabel,
  formatFriendlyImportError,
  formatSourceLabel,
  renderStatusTag,
  resolveBatchNextRoute,
} from "../autoFillConstants";
import { ImportPageHeader, TraineeImportGuard } from "../components/ImportBatchStepper";
import DeleteBatchButton from "../components/DeleteBatchButton";

function ImportHistoryPage() {
  const navigate = useNavigate();
  const requireApproval = useSelector((state) =>
    Boolean(state.ui?.autoFillSettings?.requireApproval)
  );
  const [loading, setLoading] = useState(false);
  const [batches, setBatches] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [sourceFilter, setSourceFilter] = useState("");

  const [auditModalOpen, setAuditModalOpen] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [auditUnsupported, setAuditUnsupported] = useState(false);

  const fetchBatches = useCallback(async () => {
    setLoading(true);
    try {
      const res = await callAPI({
        method: "get",
        endpoint: "/autofill/batches",
        params: { pageIndex: 1, pageSize: 100 },
      });
      setBatches(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      showError("Không tải được lịch sử", formatFriendlyImportError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBatches();
  }, [fetchBatches]);

  const filteredBatches = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return batches.filter((b) => {
      if (sourceFilter && b.nguonDuLieu !== sourceFilter) return false;
      if (!q) return true;
      return (
        String(b.maBatch || "").toLowerCase().includes(q) ||
        String(b.tenFileNguon || "").toLowerCase().includes(q) ||
        String(b.soCongBao || "").toLowerCase().includes(q)
      );
    });
  }, [batches, searchText, sourceFilter]);

  const handleOpenAudit = async (batch) => {
    setSelectedBatch(batch);
    setAuditModalOpen(true);
    setAuditLogs([]);
    setAuditUnsupported(false);
    try {
      const res = await callAPI({
        method: "get",
        endpoint: `/autofill/batches/${batch.id}/audit-logs`,
      });
      setAuditLogs(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      if (err?.response?.status === 404) {
        setAuditUnsupported(true);
      }
    }
  };

  return (
    <TraineeImportGuard>
      <div className="p-4 md:p-6 bg-slate-50 min-h-screen text-slate-800 text-left">
        <ImportPageHeader title="Lịch sử Import" />

        <Spin spinning={loading}>
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 space-y-3">
            <div className="flex flex-wrap gap-2 justify-between items-center">
              <div className="flex flex-wrap gap-2">
                <Input
                  prefix={<Search size={14} className="text-slate-400" />}
                  placeholder="Tìm mã lô, tên tệp..."
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  style={{ width: 240 }}
                  allowClear
                />
                <Select
                  placeholder="Tất cả nguồn"
                  allowClear
                  value={sourceFilter || undefined}
                  onChange={(v) => setSourceFilter(v || "")}
                  style={{ width: 190 }}
                  options={[
                    { value: "CONG_BAO_A", label: "Công báo A" },
                    { value: "CONG_BAO_B", label: "Công báo B" },
                    { value: "CONG_VAN", label: "Công văn Cục SHTT" },
                    { value: "EXCEL", label: "Đơn cũ / eFiling" },
                  ]}
                />
              </div>
              <Button
                icon={<FileDown size={14} />}
                onClick={() =>
                  downloadCsvFile(
                    `LichSuImport_${dayjs().format("YYYYMMDD")}.csv`,
                    ["Mã lô", "Nguồn", "Tệp", "Tổng dòng", "Đã ghi", "Trạng thái", "Ngày tạo"],
                    filteredBatches.map((b) => [
                      b.maBatch,
                      formatSourceLabel(b.nguonDuLieu),
                      b.tenFileNguon || "",
                      b.tongSoBanGhi ?? 0,
                      b.soBanGhiDaApDung ?? 0,
                      formatBatchStatusLabel(b.trangThaiBatch),
                      b.createdAt ? dayjs(b.createdAt).format("DD/MM/YYYY HH:mm") : "",
                    ])
                  )
                }
              >
                Xuất danh sách
              </Button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-[#009999] text-white border-b">
                    <th className="p-2.5 text-left">Mã lô</th>
                    <th className="p-2.5 text-left">Nguồn</th>
                    <th className="p-2.5 text-left">Tên tệp</th>
                    <th className="p-2.5 text-center">Tổng / Đã ghi</th>
                    <th className="p-2.5 text-center">Trạng thái</th>
                    <th className="p-2.5 text-left">Người tạo</th>
                    <th className="p-2.5 text-left">Thời gian</th>
                    <th className="p-2.5 text-center">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBatches.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="p-6 text-center text-slate-400">
                        Không có dữ liệu phù hợp.
                      </td>
                    </tr>
                  ) : (
                    filteredBatches.map((b) => (
                      <tr key={b.id} className="border-b hover:bg-slate-50">
                        <td className="p-2.5 font-mono font-semibold text-[#009999]">{b.maBatch}</td>
                        <td className="p-2.5">{formatSourceLabel(b.nguonDuLieu)}</td>
                        <td className="p-2.5 max-w-[220px] truncate">{b.tenFileNguon || "—"}</td>
                        <td className="p-2.5 text-center">
                          {b.tongSoBanGhi ?? 0} / <b className="text-emerald-600">{b.soBanGhiDaApDung ?? 0}</b>
                        </td>
                        <td className="p-2.5 text-center">
                          {renderStatusTag(b.trangThaiBatch, BATCH_STATUS_META)}
                        </td>
                        <td className="p-2.5">{b.maNhanSuTao || "—"}</td>
                        <td className="p-2.5 text-slate-500">
                          {b.createdAt ? dayjs(b.createdAt).format("DD/MM/YYYY HH:mm") : "—"}
                        </td>
                        <td className="p-2.5 text-center">
                          <div className="flex justify-center gap-1.5">
                            <Button
                              size="small"
                              onClick={() => navigate(resolveBatchNextRoute(b, requireApproval))}
                            >
                              Mở
                            </Button>
                            <Button
                              size="small"
                              icon={<History size={13} />}
                              onClick={() => handleOpenAudit(b)}
                            >
                              Nhật ký
                            </Button>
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

        <Modal
          open={auditModalOpen}
          width={760}
          title={`Nhật ký thao tác: ${selectedBatch?.maBatch || ""}`}
          onCancel={() => setAuditModalOpen(false)}
          footer={[
            <Button
              key="csv"
              icon={<FileDown size={14} />}
              disabled={auditLogs.length === 0}
              onClick={() =>
                downloadCsvFile(
                  `AuditLog_${selectedBatch?.maBatch || "batch"}.csv`,
                  ["Thời gian", "Nhân sự", "Hành động", "Chi tiết"],
                  auditLogs.map((l) => [
                    l.createdAt ? dayjs(l.createdAt).format("DD/MM/YYYY HH:mm:ss") : "",
                    l.actorMaNhanSu || "Hệ thống",
                    formatAuditActionLabel(l.action),
                    formatAuditDetailVi(l.detailJson),
                  ])
                )
              }
            >
              Tải nhật ký
            </Button>,
            <Button key="close" onClick={() => setAuditModalOpen(false)}>
              Đóng
            </Button>,
          ]}
        >
          {auditUnsupported ? (
            <div className="text-xs text-slate-500 py-4">
              Người tạo: <b>{selectedBatch?.maNhanSuTao || "—"}</b> •{" "}
              {selectedBatch?.createdAt
                ? dayjs(selectedBatch.createdAt).format("DD/MM/YYYY HH:mm")
                : "—"}
            </div>
          ) : auditLogs.length === 0 ? (
            <div className="text-xs text-slate-400 py-4 text-center">Chưa có bản ghi nhật ký.</div>
          ) : (
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-[#009999] text-white border-b">
                  <th className="p-2 text-left">Thời gian</th>
                  <th className="p-2 text-left">Nhân sự</th>
                  <th className="p-2 text-left">Hành động</th>
                  <th className="p-2 text-left">Chi tiết</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.map((l) => (
                  <tr key={l.id} className="border-b">
                    <td className="p-2 text-slate-500">
                      {l.createdAt ? dayjs(l.createdAt).format("DD/MM/YYYY HH:mm:ss") : "—"}
                    </td>
                    <td className="p-2 font-medium">{l.actorMaNhanSu || "Hệ thống"}</td>
                    <td className="p-2 text-[#009999] font-medium">{formatAuditActionLabel(l.action)}</td>
                    <td className="p-2 text-slate-600">{formatAuditDetailVi(l.detailJson)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Modal>
      </div>
    </TraineeImportGuard>
  );
}

export default ImportHistoryPage;
