export const TINH_TRANG_PHAP_LY_OPTIONS = [
  { value: "CON_HIEU_LUC", label: "Còn hiệu lực" },
  { value: "HET_HIEU_LUC", label: "Hết hiệu lực" },
  { value: "BI_HUY_BO", label: "Bị hủy bỏ" },
  { value: "CHAM_DUT_HIEU_LUC", label: "Chấm dứt hiệu lực" },
  { value: "DANG_GIA_HAN", label: "Đang gia hạn" },
];

const TINH_TRANG_MAP = {
  CON_HIEU_LUC: {
    label: "Còn hiệu lực",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  HET_HIEU_LUC: {
    label: "Hết hiệu lực",
    badgeClass: "bg-red-50 text-red-700 border-red-200",
  },
  BI_HUY_BO: {
    label: "Bị hủy bỏ",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
  },
  CHAM_DUT_HIEU_LUC: {
    label: "Chấm dứt hiệu lực",
    badgeClass: "bg-gray-100 text-gray-700 border-gray-300",
  },
  DANG_GIA_HAN: {
    label: "Đang gia hạn",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
  },
};

export function getTinhTrangPhapLyLabel(code) {
  if (!code) return "Còn hiệu lực";
  return TINH_TRANG_MAP[code]?.label || code;
}

export function getTinhTrangPhapLyBadgeClass(code) {
  if (!code) return TINH_TRANG_MAP.CON_HIEU_LUC.badgeClass;
  return TINH_TRANG_MAP[code]?.badgeClass || "bg-slate-100 text-slate-700 border-slate-200";
}

export const GCN_VN_DEADLINE_FILTER_OPTIONS = [
  { value: "SAP_HET_HAN_GIA_HAN", label: "🔔 Sắp đến hạn gia hạn (≤ 180 ngày)" },
  { value: "DA_HET_HAN", label: "🚨 Đã hết hạn bằng" },
];

export const LOAI_CAP_LAI_OPTIONS = [
  { value: "CAP_LAI", label: "Cấp lại Văn bằng bảo hộ" },
  { value: "CAP_PHO_BAN", label: "Cấp phó bản Văn bằng bảo hộ" },
];

export const LY_DO_CAP_LAI_OPTIONS = [
  { value: "MAT", label: "Bị mất" },
  { value: "HONG", label: "Bị hỏng, rách, bẩn, phai mờ" },
  { value: "THAO_ROI", label: "Bị tháo rời, mất dấu giáp lai" },
  { value: "PHO_BAN", label: "Yêu cầu cấp phó bản" },
  { value: "KHAC", label: "Lý do khác" },
];

export function getLoaiCapLaiLabel(code) {
  return LOAI_CAP_LAI_OPTIONS.find((o) => o.value === code)?.label || "Cấp lại Văn bằng bảo hộ";
}

export function getLyDoCapLaiLabel(code) {
  if (!code) return "—";
  return LY_DO_CAP_LAI_OPTIONS.find((o) => o.value === code)?.label || code;
}
