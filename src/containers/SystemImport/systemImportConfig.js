import * as XLSX from "xlsx";
import axios from "axios";
import callAPI from "../../utils/api";
import { getApiBaseUrl } from "../../utils/fileUrlHelper";
import { APPLIED_BATCH_STATUSES } from "../AutoFillImport/autoFillConstants";

export const ENABLE_SYSTEM_IMPORT = process.env.REACT_APP_ENABLE_SYSTEM_IMPORT !== "false";

export const PREFERRED_SHEET_NAME = "Nhập vào hệ thống";
export const MAX_SYSTEM_IMPORT_FILE_BYTES = 20 * 1024 * 1024;
export const ALLOWED_SYSTEM_IMPORT_EXTS = ["xlsx", "xls", "csv"];

export const CUSTOMER_TYPE_OPTIONS = [
  { value: "TO_CHUC", label: "Tổ chức / Doanh nghiệp" },
  { value: "CA_NHAN", label: "Cá nhân" },
];

export const CUSTOMER_STATUS_OPTIONS = [
  { value: "Đang hoạt động", label: "Đang hoạt động" },
  { value: "Dừng hoạt động", label: "Dừng hoạt động" },
];

export const SYSTEM_ACTION_OPTIONS = [
  { value: "TAO_MOI", label: "Tạo mới" },
  { value: "CAP_NHAT_BO_SUNG", label: "Bổ sung ô trống" },
  { value: "GHI_DE_CO_CHON_LOC", label: "Ghi đè có chọn lọc" },
  { value: "BO_QUA", label: "Bỏ qua" },
];

export const SYSTEM_ENTITY_META = {
  DOI_TAC: {
    code: "DOI_TAC",
    label: "Đối tác",
    shortLabel: "Đối tác",
    tagColor: "geekblue",
    listPath: "/partnerlist",
    addPath: "/partneradd",
    templateFileName: "Mau_Nhap_DoiTac.xlsx",
    codeField: "maDoiTac",
    nameField: "tenDoiTac",
    requiredForUpload: ["maDoiTac", "tenDoiTac", "maQuocGia"],
    fields: [
      { key: "maDoiTac", label: "Mã đối tác", required: true, templateHeader: "Mã đối tác (*)" },
      { key: "tenDoiTac", label: "Tên đối tác", required: true, templateHeader: "Tên đối tác (*)" },
      { key: "maQuocGia", label: "Quốc gia", required: true, inputType: "country", templateHeader: "Quốc gia (*)" },
      { key: "nguoiLienHe", label: "Người liên hệ", templateHeader: "Người liên hệ" },
      { key: "diaChi", label: "Địa chỉ", templateHeader: "Địa chỉ" },
      { key: "sdt", label: "SĐT", templateHeader: "SĐT" },
      { key: "email", label: "Email", templateHeader: "Email" },
      { key: "moTa", label: "Mô tả", multiline: true, templateHeader: "Mô tả" },
      { key: "ghiChu", label: "Ghi chú", multiline: true, templateHeader: "Ghi chú" },
    ],
    sampleRow: [
      "DT001",
      "Công ty Luật Mẫu",
      "VN",
      "Nguyễn Văn A",
      "123 Đường ABC, Hà Nội",
      "0901234567",
      "contact@example.com",
      "Đối tác mẫu",
      "",
    ],
  },
  KHACH_HANG: {
    code: "KHACH_HANG",
    label: "Khách hàng",
    shortLabel: "Khách hàng",
    tagColor: "purple",
    listPath: "/customerlist",
    addPath: "/customeradd",
    templateFileName: "Mau_Nhap_KhachHang.xlsx",
    codeField: "maKhachHang",
    nameField: "tenKhachHang",
    // tenVietTatKH có thể tự sinh phía máy chủ nên không chặn tải tệp
    requiredForUpload: ["maKhachHang", "tenKhachHang"],
    fields: [
      { key: "maKhachHang", label: "Mã KH", required: true, templateHeader: "Mã KH (*)" },
      {
        key: "tenVietTatKH",
        label: "Tên viết tắt KH",
        required: true,
        autoGenHint: true,
        templateHeader: "Tên viết tắt KH (*)",
      },
      { key: "tenKhachHang", label: "Tên KH", required: true, templateHeader: "Tên KH (*)" },
      { key: "maDoiTac", label: "Đối tác", inputType: "partner", templateHeader: "Đối tác" },
      { key: "maQuocGia", label: "Quốc gia", inputType: "country", templateHeader: "Quốc gia" },
      { key: "maNganhNghe", label: "Ngành nghề", inputType: "industry", templateHeader: "Ngành nghề" },
      { key: "nguoiLienHe", label: "Người liên hệ", templateHeader: "Người liên hệ" },
      { key: "diaChi", label: "Địa chỉ", templateHeader: "Địa chỉ" },
      { key: "sdt", label: "SĐT", templateHeader: "SĐT" },
      { key: "email", label: "Email", templateHeader: "Email" },
      {
        key: "loaiKhachHang",
        label: "Loại chủ đơn / khách hàng",
        inputType: "customerType",
        templateHeader: "Loại chủ đơn / khách hàng",
      },
      { key: "maSoThue", label: "Mã số thuế / Số ĐKKD", templateHeader: "Mã số thuế / Số ĐKKD" },
      { key: "maQuocTich", label: "Mã quốc tịch", templateHeader: "Mã quốc tịch" },
      { key: "trangThai", label: "Trạng thái", inputType: "status", templateHeader: "Trạng thái" },
      { key: "moTa", label: "Mô tả", multiline: true, templateHeader: "Mô tả" },
      { key: "ghiChu", label: "Ghi chú", multiline: true, templateHeader: "Ghi chú" },
      { key: "maKhachHangCu", label: "Mã khách hàng cũ", templateHeader: "Mã khách hàng cũ" },
      {
        key: "maNhanSu",
        label: "Nhân sự phụ trách",
        inputType: "staff",
        templateHeader: "Nhân sự phụ trách",
      },
    ],
    sampleRow: [
      "KH0001",
      "ABC",
      "Công ty TNHH ABC",
      "",
      "Viet Nam(VN)",
      "",
      "Trần Thị B",
      "Số 1 Đường XYZ, TP.HCM",
      "0987654321",
      "info@abc.vn",
      "Tổ chức / Doanh nghiệp",
      "0101234567",
      "VN",
      "Đang hoạt động",
      "",
      "",
      "",
      "",
    ],
  },
};

export const getSystemEntityMeta = (entityType) => {
  const key = String(entityType || "").trim().toUpperCase();
  return SYSTEM_ENTITY_META[key] || SYSTEM_ENTITY_META.DOI_TAC;
};

const normalizeHeaderKey = (raw) =>
  String(raw ?? "")
    .replace(/^\uFEFF/, "")
    .replace(/\(\s*\*+\s*\)/g, " ")
    .replace(/\(\s*bắt\s*buộc\s*\)/gi, " ")
    .replace(/\(\s*bat\s*buoc\s*\)/gi, " ")
    .replace(/\(\s*required\s*\)/gi, " ")
    .replace(/\*/g, " ")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .replace(/\u00A0/g, " ")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");

const HEADER_ALIASES = {
  DOI_TAC: {
    madoitac: "maDoiTac",
    ma_doi_tac: "maDoiTac",
    ma_dt: "maDoiTac",
    partner_code: "maDoiTac",
    instructing_firm_code: "maDoiTac",
    firm_code: "maDoiTac",
    code: "maDoiTac",
    tendoitac: "tenDoiTac",
    ten_doi_tac: "tenDoiTac",
    doi_tac: "tenDoiTac",
    partner_name: "tenDoiTac",
    instructing_firm: "tenDoiTac",
    firm_name: "tenDoiTac",
    name: "tenDoiTac",
    maquocgia: "maQuocGia",
    ma_quoc_gia: "maQuocGia",
    quoc_gia: "maQuocGia",
    quocgia: "maQuocGia",
    ten_quoc_gia: "maQuocGia",
    country: "maQuocGia",
    country_code: "maQuocGia",
    nguoilienhe: "nguoiLienHe",
    nguoi_lien_he: "nguoiLienHe",
    lien_he: "nguoiLienHe",
    contact_person: "nguoiLienHe",
    contact: "nguoiLienHe",
    diachi: "diaChi",
    dia_chi: "diaChi",
    address: "diaChi",
    sdt: "sdt",
    so_dien_thoai: "sdt",
    sodienthoai: "sdt",
    dien_thoai: "sdt",
    tel: "sdt",
    tel_no: "sdt",
    phone: "sdt",
    phone_no: "sdt",
    telephone: "sdt",
    email: "email",
    e_mail: "email",
    mail: "email",
    mota: "moTa",
    mo_ta: "moTa",
    description: "moTa",
    desc: "moTa",
    title: "moTa",
    chuc_danh: "moTa",
    ghichu: "ghiChu",
    ghi_chu: "ghiChu",
    note: "ghiChu",
    notes: "ghiChu",
    remark: "ghiChu",
    remarks: "ghiChu",
  },
  KHACH_HANG: {
    makhachhang: "maKhachHang",
    ma_khach_hang: "maKhachHang",
    ma_kh: "maKhachHang",
    client_code: "maKhachHang",
    customer_code: "maKhachHang",
    code: "maKhachHang",
    tenkhachhang: "tenKhachHang",
    ten_khach_hang: "tenKhachHang",
    khach_hang: "tenKhachHang",
    client_name: "tenKhachHang",
    customer_name: "tenKhachHang",
    client: "tenKhachHang",
    name: "tenKhachHang",
    tenviettatkh: "tenVietTatKH",
    ten_viet_tat_kh: "tenVietTatKH",
    ten_viet_tat: "tenVietTatKH",
    viet_tat: "tenVietTatKH",
    short_name: "tenVietTatKH",
    abbreviation: "tenVietTatKH",
    madoitac: "maDoiTac",
    ma_doi_tac: "maDoiTac",
    doi_tac: "maDoiTac",
    ten_doi_tac: "maDoiTac",
    partner: "maDoiTac",
    partner_code: "maDoiTac",
    partner_name: "maDoiTac",
    instructing_firm: "maDoiTac",
    firm: "maDoiTac",
    maquocgia: "maQuocGia",
    ma_quoc_gia: "maQuocGia",
    quoc_gia: "maQuocGia",
    quocgia: "maQuocGia",
    ten_quoc_gia: "maQuocGia",
    country: "maQuocGia",
    country_code: "maQuocGia",
    manganhnghe: "maNganhNghe",
    ma_nganh_nghe: "maNganhNghe",
    nganh_nghe: "maNganhNghe",
    nganhnghe: "maNganhNghe",
    ten_nganh_nghe: "maNganhNghe",
    linh_vuc: "maNganhNghe",
    industry: "maNganhNghe",
    sector: "maNganhNghe",
    nguoilienhe: "nguoiLienHe",
    nguoi_lien_he: "nguoiLienHe",
    lien_he: "nguoiLienHe",
    contact_person: "nguoiLienHe",
    contact: "nguoiLienHe",
    diachi: "diaChi",
    dia_chi: "diaChi",
    address: "diaChi",
    sdt: "sdt",
    so_dien_thoai: "sdt",
    sodienthoai: "sdt",
    dien_thoai: "sdt",
    tel: "sdt",
    tel_no: "sdt",
    phone: "sdt",
    phone_no: "sdt",
    telephone: "sdt",
    email: "email",
    e_mail: "email",
    mail: "email",
    loaikhachhang: "loaiKhachHang",
    loai_khach_hang: "loaiKhachHang",
    loai_kh: "loaiKhachHang",
    loai_chu_don: "loaiKhachHang",
    loai_chu_don_khach_hang: "loaiKhachHang",
    customer_type: "loaiKhachHang",
    masothue: "maSoThue",
    ma_so_thue: "maSoThue",
    mst: "maSoThue",
    ma_so_thue_so_dkkd: "maSoThue",
    tax_code: "maSoThue",
    maquoctich: "maQuocTich",
    ma_quoc_tich: "maQuocTich",
    quoc_tich: "maQuocTich",
    nationality: "maQuocTich",
    trangthai: "trangThai",
    trang_thai: "trangThai",
    status: "trangThai",
    mota: "moTa",
    mo_ta: "moTa",
    description: "moTa",
    desc: "moTa",
    ghichu: "ghiChu",
    ghi_chu: "ghiChu",
    note: "ghiChu",
    notes: "ghiChu",
    makhachhangcu: "maKhachHangCu",
    ma_khach_hang_cu: "maKhachHangCu",
    ma_kh_cu: "maKhachHangCu",
    old_code: "maKhachHangCu",
    manhansu: "maNhanSu",
    ma_nhan_su: "maNhanSu",
    nhan_su_phu_trach: "maNhanSu",
    nguoi_phu_trach: "maNhanSu",
    person_in_charge: "maNhanSu",
    pic: "maNhanSu",
  },
};

export function downloadSystemImportTemplate(entityType) {
  const meta = getSystemEntityMeta(entityType);
  const headers = meta.fields.map((f) => f.templateHeader);
  const ws = XLSX.utils.aoa_to_sheet([headers, meta.sampleRow]);
  ws["!cols"] = headers.map((h) => ({ wch: Math.max(16, Math.min(34, h.length + 6)) }));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, meta.code === "KHACH_HANG" ? PREFERRED_SHEET_NAME : "DoiTac");
  XLSX.writeFile(wb, meta.templateFileName);
}

export async function inspectSpreadsheetForPreview(file, entityType, chosenSheetName = null) {
  const meta = getSystemEntityMeta(entityType);
  const aliases = HEADER_ALIASES[meta.code] || HEADER_ALIASES.DOI_TAC;

  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array", dense: true });
  const sheetNames = workbook.SheetNames || [];
  if (sheetNames.length === 0) {
    throw new Error("Tệp bảng tính không có trang dữ liệu nào.");
  }

  let selectedSheet = chosenSheetName && sheetNames.includes(chosenSheetName) ? chosenSheetName : null;
  if (!selectedSheet) {
    const preferred = sheetNames.find(
      (name) => normalizeHeaderKey(name) === normalizeHeaderKey(PREFERRED_SHEET_NAME)
    );
    selectedSheet = preferred || sheetNames[0];
  }

  const ws = workbook.Sheets[selectedSheet];
  const aoa = XLSX.utils.sheet_to_json(ws, { header: 1, defval: "", raw: false });
  if (aoa.length === 0) {
    return {
      sheetNames,
      selectedSheet,
      headers: [],
      mappedFields: [],
      missingRequiredLabels: meta.requiredForUpload.map(
        (key) => meta.fields.find((f) => f.key === key)?.label || key
      ),
      totalRows: 0,
      previewRows: [],
      valid: false,
    };
  }

  const headerRow = aoa[0].map((v) => String(v ?? "").trim());
  const colIndexToField = {};
  const mappedFieldSet = new Set();

  headerRow.forEach((rawHeader, idx) => {
    const norm = normalizeHeaderKey(rawHeader);
    if (!norm) return;
    const mapped = aliases[norm];
    if (mapped && !mappedFieldSet.has(mapped)) {
      colIndexToField[idx] = mapped;
      mappedFieldSet.add(mapped);
    }
  });

  const missingRequiredKeys = meta.requiredForUpload.filter((k) => !mappedFieldSet.has(k));
  const missingRequiredLabels = missingRequiredKeys.map(
    (k) => meta.fields.find((f) => f.key === k)?.label || k
  );

  let totalRows = 0;
  const previewRows = [];
  for (let i = 1; i < aoa.length; i++) {
    const row = aoa[i] || [];
    const hasContent = row.some((cell) => String(cell ?? "").trim() !== "");
    if (!hasContent) continue;
    totalRows += 1;
    if (previewRows.length < 10) {
      const obj = { _rowNum: i + 1 };
      Object.entries(colIndexToField).forEach(([idxStr, fieldKey]) => {
        obj[fieldKey] = String(row[Number(idxStr)] ?? "").trim();
      });
      previewRows.push(obj);
    }
  }

  return {
    sheetNames,
    selectedSheet,
    headers: headerRow.filter(Boolean),
    mappedFields: [...mappedFieldSet],
    missingRequiredLabels,
    hasAutoGenShortNameNotice: meta.code === "KHACH_HANG" && !mappedFieldSet.has("tenVietTatKH"),
    totalRows,
    previewRows,
    valid: missingRequiredKeys.length === 0 && totalRows > 0,
  };
}

export const resolveSystemBatchNextRoute = (batch, requireApproval = true) => {
  if (!batch?.id) return "/system/import";
  const st = batch.trangThaiBatch;
  if (APPLIED_BATCH_STATUSES.includes(st) || st === "LOI") {
    return `/system/import/batch/${batch.id}/result`;
  }
  if (st === "CHO_PHE_DUYET" && requireApproval) {
    return `/system/import/batch/${batch.id}/approve`;
  }
  return `/system/import/batch/${batch.id}/review`;
};

export const formatSystemActionLabel = (code) => {
  const found = SYSTEM_ACTION_OPTIONS.find((o) => o.value === code);
  return found ? found.label : code || "Chưa xác định";
};

export const parseJsonObject = (val) => {
  if (!val) return null;
  if (typeof val === "object") return val;
  try {
    return JSON.parse(val);
  } catch {
    return null;
  }
};

// --- API wrappers ---
export async function uploadSystemImportBatch({
  file,
  loaiDoiTuong,
  sheetName = "",
  ghiChu = "",
  forceReimport = false,
}) {
  const token = localStorage.getItem("token");
  const formData = new FormData();
  formData.append("file", file);
  formData.append("loaiDoiTuong", loaiDoiTuong);
  if (sheetName) formData.append("sheetName", sheetName);
  if (ghiChu && ghiChu.trim()) formData.append("ghiChu", ghiChu.trim());
  if (forceReimport) formData.append("forceReimport", "true");

  const response = await axios.post(`${getApiBaseUrl()}/system-import/batches`, formData, {
    timeout: 180000,
    headers: {
      "Content-Type": "multipart/form-data",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  return response?.data;
}

export function fetchSystemImportBatches(params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && String(v).trim() !== "") {
      qs.set(k, String(v).trim());
    }
  });
  const query = qs.toString();
  return callAPI({
    method: "get",
    endpoint: `/system-import/batches${query ? `?${query}` : ""}`,
  });
}

export function fetchSystemImportBatchDetail(batchId, params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && String(v).trim() !== "") {
      qs.set(k, String(v).trim());
    }
  });
  const query = qs.toString();
  return callAPI({
    method: "get",
    endpoint: `/system-import/batches/${batchId}${query ? `?${query}` : ""}`,
  });
}

export function reviewSystemImportItem(itemId, payload) {
  return callAPI({
    method: "put",
    endpoint: `/system-import/items/${itemId}/review`,
    data: payload,
  });
}

export function bulkReviewSystemImportItems(batchId, payload) {
  return callAPI({
    method: "put",
    endpoint: `/system-import/batches/${batchId}/items/bulk-review`,
    data: payload,
  });
}

export function submitSystemImportBatch(batchId) {
  return callAPI({
    method: "post",
    endpoint: `/system-import/batches/${batchId}/submit`,
    data: {},
  });
}

export function applySystemImportBatch(batchId) {
  return callAPI({
    method: "post",
    endpoint: `/system-import/batches/${batchId}/apply`,
    data: {},
  });
}

export function rejectSystemImportBatch(batchId, lyDoTuChoi) {
  return callAPI({
    method: "post",
    endpoint: `/system-import/batches/${batchId}/reject`,
    data: { lyDoTuChoi },
  });
}

export function reviseSystemImportBatch(batchId, ghiChu = "") {
  return callAPI({
    method: "post",
    endpoint: `/system-import/batches/${batchId}/revise`,
    data: ghiChu ? { ghiChu } : {},
  });
}

export function fetchSystemImportAuditLogs(batchId) {
  return callAPI({
    method: "get",
    endpoint: `/system-import/batches/${batchId}/audit-logs`,
  });
}

export function resolveSystemImportRef(batchId, payload) {
  return callAPI({
    method: "post",
    endpoint: `/system-import/batches/${batchId}/resolve-ref`,
    data: payload,
  });
}
