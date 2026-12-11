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

export const BATCH_STATUS_META = {
  MOI_TAO: { label: "Mới tạo", color: "default" },
  CHO_DUYET: { label: "Chờ đối soát / duyệt", color: "gold" },
  CHO_RA_SOAT: { label: "Đang rà soát", color: "gold" },
  CHO_DOI_SOAT: { label: "Đang hiệu chỉnh", color: "gold" },
  CHO_PHE_DUYET: { label: "Chờ phê duyệt", color: "processing" },
  BI_TU_CHOI: { label: "Bị từ chối", color: "error" },
  DA_DUYET: { label: "Đã duyệt sẵn sàng", color: "cyan" },
  DA_AP_DUNG: { label: "Đã cập nhật CSDL", color: "success" },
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
  DA_AP_DUNG: { label: "Đã ghi CSDL", color: "success" },
  TU_CHOI: { label: "Bỏ qua / Từ chối", color: "default" },
  LOI: { label: "Lỗi dữ liệu", color: "error" },
};

export const ACTION_OPTIONS = [
  { value: "CAP_NHAT_BO_SUNG", label: "Bổ sung ô trống" },
  { value: "TAO_MOI", label: "Tạo đơn mới" },
  { value: "GHI_DE_CO_CHON_LOC", label: "Ghi đè có chọn lọc" },
  { value: "BO_QUA", label: "Bỏ qua" },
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

export const APPLIED_BATCH_STATUSES = ["DA_AP_DUNG", "HOAN_TAT"];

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

export const resolveBatchNextRoute = (batch) => {
  if (!batch?.id) return "/vn/import/overview";
  const st = batch.trangThaiBatch;
  if (APPLIED_BATCH_STATUSES.includes(st) || st === "LOI") {
    return `/vn/import/batch/${batch.id}/result`;
  }
  if (st === "CHO_PHE_DUYET" || st === "BI_TU_CHOI") {
    return `/vn/import/batch/${batch.id}/approve`;
  }
  return `/vn/import/batch/${batch.id}/review`;
};

const RAW_SQL_ERROR_PATTERN =
  /cannot add or update|foreign key constraint|constraint\s+`|sequelize|references\s+`|er_no_referenced|er_dup_entry|qlcv_db|sqlsyntax|unknown column/i;

export const formatFriendlyImportError = (err, fallback = "Có lỗi xảy ra, vui lòng thử lại.") => {
  const rawMsg =
    typeof err === "string"
      ? err
      : err?.response?.data?.message || err?.message || "";
  if (!rawMsg) return fallback;
  if (RAW_SQL_ERROR_PATTERN.test(rawMsg)) {
    return "Dữ liệu liên kết chưa hợp lệ (ví dụ: nhóm hàng hóa/dịch vụ hoặc danh mục tham chiếu chưa khớp). Vui lòng kiểm tra lại hoặc báo quản trị viên.";
  }
  return rawMsg;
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
  MATCHED_EXISTING: { label: "Khớp CRM", color: "green" },
  WILL_CREATE_NEW: { label: "Tạo KH mới", color: "gold" },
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
