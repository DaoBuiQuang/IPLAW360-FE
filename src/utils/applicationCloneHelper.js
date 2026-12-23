import dayjs from "dayjs";

const DEFAULT_TAI_LIEU_LIST = [
    {
        tenTaiLieu: "Giấy ủy quyền",
        linkTaiLieu: "",
        trangThai: "Chưa nộp",
    },
    {
        tenTaiLieu: "Tài liệu bổ sung",
        linkTaiLieu: "",
        trangThai: "Chưa nộp",
    },
];

const normalizeDateValue = (value) => {
    if (!value) return null;
    if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}/.test(value)) {
        return value.slice(0, 10);
    }
    return dayjs(value).isValid() ? dayjs(value).format("YYYY-MM-DD") : null;
};

/**
 * Extracts customer code prefix from a case code (e.g. "KH001-00001" -> "KH001").
 */
export function extractMaKhachHangPrefix(maHoSoVuViec) {
    if (!maHoSoVuViec || typeof maHoSoVuViec !== "string") return "";
    const trimmed = maHoSoVuViec.trim();
    const dashIndex = trimmed.indexOf("-");
    return dashIndex > 0 ? trimmed.slice(0, dashIndex).trim() : "";
}

/**
 * Transforms a source VN trademark application (API detail or form snapshot)
 * into pre-filled state for cloning a new application with copy POA handling.
 */
export function buildClonedApplicationState(
    source = {},
    { keepClientsRef = false, keepFilingDate = false, keepBrandImage = true } = {}
) {
    const safeSource = source || {};
    const sourceSoDon = typeof safeSource.soDon === "string" ? safeSource.soDon.trim() : "";
    const sourceMaUyQuyen = typeof safeSource.maUyQuyen === "string" ? safeSource.maUyQuyen.trim() : "";
    const isOriginalPoa = safeSource.giayUyQuyenGoc === true || safeSource.giayUyQuyenGoc === 1;
    const isCopyPoa = safeSource.giayUyQuyenGoc === false || safeSource.giayUyQuyenGoc === 0;

    let maUyQuyen = "";
    if (isOriginalPoa) {
        maUyQuyen = sourceSoDon;
    } else if (isCopyPoa) {
        maUyQuyen = sourceMaUyQuyen;
    } else {
        maUyQuyen = sourceMaUyQuyen || sourceSoDon;
    }

    const missingOriginalSoDon = !maUyQuyen;
    const rawDocs = Array.isArray(safeSource.taiLieu)
        ? safeSource.taiLieu
        : Array.isArray(safeSource.taiLieus)
            ? safeSource.taiLieus
            : Array.isArray(safeSource.taiLieuList)
                ? safeSource.taiLieuList
                : [];

    const taiLieuList = rawDocs.length > 0
        ? rawDocs.map((doc) => ({
            tenTaiLieu: doc?.tenTaiLieu || "",
            linkTaiLieu: "",
            trangThai: doc?.trangThai || "Chưa nộp",
        }))
        : DEFAULT_TAI_LIEU_LIST.map((doc) => ({ ...doc }));

    const ngayNopDon = keepFilingDate ? normalizeDateValue(safeSource.ngayNopDon) : null;
    const sourceMaNhanHieu =
        safeSource.nhanHieu?.maNhanHieu ??
        safeSource.maNhanHieu ??
        safeSource.maNhanHieuOld ??
        "";
    const sourceTenNhanHieu =
        safeSource.nhanHieu?.tenNhanHieu ??
        safeSource.tenNhanHieu ??
        "";
    const sourceLinkAnh =
        safeSource.nhanHieu?.linkAnh ??
        safeSource.linkAnh ??
        "";

    const shouldClearBrandImage = keepBrandImage === false;
    const hasSourceImage = Boolean(
        typeof sourceLinkAnh === "string" ? sourceLinkAnh.trim() : sourceLinkAnh
    );
    const linkAnh = shouldClearBrandImage ? "" : sourceLinkAnh;
    const maNhanHieuOld = shouldClearBrandImage && hasSourceImage ? "" : sourceMaNhanHieu;
    const tenNhanHieu = sourceTenNhanHieu;

    const maSPDVList = Array.isArray(safeSource.maSPDVList)
        ? [...safeSource.maSPDVList]
        : [];

    return {
        idKhachHang: safeSource.idKhachHang ?? null,
        idDoiTac: safeSource.idDoiTac ?? null,
        loaiDon: 1,
        daiDienSHTT: safeSource.daiDienSHTT || "Công ty tư vấn SHTT IPAC",
        ngayTiepNhan: normalizeDateValue(safeSource.ngayTiepNhan),
        ngayXuLy: normalizeDateValue(safeSource.ngayXuLy),
        ngayNopDon,
        trangThaiVuViec: "1",
        nguoiXuLyChinh: safeSource.maNguoiXuLy1 || safeSource.nguoiXuLyChinh || "",
        nguoiXuLyPhu: safeSource.maNguoiXuLy2 || safeSource.nguoiXuLyPhu || "",
        clientsRef: keepClientsRef ? (safeSource.clientsRef || "") : "",
        ghiChu: safeSource.ghiChu || "",
        idGUQ: safeSource.idGUQ ?? null,
        giayUyQuyenGoc: false,
        maUyQuyen,
        maNhanHieuOld,
        tenNhanHieu,
        linkAnh,
        sourceBrandSnapshot: {
            maNhanHieu: sourceMaNhanHieu,
            tenNhanHieu: sourceTenNhanHieu,
            linkAnh: sourceLinkAnh,
        },
        taiLieuList,
        maHoSoVuViec: "",
        soDon: "",
        maSPDVList,
        trangThaiDon: ngayNopDon ? "Thẩm định hình thức" : "Nộp đơn",
        cloneMeta: {
            sourceMaHoSo: safeSource.maHoSoVuViec || safeSource.maHoSo || "",
            sourceSoDon,
            originalPoaSoDon: maUyQuyen,
            missingOriginalSoDon,
        },
    };
}
