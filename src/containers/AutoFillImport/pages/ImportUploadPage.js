import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import dayjs from "dayjs";
import Swal from "sweetalert2";
import { Alert, Button, Dropdown, Input, Select, Spin, Tag } from "antd";
import { CheckCircle2, ChevronDown, ChevronUp, FileDown, UploadCloud, XCircle } from "lucide-react";
import { getApiBaseUrl } from "../../../utils/fileUrlHelper";
import { showError, showSuccess, showWarning } from "../../../components/commom/Notification";
import {
  FIELD_LABELS_VI,
  IMPORT_TYPES,
  computeFileSha256,
  downloadCsvFile,
  downloadTemplateXlsx,
  parseSpreadsheetForAutoFill,
} from "../autoFillParser";
import {
  APPLIED_BATCH_STATUSES,
  OBJECT_TYPES,
  formatBatchStatusLabel,
  formatFriendlyImportError,
} from "../autoFillConstants";
import { ImportPageHeader, TraineeImportGuard } from "../components/ImportBatchStepper";

const SERVER_PARSED_EXTS = ["xlsx", "xls", "csv"];

function ImportUploadPage() {
  const { typeCode } = useParams();
  const navigate = useNavigate();

  const [subStep, setSubStep] = useState(1); // 1: Chọn & tải file, 2: Kiểm tra cấu trúc
  const [loading, setLoading] = useState(false);
  const [loaiDoiTuong, setLoaiDoiTuong] = useState("NHAN_HIEU");
  const [soCongBaoInput, setSoCongBaoInput] = useState("");
  const [ghiChuLo, setGhiChuLo] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileSha256, setFileSha256] = useState("");
  const [parsedPreview, setParsedPreview] = useState(null);
  const [resolvedTypeCode, setResolvedTypeCode] = useState(
    IMPORT_TYPES[typeCode] ? typeCode : null
  );
  const [showColumnDetails, setShowColumnDetails] = useState(false);

  const prevRouteTypeRef = useRef(typeCode);

  useEffect(() => {
    if (prevRouteTypeRef.current === typeCode) return;
    prevRouteTypeRef.current = typeCode;
    setSelectedFile(null);
    setParsedPreview(null);
    setFileSha256("");
    setSoCongBaoInput("");
    setGhiChuLo("");
    setResolvedTypeCode(IMPORT_TYPES[typeCode] ? typeCode : null);
    setShowColumnDetails(false);
    setSubStep(1);
  }, [typeCode]);

  const handleFileChosen = async (file, explicitOverrideType = null) => {
    if (!file) return;
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (!["xlsx", "xls", "csv"].includes(ext)) {
      showWarning("Định dạng chưa hỗ trợ", "Chỉ hỗ trợ tệp Excel (.xlsx, .xls) hoặc CSV.");
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      showWarning("Tệp quá lớn", "Dung lượng tối đa là 15 MB.");
      return;
    }

    setLoading(true);
    try {
      const [parsed, sha] = await Promise.all([
        parseSpreadsheetForAutoFill(file, explicitOverrideType),
        computeFileSha256(file),
      ]);
      setSelectedFile(file);
      setFileSha256(sha);
      setParsedPreview(parsed);
      setResolvedTypeCode(parsed.resolvedTypeCode || null);
      setShowColumnDetails(false);
      setSubStep(2);
    } catch (err) {
      showError("Không đọc được nội dung tệp", err.message || "Vui lòng kiểm tra lại định dạng tệp.");
    } finally {
      setLoading(false);
    }
  };

  // Cho phép người dùng đổi hoặc xác nhận loại tệp ngay tại Bước 2 mà không phải chọn lại file
  const handleChangeDetectedType = async (targetCode) => {
    if (!selectedFile || !IMPORT_TYPES[targetCode]) return;
    await handleFileChosen(selectedFile, targetCode);
  };

  const handleExportParseErrors = () => {
    const errRows = (parsedPreview?.items || [])
      .filter((r) => r.rowErrors?.length > 0)
      .map((r) => [r.dongSo, r.soDon || "", "Lỗi dữ liệu", r.rowErrors.join(" | ")]);
    downloadCsvFile(
      `LoiCauTruc_${resolvedTypeCode || "IMPORT"}_${dayjs().format("YYYYMMDD_HHmm")}.csv`,
      ["Dòng", "Số đơn", "Loại", "Chi tiết"],
      errRows
    );
  };

  const handleCreateBatchAndMatch = async (forceReimport = false) => {
    const activeMeta = resolvedTypeCode ? IMPORT_TYPES[resolvedTypeCode] : null;
    if (!selectedFile || !parsedPreview || !activeMeta) return;
    if (!parsedPreview.headerValidation?.valid) {
      showWarning("Cấu trúc tệp chưa đạt", "Vui lòng chọn đúng loại tệp hoặc kiểm tra lại cột dữ liệu.");
      return;
    }
    if (!parsedPreview.items?.length) {
      showWarning("Tệp trống", "Không tìm thấy dòng dữ liệu nào.");
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("nguonDuLieu", activeMeta.nguonDuLieu);
      formData.append("loaiImportCode", resolvedTypeCode);
      formData.append("loaiDoiTuong", loaiDoiTuong);
      formData.append("maQuocGia", "VN");
      if (forceReimport) formData.append("forceReimport", "true");
      if (soCongBaoInput.trim()) formData.append("soCongBao", soCongBaoInput.trim());
      if (ghiChuLo.trim()) formData.append("ghiChu", ghiChuLo.trim());
      if (fileSha256) formData.append("checksumSha256", fileSha256);
      // Tệp bảng tính do máy chủ tự đọc → không gửi kèm JSON dòng dữ liệu (nhẹ hơn ~20 lần)
      const fileExt = selectedFile.name.split(".").pop()?.toLowerCase();
      if (!SERVER_PARSED_EXTS.includes(fileExt)) {
        formData.append("headerValidationJson", JSON.stringify(parsedPreview.headerValidation));
        const payloadItems = parsedPreview.items.map((it) => ({
          ...it,
          hanhDongDuKien: it.rowErrors?.length > 0 ? "BO_QUA" : undefined,
        }));
        formData.append("items", JSON.stringify(payloadItems));
      }

      const response = await axios.post(`${getApiBaseUrl()}/autofill/batches`, formData, {
        timeout: 180000,
        headers: {
          "Content-Type": "multipart/form-data",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      const created = response?.data?.data;
      showSuccess("Đã lưu lô & đối chiếu dữ liệu", `Mã lô: ${created?.maBatch || ""}`);
      if (created?.id) {
        navigate(`/vn/import/batch/${created.id}/match`);
      } else {
        navigate("/vn/import/overview");
      }
    } catch (err) {
      const msg = formatFriendlyImportError(err);
      if (err?.response?.status === 409 && !forceReimport) {
        const existingBatch = err?.response?.data?.existingBatch;
        setLoading(false);
        const duplicateText = existingBatch?.maBatch
          ? `Tệp này đã từng được nhập ở lô "${existingBatch.maBatch}" (trạng thái: ${formatBatchStatusLabel(existingBatch.trangThaiBatch)}). Bạn muốn tạo thêm lô mới để đối chiếu lại không?`
          : `${msg} Bạn muốn tạo một lô mới để đối chiếu lại không?`;
        const result = await Swal.fire({
          icon: "warning",
          title: "Tệp này đã từng được tải lên",
          text: duplicateText,
          showCancelButton: true,
          showDenyButton: Boolean(existingBatch?.id),
          confirmButtonText: "Vẫn tạo lô mới",
          denyButtonText: "Mở lô đã nhập",
          cancelButtonText: "Hủy",
          confirmButtonColor: "#009999",
          denyButtonColor: "#475569",
        });
        if (result.isConfirmed) {
          await handleCreateBatchAndMatch(true);
        } else if (result.isDenied && existingBatch?.id) {
          const targetStage = APPLIED_BATCH_STATUSES.includes(existingBatch.trangThaiBatch)
            ? "result"
            : "match";
          navigate(`/vn/import/batch/${existingBatch.id}/${targetStage}`);
        }
        return;
      } else {
        showError("Không tạo được lô đối chiếu", msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const activeMeta = resolvedTypeCode ? IMPORT_TYPES[resolvedTypeCode] : null;
  const pageTitle = subStep === 2 && activeMeta ? activeMeta.title : "Tải tệp nhập liệu";

  /* Khối tải tệp mẫu tạm thời — dễ gỡ bỏ khi hệ thống đã vận hành ổn định */
  const templateMenuItems = Object.values(IMPORT_TYPES).map((t) => ({
    key: t.code,
    label: t.title,
    onClick: () => downloadTemplateXlsx(t.code),
  }));

  const typeSelectOptions = Object.values(IMPORT_TYPES).map((t) => ({
    value: t.code,
    label: t.title,
  }));

  return (
    <TraineeImportGuard>
      <div className="p-4 md:p-6 bg-slate-50 min-h-screen text-slate-800 text-left">
        <ImportPageHeader
          title={pageTitle}
          activeStep={subStep}
          activeStepKey={subStep === 1 ? "upload" : "validate"}
        />

        <Spin spinning={loading} tip="Đang đọc & nhận diện tệp dữ liệu...">
          {subStep === 1 && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <span className="text-sm font-bold text-slate-800">Thông tin lô &amp; Tải tệp</span>
                <Dropdown menu={{ items: templateMenuItems }} trigger={["click"]}>
                  <Button icon={<FileDown size={14} />}>
                    Tải tệp mẫu <ChevronDown size={13} className="inline ml-1" />
                  </Button>
                </Dropdown>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1 text-left">
                    Đối tượng
                  </label>
                  <Select
                    className="w-full text-left"
                    value={loaiDoiTuong}
                    onChange={setLoaiDoiTuong}
                    options={OBJECT_TYPES}
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1 text-left">
                    Số Công báo / Ký hiệu đợt (nếu có)
                  </label>
                  <Input
                    placeholder="VD: 465A"
                    value={soCongBaoInput}
                    onChange={(e) => setSoCongBaoInput(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1 text-left">
                    Ghi chú
                  </label>
                  <Input
                    placeholder="Ghi chú (nếu có)"
                    value={ghiChuLo}
                    onChange={(e) => setGhiChuLo(e.target.value)}
                  />
                </div>
              </div>

              <label className="block border-2 border-dashed border-teal-300 hover:border-[#009999] bg-teal-50/40 rounded-xl p-8 text-center cursor-pointer transition">
                <UploadCloud className="mx-auto text-[#009999] mb-2" size={34} />
                <div className="text-sm font-semibold text-slate-700">
                  {selectedFile
                    ? `Đã chọn: ${selectedFile.name} (${(selectedFile.size / 1024).toFixed(1)} KB)`
                    : "Chọn tệp Excel (.xlsx, .xls) hoặc CSV bất kỳ"}
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  Hệ thống tự nhận diện Công báo A, Công báo B, Công văn Cục SHTT và Đơn nhãn hiệu cũ / eFiling
                </div>
                <input
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    handleFileChosen(file, null);
                  }}
                />
              </label>

              <div className="flex justify-between pt-1">
                <Button onClick={() => navigate("/vn/import/overview")}>Quay lại</Button>
                {parsedPreview && (
                  <Button
                    type="primary"
                    style={{ backgroundColor: "#009999" }}
                    onClick={() => setSubStep(2)}
                  >
                    Kiểm tra cấu trúc
                  </Button>
                )}
              </div>
            </div>
          )}

          {subStep === 2 && parsedPreview && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-sm font-bold text-slate-800">
                  Tệp: <span className="text-[#009999]">{selectedFile?.name}</span>
                  <span className="font-normal text-xs text-slate-500 ml-2">
                    (Sheet: {parsedPreview.headerValidation.activeSheet} • Dòng tiêu đề: {parsedPreview.headerValidation.headerRowNumber})
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {activeMeta && (
                    <Tag color="cyan" className="m-0">
                      Loại tệp: <b>{activeMeta.shortTitle}</b>
                    </Tag>
                  )}
                  <Select
                    size="small"
                    style={{ width: 230 }}
                    placeholder="Chọn loại dữ liệu..."
                    value={resolvedTypeCode || undefined}
                    options={typeSelectOptions}
                    onChange={handleChangeDetectedType}
                  />
                  {parsedPreview.headerValidation.valid ? (
                    <Tag color="success" icon={<CheckCircle2 size={12} className="inline mr-1" />}>
                      Cấu trúc đạt
                    </Tag>
                  ) : (
                    <Tag color="error" icon={<XCircle size={12} className="inline mr-1" />}>
                      Cần kiểm tra
                    </Tag>
                  )}
                </div>
              </div>

              {parsedPreview.headerValidation.unrecognizedFile && (
                <Alert
                  type="error"
                  showIcon
                  message="Tệp này chưa khớp với cấu trúc dữ liệu hồ sơ nhãn hiệu. Vui lòng kiểm tra lại hoặc chọn tệp khác."
                />
              )}

              {parsedPreview.headerValidation.needsTypeSelection && (
                <Alert
                  type="warning"
                  showIcon
                  message="Tệp chỉ có cột cơ bản nên hệ thống chưa tự phân loại chắc chắn. Vui lòng chọn đúng loại dữ liệu:"
                  description={
                    <div className="flex flex-wrap gap-2 mt-2">
                      {Object.values(IMPORT_TYPES).map((t) => (
                        <Button
                          key={t.code}
                          size="small"
                          type={parsedPreview.detection?.detectedType === t.code ? "primary" : "default"}
                          style={
                            parsedPreview.detection?.detectedType === t.code
                              ? { backgroundColor: "#009999" }
                              : undefined
                          }
                          onClick={() => handleChangeDetectedType(t.code)}
                        >
                          {t.shortTitle}
                        </Button>
                      ))}
                    </div>
                  }
                />
              )}

              {parsedPreview.headerValidation.missingCols?.length > 0 && (
                <Alert
                  type="error"
                  showIcon
                  message={`Thiếu cột bắt buộc: ${parsedPreview.headerValidation.missingCols.join(", ")}`}
                />
              )}

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="p-3 rounded-lg border bg-slate-50">
                  <div className="text-xs text-slate-500">Tổng số dòng</div>
                  <div className="text-xl font-bold">{parsedPreview.items.length}</div>
                </div>
                <div className="p-3 rounded-lg border bg-emerald-50 border-emerald-200">
                  <div className="text-xs text-emerald-700">Dòng hợp lệ</div>
                  <div className="text-xl font-bold text-emerald-700">
                    {parsedPreview.items.filter((i) => i.rowErrors.length === 0).length}
                  </div>
                </div>
                <div className="p-3 rounded-lg border bg-amber-50 border-amber-200">
                  <div className="text-xs text-amber-700">Dòng có lỗi</div>
                  <div className="text-xl font-bold text-amber-700">
                    {parsedPreview.items.filter((i) => i.rowErrors.length > 0).length}
                  </div>
                </div>
                <div className="p-3 rounded-lg border bg-teal-50 border-teal-200">
                  <div className="text-xs text-teal-800">Số cột nhận diện</div>
                  <div className="text-xl font-bold text-[#009999]">
                    {parsedPreview.headerValidation.mappedHeaders.length}
                  </div>
                </div>
              </div>

              <div className="pt-1">
                <Button
                  size="small"
                  type="link"
                  className="px-0 text-[#009999]"
                  onClick={() => setShowColumnDetails((v) => !v)}
                >
                  {showColumnDetails ? (
                    <>
                      <ChevronUp size={14} className="inline mr-1" />
                      Ẩn chi tiết cột nhận diện ({parsedPreview.headerValidation.mappedHeaders.length})
                    </>
                  ) : (
                    <>
                      <ChevronDown size={14} className="inline mr-1" />
                      Xem chi tiết cột nhận diện ({parsedPreview.headerValidation.mappedHeaders.length})
                    </>
                  )}
                </Button>

                {showColumnDetails && (
                  <div className="overflow-x-auto max-h-[340px] mt-2 border rounded-lg">
                    <table className="w-full text-xs border-collapse">
                      <thead className="sticky top-0 bg-slate-100">
                        <tr className="border-b text-slate-700">
                          <th className="p-2 text-left">Cột trong tệp</th>
                          <th className="p-2 text-left">Trường dữ liệu hệ thống</th>
                          <th className="p-2 text-center">Kết quả</th>
                        </tr>
                      </thead>
                      <tbody>
                        {parsedPreview.headerValidation.mappedHeaders.map((m, idx) => (
                          <tr key={idx} className="border-b">
                            <td className="p-2 font-medium">{m.rawHeader}</td>
                            <td className="p-2 text-[#009999]">
                              {FIELD_LABELS_VI[m.canonicalKey] || m.canonicalKey}
                            </td>
                            <td className="p-2 text-center">
                              <Tag color="success">Đạt</Tag>
                            </td>
                          </tr>
                        ))}
                        {parsedPreview.headerValidation.unknownHeaders.map((u, idx) => (
                          <tr key={`u_${idx}`} className="border-b bg-slate-50/70">
                            <td className="p-2 text-slate-600">{u}</td>
                            <td className="p-2 text-slate-400 italic">Lưu tham khảo</td>
                            <td className="p-2 text-center">
                              <Tag>Bỏ qua</Tag>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap justify-between gap-2 pt-2">
                <div className="flex gap-2">
                  <Button onClick={() => setSubStep(1)}>Thay tệp khác</Button>
                  {parsedPreview.items.some((i) => i.rowErrors.length > 0) && (
                    <Button icon={<FileDown size={14} />} onClick={handleExportParseErrors}>
                      Tải dòng lỗi
                    </Button>
                  )}
                </div>
                <Button
                  type="primary"
                  style={{ backgroundColor: "#009999" }}
                  loading={loading}
                  disabled={
                    !resolvedTypeCode ||
                    !parsedPreview.headerValidation.valid ||
                    parsedPreview.items.length === 0
                  }
                  onClick={() => handleCreateBatchAndMatch(false)}
                >
                  Đối chiếu dữ liệu
                </Button>
              </div>
            </div>
          )}
        </Spin>
      </div>
    </TraineeImportGuard>
  );
}

export default ImportUploadPage;
