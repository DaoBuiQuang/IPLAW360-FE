import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Swal from "sweetalert2";
import { Alert, Button, Input, Select, Spin, Tag } from "antd";
import { CheckCircle2, FileDown, UploadCloud, XCircle } from "lucide-react";
import { showError, showSuccess, showWarning } from "../../../components/commom/Notification";
import {
  formatBatchStatusLabel,
  formatFriendlyImportError,
} from "../../AutoFillImport/autoFillConstants";
import { ImportPageHeader, TraineeImportGuard } from "../../AutoFillImport/components/ImportBatchStepper";
import {
  ALLOWED_SYSTEM_IMPORT_EXTS,
  MAX_SYSTEM_IMPORT_FILE_BYTES,
  SYSTEM_ENTITY_META,
  downloadSystemImportTemplate,
  getSystemEntityMeta,
  inspectSpreadsheetForPreview,
  resolveSystemBatchNextRoute,
  uploadSystemImportBatch,
} from "../systemImportConfig";

const ENTITY_OPTIONS = [
  { value: "DOI_TAC", label: "Đối tác" },
  { value: "KHACH_HANG", label: "Khách hàng" },
];

function SystemImportUploadPage() {
  const { entityType: routeEntityType } = useParams();
  const navigate = useNavigate();

  const initialType =
    SYSTEM_ENTITY_META[String(routeEntityType || "").toUpperCase()]?.code || "DOI_TAC";

  const [entityType, setEntityType] = useState(initialType);
  const [subStep, setSubStep] = useState(1); // 1: Chọn tệp, 2: Kiểm tra cấu trúc
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedSheet, setSelectedSheet] = useState("");
  const [preview, setPreview] = useState(null);
  const [ghiChu, setGhiChu] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const nextCode =
      SYSTEM_ENTITY_META[String(routeEntityType || "").toUpperCase()]?.code || "DOI_TAC";
    if (nextCode !== entityType) {
      setEntityType(nextCode);
      setSelectedFile(null);
      setSelectedSheet("");
      setPreview(null);
      setSubStep(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeEntityType]);

  const meta = getSystemEntityMeta(entityType);

  const runPreview = async (file, nextType, chosenSheet = null) => {
    setLoading(true);
    try {
      const info = await inspectSpreadsheetForPreview(file, nextType, chosenSheet);
      setSelectedFile(file);
      setSelectedSheet(info.selectedSheet || "");
      setPreview(info);
      setSubStep(2);
    } catch (err) {
      showError("Không đọc được tệp", err?.message || "Vui lòng kiểm tra định dạng tệp.");
    } finally {
      setLoading(false);
    }
  };

  const handleFileChosen = async (file) => {
    if (!file) return;
    const ext = file.name.split(".").pop()?.toLowerCase() || "";
    if (!ALLOWED_SYSTEM_IMPORT_EXTS.includes(ext)) {
      showWarning("Định dạng chưa hỗ trợ", "Chỉ hỗ trợ tệp Excel (.xlsx, .xls) hoặc CSV (.csv).");
      return;
    }
    if (file.size > MAX_SYSTEM_IMPORT_FILE_BYTES) {
      showWarning("Tệp quá lớn", "Dung lượng tối đa cho phép là 20 MB.");
      return;
    }
    await runPreview(file, entityType, null);
  };

  const handleEntityTypeChange = async (nextType) => {
    setEntityType(nextType);
    navigate(`/system/import/upload/${nextType}`, { replace: true });
    if (selectedFile) {
      await runPreview(selectedFile, nextType, null);
    }
  };

  const handleSheetChange = async (sheetName) => {
    if (!selectedFile) return;
    await runPreview(selectedFile, entityType, sheetName);
  };

  const handleUploadAndMatch = async (forceReimport = false) => {
    if (!selectedFile || !preview?.valid) {
      showWarning("Cấu trúc tệp chưa đạt", "Vui lòng kiểm tra lại các cột bắt buộc và trang dữ liệu.");
      return;
    }
    setLoading(true);
    try {
      const res = await uploadSystemImportBatch({
        file: selectedFile,
        loaiDoiTuong: entityType,
        sheetName: selectedSheet,
        ghiChu,
        forceReimport,
      });
      const created = res?.data;
      showSuccess("Đã tải lên & đối chiếu xong", `Mã lô: ${created?.maBatch || ""}`);
      if (created?.id) {
        navigate(`/system/import/batch/${created.id}/review`);
      } else {
        navigate("/system/import");
      }
    } catch (err) {
      if (err?.response?.status === 409 && !forceReimport) {
        const existingBatch = err?.response?.data?.existingBatch;
        setLoading(false);
        const result = await Swal.fire({
          icon: "warning",
          title: "Tệp này đã từng được tải lên",
          text: existingBatch?.maBatch
            ? `Tệp trùng với lô "${existingBatch.maBatch}" (${formatBatchStatusLabel(existingBatch.trangThaiBatch)}). Bạn muốn tạo thêm lô mới không?`
            : formatFriendlyImportError(err),
          showCancelButton: true,
          showDenyButton: Boolean(existingBatch?.id),
          confirmButtonText: "Vẫn tạo lô mới",
          denyButtonText: "Mở lô đã nhập",
          cancelButtonText: "Hủy",
          confirmButtonColor: "#009999",
          denyButtonColor: "#475569",
        });
        if (result.isConfirmed) {
          await handleUploadAndMatch(true);
        } else if (result.isDenied && existingBatch?.id) {
          navigate(resolveSystemBatchNextRoute(existingBatch, true));
        }
        return;
      }
      showError("Không tạo được lô dữ liệu", formatFriendlyImportError(err));
    } finally {
      setLoading(false);
    }
  };

  const previewColumns = meta.fields
    .filter((f) => preview?.mappedFields?.includes(f.key))
    .slice(0, 7);

  return (
    <TraineeImportGuard>
      <div className="p-4 md:p-6 bg-slate-50 min-h-screen text-slate-800 text-left">
        <ImportPageHeader
          title={`Nhập ${meta.label} từ Excel`}
          activeStep={subStep}
          activeStepKey={subStep === 1 ? "upload" : "validate"}
          basePath="/system/import"
          pendingPath="/system/import?status=CHO_PHE_DUYET"
        />

        <Spin spinning={loading} tip="Đang xử lý tệp dữ liệu...">
          {subStep === 1 && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <span className="text-sm font-bold text-slate-800">Thông tin lô &amp; Tải tệp</span>
                <Button icon={<FileDown size={14} />} onClick={() => downloadSystemImportTemplate(entityType)}>
                  Tải tệp mẫu {meta.shortLabel}
                </Button>
              </div>

              {entityType === "KHACH_HANG" && (
                <Alert
                  type="info"
                  showIcon
                  message="Nên nhập Đối tác trước khi nhập Khách hàng để hệ thống tự khớp đối tác."
                />
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Loại dữ liệu</label>
                  <Select
                    className="w-full"
                    value={entityType}
                    onChange={handleEntityTypeChange}
                    options={ENTITY_OPTIONS}
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Ghi chú lô</label>
                  <Input
                    placeholder="Ghi chú ngắn (nếu có)"
                    value={ghiChu}
                    onChange={(e) => setGhiChu(e.target.value)}
                  />
                </div>
              </div>

              <label className="block border-2 border-dashed border-teal-300 hover:border-[#009999] bg-teal-50/40 rounded-xl p-8 text-center cursor-pointer transition">
                <UploadCloud className="mx-auto text-[#009999] mb-2" size={34} />
                <div className="text-sm font-semibold text-slate-700">
                  {selectedFile
                    ? `Đã chọn: ${selectedFile.name} (${(selectedFile.size / 1024).toFixed(1)} KB)`
                    : "Chọn tệp Excel (.xlsx, .xls) hoặc CSV (.csv)"}
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  Cột bắt buộc:{" "}
                  {meta.fields
                    .filter((f) => meta.requiredForUpload.includes(f.key))
                    .map((f) => f.label)
                    .join(", ")}
                  {" • "}Tối đa 20 MB / 5.000 dòng
                </div>
                <input
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    handleFileChosen(file);
                  }}
                />
              </label>

              <div className="flex justify-between pt-1">
                <Button onClick={() => navigate("/system/import")}>Quay lại</Button>
                {preview && (
                  <Button
                    type="primary"
                    style={{ backgroundColor: "#009999" }}
                    onClick={() => setSubStep(2)}
                  >
                    Xem kiểm tra cấu trúc
                  </Button>
                )}
              </div>
            </div>
          )}

          {subStep === 2 && preview && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="space-y-0.5">
                  <div className="text-sm font-bold text-slate-800">{selectedFile?.name}</div>
                  <div className="text-xs text-slate-500">
                    Loại: <b>{meta.label}</b> • Số dòng dữ liệu: <b>{preview.totalRows}</b>
                    {" • "}Cột nhận diện: <b>{preview.mappedFields.length}</b>/{meta.fields.length}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {preview.sheetNames.length > 1 && (
                    <div className="flex items-center gap-1.5 text-xs">
                      <span className="text-slate-600">Trang dữ liệu:</span>
                      <Select
                        size="small"
                        style={{ minWidth: 190 }}
                        value={selectedSheet}
                        onChange={handleSheetChange}
                        options={preview.sheetNames.map((s) => ({ value: s, label: s }))}
                      />
                    </div>
                  )}
                  <Button size="small" onClick={() => setSubStep(1)}>
                    Chọn tệp khác
                  </Button>
                </div>
              </div>

              {preview.valid ? (
                <Alert
                  type="success"
                  showIcon
                  icon={<CheckCircle2 size={16} />}
                  message="Cấu trúc tệp hợp lệ, sẵn sàng tải lên đối chiếu."
                  description={
                    preview.hasAutoGenShortNameNotice
                      ? "Không thấy cột Tên viết tắt KH — hệ thống sẽ tự tạo từ Tên KH."
                      : undefined
                  }
                />
              ) : (
                <Alert
                  type="error"
                  showIcon
                  icon={<XCircle size={16} />}
                  message="Cấu trúc tệp chưa đạt"
                  description={
                    preview.missingRequiredLabels.length > 0
                      ? `Thiếu cột bắt buộc: ${preview.missingRequiredLabels.join(", ")}. Hãy chọn đúng trang dữ liệu hoặc kiểm tra lại tiêu đề cột.`
                      : "Trang dữ liệu đang chọn không có dòng nào."
                  }
                />
              )}

              <div className="flex flex-wrap gap-1.5">
                {meta.fields.map((f) => {
                  const matched = preview.mappedFields.includes(f.key);
                  const isMissingReq = meta.requiredForUpload.includes(f.key) && !matched;
                  return (
                    <Tag
                      key={f.key}
                      color={isMissingReq ? "error" : matched ? "success" : "default"}
                      className="m-0"
                    >
                      {f.label}
                      {f.required ? " *" : ""}
                    </Tag>
                  );
                })}
              </div>

              {preview.previewRows.length > 0 && (
                <div className="overflow-x-auto border rounded-lg">
                  <table className="w-full text-xs border-collapse">
                    <thead className="bg-slate-100 text-slate-700">
                      <tr className="border-b">
                        <th className="p-2 text-center w-14">Dòng</th>
                        {previewColumns.map((col) => (
                          <th key={col.key} className="p-2 text-left min-w-[130px]">
                            {col.label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {preview.previewRows.map((r) => (
                        <tr key={r._rowNum} className="border-b hover:bg-slate-50">
                          <td className="p-2 text-center text-slate-500">{r._rowNum}</td>
                          {previewColumns.map((col) => (
                            <td key={col.key} className="p-2 max-w-[240px] truncate" title={r[col.key] || ""}>
                              {r[col.key] || <span className="text-slate-300">—</span>}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="flex justify-between pt-2">
                <Button onClick={() => setSubStep(1)}>Quay lại</Button>
                <Button
                  type="primary"
                  style={{ backgroundColor: "#009999" }}
                  disabled={!preview.valid || loading}
                  onClick={() => handleUploadAndMatch(false)}
                >
                  Tải lên &amp; Đối chiếu
                </Button>
              </div>
            </div>
          )}
        </Spin>
      </div>
    </TraineeImportGuard>
  );
}

export default SystemImportUploadPage;
