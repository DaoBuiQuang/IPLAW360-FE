import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import dayjs from "dayjs";
import { Alert, Button, Input, Modal, Select, Spin, Tag } from "antd";
import { CheckCircle2, FileDown, UploadCloud, XCircle } from "lucide-react";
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
import { OBJECT_TYPES, formatFriendlyImportError } from "../autoFillConstants";
import { ImportPageHeader, TraineeImportGuard } from "../components/ImportBatchStepper";

function ImportUploadPage() {
  const { typeCode } = useParams();
  const navigate = useNavigate();
  const activeTypeCode = IMPORT_TYPES[typeCode] ? typeCode : "IMP-01";
  const typeMeta = IMPORT_TYPES[activeTypeCode];

  const [subStep, setSubStep] = useState(1); // 1: Chọn & tải file, 2: Kiểm tra cấu trúc
  const [loading, setLoading] = useState(false);
  const [loaiDoiTuong, setLoaiDoiTuong] = useState("NHAN_HIEU");
  const [soCongBaoInput, setSoCongBaoInput] = useState("");
  const [ghiChuLo, setGhiChuLo] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileSha256, setFileSha256] = useState("");
  const [parsedPreview, setParsedPreview] = useState(null);

  const prevTypeRef = useRef(activeTypeCode);
  const skipConfirmOnceRef = useRef(false);

  // Tự động hỏi khi đang có file nháp mà người dùng bấm đổi sang menu Import khác
  useEffect(() => {
    if (prevTypeRef.current === activeTypeCode) return;
    const previousType = prevTypeRef.current;
    prevTypeRef.current = activeTypeCode;

    if (skipConfirmOnceRef.current) {
      skipConfirmOnceRef.current = false;
      return;
    }

    if (selectedFile) {
      Modal.confirm({
        title: "Đổi loại nhập liệu",
        content: `Tệp "${selectedFile.name}" đang chọn thuộc mục khác. Xóa tệp tạm này để tải tệp mới?`,
        okText: "Đồng ý",
        cancelText: "Quay lại",
        onOk: () => {
          setSelectedFile(null);
          setParsedPreview(null);
          setFileSha256("");
          setSubStep(1);
        },
        onCancel: () => {
          skipConfirmOnceRef.current = true;
          prevTypeRef.current = previousType;
          navigate(`/vn/import/upload/${previousType}`, { replace: true });
        },
      });
    } else {
      setSubStep(1);
    }
  }, [activeTypeCode, navigate, selectedFile]);

  const handleFileChosen = async (file, overrideType = activeTypeCode) => {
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
        parseSpreadsheetForAutoFill(file, overrideType),
        computeFileSha256(file),
      ]);
      setSelectedFile(file);
      setFileSha256(sha);
      setParsedPreview(parsed);
      setSubStep(2);
    } catch (err) {
      showError("Không đọc được nội dung tệp", err.message || "Vui lòng kiểm tra lại định dạng tệp.");
    } finally {
      setLoading(false);
    }
  };

  // Chuyển nhanh sang đúng loại file hệ thống gợi ý mà không phải chọn lại file
  const handleSwitchToSuggestedType = async (targetCode) => {
    if (!selectedFile || !IMPORT_TYPES[targetCode]) return;
    skipConfirmOnceRef.current = true;
    navigate(`/vn/import/upload/${targetCode}`);
    await handleFileChosen(selectedFile, targetCode);
  };

  const handleExportParseErrors = () => {
    const errRows = (parsedPreview?.items || [])
      .filter((r) => r.rowErrors?.length > 0)
      .map((r) => [r.dongSo, r.soDon || "", "Lỗi dữ liệu", r.rowErrors.join(" | ")]);
    downloadCsvFile(
      `LoiCauTruc_${activeTypeCode}_${dayjs().format("YYYYMMDD_HHmm")}.csv`,
      ["Dòng", "Số đơn", "Loại", "Chi tiết"],
      errRows
    );
  };

  const handleCreateBatchAndMatch = async (forceReimport = false) => {
    if (!selectedFile || !parsedPreview) return;
    if (!parsedPreview.headerValidation?.valid) {
      showWarning("Thiếu cột bắt buộc", "Vui lòng kiểm tra lại tên cột trong tệp.");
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
      formData.append("nguonDuLieu", typeMeta.nguonDuLieu);
      formData.append("loaiImportCode", activeTypeCode);
      formData.append("loaiDoiTuong", loaiDoiTuong);
      formData.append("maQuocGia", "VN");
      if (forceReimport) formData.append("forceReimport", "true");
      if (soCongBaoInput.trim()) formData.append("soCongBao", soCongBaoInput.trim());
      if (ghiChuLo.trim()) formData.append("ghiChu", ghiChuLo.trim());
      if (fileSha256) formData.append("checksumSha256", fileSha256);
      formData.append("headerValidationJson", JSON.stringify(parsedPreview.headerValidation));
      const payloadItems = parsedPreview.items.map((it) => ({
        ...it,
        hanhDongDuKien: it.rowErrors?.length > 0 ? "BO_QUA" : undefined,
      }));
      formData.append("items", JSON.stringify(payloadItems));

      const response = await axios.post(`${getApiBaseUrl()}/autofill/batches`, formData, {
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
        Modal.confirm({
          title: "Tệp này đã từng được tải lên",
          content: `${msg} Bạn vẫn muốn tạo một lô mới để đối chiếu lại?`,
          okText: "Vẫn tạo lô mới",
          cancelText: "Hủy",
          onOk: () => handleCreateBatchAndMatch(true),
        });
      } else {
        showError("Không tạo được lô đối chiếu", msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const suggestedCode = parsedPreview?.headerValidation?.suggestedImportType;
  const showTypeSuggestion = suggestedCode && suggestedCode !== activeTypeCode;

  return (
    <TraineeImportGuard>
      <div className="p-4 md:p-6 bg-slate-50 min-h-screen text-slate-800 text-left">
        <ImportPageHeader
          title={typeMeta.title}
          activeStep={subStep}
        />

        <Spin spinning={loading} tip="Đang đọc tệp dữ liệu...">
          {subStep === 1 && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <span className="text-sm font-bold text-slate-800">Thông tin lô &amp; Tải tệp</span>
                <Button
                  icon={<FileDown size={14} />}
                  onClick={() => downloadTemplateXlsx(activeTypeCode)}
                >
                  Tải tệp mẫu
                </Button>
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
                    Số Công báo / Ký hiệu đợt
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
                    placeholder="Ghi chú cho người duyệt (nếu có)"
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
                    : "Chọn tệp Excel (.xlsx, .xls) hoặc CSV"}
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  Cột bắt buộc: {typeMeta.requiredColumns.map((c) => c.label).join(", ")}
                </div>
                <input
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  className="hidden"
                  onChange={(e) => handleFileChosen(e.target.files?.[0])}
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
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-sm font-bold text-slate-800">
                  Tệp: <span className="text-[#009999]">{selectedFile?.name}</span>
                  <span className="font-normal text-xs text-slate-500 ml-2">
                    (Sheet: {parsedPreview.headerValidation.activeSheet} • Dòng tiêu đề: {parsedPreview.headerValidation.headerRowNumber})
                  </span>
                </div>
                {parsedPreview.headerValidation.valid ? (
                  <Tag color="success" icon={<CheckCircle2 size={12} className="inline mr-1" />}>
                    Cấu trúc đạt
                  </Tag>
                ) : (
                  <Tag color="error" icon={<XCircle size={12} className="inline mr-1" />}>
                    Thiếu cột bắt buộc
                  </Tag>
                )}
              </div>

              {showTypeSuggestion && (
                <Alert
                  type="info"
                  showIcon
                  message={`Tệp này phù hợp với mục "${IMPORT_TYPES[suggestedCode]?.title}"`}
                  action={
                    <Button
                      size="small"
                      type="primary"
                      style={{ backgroundColor: "#009999" }}
                      onClick={() => handleSwitchToSuggestedType(suggestedCode)}
                    >
                      Chuyển sang {IMPORT_TYPES[suggestedCode]?.shortTitle}
                    </Button>
                  }
                />
              )}

              {!parsedPreview.headerValidation.valid && (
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

              <div className="overflow-x-auto max-h-[360px]">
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
                  disabled={!parsedPreview.headerValidation.valid || parsedPreview.items.length === 0}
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
