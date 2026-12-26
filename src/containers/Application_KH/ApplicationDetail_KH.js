import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import callAPI from "../../utils/api.js";
import { resolveFileUrl } from "../../utils/fileUrlHelper";
import DonProgress_KH from "../../components/commom/DonProgress_KH.js";
import ECertPreviewModal_KH from "../../components/commom/ECertPreviewModal_KH.js";
import {
  getTrangThaiHoSoKHLabel,
  calcAffidavitWindow,
} from "../../constants/gcnCamConstants.js";
import "dayjs/locale/vi";
import dayjs from "dayjs";
import { Table, Modal, Button, Spin, Radio, DatePicker, Input } from "antd";
import ExportWordModal from "../../components/ExportFile/ExportWordModal.js";
import DSVuViec from "../../components/VuViecForm/DSVuViec.js";
import { showSuccess, showError } from "../../components/commom/Notification.js";

function ApplicationDetail_KH() {
  const navigate = useNavigate();
  const role = useSelector((state) => state.auth.role);
  const { maDonDangKy } = useParams();

  const [openModal, setOpenModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [ghiChu, setGhiChu] = useState("");
  // Thông tin chung
  const [noiDungVuViec, setNoiDungVuViec] = useState("");
  const [maKhachHang, setMaKhachHang] = useState("");
  const [tenKhachHang, setTenKhachHang] = useState("");
  const [diaChi, setDiaChi] = useState("");
  const [soDienThoai, setSoDienThoai] = useState("");

  const [maHoSoVuViec, setMaHoSoVuViec] = useState("");
  const [soDon, setSoDon] = useState("");
  const [ngayNopDon, setNgayNopDon] = useState(null);
  const [maNhanHieu, setMaNhanHieu] = useState("");
  const [tenNhanHieu, setTenNhanHieu] = useState("");
  const [linkAnh, setLinkAnh] = useState("");
  const [loaiDauHieu, setLoaiDauHieu] = useState("");
  const [mauSacYeuCauBaoHo, setMauSacYeuCauBaoHo] = useState("");
  const [maPhanLoaiVienna, setMaPhanLoaiVienna] = useState("");
  const [phienAm, setPhienAm] = useState("");
  const [dichNghia, setDichNghia] = useState("");
  const [tuyenBoLoaiTruBaoHo, setTuyenBoLoaiTruBaoHo] = useState("");
  const [maSPDVList, setMaSPDVList] = useState([]);
  const [spdvDetails, setSpdvDetails] = useState([]);

  // Thông tin đặc thù Campuchia
  const [kenhNopDon, setKenhNopDon] = useState("QUOC_GIA");
  const [soDangKyQuocTe, setSoDangKyQuocTe] = useState("");
  const [daiDienSHTT, setDaiDienSHTT] = useState("");
  const [diaChiGiaoDichDaiDienKH, setDiaChiGiaoDichDaiDienKH] = useState("");
  const [trangThaiHoSoKH, setTrangThaiHoSoKH] = useState("");
  const [yeuCauThamDinhNhanh, setYeuCauThamDinhNhanh] = useState(false);
  const [lyDoThamDinhNhanh, setLyDoThamDinhNhanh] = useState("");
  const [lePhiTronGoi, setLePhiTronGoi] = useState(null);
  const [coQuyenUuTien, setCoQuyenUuTien] = useState(false);
  const [soDonUuTien, setSoDonUuTien] = useState("");
  const [ngayUuTien, setNgayUuTien] = useState(null);
  const [maQuocGiaUuTien, setMaQuocGiaUuTien] = useState("");
  const [trangThaiBanGocGUQ, setTrangThaiBanGocGUQ] = useState("");
  const [hanNopBanGocGUQ, setHanNopBanGocGUQ] = useState(null);
  const [ngayNopBanGocGUQ, setNgayNopBanGocGUQ] = useState(null);
  const [hanNopBanGocUuTien, setHanNopBanGocUuTien] = useState(null);
  const [daNopBanGocUuTien, setDaNopBanGocUuTien] = useState(false);

  // Deadline chung
  const [hanTraLoi, setHanTraLoi] = useState(null);
  const [hanXuLy, setHanXuLy] = useState(null);

  // Hồ sơ tài liệu
  const [ngayHoanThanhHSTL_DuKien, setNgayHoanThanhHSTL_DuKien] = useState(null);
  const [ngayHoanThanhHSTL, setNgayHoanThanhHSTL] = useState(null);
  const [trangThaiHoanThanhHSTL, setTrangThaiHoanThanhHSTL] = useState("");
  const [taiLieuList, setTaiLieuList] = useState([]);

  // Công bố & Phản đối sau cấp bằng
  const [ngayCongBo, setNgayCongBo] = useState(null);
  const [soCongBao, setSoCongBao] = useState("");
  const [hanPhanDoi, setHanPhanDoi] = useState(null);

  // Nội dung thẩm định (Campuchia thẩm định gộp Hình thức & Nội dung)
  const [ngayKQThamDinhND_DuKien, setNgayKQThamDinhND_DuKien] = useState(null);
  const [ngayKQThamDinhND, setNgayKQThamDinhND] = useState(null);
  const [ngayKQThamDinhND_DK_SauKN, setNgayKQThamDinhND_DK_SauKN] = useState(null);
  const [trangThaiTraLoiKQThamDinhND, setTrangThaiTraLoiKQThamDinhND] = useState(null);

  // Văn bằng
  const [laVanBangDienTu, setLaVanBangDienTu] = useState(false);
  const [fileVanBangDienTu, setFileVanBangDienTu] = useState("");
  const [maXacThucDienTu, setMaXacThucDienTu] = useState("");
  const [thongTinChuKySo, setThongTinChuKySo] = useState("");
  const [previewECertOpen, setPreviewECertOpen] = useState(false);
  const [ngayGuiBangChoKH, setNgayGuiBangChoKH] = useState(null);
  const [soBang, setSoBang] = useState("");
  const [quyetDinhSo, setQuyetDinhSo] = useState("");
  const [ngayCapBang, setNgayCapBang] = useState(null);
  const [ngayHetHanBang, setNgayHetHanBang] = useState(null);
  const [ngayMoNopTuyenThe, setNgayMoNopTuyenThe] = useState(null);
  const [hanChotNopTuyenThe, setHanChotNopTuyenThe] = useState(null);
  const [ngayGiaHanGanNhat, setNgayGiaHanGanNhat] = useState(null);

  // Trạng thái đơn
  const [trangThaiDon, setTrangThaiDon] = useState("");
  const [buocXuLy, setBuocXuLy] = useState("");

  // Ủy quyền
  const [maUyQuyen, setMaUyQuyen] = useState(null);
  const [giayUyQuyenGoc, setGiayUyQuyenGoc] = useState(true);

  // Lịch sử thẩm định (GIỮ NGUYÊN như bạn yêu cầu)
  const [lichSuThamDinh, setLichSuThamDinh] = useState([]);
  const [isModalTDOpen, setIsModalTDOpen] = useState(false);

  // Danh sách vụ việc (⬅️ thêm mới để giống VN)
  const [vuViecList, setVuViecList] = useState([]);
  const [soGUQ, setSoGUQ] = useState("");
  const [soDonUQGoc, setSoDonUQGoc] = useState("");
  const [clientsRef, setClientsRef] = useState(null);
  const [danhSachDonSuaDoi, setDanhSachDonSuaDoi] = useState([]);
  const [danhSachDonChuyenQuyen, setDanhSachDonChuyenQuyen] = useState([]);
  const [loaiDon, setLoaiDon] = useState(1);
  const [maDonDangKyGoc, setMaDonDangKyGoc] = useState(null);
  const [soDonGoc, setSoDonGoc] = useState(null);
  const [ngayNopDonGoc, setNgayNopDonGoc] = useState(null);
  const [dangSuaDoi, setDangSuaDoi] = useState(false);
  const [dangChuyenQuyen, setDangChuyenQuyen] = useState(false);
  const [donGoc, setDonGoc] = useState(null);
  const [donSuaDoi, setDonSuaDoi] = useState({});
  const [dsBienDongChoDuyet, setDsBienDongChoDuyet] = useState([]);
  const [dsDonCon, setDsDonCon] = useState([]);
  const [quickApproveModalOpen, setQuickApproveModalOpen] = useState(false);
  const [selectedPendingItem, setSelectedPendingItem] = useState(null);
  const [quickApproveStatus, setQuickApproveStatus] = useState(1);
  const [quickApproveSoDon, setQuickApproveSoDon] = useState("");
  const [quickApproveDate, setQuickApproveDate] = useState(dayjs().format("YYYY-MM-DD"));
  const [quickRejectDate, setQuickRejectDate] = useState(dayjs().format("YYYY-MM-DD"));
  const [quickRejectReason, setQuickRejectReason] = useState("");
  const [submittingQuickApprove, setSubmittingQuickApprove] = useState(false);
  const isViewOnly = true;

  useEffect(() => {
    detailApplication();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [maDonDangKy]);

  const formatDate = (dateString) => {
    if (!dateString) return "";
    return new Date(dateString).toISOString().split("T")[0];
  };
  const formatDateVN = (dateString) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString("vi-VN");
  };
  const formatVietnameseDate = (date = new Date()) => {
    const d = date.getDate();
    const m = date.getMonth() + 1;
    const y = date.getFullYear();
    return `Hà Nội, ngày ${d} tháng ${m} năm ${y}`;
  };
  const daysLeft = (dateString) => {
    if (!dateString) return "";
    const today = new Date();
    const targetDate = new Date(dateString);
    const diffTime = targetDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays >= 0 ? `(còn ${diffDays} ngày)` : `(quá hạn ${Math.abs(diffDays)} ngày)`;
  };

  const detailApplication = async () => {
    setLoading(true);
    try {
      const res = await callAPI({
        method: "post",
        endpoint: "application_kh/fulldetail",
        data: { maDonDangKy },
      });

      // ✅ QUAN TRỌNG: chuẩn hoá response
      const response = res?.data ?? res;

      console.log("FULL RESPONSE:", response);
      console.log("clientsRef:", response.clientsRef);

      if (!response) return;

      setMaHoSoVuViec(response.maHoSoVuViec || "");
      setNoiDungVuViec(response.noiDung || "");
      setMaKhachHang(response.maKhachHang || "");
      setTenKhachHang(response.khachHang?.tenKhachHang || "");
      setDiaChi(response.khachHang?.diaChi || "");
      setSoDienThoai(response.khachHang?.sdt || "");

      setSoDon(response.soDon || "");
      setGhiChu(response.ghiChu || "");

      setMaNhanHieu(response.nhanHieu?.maNhanHieu || "");
      setTenNhanHieu(response.nhanHieu?.tenNhanHieu || "");
      setLinkAnh(response.nhanHieu?.linkAnh || "");
      setLoaiDauHieu(response.loaiDauHieu || response.nhanHieu?.loaiDauHieu || "");
      setMauSacYeuCauBaoHo(response.mauSacYeuCauBaoHo || response.nhanHieu?.mauSacYeuCauBaoHo || "");
      setMaPhanLoaiVienna(response.maPhanLoaiVienna || response.nhanHieu?.maPhanLoaiVienna || "");
      setPhienAm(response.phienAm || response.nhanHieu?.phienAm || "");
      setDichNghia(response.dichNghia || response.nhanHieu?.dichNghia || "");
      setTuyenBoLoaiTruBaoHo(response.tuyenBoLoaiTruBaoHo || response.nhanHieu?.tuyenBoLoaiTruBaoHo || "");

      setTrangThaiDon(response.trangThaiDon || "");
      setTrangThaiHoSoKH(response.trangThaiHoSoKH || "");
      setHanTraLoi(formatDate(response.hanTraLoi));
      setHanXuLy(formatDate(response.hanXuLy));
      setBuocXuLy(response.buocXuLy || "");

      setMaSPDVList(response.maSPDVList || []);
      setSpdvDetails(response.spdvDetails || []);
      setNgayNopDon(formatDate(response.ngayNopDon));

      setClientsRef(response.clientsRef || "");
      setKenhNopDon(response.kenhNopDon || "QUOC_GIA");
      setSoDangKyQuocTe(response.soDangKyQuocTe || "");
      setDaiDienSHTT(response.daiDienSHTT || "");
      setDiaChiGiaoDichDaiDienKH(response.diaChiGiaoDichDaiDienKH || "");
      setYeuCauThamDinhNhanh(Boolean(response.yeuCauThamDinhNhanh));
      setLyDoThamDinhNhanh(response.lyDoThamDinhNhanh || "");
      setLePhiTronGoi(response.lePhiTronGoi ?? null);
      setCoQuyenUuTien(Boolean(response.coQuyenUuTien));
      setSoDonUuTien(response.soDonUuTien || "");
      setNgayUuTien(formatDate(response.ngayUuTien));
      setMaQuocGiaUuTien(response.maQuocGiaUuTien || "");
      setTrangThaiBanGocGUQ(response.trangThaiBanGocGUQ || "");
      setHanNopBanGocGUQ(formatDate(response.hanNopBanGocGUQ));
      setNgayNopBanGocGUQ(formatDate(response.ngayNopBanGocGUQ));
      setHanNopBanGocUuTien(formatDate(response.hanNopBanGocUuTien));
      setDaNopBanGocUuTien(Boolean(response.daNopBanGocUuTien));

      // Hồ sơ tài liệu
      setNgayHoanThanhHSTL_DuKien(formatDate(response.ngayHoanThanhHoSoTaiLieu_DuKien));
      setNgayHoanThanhHSTL(formatDate(response.ngayHoanThanhHoSoTaiLieu));
      setTrangThaiHoanThanhHSTL(response.trangThaiHoanThienHoSoTaiLieu || "");

      // Công bố & Phản đối sau cấp bằng
      setNgayCongBo(formatDate(response.ngayCongBo || response.ngayCongBoDon));
      setSoCongBao(response.soCongBao || "");
      setHanPhanDoi(formatDate(response.hanPhanDoi));

      // Nội dung (ưu tiên trường chuẩn ngayKQThamDinh_DuKien & ngayKQThamDinh)
      setNgayKQThamDinhND_DuKien(
        formatDate(response.ngayKQThamDinh_DuKien ?? response.ngayKQThamDinhND_DuKien)
      );
      setNgayKQThamDinhND(
        formatDate(response.ngayKQThamDinh ?? response.ngayKQThamDinhND)
      );
      setNgayKQThamDinhND_DK_SauKN(
        formatDate(response.ngayKQThamDinh_DK_SauKN ?? response.ngayKQThamDinhND_DK_SauKN)
      );
      setTrangThaiTraLoiKQThamDinhND(response.trangThaiTraLoiKQThamDinhND);

      // Văn bằng & Affidavit
      const loadedNgayCapBang = formatDate(response.ngayCapBang);
      const loadedNgayGiaHanGanNhat = formatDate(response.ngayGiaHanGanNhat);
      const affWin = calcAffidavitWindow({
        ngayCapBang: loadedNgayCapBang,
        ngayGiaHanGanNhat: loadedNgayGiaHanGanNhat,
      });
      setLaVanBangDienTu(Boolean(response.laVanBangDienTu));
      setFileVanBangDienTu(response.fileVanBangDienTu || "");
      setMaXacThucDienTu(response.maXacThucDienTu || "");
      setThongTinChuKySo(response.thongTinChuKySo || "");
      setNgayGuiBangChoKH(formatDate(response.ngayGuiBangChoKhachHang));
      setSoBang(response.soBang || "");
      setQuyetDinhSo(response.quyetDinhSo || "");
      setNgayCapBang(loadedNgayCapBang);
      setNgayHetHanBang(formatDate(response.ngayHetHanBang));
      setNgayGiaHanGanNhat(loadedNgayGiaHanGanNhat);
      setNgayMoNopTuyenThe(formatDate(response.ngayMoNopTuyenThe) || affWin.ngayMoNopTuyenThe);
      setHanChotNopTuyenThe(
        formatDate(response.hanChotNopTuyenThe || response.hanNopTuyenThe) ||
          affWin.hanChotNopTuyenThe
      );

      // Tài liệu
      setTaiLieuList(response.taiLieuChuaNop_KH || []);

      // Vụ việc
      setVuViecList(response.vuViec || []);

      // Uỷ quyền
      setMaUyQuyen(response.maUyQuyen || null);
      setGiayUyQuyenGoc(response.giayUyQuyenGoc);

      // Lịch sử thẩm định
      setLichSuThamDinh(response.lichSuThamDinh || []);

      // Giấy uỷ quyền
      setSoGUQ(response.GiayUyQuyen?.soGUQ || "");
      setSoDonUQGoc(response.GiayUyQuyen?.soDonGoc || "");

      // Đơn sửa đổi, chuyển quyền & biến động
      setLoaiDon(response.loaiDon ?? 1);
      setMaDonDangKyGoc(response.maDonDangKyGoc || response.donCha?.maDonDangKy || null);
      setSoDonGoc(response.soDonGoc || response.donCha?.soDon || null);
      setNgayNopDonGoc(formatDate(response.ngayNopDonGoc || response.donCha?.ngayNopDon));
      setDangSuaDoi(Boolean(response.dangSuaDoi));
      setDangChuyenQuyen(Boolean(response.dangChuyenQuyen));
      setDanhSachDonSuaDoi(response.danhSachDonSuaDoi || []);
      setDanhSachDonChuyenQuyen(response.danhSachDonChuyenQuyen || []);
      setDonGoc(response.donGoc ?? null);
      setDonSuaDoi(response.donSuaDoi || {});
      setDsBienDongChoDuyet(response.dsBienDongChoDuyet || []);
      setDsDonCon(response.dsDonCon || []);
    } catch (error) {
      console.error("detailApplication error:", error);
    } finally {
      setLoading(false);
    }
  };


  const handleApplicationEdit = () => {
    if (maDonDangKy) navigate(`/applicationedit_kh/${maDonDangKy}`);
  };

  const handleVuViecChange = (list) => {
    setVuViecList(list);
  };

  const openQuickApproveModal = (bd) => {
    setSelectedPendingItem(bd);
    setQuickApproveStatus(1);
    setQuickApproveSoDon(bd?.soDon || "");
    setQuickApproveDate(dayjs().format("YYYY-MM-DD"));
    setQuickRejectDate(dayjs().format("YYYY-MM-DD"));
    setQuickRejectReason("");
    setQuickApproveModalOpen(true);
  };

  const handleConfirmQuickApprove = async () => {
    if (!selectedPendingItem?.id) return;
    setSubmittingQuickApprove(true);
    try {
      const isSuaDoi = selectedPendingItem.loaiBienDong === "SUA_DOI";
      const endpoint = isSuaDoi ? "/application_sd_nh_kh/update" : "/application_cq_nh_kh/update";
      const st = Number(quickApproveStatus);
      const cleanSoDon = st === 2 ? null : (quickApproveSoDon.trim() || null);
      const res = await callAPI({
        method: "post",
        endpoint,
        data: {
          id: selectedPendingItem.id,
          trangThaiDuyet: st,
          soDon: cleanSoDon,
          soDonSD: cleanSoDon,
          soDonChuyenQuyen: cleanSoDon,
          duocGhiNhanSuaDoi: st === 1,
          ngayChapThuan: st === 1 ? quickApproveDate : null,
          ngayGhiNhanSuaDoi: st === 1 ? quickApproveDate : null,
          ngayGhiNhanCQ: st === 1 ? quickApproveDate : null,
          ngayTuChoi: st === 2 ? quickRejectDate : null,
          lyDoTuChoi: st === 2 ? quickRejectReason : null,
        },
      });
      await showSuccess("Thành công", "Đã cập nhật kết quả xét duyệt!");
      setQuickApproveModalOpen(false);
      const maMoi = res?.maDonDangKyMoi || res?.donMoi?.maDonDangKy;
      if (Number(quickApproveStatus) === 1 && maMoi) {
        navigate(`/applicationdetail_kh/${maMoi}`);
      } else {
        detailApplication();
      }
    } catch (error) {
      console.error("Lỗi khi xét duyệt nhanh:", error);
      showError("Thất bại", "Không thể cập nhật kết quả xét duyệt.", error);
    } finally {
      setSubmittingQuickApprove(false);
    }
  };

  return (
    <div className="p-1 bg-gray-100 flex items-start justify-center gap-4">
      <DonProgress_KH
        trangThaiHoSoKH={trangThaiHoSoKH}
        trangThaiDon={trangThaiDon}
        ngayHoanThanhHSTL={ngayHoanThanhHSTL}
      />

      <div className="bg-white p-4 rounded-lg shadow-md w-full max-w-4xl">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-semibold text-gray-700 uppercase">
            📌 Thông tin đơn đăng ký nhãn hiệu
          </h2>
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/8/83/Flag_of_Cambodia.svg"
            alt="Cờ Campuchia"
            className="w-20 h-15"
          />
        </div>

        <Spin spinning={loading} tip="Loading..." size="large">
          {/* Banner cảnh báo đơn gốc đã đóng băng */}
          {Number(donGoc) === 1 && (
            <div className="mb-4 p-4 rounded-lg border border-gray-300 bg-gray-100 text-gray-700 text-left">
              <div className="font-semibold text-base text-gray-800">
                🔒 Đơn đăng ký này đã đóng băng (Lưu lịch sử)
              </div>
              <p className="text-sm mt-1">
                Đơn này đã được Cục chấp thuận sửa đổi / chuyển quyền sở hữu và toàn bộ quy trình thẩm định đã được chuyển giao sang đơn mới.
              </p>
              {Array.isArray(dsDonCon) && dsDonCon.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {dsDonCon.map((con, idx) => (
                    <button
                      key={con.maDonDangKy || idx}
                      type="button"
                      onClick={() => navigate(`/applicationdetail_kh/${con.maDonDangKy}`)}
                      className="px-3 py-1 text-xs font-semibold rounded bg-blue-600 text-white hover:bg-blue-700"
                    >
                      ➔ Xem đơn mới: {con.soDon || con.maDonDangKy} ({con.loaiBienDong})
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Banner có tờ khai Đang sửa đổi / Đang chuyển quyền sở hữu chờ Cục xét duyệt */}
          {Array.isArray(dsBienDongChoDuyet) && dsBienDongChoDuyet.length > 0 && (
            <div className="mb-4 p-4 rounded-lg border border-amber-300 bg-amber-50 text-amber-900 text-left space-y-2">
              <div className="font-semibold text-base">
                ⏳ Đơn đang có Tờ khai sửa đổi / chuyển quyền sở hữu chờ Cục xét duyệt:
              </div>
              {dsBienDongChoDuyet.map((bd, idx) => {
                const detailUrl =
                  bd.loaiBienDong === "CHUYEN_QUYEN"
                    ? `/application_cq_nh_kh_detail/${bd.id}`
                    : `/application_sd_nh_kh_detail/${bd.id}`;
                return (
                <div
                  key={bd.id || idx}
                  className="flex flex-col md:flex-row md:items-center md:justify-between bg-white p-3 rounded border border-amber-200 gap-2"
                >
                  <div className="text-sm">
                    <span className="font-semibold text-amber-800">[{bd.tenBienDong || "Đơn sửa đổi"}]</span>{" "}
                    Số tờ khai:{" "}
                    <b
                      className="text-blue-600 underline cursor-pointer"
                      onClick={() => navigate(detailUrl)}
                      title="Xem chi tiết tờ khai"
                    >
                      {bd.soDon || "—"}
                    </b>{" "}
                    | Ngày nộp YC:{" "}
                    <b>{bd.ngayYeuCau ? formatDateVN(bd.ngayYeuCau) : "—"}</b> | Lần:{" "}
                    <b>{bd.lanBienDong || 1}</b>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => navigate(detailUrl)}
                      className="px-3 py-1.5 text-xs font-semibold rounded bg-blue-600 hover:bg-blue-700 text-white shadow-sm"
                    >
                      👁️ Xem tờ khai
                    </button>
                    <button
                      type="button"
                      onClick={() => openQuickApproveModal(bd)}
                      className="px-3 py-1.5 text-xs font-semibold rounded bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
                    >
                      ⚖️ Xét duyệt (Chấp thuận / Từ chối)
                    </button>
                  </div>
                </div>
                );
              })}
            </div>
          )}

          <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 text-gray-800 text-sm">
              {/* Thông tin chung – giống VN */}
              <div className="text-left"><span className="font-medium">Mã hồ sơ:</span> {maHoSoVuViec}</div>
              <div className="text-left flex items-center gap-2 flex-wrap">
                <span className="font-medium">Loại đơn:</span>
                {dangSuaDoi && (
                  <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                    ⏳ Đang sửa đổi
                  </span>
                )}
                {dangChuyenQuyen && (
                  <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-orange-100 text-orange-800 border border-orange-300">
                    ⏳ Đang chuyển quyền
                  </span>
                )}
                <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                  {Number(loaiDon) === 1 || Number(loaiDon) === 0
                    ? "Đơn gốc"
                    : Number(loaiDon) === 2
                    ? "Đã sửa đổi"
                    : Number(loaiDon) === 3 || Number(loaiDon) === 5
                    ? "Đơn tách"
                    : Number(loaiDon) === 4
                    ? "Đã chuyển quyền sở hữu"
                    : "Đơn gốc"}
                </span>
              </div>
              {(maDonDangKyGoc || soDonGoc) && (
                <>
                  <div className="text-left">
                    <span className="font-medium">Số đơn gốc:</span>{" "}
                    <span
                      className="text-indigo-600 font-semibold cursor-pointer hover:underline"
                      onClick={() => maDonDangKyGoc && navigate(`/applicationdetail_kh/${maDonDangKyGoc}`)}
                    >
                      {soDonGoc || maDonDangKyGoc}
                    </span>
                  </div>
                  <div className="text-left">
                    <span className="font-medium">Ngày nộp đơn gốc:</span>{" "}
                    <span className="font-semibold text-gray-800">
                      {ngayNopDonGoc ? formatDateVN(ngayNopDonGoc) : "—"}
                    </span>
                  </div>
                </>
              )}
              <div className="text-left"><span className="font-medium">Client ref's:</span> {clientsRef}</div>
              <div className="text-left"><span className="font-medium">Mã khách hàng:</span> {maKhachHang}</div>
              <div className="text-left"><span className="font-medium">Tên khách hàng:</span> {tenKhachHang}</div>
              <div className="text-left"><span className="font-medium">Địa chỉ:</span> {diaChi}</div>
              <div className="text-left"><span className="font-medium">Số điện thoại:</span> {soDienThoai}</div>
              <div className="text-left"><span className="font-medium">Số đơn:</span> {soDon}</div>
              <div className="text-left">
                <span className="font-medium">Tình trạng đơn:</span>{" "}
                <span className="px-2 py-0.5 text-xs font-semibold rounded bg-teal-50 text-[#009999] border border-teal-200">
                  {trangThaiDon || getTrangThaiHoSoKHLabel(trangThaiHoSoKH) || "—"}
                </span>
              </div>
              <div className="text-left"><span className="font-medium">Số bằng:</span> {soBang || "—"}</div>
              <div className="text-left"><span className="font-medium">Ngày nộp đơn:</span> {formatDateVN(ngayNopDon) || "—"}</div>
              <div className="text-left"><span className="font-medium">Đại diện SHTT:</span> {daiDienSHTT || "—"}</div>
              <div className="text-left"><span className="font-medium">Tên nhãn hiệu:</span> {tenNhanHieu}</div>
              {mauSacYeuCauBaoHo && (
                <div className="text-left"><span className="font-medium">Màu sắc yêu cầu bảo hộ:</span> {mauSacYeuCauBaoHo}</div>
              )}
              {tuyenBoLoaiTruBaoHo && (
                <div className="text-left col-span-1 md:col-span-2">
                  <span className="font-medium">Loại trừ bảo hộ (Disclaimer):</span> {tuyenBoLoaiTruBaoHo}
                </div>
              )}
              <div className="text-left"><span className="font-medium">Số giấy ủy quyền:</span> {soGUQ || maUyQuyen || "—"}</div>
              {coQuyenUuTien && (
                <div className="text-left col-span-1 md:col-span-2 bg-sky-50 p-2 rounded border border-sky-200">
                  <span className="font-medium">Quyền ưu tiên:</span> Số đơn gốc <b>{soDonUuTien || "—"}</b> | Ngày ưu tiên <b>{formatDateVN(ngayUuTien) || "—"}</b> | Nước <b>{maQuocGiaUuTien || "—"}</b>
                </div>
              )}
              {(soBang || fileVanBangDienTu || maXacThucDienTu) && (
                <div className="text-left col-span-1 md:col-span-2 bg-teal-50 p-3 rounded border border-teal-200 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-semibold text-[#009999]">
                      {laVanBangDienTu ? "📜 Văn bằng điện tử" : "📄 Văn bằng giấy"}
                    </div>
                    {(laVanBangDienTu || maXacThucDienTu || thongTinChuKySo) && (
                      <div className="text-xs text-gray-700 mt-0.5">
                        Mã xác thực: <b>{maXacThucDienTu || "—"}</b> | Chữ ký số: <b>{thongTinChuKySo || "—"}</b>
                      </div>
                    )}
                  </div>
                  {fileVanBangDienTu && (
                    <button
                      type="button"
                      onClick={() => setPreviewECertOpen(true)}
                      className="px-3 py-1.5 text-xs font-semibold rounded bg-[#009999] text-white hover:bg-teal-700"
                    >
                      {laVanBangDienTu ? "👁️ Xem tệp văn bằng điện tử" : "👁️ Xem bản scan văn bằng"}
                    </button>
                  )}
                </div>
              )}
              {Array.isArray(spdvDetails) && spdvDetails.length > 0 && (
                <div className="col-span-1 md:col-span-2 text-left bg-gray-50 p-3 rounded border border-gray-200">
                  <div className="font-semibold text-gray-700 mb-1.5">Danh mục SP/DV chi tiết:</div>
                  <div className="space-y-1 text-xs">
                    {spdvDetails.map((s, idx) => {
                      const detailText = s.danhMucChiTietSPDV ?? s.danhSachChiTiet;
                      return (
                        <div key={s.maSPDV || idx}>
                          <b>{s.tenSPDV || s.maSPDV}:</b>{" "}
                          {detailText || <span className="italic text-gray-400">Chưa nhập danh mục chi tiết</span>}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
              {/* Ảnh + Ghi chú */}
              <div className="col-span-1 md:col-span-2 my-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Ghi chú bên trái */}


                  {/* Ảnh bên phải */}
                  <div className="flex justify-center items-center">
                    {linkAnh ? (
                      <img
                        src={resolveFileUrl(linkAnh)}
                        alt="Ảnh nhãn hiệu"
                        className="h-40 border rounded-md shadow-sm"
                      />
                    ) : (
                      <div className="italic text-gray-400">Không có ảnh</div>
                    )}
                  </div>
                  <div className="text-left">
                    <span className="font-medium">Ghi chú:</span>
                    <p className="mt-1 text-gray-700 italic whitespace-pre-line">
                      {ghiChu || "Chưa có ghi chú"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Hai cột Tình trạng & Dự kiến */}
              <div className="col-span-1 md:col-span-2 mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Tình trạng xử lý */}
                <div>
                  <h2 className="text-base font-semibold mb-2 text-left">Tình trạng xử lý</h2>
                  <div className="space-y-2 text-sm text-gray-800">
                    {ngayNopDon && (
                      <div className="flex">
                        <span className="w-32 font-medium">{formatDateVN(ngayNopDon)}</span>
                        <span>Ngày nộp đơn</span>
                      </div>
                    )}
                    {ngayNopBanGocGUQ && (
                      <div className="flex">
                        <span className="w-32 font-medium">{formatDateVN(ngayNopBanGocGUQ)}</span>
                        <span>Ngày nộp bản gốc GUQ</span>
                      </div>
                    )}
                    {ngayHoanThanhHSTL && (
                      <div className="flex">
                        <span className="w-32 font-medium">{formatDateVN(ngayHoanThanhHSTL)}</span>
                        <span>Ngày hoàn thành hồ sơ</span>
                      </div>
                    )}
                    {ngayKQThamDinhND && (
                      <div className="flex">
                        <span className="w-32 font-medium">{formatDateVN(ngayKQThamDinhND)}</span>
                        <span>Ngày KQ thẩm định (Hình thức &amp; Nội dung)</span>
                      </div>
                    )}
                    {ngayKQThamDinhND_DK_SauKN && (
                      <div className="flex">
                        <span className="w-32 font-medium">{formatDateVN(ngayKQThamDinhND_DK_SauKN)}</span>
                        <span>Ngày KQ TĐ sau gia hạn / phản hồi</span>
                      </div>
                    )}
                    {ngayGuiBangChoKH && (
                      <div className="flex">
                        <span className="w-32 font-medium">{formatDateVN(ngayGuiBangChoKH)}</span>
                        <span>Ngày gửi bằng cho KH</span>
                      </div>
                    )}
                    {ngayCapBang && (
                      <div className="flex">
                        <span className="w-32 font-medium">{formatDateVN(ngayCapBang)}</span>
                        <span>Ngày cấp văn bằng</span>
                      </div>
                    )}
                    {ngayCongBo && (
                      <div className="flex">
                        <span className="w-32 font-medium">{formatDateVN(ngayCongBo)}</span>
                        <span>Ngày công bố (sau cấp bằng)</span>
                      </div>
                    )}
                    {ngayHetHanBang && (
                      <div className="flex">
                        <span className="w-32 font-medium">{formatDateVN(ngayHetHanBang)}</span>
                        <span>Ngày hết hạn bằng (10 năm từ ngày nộp)</span>
                      </div>
                    )}
                    {Array.isArray(danhSachDonSuaDoi) &&
                      danhSachDonSuaDoi
                        .slice() // copy để sort không mutate props/state
                        .sort((a, b) => (a.lanSuaDoi || 0) - (b.lanSuaDoi || 0))
                        .map((item, index) => (
                          <React.Fragment key={index}>
                            {item.ngayYeuCau && (
                              <div className="flex">
                                <span className="w-32 font-medium">{formatDateVN(item.ngayYeuCau)}</span>
                                <span>
                                  Ngày yêu cầu sửa đổi lần{" "}
                                  {item.lanSuaDoi ?? index + 1}
                                </span>
                              </div>
                            )}

                            {Number(item.trangThaiDuyet) === 1 && item.ngayGhiNhanSuaDoi && (
                              <div className="flex">
                                <span className="w-32 font-medium">{formatDateVN(item.ngayGhiNhanSuaDoi)}</span>
                                <span>
                                  Ngày ghi nhận sửa đổi lần{" "}
                                  {item.lanSuaDoi ?? index + 1}
                                </span>
                              </div>
                            )}
                          </React.Fragment>
                        ))}
                    {Array.isArray(danhSachDonChuyenQuyen) &&
                      danhSachDonChuyenQuyen
                        .slice()
                        .sort((a, b) => (a.lanChuyenQuyen || 0) - (b.lanChuyenQuyen || 0))
                        .map((item, index) => (
                          <React.Fragment key={`cq_${item.id || index}`}>
                            {item.ngayYeuCau && (
                              <div className="flex">
                                <span className="w-32 font-medium">{formatDateVN(item.ngayYeuCau)}</span>
                                <span>
                                  Ngày yêu cầu chuyển quyền sở hữu lần{" "}
                                  {item.lanChuyenQuyen ?? index + 1}
                                </span>
                              </div>
                            )}
                            {Number(item.trangThaiDuyet) === 1 && item.ngayGhiNhanCQ && (
                              <div className="flex">
                                <span className="w-32 font-medium">{formatDateVN(item.ngayGhiNhanCQ)}</span>
                                <span>
                                  Ngày ghi nhận chuyển quyền sở hữu lần{" "}
                                  {item.lanChuyenQuyen ?? index + 1}
                                </span>
                              </div>
                            )}
                          </React.Fragment>
                        ))}
                  </div>
                </div>

                {/* Ngày dự kiến & Thời hạn */}
                <div>
                  <h2 className="text-base font-semibold mb-2 text-left">Ngày dự kiến &amp; Thời hạn</h2>
                  <div className="space-y-2 text-sm text-gray-800">
                    {ngayHoanThanhHSTL_DuKien && (
                      <div className="flex">
                        <span className="w-32 font-medium">{formatDateVN(ngayHoanThanhHSTL_DuKien)}</span>
                        <span>Hoàn thành tài liệu bắt buộc (+2 tháng) {daysLeft(ngayHoanThanhHSTL_DuKien)}</span>
                      </div>
                    )}
                    {ngayKQThamDinhND_DuKien && (
                      <div className="flex">
                        <span className="w-32 font-medium">{formatDateVN(ngayKQThamDinhND_DuKien)}</span>
                        <span>Ngày theo dõi KQ thẩm định (Dự kiến nội bộ)</span>
                      </div>
                    )}
                    {ngayMoNopTuyenThe && (
                      <div className="flex">
                        <span className="w-32 font-medium">{formatDateVN(ngayMoNopTuyenThe)}</span>
                        <span>Mở nộp Affidavit (+5 năm) {daysLeft(ngayMoNopTuyenThe)}</span>
                      </div>
                    )}
                    {hanChotNopTuyenThe && (
                      <div className="flex">
                        <span className="w-32 font-medium text-red-700">{formatDateVN(hanChotNopTuyenThe)}</span>
                        <span>Hạn nộp Affidavit (+6 năm) {daysLeft(hanChotNopTuyenThe)}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Danh sách tài liệu */}
            <div className="mt-8">
              <div className="text-lg font-semibold text-gray-700 mb-2">Danh sách tài liệu</div>
              <table className="w-full text-sm border border-gray-200 rounded-md overflow-hidden mb-4">
                <thead className="bg-gray-100 text-left">
                  <tr>
                    <th className="px-3 py-2 border-b">Tên tài liệu</th>
                    <th className="px-3 py-2 border-b">Trạng thái</th>
                    <th className="px-3 py-2 border-b">Link</th>
                  </tr>
                </thead>
                <tbody>
                  {taiLieuList?.length > 0 ? (
                    taiLieuList.map((item) => (
                      <tr key={item.maTaiLieu || item.tenTaiLieu} className="hover:bg-gray-50 text-left">
                        <td className="px-3 py-2 border-b">{item.tenTaiLieu}</td>
                        <td className="px-3 py-2 border-b">{item.trangThai}</td>
                        <td className="px-3 py-2 border-b">
                          {item.linkTaiLieu ? (
                            <button
                              className="text-blue-600 underline"
                              onClick={() => {
                                const fileName = item.tenTaiLieu || "tai_lieu.docx";
                                const link = document.createElement("a");
                                link.href = item.linkTaiLieu;
                                link.download = fileName;
                                document.body.appendChild(link);
                                link.click();
                                document.body.removeChild(link);
                              }}
                            >
                              Xem tài liệu
                            </button>
                          ) : (
                            <span className="italic text-gray-400">Chưa có</span>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="3" className="text-center text-gray-500 italic py-4">
                        Không có tài liệu
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>

              {/* GIỮ NGUYÊN: 1 nút mở modal lịch sử thẩm định */}
              <div className="flex gap-3 mb-4">
                <Button
                  type="primary"
                  style={{ backgroundColor: "#009999", borderColor: "#009999" }}
                  onClick={() => setIsModalTDOpen(true)}
                >
                  📄 Xem lịch sử nhận thông báo từ chối thẩm định
                </Button>
              </div>
            </div>
          </div>
        </Spin>

        {/* Actions */}
        <div className="mt-4">
          <div className="flex justify-center gap-4 mt-4">
            <button
              onClick={() => navigate(-1)}
              className="bg-gray-300 hover:bg-gray-400 px-4 py-2 rounded-lg"
            >
              Quay lại
            </button>

            <button
              onClick={() => setOpenModal(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
            >
              In Word: Thông tin Đơn Đăng Ký
            </button>

            {(role === "admin" || role === "staff") && (
              <button
                type="button"
                onClick={() =>
                  navigate("/applicationadd_kh", {
                    state: { cloneFromMaDonDangKy: maDonDangKy },
                  })
                }
                className="bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg"
              >
                Sao chép đơn
              </button>
            )}

            {Number(donGoc) !== 1 && (
              <button
                onClick={handleApplicationEdit}
                className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg"
              >
                Sửa thông tin đơn
              </button>
            )}
          </div>
          {Number(donGoc) !== 1 && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="flex flex-wrap gap-4 items-center justify-center">
                <button
                  type="button"
                  onClick={() => navigate(`/application_sd_nh_kh_add/${maDonDangKy}`)}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-4 py-2 rounded-lg shadow-sm transition-colors flex items-center gap-2"
                >
                  <span>Sửa đổi đơn đăng ký</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate(`/application_td_nh_kh_add/${maDonDangKy}`)}
                  className="bg-teal-600 hover:bg-teal-700 text-white font-medium px-4 py-2 rounded-lg shadow-sm transition-colors flex items-center gap-2"
                >
                  <span>Tách đơn đăng ký</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate(`/application_cq_nh_kh_add/${maDonDangKy}`)}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg shadow-sm transition-colors flex items-center gap-2"
                >
                  <span>Chuyển quyền sở hữu</span>
                </button>
              </div>
            </div>
          )}

          <ExportWordModal
            open={openModal}
            onClose={() => setOpenModal(false)}
            data={{
              soBang,
              quyetDinhSo,
              ngayCapBang: formatDateVN(ngayCapBang),
              ngayGuiBangChoKH,
              maHoSoVuViec,
              tenKhachHang,
              tenNhanHieu,
              soDon,
              trangThaiDon,
              ngayNopDon: formatDateVN(ngayNopDon),
              ngayKQThamDinhND: formatDateVN(ngayKQThamDinhND),
              ngayTraLoiKQThamDinhND_DuKien: "",
              maNhanHieu,
              ngayHoanThanhHSTL_DuKien,
              ngayHoanThanhHSTL,
              ngayKQThamDinhHinhThuc_DuKien: "",
              ngayKQThamDinhHinhThuc: "",
              diaChi,
              ngayCongBo_DuKien: "",
              ngayCongBo,
              giayUyQuyenGoc: maUyQuyen,
              image: linkAnh,
              maSPDVList: maSPDVList.join(", "),
              ngayHienTai: formatVietnameseDate(),
            }}
            fileName={`ThongDonDangKy_${maDonDangKy}`}
          />
          <ECertPreviewModal_KH
            open={previewECertOpen}
            onClose={() => setPreviewECertOpen(false)}
            title={`${laVanBangDienTu ? "Văn bằng điện tử" : "Văn bằng giấy"} — Đơn ${soDon || maDonDangKy}`}
            fileSrc={fileVanBangDienTu}
            rawFileName={fileVanBangDienTu}
            fileName={fileVanBangDienTu}
            laVanBangDienTu={laVanBangDienTu}
            maXacThucDienTu={maXacThucDienTu}
            thongTinChuKySo={thongTinChuKySo}
          />
        </div>

        <Modal
          title="⚖️ Cập nhật kết quả xét duyệt của Cục"
          open={quickApproveModalOpen}
          onOk={handleConfirmQuickApprove}
          onCancel={() => setQuickApproveModalOpen(false)}
          confirmLoading={submittingQuickApprove}
          okText="Xác nhận lưu"
          cancelText="Hủy"
          width={620}
        >
          {selectedPendingItem && (
            <div className="space-y-4">
              <div className="bg-gray-50 p-3 rounded border text-sm">
                <div>
                  Loại tờ khai: <b>{selectedPendingItem.tenBienDong || "Đơn sửa đổi"}</b>
                </div>
                <div>
                  Số tờ khai: <b>{selectedPendingItem.soDon || "—"}</b>
                </div>
              </div>
              <Radio.Group
                value={Number(quickApproveStatus)}
                onChange={(e) => setQuickApproveStatus(Number(e.target.value))}
                className="flex flex-col gap-2"
              >
                <Radio value={1}>✅ Được chấp thuận</Radio>
                <Radio value={2}>❌ Từ chối</Radio>
              </Radio.Group>
              {Number(quickApproveStatus) === 1 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {selectedPendingItem.loaiBienDong === "CHUYEN_QUYEN"
                        ? "Số đơn ghi nhận chuyển giao"
                        : "Số đơn ghi nhận sửa đổi"}
                    </label>
                    <Input
                      value={quickApproveSoDon}
                      onChange={(e) => setQuickApproveSoDon(e.target.value)}
                      placeholder={
                        selectedPendingItem.loaiBienDong === "CHUYEN_QUYEN"
                          ? "Nhập số đơn ghi nhận (CĐxxxx)"
                          : "Nhập số đơn ghi nhận (SĐxxxx)"
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Ngày ghi nhận
                    </label>
                    <DatePicker
                      value={quickApproveDate ? dayjs(quickApproveDate) : null}
                      onChange={(d) => setQuickApproveDate(d ? d.format("YYYY-MM-DD") : null)}
                      format="DD/MM/YYYY"
                      className="w-full"
                    />
                  </div>
                </div>
              )}
              {Number(quickApproveStatus) === 2 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Ngày từ chối</label>
                    <DatePicker
                      value={quickRejectDate ? dayjs(quickRejectDate) : null}
                      onChange={(d) => setQuickRejectDate(d ? d.format("YYYY-MM-DD") : null)}
                      format="DD/MM/YYYY"
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Lý do từ chối</label>
                    <Input
                      value={quickRejectReason}
                      onChange={(e) => setQuickRejectReason(e.target.value)}
                      placeholder="Nhập lý do từ chối"
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </Modal>

        {/* GIỮ NGUYÊN: Modal lịch sử thẩm định (1 bảng) */}
        <Modal
          title="📄 Lịch sử thông báo dự định từ chối"
          open={isModalTDOpen}
          onCancel={() => setIsModalTDOpen(false)}
          footer={null}
          width={1100}
        >
          <Table
            dataSource={lichSuThamDinh}
            rowKey="id"
            pagination={false}
            size="small"
            scroll={{ x: 1000 }}
            columns={[
              { title: "Lần TĐ", dataIndex: "lanThamDinh", width: 80 },
              {
                title: "Ngày TB dự định từ chối",
                dataIndex: "ngayNhanThongBaoTuChoiTD",
                width: 150,
                render: (v) => (v ? formatDateVN(v) : "—"),
              },
              {
                title: "Hạn trả lời",
                dataIndex: "hanTraLoi",
                width: 130,
                render: (v) => (v ? formatDateVN(v) : "—"),
              },
              {
                title: "Ngày trả lời",
                dataIndex: "ngayTraLoiThongBaoTuChoi",
                width: 130,
                render: (v) => (v ? formatDateVN(v) : "—"),
              },
              {
                title: "Gia hạn",
                dataIndex: "giaHan",
                width: 130,
                render: (v, r) => {
                  const list = Array.isArray(r.giaHanList) ? r.giaHanList : [];
                  if (list.length > 0) return `Có (${list.length} lần)`;
                  return v ? `Có (+${r.soNgayGiaHan || 60}d)` : "Không";
                },
              },
              {
                title: "Hạn trả lời gia hạn",
                dataIndex: "hanTraLoiGiaHan",
                width: 220,
                render: (val, r) => {
                  const list = Array.isArray(r.giaHanList) ? r.giaHanList : [];
                  if (list.length === 0) return val ? formatDateVN(val) : "—";
                  return (
                    <div className="space-y-0.5 text-xs">
                      {list.map((gh, idx) => {
                        const isLast = idx === list.length - 1;
                        return (
                          <div
                            key={gh.id || idx}
                            className={isLast ? "font-semibold text-blue-700" : "text-gray-600"}
                          >
                            Lần {gh.lanGiaHan || idx + 1}:{" "}
                            {gh.hanTraLoiGiaHan ? formatDateVN(gh.hanTraLoiGiaHan) : "—"}
                            {gh.soNgayGiaHan ? ` (+${gh.soNgayGiaHan}d)` : ""}
                          </div>
                        );
                      })}
                    </div>
                  );
                },
              },
              {
                title: "Nội dung / Ghi chú",
                dataIndex: "noiDungTuChoi",
                width: 200,
                render: (v, r) => v || r.ghiChu || "—",
              },
            ]}
          />
        </Modal>
      </div>
    </div>
  );
}

export default ApplicationDetail_KH;
