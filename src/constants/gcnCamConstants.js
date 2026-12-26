import dayjs from "dayjs";

export const GCN_CAM_STATUS_OPTIONS = [
    { value: "1", label: "Chưa làm gì" },
    { value: "2", label: "Đang xử lý gia hạn" },
    { value: "3", label: "Đang xử lý Affidavit" },
    { value: "4", label: "Không xử lý gia hạn" },
    { value: "5", label: "Không xử lý Affidavit" },
    { value: "6", label: "Đã ghi nhận Tuyên thệ sử dụng" },
    { value: "7", label: "Đã ghi nhận Tuyên thệ không sử dụng" },
];

export const AFFIDAVIT_TYPE_OPTIONS = [
    { value: "SU_DUNG", label: "Tuyên thệ sử dụng" },
    { value: "KHONG_SU_DUNG", label: "Tuyên thệ không sử dụng" },
];

export const KENH_NOP_DON_KH_OPTIONS = [
    { value: "QUOC_GIA", label: "Nộp đơn quốc gia trực tiếp (Campuchia)" },
    { value: "MADRID", label: "Đăng ký quốc tế theo Hệ thống Madrid chỉ định Campuchia" },
];

export const LOAI_DAU_HIEU_KH_OPTIONS = [
    { value: "CHU", label: "Nhãn hiệu chữ (Word Mark)" },
    { value: "HINH", label: "Nhãn hiệu hình (Figurative Mark)" },
    { value: "KET_HOP", label: "Nhãn hiệu kết hợp chữ và hình" },
    { value: "NHAN", label: "Nhãn hàng hóa (Label)" },
    { value: "BAO_BI", label: "Bao bì / Hình dáng sản phẩm" },
    { value: "BA_CHIEU", label: "Dấu hiệu ba chiều (3D Mark)" },
    { value: "ANH_TOAN_KY", label: "Ảnh toàn ký (Hologram)" },
    { value: "TO_HOP_MAU", label: "Tổ hợp màu sắc (từ 2 màu trở lên)" },
];

export const TRANG_THAI_HO_SO_KH_OPTIONS = [
    { value: "DA_NOP_DON", label: "Đã nộp đơn" },
    { value: "DANG_THAM_DINH", label: "Đang thẩm định (HT + ND)" },
    { value: "THONG_BAO_TU_CHOI_TAM_THOI", label: "Thông báo dự định từ chối" },
    { value: "DA_CAP_VAN_BANG_DIEN_TU", label: "Đã cấp văn bằng" },
    { value: "HET_HIEU_LUC_TU_BO", label: "Hết hiệu lực / Từ bỏ đơn" },
];

export const TRANG_THAI_HIEU_LUC_KH_OPTIONS = [
    { value: "DA_CAP_CHO_CONG_BO", label: "Đã cấp văn bằng – Chờ công bố" },
    { value: "DA_CONG_BO_CHO_PHAN_DOI", label: "Đã công bố – Trong thời hạn phản đối (90 ngày)" },
    { value: "DANG_GIAI_QUYET_PHAN_DOI", label: "Đang giải quyết phản đối" },
    { value: "DANG_CO_HIEU_LUC_ON_DINH", label: "Đang có hiệu lực ổn định" },
    { value: "TRONG_AN_HAN_GIA_HAN", label: "Trong thời gian ân hạn gia hạn (6 tháng)" },
    { value: "CHAM_DUT_HIEU_LUC", label: "Chấm dứt hiệu lực" },
    { value: "BI_HUY_BO", label: "Bị hủy bỏ" },
];

const TRANG_THAI_HIEU_LUC_KH_MAP = {
    DA_CAP_CHO_CONG_BO: {
        label: "Đã cấp văn bằng – Chờ công bố",
        badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
    },
    DA_CONG_BO_CHO_PHAN_DOI: {
        label: "Đã công bố – Chờ phản đối (90 ngày)",
        badgeClass: "bg-amber-50 text-amber-800 border-amber-300",
    },
    DANG_GIAI_QUYET_PHAN_DOI: {
        label: "Đang giải quyết phản đối",
        badgeClass: "bg-orange-50 text-orange-800 border-orange-300",
    },
    DANG_CO_HIEU_LUC_ON_DINH: {
        label: "Đang có hiệu lực ổn định",
        badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    TRONG_AN_HAN_GIA_HAN: {
        label: "Trong ân hạn gia hạn (6 tháng)",
        badgeClass: "bg-yellow-50 text-yellow-800 border-yellow-300",
    },
    CHAM_DUT_HIEU_LUC: {
        label: "Chấm dứt hiệu lực",
        badgeClass: "bg-gray-100 text-gray-700 border-gray-300",
    },
    BI_HUY_BO: {
        label: "Bị hủy bỏ",
        badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
    },
};

export const AFFIDAVIT_STATUS_OPTIONS = [
    { value: "CHUA_DEN_HAN", label: "Chưa đến hạn" },
    { value: "TRONG_HAN_NOP", label: "Trong hạn nộp (Năm 5 – Năm 6)" },
    { value: "DA_NOP", label: "Đã nộp" },
    { value: "DA_GHI_NHAN", label: "Đã được ghi nhận" },
    { value: "QUA_HAN", label: "Quá hạn" },
];

const AFFIDAVIT_STATUS_MAP = {
    CHUA_DEN_HAN: {
        label: "Chưa đến hạn",
        badgeClass: "bg-slate-50 text-slate-700 border-slate-200",
    },
    TRONG_HAN_NOP: {
        label: "Trong hạn nộp (Năm 5–6)",
        badgeClass: "bg-amber-50 text-amber-800 border-amber-300",
    },
    DA_NOP: {
        label: "Đã nộp",
        badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
    },
    DA_GHI_NHAN: {
        label: "Đã được ghi nhận",
        badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    QUA_HAN: {
        label: "Quá hạn Affidavit",
        badgeClass: "bg-red-50 text-red-700 border-red-300",
    },
};

export const LY_DO_CHAM_DUT_HUY_BO_KH_OPTIONS = [
    { value: "HET_HAN_KHONG_GIA_HAN", label: "Hết hạn không gia hạn" },
    { value: "KHONG_NOP_TUYEN_THE", label: "Không nộp Bản tuyên thệ sử dụng (Affidavit)" },
    { value: "KHONG_SU_DUNG_5_NAM", label: "Không sử dụng liên tục 5 năm không có lý do chính đáng" },
    { value: "KHONG_TUAN_THU_HAN_CHE_90_NGAY", label: "Không tuân thủ điều kiện hạn chế trong 90 ngày" },
    { value: "MAT_DIA_CHI_GIAO_DICH_KH", label: "Mất địa chỉ giao dịch tại Campuchia" },
    { value: "BI_HUY_BO_BEN_THU_BA", label: "Bị hủy bỏ theo yêu cầu của bên thứ ba" },
    { value: "TU_NGUYEN_TU_BO", label: "Chủ sở hữu tự nguyện từ bỏ" },
];

export const LOAI_THONG_BAO_TU_CHOI_KH_OPTIONS = [
    { value: "NOI_DUNG_60_NGAY", label: "Từ chối tạm thời / Nội dung (Hạn 60 ngày)" },
    { value: "HINH_THUC_45_NGAY", label: "Yêu cầu sửa đổi hình thức (Hạn 45 ngày)" },
];

export const LY_DO_TU_CHOI_KH_OPTIONS = [
    { value: "THIEU_KHA_NANG_PHAN_BIET", label: "Thiếu khả năng phân biệt" },
    { value: "THIEU_DISCLAIMER", label: "Thiếu tuyên bố loại trừ phạm vi bảo hộ (Disclaimer)" },
    { value: "TRUNG_TUONG_TU_DOI_CHUNG", label: "Trùng / Tương tự gây nhầm lẫn với nhãn hiệu đối chứng" },
    { value: "HINH_THUC", label: "Thiếu sót hình thức / Phân loại HHDV / Tài liệu" },
    { value: "KHAC", label: "Lý do khác" },
];

export const LOAI_BAN_NOP_OPTIONS = [
    { value: "CHUA_NOP", label: "Chưa nộp" },
    { value: "DA_NOP_BAN_QUET", label: "Đã nộp bản quét" },
    { value: "DA_NOP_BAN_GOC", label: "Đã nộp bản gốc" },
];

export const KET_QUA_PHAN_DOI_KH_OPTIONS = [
    { value: "DANG_GIAI_QUYET", label: "Đang giải quyết phản đối" },
    { value: "GIU_NGUYEN_HIEU_LUC", label: "Giữ nguyên hiệu lực văn bằng" },
    { value: "HUY_BO_VAN_BANG", label: "Hủy bỏ văn bằng" },
    { value: "TU_BO_DO_QUA_HAN", label: "Từ bỏ đăng ký do quá hạn phản biện (45 ngày)" },
];

export const PHAM_VI_LI_XANG_OPTIONS = [
    { value: "KHONG_DOC_QUYEN", label: "Không độc quyền (Non-exclusive)" },
    { value: "DOC_QUYEN", label: "Độc quyền (Exclusive)" },
];

export const GCN_CAM_DEADLINE_FILTER_OPTIONS = [
    { value: "TRONG_HAN_AFFIDAVIT", label: "📝 Trong hạn nộp Affidavit (Năm 5–6)" },
    { value: "QUA_HAN_AFFIDAVIT", label: "🚨 Quá hạn nộp Affidavit" },
    { value: "TRONG_HAN_GIA_HAN", label: "🔔 Trong hạn gia hạn (Trước hết hạn ≤ 6 tháng)" },
    { value: "TRONG_AN_HAN_GIA_HAN", label: "⚠️ Trong ân hạn gia hạn muộn (+6 tháng)" },
    { value: "DA_HET_HAN", label: "⛔ Đã hết hạn bằng" },
];

export const getGcnCamStatusLabel = (value) => {
    if (value === null || value === undefined || value === "") return "";
    const found = GCN_CAM_STATUS_OPTIONS.find((opt) => opt.value === String(value));
    return found ? found.label : String(value);
};

export const getAffidavitTypeLabel = (value) => {
    if (!value) return "";
    const found = AFFIDAVIT_TYPE_OPTIONS.find((opt) => opt.value === value);
    return found ? found.label : value;
};

export const getTrangThaiHoSoKHLabel = (value) => {
    if (!value) return "";
    if (value === "KHOI_TAO_TRA_CUU") return "Nộp đơn";
    const found = TRANG_THAI_HO_SO_KH_OPTIONS.find((opt) => opt.value === value);
    return found ? found.label : value;
};

export const getTrangThaiHieuLucKHLabel = (value) => {
    if (!value) return "Đã cấp văn bằng – Chờ công bố";
    return TRANG_THAI_HIEU_LUC_KH_MAP[value]?.label || value;
};

export const getTrangThaiHieuLucKHBadgeClass = (value) => {
    if (!value) return TRANG_THAI_HIEU_LUC_KH_MAP.DA_CAP_CHO_CONG_BO.badgeClass;
    return TRANG_THAI_HIEU_LUC_KH_MAP[value]?.badgeClass || "bg-slate-100 text-slate-700 border-slate-200";
};

export const getAffidavitStatusLabel = (value) => {
    if (!value) return "Chưa xác định";
    return AFFIDAVIT_STATUS_MAP[value]?.label || value;
};

export const getAffidavitStatusBadgeClass = (value) => {
    if (!value) return "bg-slate-50 text-slate-600 border-slate-200";
    return AFFIDAVIT_STATUS_MAP[value]?.badgeClass || "bg-slate-50 text-slate-700 border-slate-200";
};

export const getLyDoChamDutHuyBoKHLabel = (value) => {
    if (!value) return "";
    const found = LY_DO_CHAM_DUT_HUY_BO_KH_OPTIONS.find((opt) => opt.value === value);
    return found ? found.label : value;
};

export const getLoaiDauHieuKHLabel = (value) => {
    if (!value) return "";
    const found = LOAI_DAU_HIEU_KH_OPTIONS.find((opt) => opt.value === value);
    return found ? found.label : value;
};

export const getLoaiBanNopLabel = (value) => {
    if (!value) return "Chưa nộp";
    const found = LOAI_BAN_NOP_OPTIONS.find((opt) => opt.value === value);
    return found ? found.label : value;
};

/* ================== 8 CÔNG THỨC THỜI HẠN CAMPUCHIA ================== */

const parseValidDate = (d) => {
    if (!d) return null;
    const parsed = dayjs(d);
    return parsed.isValid() ? parsed : null;
};

/** 1. Bổ sung bản gốc Giấy ủy quyền = Ngày nộp đơn + 1 tháng */
export const calcHanNopBanGocGUQ = (ngayNopDon) => {
    const p = parseValidDate(ngayNopDon);
    return p ? p.add(1, "month").format("YYYY-MM-DD") : null;
};

/** 1b. Hoàn thành tài liệu bắt buộc (Campuchia) = Ngày nộp đơn + 2 tháng */
export const calcHanHoanThanhTaiLieuKH = (ngayNopDon) => {
    const p = parseValidDate(ngayNopDon);
    return p ? p.add(2, "month").format("YYYY-MM-DD") : null;
};

/** 2. Bổ sung bản gốc tài liệu ưu tiên = Ngày nộp đơn + 1 tháng & kiểm tra 6 tháng Công ước Paris */
export const calcHanNopBanGocUuTien = (ngayNopDon) => {
    const p = parseValidDate(ngayNopDon);
    return p ? p.add(1, "month").format("YYYY-MM-DD") : null;
};

export const validatePriority6Months = (ngayUuTien, ngayNopDon) => {
    const u = parseValidDate(ngayUuTien);
    const n = parseValidDate(ngayNopDon);
    if (!u || !n) return { valid: true, maxNgayNopDon: u ? u.add(6, "month").format("YYYY-MM-DD") : null };
    const maxDate = u.add(6, "month");
    if (n.isBefore(u, "day")) {
        return {
            valid: false,
            maxNgayNopDon: maxDate.format("YYYY-MM-DD"),
            reason: "Ngày nộp đơn tại Campuchia không được trước Ngày ưu tiên.",
        };
    }
    if (n.isAfter(maxDate, "day")) {
        return {
            valid: false,
            maxNgayNopDon: maxDate.format("YYYY-MM-DD"),
            reason: `Quá hạn hưởng quyền ưu tiên 6 tháng theo Công ước Paris (hạn chót: ${maxDate.format("DD/MM/YYYY")}).`,
        };
    }
    return { valid: true, maxNgayNopDon: maxDate.format("YYYY-MM-DD") };
};

export const CAMBODIA_ECERT_MANDATORY_DATE = "2025-09-30";

export const suggestIsECertKH = (ngayCapBang) => {
    const p = parseValidDate(ngayCapBang);
    if (!p) return false;
    return !p.isBefore(dayjs(CAMBODIA_ECERT_MANDATORY_DATE), "day");
};

/** 3. Phản hồi từ chối tạm thời (+60 ngày nội dung / +45 ngày hình thức) & gia hạn không giới hạn số lần */
export const calcHanTraLoiTuChoiKH = (ngayNhanTB, loaiThongBao = "NOI_DUNG_60_NGAY") => {
    const p = parseValidDate(ngayNhanTB);
    if (!p) return null;
    const days = loaiThongBao === "HINH_THUC_45_NGAY" ? 45 : 60;
    return p.add(days, "day").format("YYYY-MM-DD");
};

/** Tính hạn sau một lần gia hạn trả lời TB từ chối (cộng nối tiếp từ hạn hiện tại) */
export const calcHanGiaHanTuChoiKH = (hanTraLoiHienTai, soNgayGiaHan = 60) => {
    const p = parseValidDate(hanTraLoiHienTai);
    if (!p) return null;
    const days = Number(soNgayGiaHan) > 0 ? Number(soNgayGiaHan) : 60;
    return p.add(days, "day").format("YYYY-MM-DD");
};

/** 4. Thời hạn phản đối sau cấp bằng = Ngày công bố + 90 ngày */
export const calcHanPhanDoiSauCapBang = (ngayCongBo) => {
    const p = parseValidDate(ngayCongBo);
    return p ? p.add(90, "day").format("YYYY-MM-DD") : null;
};

/** 5. Nộp bản phản biện khi bị phản đối = Ngày nhận thông báo phản đối + 45 ngày */
export const calcHanNopPhanBien = (ngayNhanTBPhanDoi) => {
    const p = parseValidDate(ngayNhanTBPhanDoi);
    return p ? p.add(45, "day").format("YYYY-MM-DD") : null;
};

/**
 * 6. Cửa sổ nộp Bản tuyên thệ sử dụng / không sử dụng (Affidavit)
 * Tuyệt đối tính từ (ngayGiaHanGanNhat || ngayCapBang), KHÔNG tính từ ngayNopDon hay ngayGhiNhanTuyenThe.
 * Mở: +5 năm | Hạn chót: +6 năm
 */
export const calcAffidavitWindow = ({ ngayCapBang, ngayGiaHanGanNhat } = {}) => {
    const base = parseValidDate(ngayGiaHanGanNhat || ngayCapBang);
    if (!base) {
        return { ngayMoNopTuyenThe: null, hanChotNopTuyenThe: null };
    }
    return {
        ngayMoNopTuyenThe: base.add(5, "year").format("YYYY-MM-DD"),
        hanChotNopTuyenThe: base.add(6, "year").format("YYYY-MM-DD"),
    };
};

/** Giữ tương thích ngược tên hàm cũ nhưng trả đúng hạn chót +6 năm từ ngày cấp bằng / ngày gia hạn */
export const calcNextAffidavitDeadline = ({ ngayCapBang, ngayGiaHanGanNhat } = {}) => {
    return calcAffidavitWindow({ ngayCapBang, ngayGiaHanGanNhat }).hanChotNopTuyenThe;
};

export const resolveAffidavitStatus = ({
    ngayMoNopTuyenThe,
    hanChotNopTuyenThe,
    ngayNop,
    ngayGhiNhan,
    tinhTrangAffidavit,
    today = dayjs().format("YYYY-MM-DD"),
} = {}) => {
    if (ngayGhiNhan || tinhTrangAffidavit === "DA_GHI_NHAN") return "DA_GHI_NHAN";
    if (ngayNop || tinhTrangAffidavit === "DA_NOP") return "DA_NOP";
    if (tinhTrangAffidavit && AFFIDAVIT_STATUS_MAP[tinhTrangAffidavit]) return tinhTrangAffidavit;
    const mo = parseValidDate(ngayMoNopTuyenThe);
    const chot = parseValidDate(hanChotNopTuyenThe);
    const cur = parseValidDate(today) || dayjs();
    if (!mo || !chot) return "CHUA_DEN_HAN";
    if (cur.isBefore(mo, "day")) return "CHUA_DEN_HAN";
    if (cur.isAfter(chot, "day")) return "QUA_HAN";
    return "TRONG_HAN_NOP";
};

/** 7. Gia hạn văn bằng đúng hạn (10 năm tính từ Ngày nộp đơn, mở trước 6 tháng) */
export const calcRenewalWindowKH = ({ ngayNopDon, ngayHetHanBang } = {}) => {
    const hetHan = parseValidDate(ngayHetHanBang) || (parseValidDate(ngayNopDon)?.add(10, "year") ?? null);
    if (!hetHan) {
        return { ngayHetHanBang: null, ngayMoGiaHan: null, hanGiaHan: null, ngayHetHanMoi: null };
    }
    const mo = hetHan.subtract(6, "month").format("YYYY-MM-DD");
    return {
        ngayHetHanBang: hetHan.format("YYYY-MM-DD"),
        ngayMoGiaHan: mo,
        hanGiaHan: mo,
        ngayHetHanMoi: hetHan.add(10, "year").format("YYYY-MM-DD"),
    };
};

/** 8. Gia hạn văn bằng muộn (ân hạn = Ngày hết hạn + 1 ngày đến + 6 tháng) */
export const calcGracePeriodKH = (ngayHetHanBang) => {
    const hetHan = parseValidDate(ngayHetHanBang);
    if (!hetHan) return { ngayMoAnHan: null, hanAnHanGiaHan: null };
    return {
        ngayMoAnHan: hetHan.add(1, "day").format("YYYY-MM-DD"),
        hanAnHanGiaHan: hetHan.add(6, "month").format("YYYY-MM-DD"),
    };
};

export const isInGracePeriod = (ngayNopYCGiaHan, ngayHetHanBang) => {
    const nop = parseValidDate(ngayNopYCGiaHan);
    const hetHan = parseValidDate(ngayHetHanBang);
    if (!nop || !hetHan) return { inGrace: false, expiredBeyondGrace: false };
    const hanAnHan = hetHan.add(6, "month");
    if (nop.isAfter(hanAnHan, "day")) {
        return { inGrace: false, expiredBeyondGrace: true };
    }
    if (nop.isAfter(hetHan, "day")) {
        return { inGrace: true, expiredBeyondGrace: false };
    }
    return { inGrace: false, expiredBeyondGrace: false };
};

/** Kiểm tra cảnh báo nhập tiêu đề nhóm Nice chung chung (Class Heading) */
export const isLikelyClassHeading = (text) => {
    if (!text || typeof text !== "string") return true;
    const norm = text.trim().toLowerCase();
    if (norm.length < 6) return true;
    const headingPatterns = [
        "toàn bộ nhóm",
        "tất cả sản phẩm",
        "tất cả dịch vụ",
        "tất cả hàng hóa",
        "class heading",
        "all goods",
        "all services",
        "nhóm ",
        "class ",
    ];
    if (headingPatterns.some((p) => norm === p || (norm.startsWith(p) && norm.length < 30))) {
        return true;
    }
    return false;
};
