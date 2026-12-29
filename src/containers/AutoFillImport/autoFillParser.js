import * as XLSX from "xlsx";
import { formatNiceClassCode2Digits, parseNiceClassInput } from "./niceClassHelper";

export const IMPORT_TYPES = {
  "IMP-01": {
    code: "IMP-01",
    title: "Công báo A – Công bố đơn",
    shortTitle: "Công báo A",
    nguonDuLieu: "CONG_BAO_A",
    targetCode: "Đơn đăng ký",
    primaryDateKey: "ngayCongBoDon",
    primaryDateLabel: "Ngày công bố đơn",
    requiredColumns: [{ key: "soDon", label: "Số đơn" }],
  },
  "IMP-02": {
    code: "IMP-02",
    title: "Công báo B – Công bố văn bằng",
    shortTitle: "Công báo B",
    nguonDuLieu: "CONG_BAO_B",
    targetCode: "Văn bằng",
    primaryDateKey: "ngayCapBang",
    primaryDateLabel: "Ngày cấp bằng",
    requiredColumns: [{ key: "soBang", label: "Số bằng hoặc Số đơn" }],
  },
  "IMP-03": {
    code: "IMP-03",
    title: "Công văn / Thông báo Cục SHTT",
    shortTitle: "Công văn",
    nguonDuLieu: "CONG_VAN",
    targetCode: "Công văn",
    primaryDateKey: "ngayCongVan",
    primaryDateLabel: "Ngày công văn",
    requiredColumns: [{ key: "soDon", label: "Số đơn" }],
  },
  "IMP-04": {
    code: "IMP-04",
    title: "Hồ sơ đơn nhãn hiệu cũ / eFiling",
    shortTitle: "Đơn cũ / eFiling",
    nguonDuLieu: "EXCEL",
    targetCode: "Đơn nhãn hiệu",
    primaryDateKey: "ngayNopDon",
    primaryDateLabel: "Ngày nộp đơn",
    requiredColumns: [{ key: "soDon", label: "Số đơn / Mã TTHC / Matter No" }],
  },
};

export const SOURCE_TO_IMPORT_CODE = {
  CONG_BAO_A: "IMP-01",
  CONG_BAO_B: "IMP-02",
  CONG_VAN: "IMP-03",
  EXCEL: "IMP-04",
  TO_KHAI_EFILING: "IMP-04",
  TO_KHAI_CU: "IMP-04",
};

export const FIELD_LABELS_VI = {
  soDon: "Số đơn",
  soBang: "Số văn bằng",
  maHoSoVuViec: "Mã hồ sơ (Matter No)",
  maHoSoTTHC: "Mã hồ sơ TTHC",
  maThamChieuToKhai: "Mã tham chiếu tờ khai",
  clientsRef: "Mã tham chiếu khách hàng",
  loaiDoiTuongNguon: "Loại đối tượng",
  loaiHoSoNguon: "Loại hồ sơ",
  kenhNopDon: "Kênh nộp đơn",
  soDangKyQuocTe: "Số ĐKQT (Madrid)",
  tenNhanHieu: "Tên nhãn hiệu",
  phanChuNhanHieu: "Phần chữ nhãn hiệu",
  loaiNhanHieu: "Loại nhãn hiệu",
  loaiDauHieu: "Loại dấu hiệu",
  mauSacYeuCauBaoHo: "Màu sắc",
  moTaNhanHieu: "Mô tả nhãn hiệu",
  tuyenBoLoaiTruBaoHo: "Yếu tố loại trừ",
  phienAm: "Phiên âm",
  dichNghia: "Dịch nghĩa",
  maPhanLoaiVienna: "Mã phân loại hình (Vienna)",
  mauNhanHieuNote: "Mẫu nhãn hiệu",
  linkAnhUrl: "Mẫu nhãn (URL ảnh)",
  linkAnh: "Mẫu nhãn",
  linkWebNguon: "Link tra cứu nguồn",
  trangThaiNguon: "Trạng thái",
  trangThaiVuViec: "Trạng thái vụ việc",
  trangThaiDon: "Trạng thái đơn",
  tenChuDonTrenDon: "Người nộp đơn / Chủ đơn",
  diaChiTrenDon: "Địa chỉ chủ đơn",
  maQuocGia: "Mã quốc gia",
  maQuocTich: "Mã quốc tịch",
  loaiChuDon: "Loại chủ đơn",
  maSoThue: "Mã số thuế",
  sdt: "Điện thoại",
  email: "Email",
  daiDienSHTT: "Tổ chức đại diện SHCN",
  maSoDaiDien: "Mã số đại diện",
  diaChiDaiDien: "Địa chỉ đại diện SHCN",
  sdtDaiDien: "Điện thoại đại diện SHCN",
  emailDaiDien: "Email đại diện SHCN",
  idDaiDienSHTT: "Mã hệ thống đại diện SHCN",
  dsNhomSPDV: "Nhóm hàng hóa / dịch vụ",
  chiTietNhomSPDV: "Danh mục hàng hóa / dịch vụ",
  soLuongSPDV: "Số hàng hóa / dịch vụ",
  tongLePhiToKhai: "Tổng phí / lệ phí (VND)",
  trangThaiBanGocGUQ: "Trạng thái giấy ủy quyền",
  hanNopBanGocGUQ: "Hạn nộp bản gốc GUQ",
  ngayNopBanGocGUQ: "Ngày nộp bản gốc GUQ",
  taiLieuDuocDanhDau: "Tài liệu đính kèm",
  yeuCauUuTienNote: "Yêu cầu quyền ưu tiên",
  coQuyenUuTien: "Có quyền ưu tiên",
  soDonUuTien: "Số đơn ưu tiên",
  ngayUuTien: "Ngày nộp đơn ưu tiên",
  maQuocGiaUuTien: "Nước nộp đơn ưu tiên",
  ngayNopDon: "Ngày nộp đơn",
  ngayKyToKhai: "Ngày ký tờ khai",
  ngayCongBoDon: "Ngày công bố đơn",
  soCongBaoDon: "Số tập Công báo A",
  ngayKQThamDinhHinhThuc: "Ngày QĐ chấp nhận hợp lệ",
  soQuyetDinhChapNhanHopLe: "Số QĐ chấp nhận hợp lệ",
  ngayCapBang: "Ngày cấp bằng",
  ngayCongBo: "Ngày công bố văn bằng",
  soCongBao: "Số tập Công báo B",
  quyetDinhSo: "Số QĐ cấp bằng",
  ngayHetHanBang: "Ngày hết hạn văn bằng",
  ngayNhanThongBaoTuChoiTD: "Ngày nhận thông báo",
  ngayCongVan: "Ngày công văn",
  soCongVan: "Số công văn",
  loaiThongBao: "Loại công văn",
  hanTraLoi: "Hạn trả lời",
  noiDungTomTat: "Nội dung thông báo",
  luuYDeadline: "Lưu ý hạn trả lời",
  ghiChuThem: "Ghi chú thêm (Số / Ngày CV)",
  tepPdfNguon: "Tệp PDF nguồn",
  luuYTraSoat: "Lưu ý / Ghi chú rà soát",
  ghiChu: "Ghi chú",
};

const stripVietnamese = (str) =>
  String(str || "")
    .replace(/^\uFEFF/, "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");

const HEADER_ALIASES = {
  // Khóa định danh đơn / bằng / hồ sơ
  sodon: "soDon",
  so_don: "soDon",
  so_don_dk: "soDon",
  so_don_dang_ky: "soDon",
  application_no: "soDon",
  app_no: "soDon",

  sobang: "soBang",
  so_bang: "soBang",
  so_van_bang: "soBang",
  so_gcn: "soBang",
  reg_no: "soBang",

  mahosovuviec: "maHoSoVuViec",
  ma_ho_so_vu_viec: "maHoSoVuViec",
  ma_ho_so: "maHoSoVuViec",
  mahoso: "maHoSoVuViec",
  matter_no: "maHoSoVuViec",
  matter_no_iplaw360: "maHoSoVuViec",

  mahosotthc: "maHoSoTTHC",
  ma_ho_so_tthc: "maHoSoTTHC",
  ma_tthc: "maHoSoTTHC",

  mathamchieutokhai: "maThamChieuToKhai",
  ma_tham_chieu_to_khai: "maThamChieuToKhai",
  ma_tham_chieu_tren_to_khai: "maThamChieuToKhai",

  clients_ref: "clientsRef",
  clientsref: "clientsRef",
  client_ref: "clientsRef",

  // Ngày tổng quát cho mẫu tối giản
  ngay: "__genericDate",
  date: "__genericDate",

  // Công báo A
  ngaycongbodon: "ngayCongBoDon",
  ngay_cong_bo_don: "ngayCongBoDon",
  socongbaodon: "soCongBaoDon",
  so_cong_bao_don: "soCongBaoDon",
  ngaykqthamdinhhinhthuc: "ngayKQThamDinhHinhThuc",
  ngay_td_hinh_thuc: "ngayKQThamDinhHinhThuc",
  ngay_qd_hop_le: "ngayKQThamDinhHinhThuc",
  soquyetdinhchapnhanhople: "soQuyetDinhChapNhanHopLe",
  so_qd_hop_le: "soQuyetDinhChapNhanHopLe",

  // Công báo B
  ngaycapbang: "ngayCapBang",
  ngay_cap_bang: "ngayCapBang",
  ngaycongbo: "ngayCongBo",
  ngay_cong_bo: "ngayCongBo",
  ngay_cong_bo_vb: "ngayCongBo",
  socongbao: "soCongBao",
  so_cong_bao: "soCongBao",
  quyetdinhso: "quyetDinhSo",
  quyet_dinh_so: "quyetDinhSo",
  so_qd_cap_bang: "quyetDinhSo",
  ngayhethanbang: "ngayHetHanBang",
  ngay_het_han_bang: "ngayHetHanBang",

  // Công văn Cục SHTT (bao gồm mẫu CV IPVN)
  nhan_ngay: "ngayNhanThongBaoTuChoiTD",
  nhanngay: "ngayNhanThongBaoTuChoiTD",
  nhan_hieu_kd_sc: "tenNhanHieu",
  nhanhieukdsc: "tenNhanHieu",
  ten_cv: "loaiThongBao",
  tencv: "loaiThongBao",
  noi_dung: "noiDungTomTat",
  noidung: "noiDungTomTat",
  luu_y_deadline: "luuYDeadline",
  luuydeadline: "luuYDeadline",
  ghi_chu_them: "ghiChuThem",
  ghichuthem: "ghiChuThem",

  socongvan: "soCongVan",
  so_cong_van: "soCongVan",
  so_thong_bao: "soCongVan",
  loaicongvan: "loaiThongBao",
  loai_cong_van: "loaiThongBao",
  loai_thong_bao: "loaiThongBao",
  ngaythongbao: "ngayCongVan",
  ngay_thong_bao: "ngayCongVan",
  ngay_cong_van: "ngayCongVan",
  hantraloi: "hanTraLoi",
  han_tra_loi: "hanTraLoi",
  noidungthongbao: "noiDungTomTat",
  noi_dung_thong_bao: "noiDungTomTat",
  ket_qua: "noiDungTomTat",

  // Mẫu Đơn 38 cột eFiling / Đơn cũ
  ngaynopdon: "ngayNopDon",
  ngay_nop_don: "ngayNopDon",
  filing_date: "ngayNopDon",
  loai_doi_tuong: "loaiDoiTuongNguon",
  loai_ho_so: "loaiHoSoNguon",
  kenhnopdon: "kenhNopDon",
  kenh_nop_don: "kenhNopDon",
  sodangkyquocte: "soDangKyQuocTe",
  so_dang_ky_quoc_te: "soDangKyQuocTe",

  tennhanhieu: "tenNhanHieu",
  ten_nhan_hieu: "tenNhanHieu",
  nhan_hieu: "tenNhanHieu",
  phanchunhanhieu: "phanChuNhanHieu",
  phan_chu_nhan_hieu: "phanChuNhanHieu",
  loainhanhieu: "loaiNhanHieu",
  loai_nhan_hieu: "loaiNhanHieu",
  loaidauhieu: "loaiDauHieu",
  loai_dau_hieu: "loaiDauHieu",
  mausacyeucaubaoho: "mauSacYeuCauBaoHo",
  mau_sac_yeu_cau_bao_ho: "mauSacYeuCauBaoHo",
  mau_sac: "mauSacYeuCauBaoHo",
  motanhanhieu: "moTaNhanHieu",
  mo_ta_nhan_hieu: "moTaNhanHieu",
  tuyenboloaitrubaoho: "tuyenBoLoaiTruBaoHo",
  tuyen_bo_loai_tru_bao_ho: "tuyenBoLoaiTruBaoHo",
  yeu_to_loai_tru: "tuyenBoLoaiTruBaoHo",
  phienam: "phienAm",
  phien_am: "phienAm",
  dichnghia: "dichNghia",
  dich_nghia: "dichNghia",
  maphanloaivienna: "maPhanLoaiVienna",
  ma_phan_loai_vienna: "maPhanLoaiVienna",
  mau_nhan_hieu: "mauNhanHieuNote",
  mau_nhan: "linkAnhUrl",
  maunhan: "linkAnhUrl",
  link_web: "linkWebNguon",
  linkweb: "linkWebNguon",
  trang_thai: "trangThaiNguon",
  trangthai: "trangThaiNguon",
  ngay_het_han: "ngayHetHanBang",
  ngayhethan: "ngayHetHanBang",

  tenchudontrendon: "tenChuDonTrenDon",
  ten_chu_don_tren_don: "tenChuDonTrenDon",
  ten_chu_don: "tenChuDonTrenDon",
  chu_don: "tenChuDonTrenDon",
  ten_nguoi_nop_don: "tenChuDonTrenDon",
  tenkhachhang: "tenChuDonTrenDon",
  diachitrendon: "diaChiTrenDon",
  dia_chi_tren_don: "diaChiTrenDon",
  dia_chi_chu_don: "diaChiTrenDon",
  dia_chi_nguoi_nop_don: "diaChiTrenDon",
  maquocgia: "maQuocGia",
  ma_quoc_gia: "maQuocGia",
  ma_quoc_gia_dia_chi: "maQuocGia",
  maquoctich: "maQuocTich",
  ma_quoc_tich: "maQuocTich",
  loai_nguoi_nop_don: "loaiChuDon",
  loai_chu_don: "loaiChuDon",
  masothue: "maSoThue",
  ma_so_thue: "maSoThue",
  ma_so_thue_nguoi_nop_don: "maSoThue",
  dien_thoai_nguoi_nop_don: "sdt",
  email_nguoi_nop_don: "email",

  daidienshtt: "daiDienSHTT",
  dai_dien_shtt: "daiDienSHTT",
  dai_dien_shcn: "daiDienSHTT",
  ten_dai_dien: "daiDienSHTT",
  ma_so_dai_dien: "maSoDaiDien",
  dia_chi_dai_dien: "diaChiDaiDien",
  dien_thoai_dai_dien: "sdtDaiDien",
  email_dai_dien: "emailDaiDien",
  iddaidienshtt: "idDaiDienSHTT",
  id_dai_dien_shtt: "idDaiDienSHTT",

  trangthaibangocguq: "trangThaiBanGocGUQ",
  trang_thai_ban_goc_guq: "trangThaiBanGocGUQ",
  giay_uy_quyen: "trangThaiBanGocGUQ",
  hannopbangocguq: "hanNopBanGocGUQ",
  han_nop_ban_goc_guq: "hanNopBanGocGUQ",
  ngaynopbangocguq: "ngayNopBanGocGUQ",
  ngay_nop_ban_goc_guq: "ngayNopBanGocGUQ",
  tai_lieu_duoc_danh_dau: "taiLieuDuocDanhDau",

  dsnhomspdv: "dsNhomSPDV",
  ds_nhom_spdv: "dsNhomSPDV",
  nhom_spdv: "dsNhomSPDV",
  nhom_hang_hoa_dich_vu: "dsNhomSPDV",
  nhom: "dsNhomSPDV",
  chitietnhomspdv: "chiTietNhomSPDV",
  chi_tiet_nhom_spdv: "chiTietNhomSPDV",
  chi_tiet_nhom: "chiTietNhomSPDV",
  chitietnhom: "chiTietNhomSPDV",
  danh_muc_spdv: "chiTietNhomSPDV",
  danh_muc_hang_hoa_dich_vu: "chiTietNhomSPDV",
  so_hang_hoa_dich_vu_theo_pdf: "soLuongSPDV",

  yeu_cau_uu_tien: "yeuCauUuTienNote",
  coquyenuutien: "coQuyenUuTien",
  co_quyen_uu_tien: "coQuyenUuTien",
  sodonguutien: "soDonUuTien",
  so_don_uu_tien: "soDonUuTien",
  ngayuutien: "ngayUuTien",
  ngay_uu_tien: "ngayUuTien",
  ngay_nop_don_uu_tien: "ngayUuTien",
  maquocgiauutien: "maQuocGiaUuTien",
  ma_quoc_gia_uu_tien: "maQuocGiaUuTien",
  nuoc_nop_don_uu_tien: "maQuocGiaUuTien",

  tonglephitokhai: "tongLePhiToKhai",
  tong_le_phi_to_khai: "tongLePhiToKhai",
  tong_phi_le_phi_khai_tren_don_vnd: "tongLePhiToKhai",
  tong_phi: "tongLePhiToKhai",
  ngaykytokhai: "ngayKyToKhai",
  ngay_ky_to_khai: "ngayKyToKhai",
  ngay_ghi_o_phan_cam_ket: "ngayKyToKhai",
  tep_pdf_nguon: "tepPdfNguon",
  luu_y_truoc_import: "luuYTraSoat",
  ghichu: "ghiChu",
  ghi_chu: "ghiChu",
};

const FEE_ALIASES = {
  sodon: "soDon",
  so_don: "soDon",
  mahosotthc: "maHoSoTTHC",
  ma_ho_so_tthc: "maHoSoTTHC",
  mahosovuviec: "maHoSoVuViec",
  ma_ho_so_vu_viec: "maHoSoVuViec",
  giaidoanphi: "giaiDoanPhi",
  giai_doan_phi: "giaiDoanPhi",
  loaiphi: "loaiPhi",
  loai_phi: "loaiPhi",
  tenkhoanphi: "tenKhoanPhi",
  ten_khoan_phi: "tenKhoanPhi",
  khoan_phi_le_phi: "tenKhoanPhi",
  donvitinh: "donViTinh",
  don_vi_tinh: "donViTinh",
  don_vi: "donViTinh",
  soluong: "soLuong",
  so_luong: "soLuong",
  mucthu: "mucThu",
  muc_thu: "mucThu",
  muc_thu_vnd: "mucThu",
  sotien: "soTien",
  so_tien: "soTien",
  so_tien_vnd: "soTien",
  loaitiente: "loaiTienTe",
  loai_tien_te: "loaiTienTe",
};

const DATE_FIELDS = new Set([
  "__genericDate",
  "ngayCongBoDon",
  "ngayKQThamDinhHinhThuc",
  "ngayCapBang",
  "ngayCongBo",
  "ngayHetHanBang",
  "ngayCongVan",
  "ngayNhanThongBaoTuChoiTD",
  "hanTraLoi",
  "ngayNopDon",
  "hanNopBanGocGUQ",
  "ngayNopBanGocGUQ",
  "ngayKyToKhai",
  "ngayUuTien",
]);

/**
 * Quét tối đa 15 dòng đầu không rỗng để tự động xác định đúng dòng tiêu đề cột
 * (xử lý được file có tiêu đề lớn ở dòng 2-3 và dòng cột thật ở dòng 5).
 */
export const detectHeaderRowIndex = (nonEmptyRows, aliasMap = HEADER_ALIASES, maxScanRows = 15) => {
  if (!Array.isArray(nonEmptyRows) || nonEmptyRows.length === 0) return 0;
  let bestIdx = 0;
  let bestScore = -1;
  const limit = Math.min(maxScanRows, nonEmptyRows.length);

  for (let i = 0; i < limit; i++) {
    const row = nonEmptyRows[i];
    if (!Array.isArray(row)) continue;
    let aliasHits = 0;
    let hasIdentityCol = false;

    for (const cell of row) {
      const s = String(cell ?? "").trim();
      if (!s) continue;
      const norm = stripVietnamese(s);
      const canonical = aliasMap[norm] || aliasMap[norm.replace(/_/g, "")];
      if (canonical) {
        aliasHits += 1;
        if (["soDon", "soBang", "maHoSoTTHC", "tenKhoanPhi"].includes(canonical)) {
          hasIdentityCol = true;
        }
      }
    }

    const score = aliasHits * 10 + (hasIdentityCol ? 5 : 0);
    if (aliasHits > bestScore && (aliasHits >= 2 || hasIdentityCol)) {
      bestScore = score;
      bestIdx = i;
    } else if (score > bestScore && aliasHits > 0) {
      bestScore = score;
      bestIdx = i;
    }
  }
  return bestIdx;
};

/**
 * Chuẩn hóa chuỗi ngày (Date object, Excel serial, YYYY-MM-DD, DD/MM/YYYY) về YYYY-MM-DD.
 */
export const normalizeDateValue = (rawVal) => {
  if (rawVal === undefined || rawVal === null) return { ok: true, value: null };

  if (rawVal instanceof Date) {
    if (Number.isNaN(rawVal.getTime())) return { ok: false, value: String(rawVal) };
    const yyyy = rawVal.getFullYear();
    const mm = String(rawVal.getMonth() + 1).padStart(2, "0");
    const dd = String(rawVal.getDate()).padStart(2, "0");
    return { ok: true, value: `${yyyy}-${mm}-${dd}` };
  }

  if (typeof rawVal === "number" && Number.isFinite(rawVal) && rawVal > 1000 && rawVal < 100000) {
    const utcDays = Math.floor(rawVal - 25569);
    const d = new Date(utcDays * 86400 * 1000);
    if (!Number.isNaN(d.getTime())) {
      return { ok: true, value: d.toISOString().slice(0, 10) };
    }
    return { ok: false, value: String(rawVal) };
  }

  const s = String(rawVal).trim();
  if (!s) return { ok: true, value: null };

  const isoMatch = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:T.*)?$/);
  if (isoMatch) {
    const [, y, m, d] = isoMatch;
    const probe = new Date(Date.UTC(Number(y), Number(m) - 1, Number(d)));
    if (
      probe.getUTCFullYear() === Number(y) &&
      probe.getUTCMonth() === Number(m) - 1 &&
      probe.getUTCDate() === Number(d)
    ) {
      return { ok: true, value: `${y}-${String(Number(m)).padStart(2, "0")}-${String(Number(d)).padStart(2, "0")}` };
    }
    return { ok: false, value: s };
  }

  const vnMatch = s.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/);
  if (vnMatch) {
    const [, d, m, y] = vnMatch;
    const probe = new Date(Date.UTC(Number(y), Number(m) - 1, Number(d)));
    if (
      probe.getUTCFullYear() === Number(y) &&
      probe.getUTCMonth() === Number(m) - 1 &&
      probe.getUTCDate() === Number(d)
    ) {
      return { ok: true, value: `${y}-${String(Number(m)).padStart(2, "0")}-${String(Number(d)).padStart(2, "0")}` };
    }
    return { ok: false, value: s };
  }

  return { ok: false, value: s };
};

/**
 * Định dạng giá trị ngày (YYYY-MM-DD, YYYY.MM.DD, YYYY/MM/DD, DD/MM/YYYY, ISO) sang DD/MM/YYYY để hiển thị.
 */
export const formatDateDisplayVi = (rawVal) => {
  if (rawVal === undefined || rawVal === null) return "";
  if (typeof rawVal === "string" && !rawVal.trim()) return "";
  const parsed = normalizeDateValue(rawVal);
  if (parsed.ok && parsed.value) {
    const [y, m, d] = parsed.value.split("-");
    if (y && m && d) return `${d}/${m}/${y}`;
  }
  return String(rawVal);
};

/**
 * Kiểm tra URL ảnh mẫu nhãn có phải URL giả/placeholder (no_logo) hoặc không hợp lệ hay không.
 */
export const isPlaceholderImageUrl = (rawUrl) => {
  const s = String(rawUrl || "").trim();
  if (!s) return true;
  if (!/^https?:\/\//i.test(s)) return true;
  return /no_logo\./i.test(s);
};

/**
 * Tách chuỗi mô tả nhiều nhóm dạng "[35: ...], [41: Dịch vụ [về nghệ thuật]...], [45: ...]"
 * thành Map<maSPDV, mô tả>, an toàn với ngoặc vuông lồng và chuỗi bị cắt cụt cuối.
 */
export const parseGroupedClassDescriptions = (rawText) => {
  const map = new Map();
  const text = String(rawText || "").trim();
  if (!text) return map;

  const markerRegex = /(?:^|[,\n;]\s*)\[\s*(\d{1,2})\s*:\s*/g;
  const markers = [];
  let match;
  while ((match = markerRegex.exec(text)) !== null) {
    markers.push({
      code: normalizeNiceClassCode(match[1]),
      matchStart: match.index,
      contentStart: match.index + match[0].length,
    });
  }

  if (markers.length === 0) return map;

  for (let i = 0; i < markers.length; i++) {
    const current = markers[i];
    const endIdx = i + 1 < markers.length ? markers[i + 1].matchStart : text.length;
    let desc = text.slice(current.contentStart, endIdx).trim();
    desc = desc.replace(/[\s,;]+$/, "");
    if (desc.endsWith("]")) {
      desc = desc.slice(0, -1).trim();
    }
    if (current.code && desc) {
      map.set(current.code, desc);
    }
  }

  return map;
};

/**
 * Ánh xạ cột "Trạng thái" từ file nguồn vietnamtrademark.net sang mã hệ thống.
 */
export const mapSourceStatusToSystem = (rawStatus) => {
  const s = String(rawStatus || "").trim();
  if (!s) {
    return { trangThaiVuViec: null, trangThaiDon: null, tinhTrangPhapLy: null, warning: null };
  }
  const lower = s.toLowerCase();
  if (lower === "đang giải quyết") {
    return { trangThaiVuViec: "1", trangThaiDon: null, tinhTrangPhapLy: null, warning: null };
  }
  if (lower === "cấp bằng") {
    return {
      trangThaiVuViec: "2",
      trangThaiDon: "Hoàn tất nhận bằng",
      tinhTrangPhapLy: "CON_HIEU_LUC",
      warning: null,
    };
  }
  if (lower === "từ chối") {
    return { trangThaiVuViec: "3", trangThaiDon: null, tinhTrangPhapLy: null, warning: null };
  }
  if (lower === "rút đơn") {
    return { trangThaiVuViec: "4", trangThaiDon: null, tinhTrangPhapLy: null, warning: null };
  }
  if (lower === "hết hạn") {
    return {
      trangThaiVuViec: "5",
      trangThaiDon: null,
      tinhTrangPhapLy: "HET_HIEU_LUC",
      warning: null,
    };
  }
  if (s === "1879" || /^\d+$/.test(s)) {
    return {
      trangThaiVuViec: "1",
      trangThaiDon: "Thẩm định nội dung",
      tinhTrangPhapLy: null,
      warning: `Mã trạng thái ${s} (từ chối tạm thời / đang thẩm định nội dung) — cần kiểm tra lại công văn thực tế`,
    };
  }
  return { trangThaiVuViec: null, trangThaiDon: null, tinhTrangPhapLy: null, warning: null };
};

/**
 * Chuẩn hóa tên chủ đơn / khách hàng để gom nhóm các dòng cùng chủ đơn trong một lô import.
 * Bỏ dấu tiếng Việt, bỏ dấu câu và chuẩn hóa viết tắt loại hình doanh nghiệp tương đồng với BE.
 */
export const normalizeApplicantGroupKey = (rawName) => {
  const s = String(rawName || "").trim();
  if (!s) return "";

  let norm = s
    .replace(/^\uFEFF/, "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[.,()[\]"'`~!?/\\_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  norm = norm
    .replace(/\b(cong ty|cty)\s+cp\b/g, "cong ty co phan")
    .replace(/\b(cong ty|cty)\s+tnhh\b/g, "cong ty trach nhiem huu han")
    .replace(/\bdntn\b/g, "doanh nghiep tu nhan")
    .replace(/\bcty\b/g, "cong ty")
    .replace(/\s+/g, " ")
    .trim();

  return norm;
};

export const computeFileSha256 = async (file) => {
  const buf = await file.arrayBuffer();
  if (window.crypto?.subtle?.digest) {
    const digest = await window.crypto.subtle.digest("SHA-256", buf);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  return "";
};

const normalizeGuqStatusText = (val) => {
  const s = String(val || "").toLowerCase();
  if (!s) return null;
  if (s.includes("nộp sau") || s.includes("nop sau") || s.includes("bản sao")) {
    return "BAN_SAO_NOP_GOC_SAU";
  }
  if (s.includes("đơn khác") || s.includes("don khac")) {
    return "BAN_GOC_THEO_DON_KHAC";
  }
  if (s.includes("bản gốc") || s.includes("ban goc")) {
    return "BAN_GOC_KEM_THEO";
  }
  if (s.includes("không") || s.includes("khong")) {
    return "KHONG_CO";
  }
  return String(val).trim();
};

const normalizeLoaiChuDonText = (val) => {
  const s = String(val || "").toLowerCase();
  if (!s) return null;
  if (s.includes("cá nhân") || s.includes("ca nhan") || s === "ca_nhan") return "CA_NHAN";
  if (s.includes("tổ chức") || s.includes("to chuc") || s === "to_chuc") return "TO_CHUC";
  return String(val).trim();
};

export const normalizeNiceClassCode = (raw) => {
  if (raw === undefined || raw === null) return "";
  let s = String(raw).trim();
  if (!s) return "";
  s = s.replace(/^(nhóm|nhom|class)\s*/i, "").trim();
  if (/^\d+$/.test(s)) {
    const n = parseInt(s, 10);
    return Number.isNaN(n) ? s : String(n);
  }
  return s;
};

const classifyIpvnCvCode = (rawCv) => {
  const s = String(rawCv || "").trim().toLowerCase();
  if (!s) return { loaiThamDinh: "NoiDung", loaiThongBao: "KHAC" };
  if (s.includes("formality") || s.includes("hình thức") || s.includes("hinh thuc")) {
    return { loaiThamDinh: "HinhThuc", loaiThongBao: "THONG_BAO_HINH_THUC" };
  }
  if (s.startsWith("sa")) {
    return { loaiThamDinh: "NoiDung", loaiThongBao: "THONG_BAO_CAP_BANG" };
  }
  if (s.startsWith("tc")) {
    return { loaiThamDinh: "NoiDung", loaiThongBao: "QUYET_DINH_TU_CHOI" };
  }
  if (s.startsWith("cd")) {
    return { loaiThamDinh: "NoiDung", loaiThongBao: "QUYET_DINH_CHAM_DUT" };
  }
  if (s.startsWith("oa")) {
    return { loaiThamDinh: "NoiDung", loaiThongBao: "THONG_BAO_NOI_DUNG" };
  }
  return { loaiThamDinh: "NoiDung", loaiThongBao: String(rawCv).trim() };
};

const parseFeeRowsSheet = (workbook) => {
  const feeSheetName = workbook.SheetNames.find((n) => stripVietnamese(n).includes("chi_tiet_phi"));
  if (!feeSheetName) return {};
  const matrix = XLSX.utils.sheet_to_json(workbook.Sheets[feeSheetName], {
    header: 1,
    defval: "",
    raw: true,
  });
  const nonEmpty = matrix.filter(
    (r) => Array.isArray(r) && r.some((c) => String(c ?? "").trim() !== "")
  );
  if (nonEmpty.length < 2) return {};

  const hIdx = detectHeaderRowIndex(nonEmpty, FEE_ALIASES);
  const rawHeaders = nonEmpty[hIdx].map((h) => String(h || "").trim());
  const mappedCols = rawHeaders.map((h) => {
    const norm = stripVietnamese(h);
    return FEE_ALIASES[norm] || FEE_ALIASES[norm.replace(/_/g, "")] || null;
  });

  const bySoDon = {};
  for (let r = hIdx + 1; r < nonEmpty.length; r++) {
    const cells = nonEmpty[r];
    const rowObj = {};
    mappedCols.forEach((key, cIdx) => {
      if (key && cells[cIdx] !== undefined && String(cells[cIdx]).trim() !== "") {
        rowObj[key] = cells[cIdx];
      }
    });
    const soDonKey = String(rowObj.soDon || "").trim();
    const tenKhoanPhi = String(rowObj.tenKhoanPhi || rowObj.loaiPhi || "").trim();
    if (!soDonKey || !tenKhoanPhi) continue;
    // Bỏ qua dòng tổng kết cuối bảng
    if (/^(tổng|tong|total)\b/i.test(tenKhoanPhi)) continue;

    if (!bySoDon[soDonKey]) bySoDon[soDonKey] = [];
    bySoDon[soDonKey].push({
      giaiDoanPhi: String(rowObj.giaiDoanPhi || "NOP_DON").trim() || "NOP_DON",
      loaiPhi: rowObj.loaiPhi ? String(rowObj.loaiPhi).trim() : null,
      tenKhoanPhi,
      donViTinh: rowObj.donViTinh ? String(rowObj.donViTinh).trim() : null,
      soLuong: Number(rowObj.soLuong || 1) || 1,
      mucThu: Number(String(rowObj.mucThu || 0).replace(/,/g, "")) || 0,
      soTien: Number(String(rowObj.soTien || 0).replace(/,/g, "")) || 0,
      loaiTienTe: String(rowObj.loaiTienTe || "VND").trim() || "VND",
      nguonDuLieu: "EXCEL",
    });
  }
  return bySoDon;
};

export const detectImportTypeScored = ({
  presentCanonicalSet,
  sheetNames = [],
  mainSheetName = "",
  fileName = "",
}) => {
  const scores = { "IMP-01": 0, "IMP-02": 0, "IMP-03": 0, "IMP-04": 0 };
  const sNorm = stripVietnamese(mainSheetName);
  const fNorm = stripVietnamese(fileName);
  const allSheetsNorm = (sheetNames || []).map((n) => stripVietnamese(n));

  // Tín hiệu từ tên sheet & tên tệp
  if (
    sNorm.includes("cv_ipvn") ||
    sNorm.includes("cong_van") ||
    sNorm.includes("thong_bao") ||
    /(^|_)cv(_|$)/.test(sNorm) ||
    fNorm.includes("cv_ipvn") ||
    fNorm.includes("cong_van") ||
    fNorm.includes("thong_bao") ||
    /(^|_)cv(_|$)/.test(fNorm)
  ) {
    scores["IMP-03"] += 6;
  }
  if (
    sNorm.includes("don_mau") ||
    fNorm.includes("don_mau") ||
    fNorm.includes("efiling") ||
    fNorm.includes("docket") ||
    fNorm.includes("to_khai")
  ) {
    scores["IMP-04"] += 6;
  }
  if (allSheetsNorm.some((n) => n.includes("chi_tiet_phi"))) {
    scores["IMP-04"] += 5;
  }
  if (
    sNorm.includes("cong_bao_b") ||
    fNorm.includes("cong_bao_b") ||
    fNorm.includes("van_bang") ||
    fNorm.includes("cap_bang") ||
    /(^|_)(cbb|gcn)(_|$)/.test(fNorm)
  ) {
    scores["IMP-02"] += 5;
  }
  if (
    sNorm.includes("cong_bao_a") ||
    fNorm.includes("cong_bao_a") ||
    fNorm.includes("cong_bo_don") ||
    /(^|_)cba(_|$)/.test(fNorm)
  ) {
    scores["IMP-01"] += 5;
  }

  // Tín hiệu từ tập cột nhận diện được (chấm điểm có trọng số)
  const addWeight = (code, keys, weight) => {
    keys.forEach((k) => {
      if (presentCanonicalSet.has(k)) scores[code] += weight;
    });
  };

  addWeight(
    "IMP-03",
    [
      "soCongVan",
      "loaiThongBao",
      "ghiChuThem",
      "luuYDeadline",
      "hanTraLoi",
      "ngayCongVan",
      "ngayNhanThongBaoTuChoiTD",
    ],
    5
  );
  addWeight(
    "IMP-04",
    [
      "phanChuNhanHieu",
      "maHoSoTTHC",
      "maThamChieuToKhai",
      "tongLePhiToKhai",
      "trangThaiBanGocGUQ",
      "linkAnhUrl",
      "linkWebNguon",
      "trangThaiNguon",
    ],
    5
  );
  if (presentCanonicalSet.has("ngayNopDon")) {
    const imp04ProfileCols = [
      "tenChuDonTrenDon",
      "diaChiTrenDon",
      "dsNhomSPDV",
      "chiTietNhomSPDV",
      "daiDienSHTT",
      "linkAnhUrl",
    ];
    const hitCount = imp04ProfileCols.filter((k) => presentCanonicalSet.has(k)).length;
    if (hitCount >= 2) {
      scores["IMP-04"] += 8;
    }
  }
  addWeight(
    "IMP-04",
    [
      "dsNhomSPDV",
      "chiTietNhomSPDV",
      "tenChuDonTrenDon",
      "diaChiTrenDon",
      "maSoThue",
      "daiDienSHTT",
      "moTaNhanHieu",
      "mauSacYeuCauBaoHo",
      "ngayNopDon",
    ],
    3
  );
  addWeight(
    "IMP-02",
    [
      "soBang",
      "ngayCapBang",
      "ngayCongBo",
      "soCongBao",
      "quyetDinhSo",
      "ngayHetHanBang",
    ],
    5
  );
  addWeight(
    "IMP-01",
    [
      "ngayCongBoDon",
      "soCongBaoDon",
      "soQuyetDinhChapNhanHopLe",
      "ngayKQThamDinhHinhThuc",
    ],
    5
  );

  const ranked = Object.entries(scores)
    .map(([code, score]) => ({ code, score }))
    .sort((a, b) => b.score - a.score);
  const top = ranked[0];
  const second = ranked[1];

  if (!top || top.score <= 0) {
    const hasCoreAppColumn =
      presentCanonicalSet.has("soDon") ||
      presentCanonicalSet.has("maHoSoTTHC") ||
      presentCanonicalSet.has("maHoSoVuViec");
    if (hasCoreAppColumn) {
      return { detectedType: null, confidence: "AMBIGUOUS", scores };
    }
    return { detectedType: null, confidence: "UNRECOGNIZED", scores };
  }
  if (
    top.score < 5 ||
    top.score === second.score ||
    (top.score - second.score < 2 && top.score < 8)
  ) {
    return { detectedType: top.code, confidence: "AMBIGUOUS", scores };
  }
  if (top.score >= 8 && top.score - second.score >= 4) {
    return { detectedType: top.code, confidence: "HIGH", scores };
  }
  return { detectedType: top.code, confidence: "MEDIUM", scores };
};

const pickBestMainSheet = (workbook) => {
  const named = workbook.SheetNames.find((n) => {
    const s = stripVietnamese(n);
    return (
      s.includes("don_mau") ||
      s.includes("cv_ipvn") ||
      s.includes("cong_bao") ||
      s.includes("cong_van")
    );
  });
  if (named) return named;

  const candidates = workbook.SheetNames.filter(
    (n) => !stripVietnamese(n).includes("chi_tiet_phi")
  );
  let bestSheet = candidates[0] || workbook.SheetNames[0];
  let bestMatchedCount = -1;

  candidates.forEach((sheetName) => {
    const matrix = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], {
      header: 1,
      defval: "",
      raw: true,
    });
    const nonEmpty = matrix.filter(
      (r) => Array.isArray(r) && r.some((c) => String(c ?? "").trim() !== "")
    );
    if (nonEmpty.length === 0) return;
    const hIdx = detectHeaderRowIndex(nonEmpty, HEADER_ALIASES);
    const headers = (nonEmpty[hIdx] || []).map((h) => String(h || "").trim());
    const matchedCount = headers.reduce((cnt, h) => {
      const norm = stripVietnamese(h);
      return HEADER_ALIASES[norm] || HEADER_ALIASES[norm.replace(/_/g, "")] ? cnt + 1 : cnt;
    }, 0);
    if (matchedCount > bestMatchedCount) {
      bestMatchedCount = matchedCount;
      bestSheet = sheetName;
    }
  });

  return bestSheet;
};

/**
 * Đọc file .xlsx / .xls / .csv (hỗ trợ tiêu đề nằm từ dòng 1..15) và tự nhận diện loại tệp.
 */
export const parseSpreadsheetForAutoFill = async (file, explicitTypeCode = null) => {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array" });
  if (!workbook.SheetNames?.length) {
    throw new Error("Tệp không có sheet dữ liệu nào");
  }

  const mainSheetName = pickBestMainSheet(workbook);

  const worksheet = workbook.Sheets[mainSheetName];
  const matrix = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: "", raw: true });
  const nonEmptyRows = matrix.filter(
    (r) => Array.isArray(r) && r.some((c) => String(c ?? "").trim() !== "")
  );
  if (nonEmptyRows.length === 0) {
    throw new Error("Tệp không có dữ liệu");
  }

  const headerRowIdx = detectHeaderRowIndex(nonEmptyRows, HEADER_ALIASES);
  const rawHeaders = (nonEmptyRows[headerRowIdx] || []).map((h) => String(h || "").trim());
  const dataRows = nonEmptyRows.slice(headerRowIdx + 1);

  const mappedHeaders = [];
  const unknownHeaders = [];
  const colIndexByCanonical = {};
  const presentCanonicalSet = new Set();

  rawHeaders.forEach((rawH, idx) => {
    if (!rawH) return;
    const norm = stripVietnamese(rawH);
    const canonical = HEADER_ALIASES[norm] || HEADER_ALIASES[norm.replace(/_/g, "")];
    if (canonical) {
      mappedHeaders.push({ rawHeader: rawH, canonicalKey: canonical });
      colIndexByCanonical[canonical] = idx;
      presentCanonicalSet.add(canonical);
    } else {
      unknownHeaders.push(rawH);
    }
  });

  const detection = detectImportTypeScored({
    presentCanonicalSet,
    sheetNames: workbook.SheetNames,
    mainSheetName,
    fileName: file?.name || "",
  });

  const effectiveTypeCode =
    explicitTypeCode && IMPORT_TYPES[explicitTypeCode]
      ? explicitTypeCode
      : detection.detectedType && (detection.confidence === "HIGH" || detection.confidence === "MEDIUM")
        ? detection.detectedType
        : null;

  const typeMeta = effectiveTypeCode
    ? IMPORT_TYPES[effectiveTypeCode]
    : { primaryDateKey: "ngayNopDon" };

  // Kiểm tra cấu trúc cột theo loại đã xác định
  const missingCols = [];
  let unrecognizedFile = false;
  let needsTypeSelection = false;

  if (presentCanonicalSet.size === 0 || (!effectiveTypeCode && detection.confidence === "UNRECOGNIZED")) {
    unrecognizedFile = true;
  } else if (!effectiveTypeCode && detection.confidence === "AMBIGUOUS") {
    needsTypeSelection = true;
  } else if (effectiveTypeCode === "IMP-01" || effectiveTypeCode === "IMP-03") {
    if (!presentCanonicalSet.has("soDon")) missingCols.push("Số đơn");
  } else if (effectiveTypeCode === "IMP-02") {
    if (!presentCanonicalSet.has("soBang") && !presentCanonicalSet.has("soDon")) {
      missingCols.push("Số bằng hoặc Số đơn");
    }
  } else if (effectiveTypeCode === "IMP-04") {
    if (
      !presentCanonicalSet.has("soDon") &&
      !presentCanonicalSet.has("maHoSoTTHC") &&
      !presentCanonicalSet.has("maHoSoVuViec")
    ) {
      missingCols.push("Số đơn / Mã TTHC / Matter No");
    }
  }

  const feesBySoDon = parseFeeRowsSheet(workbook);
  const seenKeys = new Set();

  const items = dataRows.map((rowArr, idx) => {
    const rawObj = {};
    const payload = {};
    const rowErrors = [];
    const rowWarnings = [];

    rawHeaders.forEach((rawH, cIdx) => {
      if (rawH) rawObj[rawH] = rowArr[cIdx] ?? "";
    });

    Object.entries(colIndexByCanonical).forEach(([canonicalKey, cIdx]) => {
      const cellVal = rowArr[cIdx];
      if (cellVal === undefined || cellVal === null || String(cellVal).trim() === "") return;

      const resolvedKey =
        canonicalKey === "__genericDate" ? typeMeta.primaryDateKey : canonicalKey;

      if (DATE_FIELDS.has(canonicalKey) || DATE_FIELDS.has(resolvedKey)) {
        const dt = normalizeDateValue(cellVal);
        if (!dt.ok) {
          rowErrors.push(`Ngày "${FIELD_LABELS_VI[resolvedKey] || resolvedKey}" chưa đúng định dạng`);
        } else if (dt.value) {
          payload[resolvedKey] = dt.value;
        }
      } else if (canonicalKey === "tongLePhiToKhai" || canonicalKey === "soLuongSPDV" || canonicalKey === "idDaiDienSHTT") {
        const num = Number(String(cellVal).replace(/[^\d.-]/g, ""));
        if (!Number.isNaN(num)) payload[resolvedKey] = num;
      } else {
        payload[resolvedKey] = String(cellVal).trim();
      }
    });

    // Chuẩn hóa dữ liệu riêng cho mẫu Đơn 38 cột (IMP-04) & VietnamTrademarkNet
    if (payload.phanChuNhanHieu && !payload.tenNhanHieu) {
      payload.tenNhanHieu = payload.phanChuNhanHieu;
    }
    if (
      payload.mauNhanHieuNote &&
      /^https?:\/\//i.test(payload.mauNhanHieuNote) &&
      !payload.linkAnhUrl
    ) {
      payload.linkAnhUrl = payload.mauNhanHieuNote;
    }
    if (payload.linkAnhUrl && isPlaceholderImageUrl(payload.linkAnhUrl)) {
      delete payload.linkAnhUrl;
    }
    if (!payload.tenNhanHieu && payload.linkAnhUrl) {
      payload.laNhanHinhThuanTuy = true;
    }
    if (
      /^\d{6,8}$/.test(payload.soDon || "") ||
      (payload.linkAnhUrl && /\/madrid\//i.test(payload.linkAnhUrl))
    ) {
      payload.kenhNopDon = "MADRID";
      if (payload.soDon) payload.soDangKyQuocTe = payload.soDon;
    }
    if (payload.trangThaiNguon) {
      const mappedStatus = mapSourceStatusToSystem(payload.trangThaiNguon);
      if (mappedStatus.trangThaiVuViec) payload.trangThaiVuViec = mappedStatus.trangThaiVuViec;
      if (mappedStatus.trangThaiDon) payload.trangThaiDon = mappedStatus.trangThaiDon;
      if (mappedStatus.tinhTrangPhapLy) payload.tinhTrangPhapLy = mappedStatus.tinhTrangPhapLy;
      if (mappedStatus.warning) rowWarnings.push(mappedStatus.warning);
    }
    if (!presentCanonicalSet.has("trangThaiBanGocGUQ") && effectiveTypeCode === "IMP-04") {
      payload.autoCreateGUQIfMissing = false;
    }
    if (payload.loaiChuDon) {
      payload.loaiChuDon = normalizeLoaiChuDonText(payload.loaiChuDon);
    }
    if (payload.trangThaiBanGocGUQ) {
      const guqNorm = normalizeGuqStatusText(payload.trangThaiBanGocGUQ);
      payload.trangThaiBanGocGUQ = guqNorm;
      payload.giayUyQuyenGoc = guqNorm === "BAN_GOC_KEM_THEO" || guqNorm === "DA_NOP_BO_SUNG_GOC";
    }

    // Rút trích thông minh cho mẫu Công văn Cục SHTT (CV IPVN)
    if (payload.ghiChuThem) {
      const parts = String(payload.ghiChuThem).split("|").map((p) => p.trim());
      if (parts[0] && !payload.soCongVan) payload.soCongVan = parts[0];
      if (parts[1] && !payload.ngayCongVan) {
        const dtCv = normalizeDateValue(parts[1]);
        if (dtCv.ok && dtCv.value) payload.ngayCongVan = dtCv.value;
      }
    }
    if (payload.luuYDeadline && !payload.hanTraLoi) {
      const mDeadline = String(payload.luuYDeadline).match(
        /(?:Deadline dự kiến|Ngày dự kiến)\s*:\s*(\d{1,2}[./-]\d{1,2}[./-]\d{4})/i
      );
      if (mDeadline?.[1]) {
        const dtDl = normalizeDateValue(mDeadline[1]);
        if (dtDl.ok && dtDl.value) payload.hanTraLoi = dtDl.value;
      }
    }
    if (payload.loaiThongBao) {
      const classified = classifyIpvnCvCode(payload.loaiThongBao);
      payload.loaiThamDinh = classified.loaiThamDinh;
      payload.loaiThongBao = classified.loaiThongBao;
    }
    if (!payload.ngayCongVan && payload.ngayNhanThongBaoTuChoiTD) {
      payload.ngayCongVan = payload.ngayNhanThongBaoTuChoiTD;
    }

    if (payload.soDon && feesBySoDon[payload.soDon]) {
      payload.chiTietPhis = feesBySoDon[payload.soDon];
    }

    if (payload.soDonUuTien) {
      payload.quyenUuTiens = [
        {
          thuTu: 1,
          soDonUuTien: payload.soDonUuTien,
          ngayUuTien: payload.ngayUuTien || null,
          maQuocGiaUuTien: payload.maQuocGiaUuTien || null,
        },
      ];
      payload.coQuyenUuTien = true;
    }

    if (payload.dsNhomSPDV) {
      const parsedClasses = parseNiceClassInput(payload.dsNhomSPDV);
      const classes = parsedClasses.validCodes;
      if (classes.length > 0) {
        payload.dsNhomSPDV = classes.join(", ");
        payload.maSPDVList = classes;
        if (payload.chiTietNhomSPDV || payload.soLuongSPDV) {
          const groupedDescMap = parseGroupedClassDescriptions(payload.chiTietNhomSPDV);
          if (groupedDescMap.size > 0) {
            payload.spdvDetails = classes.map((maSPDV, i) => ({
              maSPDV,
              danhMucChiTietSPDV: groupedDescMap.get(maSPDV) || null,
              soLuongSPDV: i === 0 ? (payload.soLuongSPDV || null) : null,
            }));
          } else {
            payload.spdvDetails = classes.map((maSPDV, i) => ({
              maSPDV,
              danhMucChiTietSPDV: i === 0 ? (payload.chiTietNhomSPDV || null) : null,
              soLuongSPDV: i === 0 ? (payload.soLuongSPDV || null) : null,
            }));
          }
        }
      }
      if (parsedClasses.invalidTokens.length > 0) {
        payload.invalidSPDVTokens = parsedClasses.invalidTokens;
        rowErrors.push(
          `Mã nhóm hàng hóa/dịch vụ không hợp lệ: ${parsedClasses.invalidTokens.join(", ")} (chỉ nhận nhóm 01–45)`
        );
      } else if (parsedClasses.wasAutoCleaned && classes.length > 0) {
        rowWarnings.push(
          `Đã tự chuẩn hóa nhóm SP/DV thành: ${classes.map(formatNiceClassCode2Digits).join(", ")}`
        );
      }
    }

    const soDon = payload.soDon || "";
    if (effectiveTypeCode === "IMP-01" && !soDon) rowErrors.push("Thiếu số đơn");
    if (effectiveTypeCode === "IMP-02" && !payload.soBang && !soDon) rowErrors.push("Thiếu số bằng/số đơn");
    if (effectiveTypeCode === "IMP-03" && (!soDon || !payload.soCongVan)) {
      rowErrors.push("Thiếu số đơn hoặc số công văn");
    }
    if (effectiveTypeCode === "IMP-04" && !soDon && !payload.maHoSoTTHC && !payload.maHoSoVuViec) {
      rowErrors.push("Thiếu số đơn / mã TTHC / Matter No");
    }

    const primaryDate = payload[typeMeta.primaryDateKey] || "";
    const normSoDon = soDon ? soDon.replace(/[\s-]+/g, "").toUpperCase() : "";
    const dedupKey =
      effectiveTypeCode === "IMP-04"
        ? normSoDon
        : soDon
          ? `${soDon}|${payload.soCongVan || ""}|${primaryDate}`
          : "";
    let isDuplicateInFile = false;
    if (dedupKey && !["IMP-03"].includes(effectiveTypeCode)) {
      if (seenKeys.has(dedupKey)) {
        isDuplicateInFile = true;
        rowErrors.push(
          effectiveTypeCode === "IMP-04" ? "Trùng số đơn trong cùng tệp" : "Trùng dòng trong cùng tệp"
        );
      } else {
        seenKeys.add(dedupKey);
      }
    } else if (effectiveTypeCode === "IMP-03" && soDon && payload.soCongVan) {
      const cvKey = `${soDon}|${payload.soCongVan}`;
      if (seenKeys.has(cvKey)) {
        isDuplicateInFile = true;
        rowErrors.push("Trùng số công văn trong tệp");
      } else {
        seenKeys.add(cvKey);
      }
    }

    const mergedNotes = [payload.luuYTraSoat, ...rowWarnings, ...rowErrors]
      .filter(Boolean)
      .join(" | ");

    return {
      dongSo: headerRowIdx + idx + 2,
      soDon,
      soBang: payload.soBang || "",
      soCongVan: payload.soCongVan || "",
      maHoSoTTHC: payload.maHoSoTTHC || "",
      maThamChieuToKhai: payload.maThamChieuToKhai || "",
      primaryDate,
      primaryDateKey: typeMeta.primaryDateKey,
      isDuplicateInFile,
      rowErrors,
      luuYTraSoat: mergedNotes,
      hanhDongDuKien:
        rowErrors.length > 0
          ? "BO_QUA"
          : !effectiveTypeCode
            ? "CHUA_XAC_DINH"
            : effectiveTypeCode === "IMP-04"
              ? "TAO_MOI"
              : "CAP_NHAT_BO_SUNG",
      normalizedPayloadJson: payload,
      rawExtractedJson: rawObj,
    };
  });

  return {
    resolvedTypeCode: effectiveTypeCode,
    detection,
    headerValidation: {
      valid: !unrecognizedFile && !needsTypeSelection && missingCols.length === 0 && Boolean(effectiveTypeCode),
      unrecognizedFile,
      needsTypeSelection,
      headerRowNumber: headerRowIdx + 1,
      sheetNames: workbook.SheetNames,
      activeSheet: mainSheetName,
      rawHeaders,
      mappedHeaders,
      missingCols,
      unknownHeaders,
      suggestedImportType: detection.detectedType,
    },
    items,
  };
};

export const sanitizeCsvCell = (val) => {
  const s = String(val ?? "");
  const escaped = s.replace(/"/g, '""');
  const safe = /^[=+\-@\t\r]/.test(escaped) ? `'${escaped}` : escaped;
  return `"${safe}"`;
};

export const downloadCsvFile = (filename, headers, rows) => {
  const lines = [
    headers.map(sanitizeCsvCell).join(","),
    ...rows.map((r) => r.map(sanitizeCsvCell).join(",")),
  ].join("\n");
  const blob = new Blob(["\uFEFF" + lines], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
};

export const downloadTemplateXlsx = (importTypeCode = "IMP-01") => {
  const wb = XLSX.utils.book_new();
  if (importTypeCode === "IMP-01") {
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet([
        {
          "Số đơn": "4-2026-00001",
          "Ngày công bố đơn": "02/12/2026",
          "Số tập Công báo A": "465A",
          "Ngày QĐ hợp lệ": "20/11/2026",
          "Số QĐ hợp lệ": "12345/QĐ-SHTT",
        },
      ]),
      "CongBaoA"
    );
  } else if (importTypeCode === "IMP-02") {
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet([
        {
          "Số đơn": "4-2024-00112",
          "Số bằng": "4-0499123-000",
          "Ngày cấp bằng": "15/11/2026",
          "Số QĐ cấp bằng": "88912/QĐ-SHTT",
          "Số Công báo": "465B",
          "Ngày công bố": "25/12/2026",
        },
      ]),
      "CongBaoB"
    );
  } else if (importTypeCode === "IMP-03") {
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet([
        {
          "Nhận ngày": "01/12/2026",
          "Số đơn": "4-2025-11223",
          "Nhãn hiệu/KD/SC": "TEN NHAN HIEU",
          "Tên CV": "SA",
          "Nội dung": "Thông báo dự định cấp văn bằng",
          "Lưu ý / Deadline": "Deadline dự kiến: 28/02/2027",
          "Ghi chú thêm": "203967/SHTT-NH.IP | 30/11/2026",
        },
      ]),
      "CV IPVN"
    );
  } else {
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet([
        {
          "Số đơn": "4-2026-63232",
          "Ngày nộp đơn": "05/11/2026",
          "Mã hồ sơ TTHC": "000.00.19.G06-261105-0934",
          "Mã tham chiếu trên tờ khai": "G00065-00001",
          "Matter No IPLAW360": "",
          "Phần chữ nhãn hiệu": "Genieteach",
          "Màu sắc": "Tím, xanh dương, trắng",
          "Tên người nộp đơn": "CÔNG TY MẪU VIỆT NAM",
          "Địa chỉ người nộp đơn": "Hà Nội, Việt Nam",
          "Tên đại diện": "Công ty Cổ phần Tư vấn Sở hữu trí tuệ IPAC",
          "Nhóm hàng hóa/dịch vụ": "03, 05",
          "Danh mục hàng hóa/dịch vụ": "[03: Mỹ phẩm]; [05: Dược phẩm]",
          "Tổng phí, lệ phí khai trên đơn (VND)": 925000,
          "Giấy ủy quyền": "Bản sao; bản gốc sẽ nộp sau",
        },
      ]),
      "Đơn mẫu"
    );
  }
  XLSX.writeFile(wb, `Mau_${importTypeCode}_IPLAW360.xlsx`);
};
