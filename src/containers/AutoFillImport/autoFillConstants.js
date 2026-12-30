import React from "react";
import { Tag } from "antd";

export const OBJECT_TYPES = [
  { value: "NHAN_HIEU", label: "Nhãn hiệu (VN)", disabled: false },
  { value: "KIEU_DANG", label: "Kiểu dáng CN (Sắp mở rộng)", disabled: true },
  { value: "SANG_CHE", label: "Sáng chế / GPHI (Sắp mở rộng)", disabled: true },
  { value: "BAN_QUYEN", label: "Bản quyền (Sắp mở rộng)", disabled: true },
];

export const BATCH_STEPS = [
  { id: 1, key: "upload", label: "1. Tải file" },
  { id: 2, key: "validate", label: "2. Kiểm cấu trúc" },
  { id: 3, key: "match", label: "3. Đối chiếu" },
  { id: 4, key: "review", label: "4. Hiệu chỉnh" },
  { id: 5, key: "pending", label: "5. Chờ duyệt" },
  { id: 6, key: "approve", label: "6. Phê duyệt" },
  { id: 7, key: "result", label: "7. Kết quả" },
];

export const BATCH_STEPS_DIRECT = [
  { id: 1, key: "upload", label: "1. Tải file" },
  { id: 2, key: "validate", label: "2. Kiểm cấu trúc" },
  { id: 3, key: "match", label: "3. Đối chiếu" },
  { id: 4, key: "review", label: "4. Hiệu chỉnh" },
  { id: 5, key: "result", label: "5. Kết quả" },
];

export const getBatchSteps = (requireApproval = true) =>
  requireApproval ? BATCH_STEPS : BATCH_STEPS_DIRECT;

export const BATCH_STATUS_META = {
  MOI_TAO: { label: "Mới tạo", color: "default" },
  CHO_DUYET: { label: "Chờ đối soát / duyệt", color: "gold" },
  CHO_RA_SOAT: { label: "Đang rà soát", color: "gold" },
  CHO_DOI_SOAT: { label: "Đang hiệu chỉnh", color: "gold" },
  CHO_PHE_DUYET: { label: "Chờ phê duyệt", color: "processing" },
  BI_TU_CHOI: { label: "Bị từ chối", color: "error" },
  DA_DUYET: { label: "Đã duyệt sẵn sàng", color: "cyan" },
  DA_AP_DUNG: { label: "Đã cập nhật hệ thống", color: "success" },
  HOAN_TAT: { label: "Hoàn tất áp dụng", color: "success" },
  MOT_PHAN: { label: "Áp dụng một phần", color: "orange" },
  DA_AP_DUNG_MOT_PHAN: { label: "Áp dụng một phần", color: "orange" },
  AP_DUNG_MOT_PHAN: { label: "Áp dụng một phần", color: "orange" },
  LOI: { label: "Lỗi xử lý", color: "error" },
};

export const REVIEW_STATUS_META = {
  CHO_DUYET: { label: "Chờ duyệt", color: "blue" },
  CAN_TRA_SOAT: { label: "Cần rà soát", color: "warning" },
  DA_DUYET: { label: "Hợp lệ / Đã duyệt", color: "cyan" },
  DA_AP_DUNG: { label: "Đã lưu hệ thống", color: "success" },
  TU_CHOI: { label: "Bỏ qua / Từ chối", color: "default" },
  LOI: { label: "Lỗi dữ liệu", color: "error" },
};

export const MATCH_STATUS_META = {
  MATCH_NEW: { label: "Tạo mới", color: "blue" },
  MATCH_EXACT: { label: "Khớp hồ sơ", color: "cyan" },
  MATCH_UNCHANGED: { label: "Không đổi", color: "default" },
  MATCH_CONFLICT: { label: "Cần rà soát", color: "warning" },
  ROW_ERROR: { label: "Lỗi dữ liệu", color: "error" },
  CHUA_DOI_CHIEU: { label: "Chưa đối chiếu", color: "default" },
};

export const TRANG_THAI_VU_VIEC_LABELS = {
  "1": "Đang giải quyết",
  "2": "Cấp bằng",
  "3": "Từ chối",
  "4": "Rút đơn",
  "5": "Đóng đơn",
  "6": "Không theo đuổi",
};

export const DATE_FIELD_KEYS = new Set([
  "ngayNopDon",
  "ngayCapBang",
  "ngayHetHanBang",
  "ngayCongBoDon",
  "ngayCongBo",
  "ngayCongVan",
  "hanTraLoi",
  "ngayKyToKhai",
  "ngayUuTien",
  "hanNopBanGocGUQ",
  "ngayNopBanGocGUQ",
  "ngayNhanThongBaoTuChoiTD",
  "ngayKQThamDinhHinhThuc",
]);

/**
 * Định dạng chuỗi ngày (YYYY-MM-DD, YYYY.MM.DD, YYYY/MM/DD, DD/MM/YYYY, ISO) sang DD/MM/YYYY.
 */
export const formatDateVi = (val) => {
  if (val === undefined || val === null) return "";
  const s = String(val).trim();
  if (!s) return "";
  const isoMatch = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:T.*)?$/);
  if (isoMatch) {
    const [, y, m, d] = isoMatch;
    return `${String(Number(d)).padStart(2, "0")}/${String(Number(m)).padStart(2, "0")}/${y}`;
  }
  const vnMatch = s.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/);
  if (vnMatch) {
    const [, d, m, y] = vnMatch;
    return `${String(Number(d)).padStart(2, "0")}/${String(Number(m)).padStart(2, "0")}/${y}`;
  }
  return s;
};

/**
 * Định dạng giá trị trường dữ liệu sang dạng hiển thị thân thiện tiếng Việt (ngày -> DD/MM/YYYY).
 */
export const formatFieldValueVi = (fieldKey, val) => {
  if (fieldKey === "linkAnh" || fieldKey === "linkAnhUrl") {
    return val ? "Có ảnh" : "Chưa có";
  }
  if (val === undefined || val === null || String(val).trim() === "") return "—";
  if (DATE_FIELD_KEYS.has(fieldKey)) {
    return formatDateVi(val) || "—";
  }
  if (fieldKey === "trangThaiVuViec") {
    return TRANG_THAI_VU_VIEC_LABELS[String(val).trim()] || String(val);
  }
  if (fieldKey === "kenhNopDon") {
    const upper = String(val).trim().toUpperCase();
    if (upper === "MADRID") return "Madrid";
    if (upper === "QUOC_GIA") return "Quốc gia";
  }
  return String(val);
};

export const ACTION_OPTIONS = [
  { value: "CAP_NHAT_BO_SUNG", label: "Bổ sung ô trống" },
  { value: "TAO_MOI", label: "Tạo đơn mới" },
  { value: "GHI_DE_CO_CHON_LOC", label: "Ghi đè có chọn lọc" },
  { value: "BO_QUA", label: "Bỏ qua" },
  { value: "CHUA_XAC_DINH", label: "Chưa xác định", disabled: true },
];

export const PENDING_BATCH_STATUSES = [
  "CHO_PHE_DUYET",
  "CHO_DUYET",
  "CHO_RA_SOAT",
  "CHO_DOI_SOAT",
  "DA_DUYET",
];

export const REJECTED_BATCH_STATUSES = [
  "BI_TU_CHOI",
  "LOI",
  "MOT_PHAN",
  "DA_AP_DUNG_MOT_PHAN",
  "AP_DUNG_MOT_PHAN",
];

export const DIRECT_IN_PROGRESS_BATCH_STATUSES = [
  "MOI_TAO",
  "CHO_DUYET",
  "CHO_RA_SOAT",
  "CHO_DOI_SOAT",
  "CHO_PHE_DUYET",
  "DA_DUYET",
];

export const DIRECT_ERROR_BATCH_STATUSES = [
  "LOI",
  "MOT_PHAN",
  "DA_AP_DUNG_MOT_PHAN",
  "AP_DUNG_MOT_PHAN",
];

export const APPLIED_BATCH_STATUSES = ["DA_AP_DUNG", "HOAN_TAT"];

const WRITTEN_BATCH_STATUSES = [
  ...APPLIED_BATCH_STATUSES,
  "MOT_PHAN",
  "DA_AP_DUNG_MOT_PHAN",
  "AP_DUNG_MOT_PHAN",
];

// Lô đã ghi dữ liệu vào hệ thống thì không được xóa
export const canDeleteBatch = (batch) =>
  Boolean(batch?.id) &&
  !WRITTEN_BATCH_STATUSES.includes(batch.trangThaiBatch) &&
  Number(batch.soBanGhiDaApDung || 0) === 0;

export const renderStatusTag = (status, map = BATCH_STATUS_META) => {
  const meta = map[status] || { label: status || "—", color: "default" };
  return <Tag color={meta.color}>{meta.label}</Tag>;
};

export const isBatchLockedStatus = (batch) =>
  Boolean(
    batch &&
    (["CHO_PHE_DUYET", "DA_AP_DUNG", "HOAN_TAT"].includes(batch.trangThaiBatch) ||
      batch.snapshotLockedAt)
  );

export const resolveBatchNextRoute = (batch, requireApproval = true) => {
  if (!batch?.id) return "/vn/import/overview";
  const st = batch.trangThaiBatch;
  if (APPLIED_BATCH_STATUSES.includes(st) || st === "LOI") {
    return `/vn/import/batch/${batch.id}/result`;
  }
  if (st === "CHO_PHE_DUYET" || st === "BI_TU_CHOI") {
    return requireApproval
      ? `/vn/import/batch/${batch.id}/approve`
      : `/vn/import/batch/${batch.id}/review`;
  }
  return `/vn/import/batch/${batch.id}/match`;
};

const RAW_SQL_ERROR_PATTERN =
  /cannot add or update|foreign key constraint|constraint\s+`|sequelize|references\s+`|er_no_referenced|er_dup_entry|qlcv_db|sqlsyntax|unknown column/i;

export const SOURCE_LABELS_VI = {
  CONG_BAO_A: "Công báo A",
  CONG_BAO_B: "Công báo B",
  CONG_VAN: "Công văn Cục SHTT",
  EXCEL: "Đơn cũ / eFiling",
  TO_KHAI_EFILING: "Đơn cũ / eFiling",
  TO_KHAI_CU: "Đơn cũ / eFiling",
};

export const formatSourceLabel = (code) => {
  if (!code) return "—";
  const key = String(code).trim().toUpperCase();
  return SOURCE_LABELS_VI[key] || code;
};

export const formatBatchStatusLabel = (status) => {
  if (!status) return "—";
  const key = String(status).trim().toUpperCase();
  return BATCH_STATUS_META[key]?.label || status;
};

export const formatReviewStatusLabel = (status) => {
  if (!status) return "—";
  const key = String(status).trim().toUpperCase();
  return REVIEW_STATUS_META[key]?.label || status;
};

export const ACTION_LABELS_VI = {
  ...ACTION_OPTIONS.reduce((acc, item) => {
    acc[item.value] = item.label;
    return acc;
  }, {}),
  CHUA_XAC_DINH: "Chưa xác định",
};

export const formatActionLabel = (code) => {
  if (!code) return "Chưa xác định";
  const key = String(code).trim().toUpperCase();
  return ACTION_LABELS_VI[key] || "Chưa xác định";
};

export const AUDIT_ACTION_LABELS_VI = {
  UPLOAD_PARSED: "Tải tệp & kiểm tra cấu trúc",
  ITEM_REVIEWED: "Hiệu chỉnh dòng dữ liệu",
  SUBMITTED: "Trình phê duyệt",
  REJECTED: "Từ chối trả về",
  REVISED: "Mở lại hiệu chỉnh",
  APPLIED: "Phê duyệt & cập nhật",
  APPROVED_APPLIED: "Phê duyệt & cập nhật",
  APPROVED_AND_APPLIED: "Phê duyệt & cập nhật",
  DIRECT_APPLIED: "Tự động nhập liệu (không qua duyệt)",
  APPLY_CONFLICT: "Xung đột dữ liệu khi cập nhật",
};

export const formatAuditActionLabel = (code) => {
  if (!code) return "—";
  const key = String(code).trim().toUpperCase();
  return AUDIT_ACTION_LABELS_VI[key] || code;
};

export const formatAuditDetailVi = (detailJson) => {
  if (!detailJson || typeof detailJson !== "object") return "—";
  const parts = [];
  if (detailJson.tenFileNguon) parts.push(`Tệp: ${detailJson.tenFileNguon}`);
  if (detailJson.tongSoBanGhi !== undefined) parts.push(`Tổng: ${detailJson.tongSoBanGhi} dòng`);
  const appliedCount = detailJson.appliedCount ?? detailJson.soBanGhiDaApDung;
  if (appliedCount !== undefined) parts.push(`Đã cập nhật: ${appliedCount} hồ sơ`);
  if (detailJson.dongSo !== undefined) parts.push(`Dòng ${detailJson.dongSo}`);
  if (detailJson.soDon) parts.push(`Số đơn: ${detailJson.soDon}`);
  if (detailJson.lyDoTuChoi) parts.push(`Lý do: ${detailJson.lyDoTuChoi}`);
  if (detailJson.previousStatus) {
    parts.push(`Trạng thái cũ: ${formatBatchStatusLabel(detailJson.previousStatus)}`);
  }
  if (Array.isArray(detailJson.conflicts) && detailJson.conflicts.length > 0) {
    parts.push(`Xung đột: ${detailJson.conflicts.length} hồ sơ`);
  }
  if (detailJson.ghiChu) parts.push(`Ghi chú: ${detailJson.ghiChu}`);
  return parts.length > 0 ? parts.join(" • ") : "Đã ghi nhận thao tác";
};

const humanizeTechnicalText = (msg) => {
  let out = String(msg || "");
  out = out.replace(/\.?\s*Truyền\s+forceReimport\s*=\s*true[^.]*\.?/gi, ".");
  const statusMap = {
    ...Object.fromEntries(Object.entries(BATCH_STATUS_META).map(([k, v]) => [k, v.label])),
    ...Object.fromEntries(Object.entries(REVIEW_STATUS_META).map(([k, v]) => [k, v.label])),
    ROW_ERROR: "Lỗi dữ liệu",
    MATCH_CONFLICT: "Cần rà soát",
    MATCH_UNCHANGED: "Không thay đổi",
    MATCH_NEW: "Tạo mới",
    MATCH_EXACT: "Khớp hồ sơ",
  };
  Object.entries(statusMap).forEach(([code, label]) => {
    out = out.replace(new RegExp(`\\b${code}\\b`, "g"), label);
  });
  out = out
    .replace(/Nguyên tắc 4 mắt:\s*Người trình duyệt không được tự phê duyệt lô của chính mình/gi, "Tài khoản nhân viên chưa được tự phê duyệt lô do chính mình trình. Vui lòng chờ Quản lý hoặc Ban giám đốc phê duyệt.")
    .replace(/Nguyên tắc 4 mắt:\s*/gi, "")
    .replace(/File\/dữ liệu này đã được import ở batch/gi, "Tệp này đã từng được nhập ở lô")
    .replace(/tạo batch mới/gi, "tạo lô mới")
    .replace(/batch AutoFill/gi, "lô nhập liệu")
    .replace(/item AutoFill/gi, "dòng dữ liệu")
    .replace(/cần Revise và Submit lại trước khi Apply/gi, "vui lòng mở hiệu chỉnh và trình duyệt lại trước khi cập nhật")
    .replace(/trước khi Revise/gi, "trước khi mở hiệu chỉnh lại")
    .replace(/đơn đăng ký active/gi, "đơn đăng ký đang theo dõi")
    .replace(/\bCSDL\b/g, "hệ thống")
    .replace(/\bCRM\b/g, "danh mục khách hàng")
    .replace(/\s*\(lyDoHieuChinh\)/gi, "")
    .replace(/\s*\(lyDoTuChoi\)/gi, "")
    .replace(/\.\s*\./g, ".")
    .trim();
  return out;
};

export const formatFriendlyImportError = (err, fallback = "Có lỗi xảy ra, vui lòng thử lại.") => {
  const rawMsg =
    typeof err === "string"
      ? err
      : err?.response?.data?.message || err?.message || "";
  if (!rawMsg) return fallback;
  if (/status code 5\d\d/i.test(rawMsg)) return "Hệ thống đang gặp sự cố khi xử lý tệp. Vui lòng thử lại hoặc báo quản trị viên.";
  if (/status code 413/i.test(rawMsg)) return "Tệp hoặc dữ liệu gửi lên quá lớn. Vui lòng chia nhỏ tệp.";
  if (/network error/i.test(rawMsg)) return "Không kết nối được máy chủ. Vui lòng kiểm tra mạng và thử lại.";
  if (/timeout/i.test(rawMsg)) return "Máy chủ xử lý quá lâu. Vui lòng thử lại sau ít phút.";
  if (RAW_SQL_ERROR_PATTERN.test(rawMsg)) {
    return "Dữ liệu liên kết chưa hợp lệ (ví dụ: nhóm hàng hóa/dịch vụ hoặc danh mục tham chiếu chưa khớp). Vui lòng kiểm tra lại hoặc báo quản trị viên.";
  }
  return humanizeTechnicalText(rawMsg);
};

export const GUQ_ORIGINAL_STATUS_LABELS = {
  BAN_GOC_KEM_THEO: "Bản gốc kèm theo đơn",
  BAN_SAO_NOP_GOC_SAU: "Bản sao (nộp bản gốc sau)",
  BAN_GOC_DA_NOP_THEO_DON_KHAC: "Bản gốc đã nộp theo đơn khác",
  DA_NOP_BAN_GOC: "Đã nộp bản gốc",
  KHONG_CO_GUQ: "Không có GUQ (tự nộp)",
};

export const formatGuqOriginalStatus = (code) => {
  if (!code) return "—";
  const key = String(code).trim().toUpperCase();
  return GUQ_ORIGINAL_STATUS_LABELS[key] || code;
};

export const CUSTOMER_RESOLUTION_META = {
  MATCHED_EXISTING: { label: "Khớp khách hàng", color: "green" },
  WILL_CREATE_NEW: { label: "Đã duyệt tạo KH mới", color: "cyan" },
  NEEDS_REVIEW_FUZZY: { label: "Gần giống KH đã có", color: "orange" },
  PENDING_NEW_CUSTOMER: { label: "Chờ duyệt tạo KH mới", color: "gold" },
  CONFLICT_PREFIX_MISMATCH: { label: "Trùng mã KH khác", color: "red" },
  CONFLICT_MULTIPLE_NAME: { label: "Trùng nhiều KH", color: "orange" },
  SKIPPED_NO_INFO: { label: "Chưa có KH", color: "default" },
  NOT_APPLICABLE: { label: "—", color: "default" },
};

export const GUQ_RESOLUTION_META = {
  LINKED_EXISTING: { label: "Dùng GUQ sẵn có", color: "green" },
  MATCHED_EXISTING: { label: "Dùng GUQ sẵn có", color: "green" },
  WILL_CREATE_NEW: { label: "Tạo GUQ theo vụ việc", color: "cyan" },
  NOT_APPLICABLE: { label: "Không tạo GUQ", color: "default" },
  NOT_NEEDED: { label: "Không tạo GUQ", color: "default" },
};
