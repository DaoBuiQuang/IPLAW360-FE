import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import dayjs from "dayjs";
import callAPI from "../../utils/api.js";
import Select from "react-select";
import DocumentSection_KH from "../../components/TrademarkRegistrationProcess/KH/DocumentSection_KH.js";
import ContentReview_KH from "../../components/TrademarkRegistrationProcess/KH/ContentReview_KH.js";
import DegreeInformation_KH from "../../components/TrademarkRegistrationProcess/KH/DegreeInformation_KH.js";
import CompleteDocumentation_KH from "../../components/TrademarkRegistrationProcess/KH/CompleteDocumentation_KH.js";
import DonProgress_KH from "../../components/commom/DonProgress_KH.js";
import { Spin } from "antd";
import "dayjs/locale/vi";
import { showSuccess, showError } from "../../components/commom/Notification.js";
import BrandForm_KH from "../../components/TrademarkRegistrationProcess/KH/BrandForm_KH.js";
import FormHoSo_KH from "../../components/commom/FormHoSo_KH.js";
import FormTachDon from "../../components/commom/FormTachDon.js";
import {
  calcHanHoanThanhTaiLieuKH,
  calcAffidavitWindow,
  suggestIsECertKH,
  validatePriority6Months,
  isLikelyClassHeading,
} from "../../constants/gcnCamConstants.js";

function ApplicationEdit_KH() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const { maDonDangKy } = useParams();
  const [loaiDon, setLoaiDon] = useState(1);
  const [idKhachHang, setIdKhachHang] = useState(null);
  const [maKhachHang, setMaKhachHang] = useState("");
  const [idDoiTac, setIdDoiTac] = useState(null);
  const [maDoiTac, setMaDoiTac] = useState("");
  const [clientsRef, setClientsRef] = useState("");
  const [ngayTiepNhan, setNgayTiepNhan] = useState(null);
  const [ngayXuLy, setNgayXuLy] = useState(null);
  const [trangThaiVuViec, setTrangThaiVuViec] = useState("1");
  const [nhanSuVuViec, setNhanSuVuViec] = useState("");
  const [nguoiXuLyChinh, setNguoiXuLyChinh] = useState("");
  const [nguoiXuLyPhu, setNguoiXuLyPhu] = useState("");
  const [ngayDongHS, setNgayDongHS] = useState(null);
  const [ngayRutHS, setNgayRutHS] = useState(null);
  const [daiDienSHTT, setDaiDienSHTT] = useState(null);

  const isEditOnly = true;
  const [maHoSoVuViec, setMaHoSoVuViec] = useState("");
  const [soDon, setSoDon] = useState("");
  const [ngayNopDon, setNgayNopDon] = useState(null);
  const [maNhanHieu, setMaNhanHieu] = useState("");
  const [tenNhanHieu, setTenNhanHieu] = useState("");
  const [linkAnh, setLinkAnh] = useState("");
  const [mauSacYeuCauBaoHo, setMauSacYeuCauBaoHo] = useState("");
  const [tuyenBoLoaiTruBaoHo, setTuyenBoLoaiTruBaoHo] = useState("");
  const [maSPDVList, setMaSPDVList] = useState([]);
  const [spdvDetails, setSpdvDetails] = useState([]);
  const [ghiChu, setGhiChu] = useState("");

  const [ngayHoanThanhHSTL_DuKien, setNgayHoanThanhHSTL_DuKien] = useState(null);
  const [ngayHoanThanhHSTL, setNgayHoanThanhHSTL] = useState(null);
  const [trangThaiHoanThanhHSTL, setTrangThaiHoanThanhHSTL] = useState("");

  const [trangThaiHoSoKH, setTrangThaiHoSoKH] = useState("KHOI_TAO_TRA_CUU");
  const [coQuyenUuTien, setCoQuyenUuTien] = useState(false);
  const [soDonUuTien, setSoDonUuTien] = useState("");
  const [ngayUuTien, setNgayUuTien] = useState(null);
  const [maQuocGiaUuTien, setMaQuocGiaUuTien] = useState("");
  const [laDonTiepNhan, setLaDonTiepNhan] = useState(false);

  const [ngayKQThamDinhND_DuKien, setNgayKQThamDinhND_DuKien] = useState(null);
  const [ngayKQThamDinhND, setNgayKQThamDinhND] = useState(null);
  const [lichSuThamDinhND, setLichSuThamDinhND] = useState([]);

  const [laVanBangDienTu, setLaVanBangDienTu] = useState(false);
  const userPickedVanBangTypeRef = useRef(false);
  const [fileVanBangDienTu, setFileVanBangDienTu] = useState("");
  const [maXacThucDienTu, setMaXacThucDienTu] = useState("");
  const [thongTinChuKySo, setThongTinChuKySo] = useState("");
  const [ngayGuiBangChoKH, setNgayGuiBangChoKH] = useState(null);
  const [soBang, setSoBang] = useState("");
  const [ngayCapBang, setNgayCapBang] = useState(null);
  const [ngayHetHanBang, setNgayHetHanBang] = useState(null);
  const [ngayMoNopTuyenThe, setNgayMoNopTuyenThe] = useState(null);
  const [hanChotNopTuyenThe, setHanChotNopTuyenThe] = useState(null);
  const [ngayGiaHanGanNhat, setNgayGiaHanGanNhat] = useState(null);

  const [trangThaiDon, setTrangThaiDon] = useState("");
  const [buocXuLy, setBuocXuLy] = useState("");
  const [idGUQ, setIdGUQ] = useState(null);
  const [taiLieuList, setTaiLieuList] = useState([]);
  const [giayUyQuyenGoc, setGiayUyQuyenGoc] = useState(true);
  const [maUyQuyen, setMaUyQuyen] = useState(null);
  const [productAndService, setProductAndService] = useState([]);
  const [donGoc, setDonGoc] = useState(0);
  const [maDonDangKyGoc, setMaDonDangKyGoc] = useState(null);

  // Đơn tách
  const [idDonTach, setIdDonTach] = useState(null);
  const [soDonTD, setSoDonTD] = useState("");
  const [dsNhomSPDV, setDsNhomSPDV] = useState(null);
  const [ndTachDon, setNdTachDon] = useState("");
  const [moTa, setMoTa] = useState("");
  const [ngayYeuCauTD, setNgayYeuCauTD] = useState(null);
  const [ngayGhiNhanTD, setNgayGhiNhanTD] = useState(null);
  const [lanTachDon, setLanTachDon] = useState(1);

  const [errors, setErrors] = useState({});
  const validateField = (field, value) => {
    let error = "";
    if (field === "maHoSoVuViec" || field === "maNhanHieu") {
      if (!value || typeof value !== "string" || value.trim() === "") {
        if (field === "maHoSoVuViec") error = "Mã hồ sơ vụ việc không được để trống";
        if (field === "maNhanHieu") error = "Nhãn hiệu không được để trống";
      }
    }
    if (field === "maSPDVList") {
      if (!Array.isArray(value) || value.length === 0) {
        error = "Sản phẩm dịch vụ không được để trống";
      }
    }
    setErrors((prevErrors) => ({
      ...prevErrors,
      [field]: error,
    }));
  };

  const fetchItems = async (searchValue) => {
    try {
      const response = await callAPI({
        method: "post",
        endpoint: "/productsandservices/list",
        data: { search: searchValue },
      });
      setProductAndService(response);
    } catch (error) {
      console.error("Lỗi khi lấy danh sách sản phẩm/dịch vụ:", error);
    }
  };

  useEffect(() => {
    fetchItems();
    detailApplication();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const trangThaiDonRef = useRef();
  const updateTrangThaiDon = (trangThaiMoi) => {
    if (trangThaiDonRef.current !== trangThaiMoi) {
      setTrangThaiDon(trangThaiMoi);
      trangThaiDonRef.current = trangThaiMoi;
    }
  };

  // Chỉ tự tính hạn tài liệu (+2 tháng) & đồng bộ trạng thái; không tự điền soft deadline thẩm định.
  useEffect(() => {
    if (soBang) {
      updateTrangThaiDon("Đã cấp văn bằng");
      setTrangThaiHoSoKH((prev) =>
        prev === "HET_HIEU_LUC_TU_BO" ? prev : "DA_CAP_VAN_BANG_DIEN_TU"
      );
    }

    if (ngayNopDon) {
      setNgayHoanThanhHSTL_DuKien(calcHanHoanThanhTaiLieuKH(ngayNopDon));
      if (!ngayHetHanBang && soBang) {
        setNgayHetHanBang(dayjs(ngayNopDon).add(10, "year").format("YYYY-MM-DD"));
      }
      if (!soBang && trangThaiHoSoKH === "KHOI_TAO_TRA_CUU") {
        setTrangThaiHoSoKH("DA_NOP_DON");
        updateTrangThaiDon("Đã nộp đơn");
      }
    } else {
      setNgayHoanThanhHSTL_DuKien(null);
      if (!soBang) setNgayHetHanBang(null);
    }

    if (ngayHoanThanhHSTL && !soBang) {
      if (trangThaiHoSoKH === "KHOI_TAO_TRA_CUU" || trangThaiHoSoKH === "DA_NOP_DON") {
        setTrangThaiHoSoKH("DANG_THAM_DINH");
        updateTrangThaiDon("Đang thẩm định (HT + ND)");
      }
    }

    if (ngayKQThamDinhND && !soBang) {
      updateTrangThaiDon("Chấp nhận cấp văn bằng");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [soBang, ngayNopDon, ngayHoanThanhHSTL, ngayKQThamDinhND]);

  const formatOptions = (data, valueKey, labelKey) =>
    (data || []).map((item) => ({
      value: item[valueKey],
      label: item[labelKey],
    }));

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const parsed = dayjs(dateString);
    return parsed.isValid() ? parsed.format("YYYY-MM-DD") : "";
  };

  const detailApplication = async () => {
    setLoading(true);
    try {
      const response = await callAPI({
        method: "post",
        endpoint: "application_kh/detail",
        data: { maDonDangKy },
      });

      if (response) {
        setLoaiDon(response.loaiDon);
        setLaDonTiepNhan(Boolean(response.laDonTiepNhan));
        setIdKhachHang(response.idKhachHang);
        setIdDoiTac(response.idDoiTac);
        setClientsRef(response.clientsRef);
        setNgayTiepNhan(response.ngayTiepNhan);
        setNgayXuLy(response.ngayXuLy);
        setTrangThaiVuViec(response.trangThaiVuViec || "1");
        setMaHoSoVuViec(response.maHoSoVuViec);
        setNguoiXuLyChinh(response.maNguoiXuLy1);
        setNguoiXuLyPhu(response.maNguoiXuLy2);

        setSoDon(response.soDon);
        if (response.nhanHieu) {
          setMaNhanHieu(response.nhanHieu.maNhanHieu || "");
          setTenNhanHieu(response.nhanHieu.tenNhanHieu || "");
          setLinkAnh(response.nhanHieu.linkAnh || "");
        }
        setMauSacYeuCauBaoHo(
          response.mauSacYeuCauBaoHo || response.nhanHieu?.mauSacYeuCauBaoHo || ""
        );
        setTuyenBoLoaiTruBaoHo(
          response.tuyenBoLoaiTruBaoHo || response.nhanHieu?.tuyenBoLoaiTruBaoHo || ""
        );

        setTrangThaiDon(response.trangThaiDon);
        trangThaiDonRef.current = response.trangThaiDon;
        setTrangThaiHoSoKH(response.trangThaiHoSoKH || "KHOI_TAO_TRA_CUU");
        setBuocXuLy(response.buocXuLy);

        const spdvList = Array.isArray(response.maSPDVList) ? response.maSPDVList : [];
        setMaSPDVList(spdvList);
        if (Array.isArray(response.spdvDetails) && response.spdvDetails.length > 0) {
          setSpdvDetails(
            response.spdvDetails.map((item) => ({
              maSPDV: item.maSPDV,
              tenSPDV: item.tenSPDV || "",
              danhMucChiTietSPDV: item.danhMucChiTietSPDV ?? item.danhSachChiTiet ?? "",
            }))
          );
        } else {
          setSpdvDetails(
            spdvList.map((maSPDV) => ({
              maSPDV,
              tenSPDV: "",
              danhMucChiTietSPDV: "",
            }))
          );
        }

        setGhiChu(response.ghiChu);
        setNgayNopDon(formatDate(response.ngayNopDon));
        setNgayHoanThanhHSTL_DuKien(formatDate(response.ngayHoanThanhHoSoTaiLieu_DuKien));
        setNgayHoanThanhHSTL(formatDate(response.ngayHoanThanhHoSoTaiLieu));
        setTrangThaiHoanThanhHSTL(response.trangThaiHoanThienHoSoTaiLieu);

        setNgayKQThamDinhND_DuKien(
          formatDate(response.ngayKQThamDinh_DuKien ?? response.ngayKQThamDinhND_DuKien) || null
        );
        setNgayKQThamDinhND(
          formatDate(response.ngayKQThamDinh ?? response.ngayKQThamDinhND)
        );
        setLichSuThamDinhND(response.lichSuThamDinh || []);

        setCoQuyenUuTien(Boolean(response.coQuyenUuTien));
        setSoDonUuTien(response.soDonUuTien || "");
        setNgayUuTien(formatDate(response.ngayUuTien));
        setMaQuocGiaUuTien(response.maQuocGiaUuTien || "");

        const loadedNgayCapBang = formatDate(response.ngayCapBang);
        const loadedNgayGiaHanGanNhat = formatDate(response.ngayGiaHanGanNhat);
        const affFallback = calcAffidavitWindow({
          ngayCapBang: loadedNgayCapBang,
          ngayGiaHanGanNhat: loadedNgayGiaHanGanNhat,
        });
        setNgayGuiBangChoKH(formatDate(response.ngayGuiBangChoKhachHang));
        setSoBang(response.soBang);
        setNgayCapBang(loadedNgayCapBang);
        setNgayHetHanBang(formatDate(response.ngayHetHanBang));
        setNgayGiaHanGanNhat(loadedNgayGiaHanGanNhat);
        setNgayMoNopTuyenThe(
          formatDate(response.ngayMoNopTuyenThe) || affFallback.ngayMoNopTuyenThe
        );
        setHanChotNopTuyenThe(
          formatDate(response.hanChotNopTuyenThe || response.hanNopTuyenThe) ||
            affFallback.hanChotNopTuyenThe
        );
        const hasExplicitECert =
          response.laVanBangDienTu !== undefined && response.laVanBangDienTu !== null;
        setLaVanBangDienTu(
          hasExplicitECert
            ? Boolean(response.laVanBangDienTu)
            : suggestIsECertKH(loadedNgayCapBang)
        );
        userPickedVanBangTypeRef.current = Boolean(
          response.idGCN_NH || response.soBang || hasExplicitECert
        );
        setFileVanBangDienTu(response.fileVanBangDienTu || "");
        setMaXacThucDienTu(response.maXacThucDienTu || "");
        setThongTinChuKySo(response.thongTinChuKySo || "");

        setTaiLieuList(response.taiLieuChuaNop_KH || []);
        setGiayUyQuyenGoc(response.giayUyQuyenGoc);
        setMaUyQuyen(response.maUyQuyen || null);
        setDaiDienSHTT(response.daiDienSHTT || null);
        setIdGUQ(response.idGUQ || null);
        setDonGoc(response.donGoc || 0);
        if (response.donSuaDoi?.maDonDangKyGoc) {
          setMaDonDangKyGoc(response.donSuaDoi.maDonDangKyGoc);
        }
        if (response.donTach) {
          setIdDonTach(response.donTach.id);
          setSoDonTD(response.donTach.soDon || "");
          setDsNhomSPDV(response.donTach.dsNhomSPDV || null);
          setNdTachDon(response.donTach.ndTachDon || "");
          setMoTa(response.donTach.moTa || "");
          setNgayYeuCauTD(response.donTach.ngayYeuCau ? formatDate(response.donTach.ngayYeuCau) : null);
          setNgayGhiNhanTD(
            response.donTach.ngayGhiNhanTachDon ? formatDate(response.donTach.ngayGhiNhanTachDon) : null
          );
          setLanTachDon(response.donTach.lanTachDon ?? 1);
        }
      }
    } catch (error) {
      console.error("Lỗi khi gọi API chi tiết đơn:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleApplication = async () => {
    const nhanHieu = {
      maNhanHieu,
      tenNhanHieu,
      linkAnh,
      mauSacYeuCauBaoHo,
      tuyenBoLoaiTruBaoHo,
    };

    try {
      await callAPI({
        method: "put",
        endpoint: "/application_kh/edit",
        data: {
          maHoSo: maHoSoVuViec,
          idKhachHang,
          idDoiTac,
          clientsRef,
          ngayTiepNhan,
          ngayXuLy,
          maNguoiXuLy1: nguoiXuLyChinh,
          maNguoiXuLy2: nguoiXuLyPhu,
          trangThaiVuViec,
          ngayDongHS,
          ngayRutHS,

          maDonDangKy,
          maHoSoVuViec,
          soDon,
          maNhanHieu,
          maSPDVList,
          spdvDetails,
          ghiChu,
          trangThaiDon,
          trangThaiHoSoKH,
          buocXuLy,

          ngayNopDon: ngayNopDon || null,
          ngayHoanThanhHoSoTaiLieu_DuKien: ngayHoanThanhHSTL_DuKien || null,
          ngayHoanThanhHoSoTaiLieu: ngayHoanThanhHSTL || null,
          trangThaiHoanThienHoSoTaiLieu: trangThaiHoanThanhHSTL,

          ngayKQThamDinh_DuKien: ngayKQThamDinhND_DuKien || null,
          ngayKQThamDinh: ngayKQThamDinhND || null,
          ngayKQThamDinhND_DuKien: ngayKQThamDinhND_DuKien || null,
          ngayKQThamDinhND: ngayKQThamDinhND || null,
          lichSuThamDinh: lichSuThamDinhND,

          mauSacYeuCauBaoHo: mauSacYeuCauBaoHo || null,
          tuyenBoLoaiTruBaoHo: tuyenBoLoaiTruBaoHo || null,
          coQuyenUuTien,
          soDonUuTien: coQuyenUuTien ? soDonUuTien?.trim() || null : null,
          ngayUuTien: coQuyenUuTien ? ngayUuTien || null : null,
          maQuocGiaUuTien: coQuyenUuTien ? maQuocGiaUuTien || null : null,

          ngayGuiBangChoKhachHang: ngayGuiBangChoKH || null,
          ngayCapBang: ngayCapBang || null,
          ngayHetHanBang: ngayHetHanBang || null,
          ngayMoNopTuyenThe: ngayMoNopTuyenThe || null,
          hanChotNopTuyenThe: hanChotNopTuyenThe || null,
          hanNopTuyenThe: hanChotNopTuyenThe || null,
          soBang,
          laVanBangDienTu: Boolean(laVanBangDienTu),
          fileVanBangDienTu: fileVanBangDienTu || null,
          maXacThucDienTu: maXacThucDienTu?.trim() || null,
          thongTinChuKySo: thongTinChuKySo?.trim() || null,

          taiLieus: taiLieuList,
          giayUyQuyenGoc,
          maUyQuyen: maUyQuyen || null,
          nhanHieu,
          idGUQ,
          daiDienSHTT,
          donTach: {
            id: idDonTach,
            soDon: soDonTD || "",
            dsNhomSPDV: dsNhomSPDV || null,
            ndTachDon: ndTachDon || "",
            moTa: moTa || "",
            ngayYeuCauTD: ngayYeuCauTD || null,
            ngayGhiNhanTD: ngayGhiNhanTD || null,
            lanTachDon: lanTachDon ?? 1,
          },
        },
      });
      await showSuccess("Thành công!", "Cập nhật đơn đăng ký nhãn hiệu thành công!");
      navigate(-1);
    } catch (error) {
      showError("Thất bại!", "Đã xảy ra lỗi.", error);
      console.error("Lỗi khi cập nhật đơn đăng ký KH!", error);
    }
  };

  const handleSubmit = () => {
    if (!laDonTiepNhan && giayUyQuyenGoc === false && !(maUyQuyen || "").trim()) {
      showError(
        "Thiếu thông tin!",
        "Vui lòng nhập số đơn có giấy ủy quyền gốc khi sử dụng bản sao giấy ủy quyền."
      );
      return;
    }
    if (coQuyenUuTien && ngayUuTien && ngayNopDon) {
      const pCheck = validatePriority6Months(ngayUuTien, ngayNopDon);
      if (!pCheck.valid) {
        showError("Vi phạm thời hạn ưu tiên (6 tháng)", pCheck.reason);
        return;
      }
    }
    handleApplication();
  };

  const handleTaiLieuChange = (list) => {
    setTaiLieuList(list);
  };

  const handleSPDVSelectionChange = (selectedOptions) => {
    const selectedValues = selectedOptions ? selectedOptions.map((opt) => opt.value) : [];
    setMaSPDVList(selectedValues);
    validateField("maSPDVList", selectedValues);
    setSpdvDetails((prev) => {
      const byId = new Map((prev || []).map((item) => [item.maSPDV, item]));
      return selectedValues.map((maSPDV) => {
        const opt = (productAndService || []).find((p) => p.maSPDV === maSPDV);
        const existing = byId.get(maSPDV);
        return (
          existing || {
            maSPDV,
            tenSPDV: opt?.tenSPDV || maSPDV,
            danhMucChiTietSPDV: "",
          }
        );
      });
    });
  };

  const handleSpdvDetailChange = (maSPDV, value) => {
    setSpdvDetails((prev) =>
      (prev || []).map((item) =>
        item.maSPDV === maSPDV ? { ...item, danhMucChiTietSPDV: value } : item
      )
    );
  };

  const handleNgayCapBangChange = (dateStr) => {
    setNgayCapBang(dateStr);
    if (!ngayGiaHanGanNhat) {
      const win = calcAffidavitWindow({ ngayCapBang: dateStr });
      setNgayMoNopTuyenThe(win.ngayMoNopTuyenThe);
      setHanChotNopTuyenThe(win.hanChotNopTuyenThe);
    }
    if (!userPickedVanBangTypeRef.current) {
      setLaVanBangDienTu(suggestIsECertKH(dateStr));
    }
  };

  const handleUserChangeVanBangType = (val) => {
    userPickedVanBangTypeRef.current = true;
    setLaVanBangDienTu(Boolean(val));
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
            📌 Cập nhật đơn đăng ký nhãn hiệu Campuchia
          </h2>
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/8/83/Flag_of_Cambodia.svg"
            alt="Cờ Campuchia"
            className="w-20 h-15"
          />
        </div>

        <FormHoSo_KH
          laDonTiepNhan={laDonTiepNhan}
          soDon={soDon}
          setSoDon={setSoDon}
          loaiDon={loaiDon}
          setLoaiDon={setLoaiDon}
          maHoSoVuViec={maHoSoVuViec}
          setMaHoSoVuViec={setMaHoSoVuViec}
          idKhachHang={idKhachHang}
          setIdKhachHang={setIdKhachHang}
          idDoiTac={idDoiTac}
          setIdDoiTac={setIdDoiTac}
          maKhachHang={maKhachHang}
          setMaKhachHang={setMaKhachHang}
          maDoiTac={maDoiTac}
          setMaDoiTac={setMaDoiTac}
          clientsRef={clientsRef}
          setClientsRef={setClientsRef}
          ngayTiepNhan={ngayTiepNhan}
          setNgayTiepNhan={setNgayTiepNhan}
          ngayXuLy={ngayXuLy}
          setNgayXuLy={setNgayXuLy}
          trangThaiVuViec={trangThaiVuViec}
          setTrangThaiVuViec={setTrangThaiVuViec}
          nhanSuVuViec={nhanSuVuViec}
          setNhanSuVuViec={setNhanSuVuViec}
          nguoiXuLyChinh={nguoiXuLyChinh}
          setNguoiXuLyChinh={setNguoiXuLyChinh}
          nguoiXuLyPhu={nguoiXuLyPhu}
          setNguoiXuLyPhu={setNguoiXuLyPhu}
          ngayDongHS={ngayDongHS}
          setNgayDongHS={setNgayDongHS}
          ngayRutHS={ngayRutHS}
          setNgayRutHS={setNgayRutHS}
          ngayNopDon={ngayNopDon}
          setNgayNopDon={setNgayNopDon}
          daiDienSHTT={daiDienSHTT}
          setDaiDienSHTT={setDaiDienSHTT}
          coQuyenUuTien={coQuyenUuTien}
          setCoQuyenUuTien={setCoQuyenUuTien}
          soDonUuTien={soDonUuTien}
          setSoDonUuTien={setSoDonUuTien}
          ngayUuTien={ngayUuTien}
          setNgayUuTien={setNgayUuTien}
          maQuocGiaUuTien={maQuocGiaUuTien}
          setMaQuocGiaUuTien={setMaQuocGiaUuTien}
        />

        <Spin spinning={loading} tip="Loading..." size="large">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 mt-4">
            <div className="col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 text-left">Tình trạng đơn</label>
                <input
                  type="text"
                  value={trangThaiDon || ""}
                  disabled
                  className="w-full p-2 mt-1 border rounded-lg text-input h-10 bg-gray-200 text-gray-700"
                />
              </div>
              <div>
                <label className="block text-gray-700 text-left">Bước xử lý</label>
                <div
                  className="w-full p-2 mt-1 border rounded-lg text-input bg-gray-200 text-gray-700 text-left whitespace-pre-wrap break-words leading-snug"
                  style={{ height: "auto", minHeight: "2.5rem" }}
                >
                  {buocXuLy || ""}
                </div>
              </div>

              <div className="col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-4">
                  <div>
                    <label className="block text-gray-700 text-left">
                      Nhóm hàng hóa / dịch vụ (Nice 1–45) <span className="text-red-500">*</span>
                    </label>
                    <Select
                      options={formatOptions(productAndService, "maSPDV", "tenSPDV")}
                      value={
                        maSPDVList && maSPDVList.length > 0
                          ? formatOptions(productAndService, "maSPDV", "tenSPDV").filter((opt) =>
                              maSPDVList.includes(opt.value)
                            )
                          : []
                      }
                      onChange={handleSPDVSelectionChange}
                      placeholder="Chọn nhóm sản phẩm / dịch vụ Nice"
                      className="w-full mt-1 rounded-lg text-left"
                      isClearable
                      isMulti
                    />
                    {errors.maSPDVList && (
                      <p className="text-red-500 text-xs mt-1 text-left">{errors.maSPDVList}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-left">Ghi chú</label>
                  <textarea
                    value={ghiChu || ""}
                    placeholder="Nhập ghi chú"
                    onChange={(e) => setGhiChu(e.target.value)}
                    className="w-full p-2 mt-1 border rounded-lg min-h-[100px] resize-none"
                  />
                </div>
              </div>

              {spdvDetails.length > 0 && (
                <div className="col-span-2 p-3 rounded-lg border border-teal-200 bg-teal-50/40 space-y-2 text-left">
                  <div className="text-sm font-semibold text-[#009999]">
                    Danh mục sản phẩm / dịch vụ chi tiết
                  </div>
                  {spdvDetails.map((item) => {
                    const detailVal = item.danhMucChiTietSPDV ?? "";
                    const groupLabel =
                      item.tenSPDV ||
                      (productAndService || []).find((p) => p.maSPDV === item.maSPDV)?.tenSPDV ||
                      item.maSPDV;
                    const warnHeading = detailVal && isLikelyClassHeading(detailVal);
                    return (
                      <div key={item.maSPDV} className="bg-white p-2.5 rounded border border-gray-200">
                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                          {groupLabel}
                        </label>
                        <textarea
                          rows={2}
                          value={detailVal}
                          onChange={(e) => handleSpdvDetailChange(item.maSPDV, e.target.value)}
                          placeholder="Liệt kê cụ thể từng sản phẩm / dịch vụ..."
                          className="w-full p-2 text-sm border rounded focus:outline-none focus:ring-1 focus:ring-[#009999]"
                        />
                        {warnHeading && (
                          <p className="text-xs text-amber-700 mt-1">
                            Cảnh báo: Nội dung có thể bị coi là tiêu đề nhóm chung chung (Class Heading).
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="col-span-2">
                <BrandForm_KH
                  maNhanHieuOld={maNhanHieu}
                  setMaNhanHieuOld={setMaNhanHieu}
                  tenNhanHieu={tenNhanHieu}
                  setTenNhanHieu={setTenNhanHieu}
                  linkAnh={linkAnh}
                  setLinkAnh={setLinkAnh}
                  mauSacYeuCauBaoHo={mauSacYeuCauBaoHo}
                  setMauSacYeuCauBaoHo={setMauSacYeuCauBaoHo}
                  tuyenBoLoaiTruBaoHo={tuyenBoLoaiTruBaoHo}
                  setTuyenBoLoaiTruBaoHo={setTuyenBoLoaiTruBaoHo}
                  errors={errors}
                  validateField={validateField}
                  isEditOnly
                />
              </div>
            </div>

            <div className="col-span-2">
              <CompleteDocumentation_KH
                ngayHoanThanhHSTL_DuKien={ngayHoanThanhHSTL_DuKien}
                ngayHoanThanhHSTL={ngayHoanThanhHSTL}
                setNgayHoanThanhHSTL={setNgayHoanThanhHSTL}
              />
            </div>

            <div className="col-span-2">
              <DocumentSection_KH
                onTaiLieuChange={handleTaiLieuChange}
                initialTaiLieus={taiLieuList}
                giayUyQuyenGoc={giayUyQuyenGoc}
                setGiayUyQuyenGoc={setGiayUyQuyenGoc}
                maUyQuyen={maUyQuyen}
                setMaUyQuyen={setMaUyQuyen}
                idGUQ={idGUQ}
                setIdGUQ={setIdGUQ}
                idKhachHang={idKhachHang}
              />
            </div>

            <div className="col-span-2">
              <ContentReview_KH
                ngayKQThamDinhND_DuKien={ngayKQThamDinhND_DuKien}
                setNgayKQThamDinhND_DuKien={setNgayKQThamDinhND_DuKien}
                ngayKQThamDinhND={ngayKQThamDinhND}
                setNgayKQThamDinhND={setNgayKQThamDinhND}
                lichSuThamDinhND={lichSuThamDinhND}
                setLichSuThamDinhND={setLichSuThamDinhND}
                setBuocXuLy={setBuocXuLy}
                onAddRefusalStatusSync={() => {
                  if (!soBang) {
                    setTrangThaiHoSoKH("THONG_BAO_TU_CHOI_TAM_THOI");
                    updateTrangThaiDon("Thông báo dự định từ chối");
                  }
                }}
              />
            </div>

            <div className="col-span-2">
              <DegreeInformation_KH
                soBang={soBang}
                setSoBang={setSoBang}
                ngayCapBang={ngayCapBang}
                setNgayCapBang={handleNgayCapBangChange}
                ngayHetHanBang={ngayHetHanBang}
                setNgayHetHanBang={setNgayHetHanBang}
                ngayMoNopTuyenThe={ngayMoNopTuyenThe}
                setNgayMoNopTuyenThe={setNgayMoNopTuyenThe}
                hanChotNopTuyenThe={hanChotNopTuyenThe}
                setHanChotNopTuyenThe={setHanChotNopTuyenThe}
                ngayGiaHanGanNhat={ngayGiaHanGanNhat}
                ngayGuiBangChoKH={ngayGuiBangChoKH}
                setNgayGuiBangChoKH={setNgayGuiBangChoKH}
                laVanBangDienTu={laVanBangDienTu}
                setLaVanBangDienTu={setLaVanBangDienTu}
                onUserChangeVanBangType={handleUserChangeVanBangType}
                fileVanBangDienTu={fileVanBangDienTu}
                setFileVanBangDienTu={setFileVanBangDienTu}
                maXacThucDienTu={maXacThucDienTu}
                setMaXacThucDienTu={setMaXacThucDienTu}
                thongTinChuKySo={thongTinChuKySo}
                setThongTinChuKySo={setThongTinChuKySo}
              />
            </div>

            {loaiDon === 3 && (
              <div className="col-span-2">
                <FormTachDon
                  soDonTD={soDonTD}
                  setSoDonTD={setSoDonTD}
                  ngayYeuCauTD={ngayYeuCauTD}
                  setNgayYeuCauTD={setNgayYeuCauTD}
                  ngayGhiNhanTD={ngayGhiNhanTD}
                  setNgayGhiNhanTD={setNgayGhiNhanTD}
                  dsNhomSPDV={dsNhomSPDV}
                  setDsNhomSPDV={setDsNhomSPDV}
                  ndTachDon={ndTachDon}
                  setNdTachDon={setNdTachDon}
                  moTa={moTa}
                  setMoTa={setMoTa}
                  maDonDangKyGoc={maDonDangKyGoc}
                  lanTachDon={lanTachDon}
                  setLanTachDon={setLanTachDon}
                  isEditOnly={isEditOnly}
                />
              </div>
            )}
          </div>
        </Spin>

        <div className="flex flex-wrap justify-center gap-4 mt-4">
          <button
            onClick={() => navigate(-1)}
            className="bg-gray-300 hover:bg-gray-400 px-4 py-2 rounded-lg"
          >
            Quay lại
          </button>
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
          {Number(donGoc) !== 1 && (
            <button
              onClick={handleSubmit}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
            >
              Lưu thông tin
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default ApplicationEdit_KH;
