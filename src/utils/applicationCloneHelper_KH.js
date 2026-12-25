import dayjs from "dayjs";

export const DEFAULT_TAI_LIEU_LIST_KH = [
  {
    tenTaiLieu: "Giấy ủy quyền (POA)",
    linkTaiLieu: "",
    trangThai: "Chưa nộp",
  },
  {
    tenTaiLieu: "Giấy ủy quyền lại (DOS)",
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
 * Chuyển đổi đơn đăng ký nhãn hiệu Campuchia nguồn (response chi tiết API hoặc snapshot form)
 * thành dữ liệu điền sẵn cho đơn mới theo đúng bộ trường thực tế của Campuchia (KH).
 */
export function buildClonedApplicationStateKH(
  source = {},
  { keepClientsRef = false, keepFilingDate = false, keepBrandImage = true } = {}
) {
  const safeSource = source || {};
  const sourceSoDon = typeof safeSource.soDon === "string" ? safeSource.soDon.trim() : "";
  const sourceMaUyQuyen =
    typeof safeSource.maUyQuyen === "string" ? safeSource.maUyQuyen.trim() : "";
  const isOriginalPoa =
    safeSource.giayUyQuyenGoc === true || safeSource.giayUyQuyenGoc === 1;
  const isCopyPoa =
    safeSource.giayUyQuyenGoc === false || safeSource.giayUyQuyenGoc === 0;

  let maUyQuyen = "";
  if (isOriginalPoa) {
    maUyQuyen = sourceSoDon;
  } else if (isCopyPoa) {
    maUyQuyen = sourceMaUyQuyen;
  } else {
    maUyQuyen = sourceMaUyQuyen || sourceSoDon;
  }

  const missingOriginalSoDon = !maUyQuyen;

  const rawDocs = Array.isArray(safeSource.taiLieuChuaNop_KH)
    ? safeSource.taiLieuChuaNop_KH
    : Array.isArray(safeSource.taiLieus)
    ? safeSource.taiLieus
    : Array.isArray(safeSource.taiLieuList)
    ? safeSource.taiLieuList
    : [];

  const taiLieuList =
    rawDocs.length > 0
      ? rawDocs.map((doc) => ({
          tenTaiLieu: doc?.tenTaiLieu || "",
          linkTaiLieu: "",
          trangThai: "Chưa nộp",
        }))
      : DEFAULT_TAI_LIEU_LIST_KH.map((doc) => ({ ...doc }));

  const ngayNopDon = keepFilingDate ? normalizeDateValue(safeSource.ngayNopDon) : null;

  const sourceMaNhanHieu =
    safeSource.nhanHieu?.maNhanHieu ??
    safeSource.maNhanHieu ??
    safeSource.maNhanHieuOld ??
    "";
  const sourceTenNhanHieu =
    safeSource.nhanHieu?.tenNhanHieu ?? safeSource.tenNhanHieu ?? "";
  const sourceLinkAnh =
    safeSource.nhanHieu?.linkAnh ?? safeSource.linkAnh ?? "";

  const shouldClearBrandImage = keepBrandImage === false;
  const hasSourceImage = Boolean(
    typeof sourceLinkAnh === "string" ? sourceLinkAnh.trim() : sourceLinkAnh
  );
  const linkAnh = shouldClearBrandImage ? "" : sourceLinkAnh;
  const maNhanHieuOld =
    shouldClearBrandImage && hasSourceImage ? "" : sourceMaNhanHieu;

  const mauSacYeuCauBaoHo =
    safeSource.mauSacYeuCauBaoHo ?? safeSource.nhanHieu?.mauSacYeuCauBaoHo ?? "";
  const tuyenBoLoaiTruBaoHo =
    safeSource.tuyenBoLoaiTruBaoHo ?? safeSource.nhanHieu?.tuyenBoLoaiTruBaoHo ?? "";

  const rawMaSPDVList = Array.isArray(safeSource.maSPDVList)
    ? safeSource.maSPDVList
    : Array.isArray(safeSource.spdvDetails)
    ? safeSource.spdvDetails.map((s) => s?.maSPDV).filter(Boolean)
    : [];
  const maSPDVList = [...rawMaSPDVList];

  const rawSpdvDetails = Array.isArray(safeSource.spdvDetails)
    ? safeSource.spdvDetails
    : [];
  const spdvDetails =
    rawSpdvDetails.length > 0
      ? rawSpdvDetails.map((item) => ({
          maSPDV: item?.maSPDV,
          tenSPDV: item?.tenSPDV || "",
          danhMucChiTietSPDV:
            item?.danhMucChiTietSPDV ?? item?.danhSachChiTiet ?? "",
        }))
      : maSPDVList.map((maSPDV) => ({
          maSPDV,
          tenSPDV: "",
          danhMucChiTietSPDV: "",
        }));

  const coQuyenUuTien = Boolean(safeSource.coQuyenUuTien);

  return {
    idKhachHang: safeSource.idKhachHang ?? null,
    idDoiTac: safeSource.idDoiTac ?? null,
    loaiDon: 1,
    laDonTiepNhan: false,
    daiDienSHTT: safeSource.daiDienSHTT || "Công ty tư vấn SHTT IPAC",
    ngayTiepNhan: normalizeDateValue(safeSource.ngayTiepNhan),
    ngayXuLy: normalizeDateValue(safeSource.ngayXuLy),
    ngayNopDon,
    trangThaiVuViec: "1",
    nguoiXuLyChinh: safeSource.maNguoiXuLy1 || safeSource.nguoiXuLyChinh || "",
    nguoiXuLyPhu: safeSource.maNguoiXuLy2 || safeSource.nguoiXuLyPhu || "",
    clientsRef: keepClientsRef ? safeSource.clientsRef || "" : "",
    ghiChu: safeSource.ghiChu || "",
    idGUQ: safeSource.idGUQ ?? null,
    giayUyQuyenGoc: false,
    maUyQuyen,
    coQuyenUuTien,
    soDonUuTien: coQuyenUuTien ? safeSource.soDonUuTien || "" : "",
    ngayUuTien: coQuyenUuTien ? normalizeDateValue(safeSource.ngayUuTien) : null,
    maQuocGiaUuTien: coQuyenUuTien ? safeSource.maQuocGiaUuTien || "" : "",
    maNhanHieuOld,
    tenNhanHieu: sourceTenNhanHieu,
    linkAnh,
    mauSacYeuCauBaoHo,
    tuyenBoLoaiTruBaoHo,
    sourceBrandSnapshot: {
      maNhanHieu: sourceMaNhanHieu,
      tenNhanHieu: sourceTenNhanHieu,
      linkAnh: sourceLinkAnh,
    },
    taiLieuList,
    maHoSoVuViec: "",
    soDon: "",
    maSPDVList,
    spdvDetails,
    ngayKQThamDinhND_DuKien: null,
    trangThaiHoSoKH: ngayNopDon ? "DA_NOP_DON" : "KHOI_TAO_TRA_CUU",
    trangThaiDon: ngayNopDon ? "Đã nộp đơn" : "Nộp đơn",
    cloneMeta: {
      sourceMaHoSo: safeSource.maHoSoVuViec || safeSource.maHoSo || "",
      sourceSoDon,
      originalPoaSoDon: maUyQuyen,
      missingOriginalSoDon,
    },
  };
}
