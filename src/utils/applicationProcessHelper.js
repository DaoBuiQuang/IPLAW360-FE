import dayjs from "dayjs";

/**
 * Chuẩn hóa giá trị ngày về chuỗi 'YYYY-MM-DD' hoặc null.
 */
export const normalizeDateOnly = (value) => {
    if (value === null || value === undefined) return null;
    if (typeof value === "string") {
        const trimmed = value.trim();
        if (!trimmed) return null;
        if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
        const parsed = dayjs(trimmed);
        return parsed.isValid() ? parsed.format("YYYY-MM-DD") : null;
    }
    if (dayjs.isDayjs(value)) {
        return value.isValid() ? value.format("YYYY-MM-DD") : null;
    }
    const parsed = dayjs(value);
    return parsed.isValid() ? parsed.format("YYYY-MM-DD") : null;
};

/**
 * Tính chuỗi Bước xử lý cho giai đoạn thẩm định đang bị từ chối dựa trên lần từ chối mới nhất.
 * @param {Array} lichSuList
 * @param {"HinhThuc"|"NoiDung"} stage
 * @returns {string}
 */
export const computeRefusalBuocXuLy = (lichSuList, stage) => {
    if (!Array.isArray(lichSuList) || lichSuList.length === 0) return "";

    const latest = lichSuList[lichSuList.length - 1];
    if (!latest) return "";

    const lan = latest.lanThamDinh || lichSuList.length;

    if (latest.ketQuaKhieuNaiBKHCN === "ThanhCong" || latest.ketQuaKhieuNaiCSHTT === "ThanhCong") {
        return "";
    }
    if ((latest.ketQuaKhieuNaiBKHCN === "ThatBai" || !latest.ketQuaKhieuNaiBKHCN) && latest.ngayKhieuNaiBKHCN) {
        return "Chờ kết quả khiếu nại bộ khoa học và công nghệ";
    }
    if ((latest.ketQuaKhieuNaiCSHTT === "ThatBai" || !latest.ketQuaKhieuNaiCSHTT) && latest.ngayKhieuNaiCSHTT) {
        return "Chờ kết quả khiếu nại cục sở hữu trí tuệ";
    }

    const stageLabel = stage === "HinhThuc" ? "thẩm định hình thức" : "thẩm định nội dung";

    if (
        latest.ngayNhanThongBaoTuChoiTD &&
        !latest.trangThaiBiNhanQuyetDinhTuChoi &&
        latest.ngayTraLoiThongBaoTuChoi
    ) {
        return `Chờ cục phản hồi trả lời thông báo từ chối ${stageLabel} lần: ${lan}`;
    }

    if (
        latest.ngayNhanThongBaoTuChoiTD &&
        !latest.ngayNhanQuyetDinhTuChoi &&
        !latest.trangThaiBiNhanQuyetDinhTuChoi &&
        !latest.ngayTraLoiThongBaoTuChoi
    ) {
        return `Chờ trả lời thông báo từ chối ${stageLabel} lần: ${lan}`;
    }

    return "";
};

/**
 * Tính toán đồng bộ Tình trạng đơn và Bước xử lý theo thứ tự ưu tiên từ giai đoạn cao nhất xuống thấp nhất.
 */
export const computeVietnamApplicationProgress = ({
    soBang,
    ngayGuiBangChoKH,
    ngayNhanBang,
    ngayThongBaoCapBang,
    ngayTraLoiKQThamDinhND,
    trangThaiTraLoiKQThamDinhND,
    ngayKQThamDinhND,
    ngayCongBo,
    ngayKQThamDinhHinhThuc,
    ngayNopDon,
    lichSuThamDinhHT = [],
    lichSuThamDinhND = [],
}) => {
    let trangThaiDon = "Nộp đơn";

    if (Boolean(soBang) || Boolean(ngayGuiBangChoKH)) {
        trangThaiDon = "Đơn đăng ký hoàn tất";
    } else if (Boolean(ngayNhanBang)) {
        trangThaiDon = "Gửi bằng cho khách hàng";
    } else if (
        Boolean(ngayTraLoiKQThamDinhND) ||
        (trangThaiTraLoiKQThamDinhND === false && Boolean(ngayKQThamDinhND)) ||
        Boolean(ngayThongBaoCapBang)
    ) {
        trangThaiDon = "Hoàn tất nhận bằng";
    } else if (Boolean(ngayCongBo)) {
        trangThaiDon = "Thẩm định nội dung";
    } else if (Boolean(ngayKQThamDinhHinhThuc)) {
        trangThaiDon = "Công bố đơn";
    } else if (Boolean(ngayNopDon)) {
        trangThaiDon = "Thẩm định hình thức";
    }

    let buocXuLy = "";
    if (trangThaiDon === "Thẩm định hình thức" && !ngayKQThamDinhHinhThuc) {
        buocXuLy = computeRefusalBuocXuLy(lichSuThamDinhHT, "HinhThuc");
    } else if (trangThaiDon === "Thẩm định nội dung" && !ngayKQThamDinhND) {
        buocXuLy = computeRefusalBuocXuLy(lichSuThamDinhND, "NoiDung");
    }

    return { trangThaiDon, buocXuLy };
};

const normalizeOptionalNote = (val) => {
    if (val === null || val === undefined) return "";
    return typeof val === "string" ? val.trim() : String(val);
};

/**
 * Chuẩn hóa mảng lịch sử thẩm định trước khi gửi lên BE.
 */
export const sanitizeExaminationHistory = (list, loaiThamDinh) => {
    if (!Array.isArray(list)) return [];
    const normalizedType = loaiThamDinh === "HinhThuc" ? "HinhThuc" : "NoiDung";

    return list.map((item, index) => {
        const src = item || {};
        return {
            ...src,
            loaiThamDinh: normalizedType,
            lanThamDinh: index + 1,
            ngayNhanThongBaoTuChoiTD: normalizeDateOnly(src.ngayNhanThongBaoTuChoiTD),
            hanTraLoi: normalizeDateOnly(src.hanTraLoi),
            giaHan: Boolean(src.giaHan),
            ngayGiaHan: normalizeDateOnly(src.ngayGiaHan),
            hanTraLoiGiaHan: normalizeDateOnly(src.hanTraLoiGiaHan),
            ngayTraLoiThongBaoTuChoi: normalizeDateOnly(src.ngayTraLoiThongBaoTuChoi),
            ghiChu: normalizeOptionalNote(src.ghiChu),
            trangThaiBiNhanQuyetDinhTuChoi: Boolean(src.trangThaiBiNhanQuyetDinhTuChoi),
            ngayNhanQuyetDinhTuChoi: normalizeDateOnly(src.ngayNhanQuyetDinhTuChoi),
            hanKhieuNaiCSHTT: normalizeDateOnly(src.hanKhieuNaiCSHTT),
            ngayKhieuNaiCSHTT: normalizeDateOnly(src.ngayKhieuNaiCSHTT),
            ketQuaKhieuNaiCSHTT:
                src.ketQuaKhieuNaiCSHTT === "ThatBai" || src.ketQuaKhieuNaiCSHTT === "ThanhCong"
                    ? src.ketQuaKhieuNaiCSHTT
                    : null,
            ngayKQ_KN_CSHTT: normalizeDateOnly(src.ngayKQ_KN_CSHTT),
            ghiChuKetQuaKNCSHTT: normalizeOptionalNote(src.ghiChuKetQuaKNCSHTT),
            hanKhieuNaiBKHCN: normalizeDateOnly(src.hanKhieuNaiBKHCN),
            ngayKhieuNaiBKHCN: normalizeDateOnly(src.ngayKhieuNaiBKHCN),
            ketQuaKhieuNaiBKHCN:
                src.ketQuaKhieuNaiBKHCN === "ThatBai" || src.ketQuaKhieuNaiBKHCN === "ThanhCong"
                    ? src.ketQuaKhieuNaiBKHCN
                    : null,
            ngayKQ_KN_BKHCN: normalizeDateOnly(src.ngayKQ_KN_BKHCN),
            ghiChuKetQuaKNBKHCN: normalizeOptionalNote(src.ghiChuKetQuaKNBKHCN),
            ngayNopYeuCauSauKN: normalizeDateOnly(src.ngayNopYeuCauSauKN),
        };
    });
};

/**
 * Kiểm tra hợp lệ danh sách lịch sử thẩm định (bắt buộc có Ngày thông báo từ chối).
 * Trả về chuỗi lỗi tiếng Việt hoặc null nếu hợp lệ.
 */
export const validateExaminationHistory = (list, stageLabel) => {
    if (!Array.isArray(list)) return null;
    for (let i = 0; i < list.length; i += 1) {
        if (!normalizeDateOnly(list[i]?.ngayNhanThongBaoTuChoiTD)) {
            return `Vui lòng chọn Ngày thông báo từ chối cho lần ${stageLabel} #${i + 1}.`;
        }
    }
    return null;
};
