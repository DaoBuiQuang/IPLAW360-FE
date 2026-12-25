import React, { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import callAPI from "../../utils/api.js";
import Select from "react-select";
import DocumentSection_KH from "../../components/TrademarkRegistrationProcess/KH/DocumentSection_KH.js";
import ContentReview_KH from "../../components/TrademarkRegistrationProcess/KH/ContentReview_KH.js";
import DegreeInformation_KH from "../../components/TrademarkRegistrationProcess/KH/DegreeInformation_KH.js";
import CompleteDocumentation_KH from "../../components/TrademarkRegistrationProcess/KH/CompleteDocumentation_KH.js";
import { DatePicker, Spin } from "antd";
import "dayjs/locale/vi";
import { showSuccess, showError } from "../../components/commom/Notification.js";
import BrandForm_KH from "../../components/TrademarkRegistrationProcess/KH/BrandForm_KH.js";
import FormHoSo_KH from "../../components/commom/FormHoSo_KH.js";
import DonProgress_KH from "../../components/commom/DonProgress_KH.js";
import {
  calcHanHoanThanhTaiLieuKH,
  calcAffidavitWindow,
  suggestIsECertKH,
  validatePriority6Months,
  isLikelyClassHeading,
} from "../../constants/gcnCamConstants.js";
import { buildClonedApplicationStateKH } from "../../utils/applicationCloneHelper_KH.js";

function ApplicationAdd_KH() {
  const navigate = useNavigate();
  const location = useLocation();
  const navState = location.state || {};
  const fromFlow = navState.fromFlow || null; // "SD" | "CQ" | null
  const isChiDinhNghiepVu = Boolean(navState.isChiDinhNghiepVu);

  const isAddOnly = true;
  const [maHoSoVuViec, setMaHoSoVuViec] = useState("");
  const [loaiDon, setLoaiDon] = useState(1);
  const [idKhachHang, setIdKhachHang] = useState(null);
  const [maKhachHang, setMaKhachHang] = useState("");
  const [idDoiTac, setIdDoiTac] = useState(null);
  const [maDoiTac, setMaDoiTac] = useState("");
  const [clientsRef, setClientsRef] = useState("");
  const [ngayTiepNhan, setNgayTiepNhan] = useState(null);
  const [ngayXuLy, setNgayXuLy] = useState(null);
  const [trangThaiVuViec, setTrangThaiVuViec] = useState(navState.defaultStatus || "1");
  const [nhanSuVuViec, setNhanSuVuViec] = useState("");
  const [nguoiXuLyChinh, setNguoiXuLyChinh] = useState("");
  const [nguoiXuLyPhu, setNguoiXuLyPhu] = useState("");
  const [ngayDongHS, setNgayDongHS] = useState(null);
  const [ngayRutHS, setNgayRutHS] = useState(null);
  const [soDon, setSoDon] = useState("");
  const [ngayNopDon, setNgayNopDon] = useState(null);

  const [maNhanHieuOld, setMaNhanHieuOld] = useState("");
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

  // Soft deadline theo dõi nội bộ — mặc định để trống
  const [ngayKQThamDinhND_DuKien, setNgayKQThamDinhND_DuKien] = useState(null);
  const [ngayKQThamDinhND, setNgayKQThamDinhND] = useState(null);
  const [lichSuThamDinhND, setLichSuThamDinhND] = useState([]);

  const [laVanBangDienTu, setLaVanBangDienTu] = useState(false);
  const userPickedVanBangTypeRef = useRef(false);
  const [fileVanBangDienTu, setFileVanBangDienTu] = useState("");
  const [maXacThucDienTu, setMaXacThucDienTu] = useState("");
  const [thongTinChuKySo, setThongTinChuKySo] = useState("");
  const [soBang, setSoBang] = useState("");
  const [ngayCapBang, setNgayCapBang] = useState(null);
  const [ngayHetHanBang, setNgayHetHanBang] = useState(null);
  const [ngayMoNopTuyenThe, setNgayMoNopTuyenThe] = useState(null);
  const [hanChotNopTuyenThe, setHanChotNopTuyenThe] = useState(null);
  const [ngayGuiBangChoKH, setNgayGuiBangChoKH] = useState(null);

  const [idGUQ, setIdGUQ] = useState(null);
  const [trangThaiDon, setTrangThaiDon] = useState("Nộp đơn");
  const [buocXuLy, setBuocXuLy] = useState("");
  const [daiDienSHTT, setDaiDienSHTT] = useState("Công ty tư vấn SHTT IPAC");
  const [taiLieuList, setTaiLieuList] = useState([]);
  const [giayUyQuyenGoc, setGiayUyQuyenGoc] = useState(true);
  const [maUyQuyen, setMaUyQuyen] = useState(null);
  const [brands, setBrands] = useState([]);
  const [productAndService, setProductAndService] = useState([]);
  const [laDonTiepNhan, setLaDonTiepNhan] = useState(Boolean(navState.autoTiepNhan));

  // State sao chép đơn
  const [loadingClone, setLoadingClone] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [cloneInfo, setCloneInfo] = useState(null);
  const [keepClientsRefOnClone, setKeepClientsRefOnClone] = useState(false);
  const [keepFilingDateOnClone, setKeepFilingDateOnClone] = useState(false);
  const [keepBrandImageOnClone, setKeepBrandImageOnClone] = useState(true);
  const [clonedSourceBrand, setClonedSourceBrand] = useState(null);
  const prevIdKhachHangRef = useRef(null);

  const [errors, setErrors] = useState({});
  const hasTenNhanHieu =
    (tenNhanHieu || "").trim() !== "" || String(maNhanHieuOld || "").trim() !== "";
  const hasSPDV = Array.isArray(maSPDVList) && maSPDVList.length > 0;
  const hasSoDon = (soDon || "").trim() !== "";

  const isFormValid = laDonTiepNhan
    ? hasSoDon
    : (maHoSoVuViec || "").trim() !== "" && hasTenNhanHieu && hasSPDV;

  const validateField = (field, value) => {
    let error = "";
    if (field === "maHoSoVuViec" && !laDonTiepNhan) {
      if (!value || typeof value !== "string" || value.trim() === "") {
        error = "Mã hồ sơ vụ việc không được để trống";
      }
    }
    if ((field === "tenNhanHieu" || field === "maNhanHieu") && !laDonTiepNhan) {
      if (!value || typeof value !== "string" || value.trim() === "") {
        if (field === "tenNhanHieu") error = "Tên nhãn hiệu không được để trống";
      }
    }
    if (field === "maSPDVList" && !laDonTiepNhan) {
      if (!Array.isArray(value) || value.length === 0) {
        error = "Sản phẩm dịch vụ không được để trống";
      }
    }
    setErrors((prevErrors) => ({
      ...prevErrors,
      [field]: error,
    }));
  };

  const fetchBrands = async () => {
    try {
      const response = await callAPI({
        method: "post",
        endpoint: "/brand/shortlist",
        data: {},
      });
      setBrands(response);
    } catch (error) {
      console.error("Lỗi khi lấy dữ liệu nhãn hiệu:", error);
    }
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
    fetchBrands();
    fetchItems();
  }, []);

  // Guard: khi đổi sang khách hàng khác sau khi sao chép thì tự reset GUQ
  useEffect(() => {
    const prev = prevIdKhachHangRef.current;
    prevIdKhachHangRef.current = idKhachHang;
    if (prev !== null && prev !== undefined && String(prev) !== String(idKhachHang || "")) {
      setIdGUQ(null);
      setMaUyQuyen(null);
      setGiayUyQuyenGoc(true);
    }
  }, [idKhachHang]);

  const trangThaiDonRef = useRef();
  const updateTrangThaiDon = (trangThaiMoi) => {
    if (trangThaiDonRef.current !== trangThaiMoi) {
      setTrangThaiDon(trangThaiMoi);
      trangThaiDonRef.current = trangThaiMoi;
    }
  };

  const applyClonedStateKH = (
    source,
    { keepClientsRef = false, keepFilingDate = false, keepBrandImage = true, clonedCount = 0 } = {}
  ) => {
    const cloned = buildClonedApplicationStateKH(source, {
      keepClientsRef,
      keepFilingDate,
      keepBrandImage,
    });

    prevIdKhachHangRef.current = cloned.idKhachHang;
    setLoaiDon(cloned.loaiDon);
    setLaDonTiepNhan(cloned.laDonTiepNhan);
    setIdKhachHang(cloned.idKhachHang);
    setIdDoiTac(cloned.idDoiTac);
    setDaiDienSHTT(cloned.daiDienSHTT);
    setNgayTiepNhan(cloned.ngayTiepNhan);
    setNgayXuLy(cloned.ngayXuLy);
    setNgayNopDon(cloned.ngayNopDon);
    setTrangThaiVuViec(cloned.trangThaiVuViec);
    setNguoiXuLyChinh(cloned.nguoiXuLyChinh);
    setNguoiXuLyPhu(cloned.nguoiXuLyPhu);
    setClientsRef(cloned.clientsRef);
    setGhiChu(cloned.ghiChu);
    setIdGUQ(cloned.idGUQ);
    setGiayUyQuyenGoc(cloned.giayUyQuyenGoc);
    setMaUyQuyen(cloned.maUyQuyen);

    setCoQuyenUuTien(cloned.coQuyenUuTien);
    setSoDonUuTien(cloned.soDonUuTien);
    setNgayUuTien(cloned.ngayUuTien);
    setMaQuocGiaUuTien(cloned.maQuocGiaUuTien);

    setMaNhanHieuOld(cloned.maNhanHieuOld);
    setTenNhanHieu(cloned.tenNhanHieu);
    setLinkAnh(cloned.linkAnh);
    setMauSacYeuCauBaoHo(cloned.mauSacYeuCauBaoHo);
    setTuyenBoLoaiTruBaoHo(cloned.tuyenBoLoaiTruBaoHo);
    setClonedSourceBrand(cloned.sourceBrandSnapshot || null);

    setTaiLieuList(cloned.taiLieuList);
    setMaHoSoVuViec(cloned.maHoSoVuViec);
    setSoDon(cloned.soDon);
    setMaSPDVList(cloned.maSPDVList);
    setSpdvDetails(cloned.spdvDetails);
    setNgayDongHS(null);
    setNgayRutHS(null);

    // Reset tiến trình tài liệu, thẩm định, văn bằng & Affidavit
    setNgayHoanThanhHSTL(null);
    setTrangThaiHoanThanhHSTL("");
    setNgayHoanThanhHSTL_DuKien(
      cloned.ngayNopDon ? calcHanHoanThanhTaiLieuKH(cloned.ngayNopDon) : null
    );
    setNgayKQThamDinhND_DuKien(null);
    setNgayKQThamDinhND(null);
    setLichSuThamDinhND([]);

    setSoBang("");
    setNgayCapBang(null);
    setNgayHetHanBang(null);
    setNgayMoNopTuyenThe(null);
    setHanChotNopTuyenThe(null);
    setNgayGuiBangChoKH(null);
    setLaVanBangDienTu(false);
    userPickedVanBangTypeRef.current = false;
    setFileVanBangDienTu("");
    setMaXacThucDienTu("");
    setThongTinChuKySo("");

    setBuocXuLy("");
    setTrangThaiHoSoKH(cloned.trangThaiHoSoKH);
    updateTrangThaiDon(cloned.trangThaiDon);
    setErrors({});
    setCloneInfo({
      ...cloned.cloneMeta,
      clonedCount,
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  useEffect(() => {
    const cloneId = navState.cloneFromMaDonDangKy;
    if (!cloneId) return;

    let cancelled = false;
    const loadSource = async () => {
      setLoadingClone(true);
      try {
        const detail = await callAPI({
          method: "post",
          endpoint: "/application_kh/detail",
          data: { maDonDangKy: cloneId },
        });
        if (!cancelled && detail) {
          applyClonedStateKH(detail, {
            keepClientsRef: false,
            keepFilingDate: false,
            keepBrandImage: true,
            clonedCount: 0,
          });
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Lỗi khi tải đơn nguồn để sao chép (KH):", error);
          showError("Thất bại!", "Không thể tải thông tin đơn nguồn để sao chép.", error);
        }
      } finally {
        if (!cancelled) {
          setLoadingClone(false);
        }
      }
    };

    loadSource();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navState.cloneFromMaDonDangKy]);

  // Chỉ tự tính hạn hoàn thành tài liệu (+2 tháng) & cập nhật trạng thái đơn;
  // TUYỆT ĐỐI KHÔNG tự tính ngayKQThamDinhND_DuKien (soft deadline mặc định để trống).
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

  const handleApplication = async (cloneAfterSave = false) => {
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

    const nhanHieu = {
      tenNhanHieu,
      linkAnh,
      mauSacYeuCauBaoHo,
      tuyenBoLoaiTruBaoHo,
    };
    const isReusingExistingOnly =
      Boolean(maNhanHieuOld) && !(tenNhanHieu || "").trim() && !linkAnh;

    setSubmitting(true);
    try {
      const response = await callAPI({
        method: "post",
        endpoint: "/application_kh/add",
        data: {
          laDonTiepNhan,
          laDonChiDinhNghiepVu: isChiDinhNghiepVu,
          maHoSo: maHoSoVuViec?.trim() || null,
          idKhachHang: idKhachHang || null,
          idDoiTac: idDoiTac || null,
          clientsRef,
          ngayTiepNhan,
          ngayXuLy,
          maNguoiXuLy1: nguoiXuLyChinh,
          maNguoiXuLy2: nguoiXuLyPhu,
          trangThaiVuViec,
          ngayDongHS,
          ngayRutHS,

          soDon: soDon?.trim() || "",
          maNhanHieu: maNhanHieuOld || null,
          maSPDVList,
          spdvDetails,
          trangThaiDon,
          trangThaiHoSoKH,
          buocXuLy,
          ghiChu,
          ngayNopDon,
          ngayHoanThanhHoSoTaiLieu_DuKien: ngayHoanThanhHSTL_DuKien,
          ngayHoanThanhHoSoTaiLieu: ngayHoanThanhHSTL,
          trangThaiHoanThienHoSoTaiLieu: trangThaiHoanThanhHSTL,
          ngayKQThamDinh_DuKien: ngayKQThamDinhND_DuKien || null,
          ngayKQThamDinh: ngayKQThamDinhND || null,
          ngayKQThamDinhND_DuKien: ngayKQThamDinhND_DuKien || null,
          ngayKQThamDinhND: ngayKQThamDinhND || null,
          lichSuThamDinh: lichSuThamDinhND,

          kenhNopDon: "QUOC_GIA",
          mauSacYeuCauBaoHo: mauSacYeuCauBaoHo || null,
          tuyenBoLoaiTruBaoHo: tuyenBoLoaiTruBaoHo || null,
          coQuyenUuTien,
          soDonUuTien: coQuyenUuTien ? soDonUuTien?.trim() || null : null,
          ngayUuTien: coQuyenUuTien ? ngayUuTien : null,
          maQuocGiaUuTien: coQuyenUuTien ? maQuocGiaUuTien || null : null,

          ngayGuiBangChoKhachHang: ngayGuiBangChoKH,
          ngayCapBang,
          ngayHetHanBang,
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
          ...(isReusingExistingOnly ? {} : { nhanHieu }),
          idGUQ,
          daiDienSHTT,
        },
      });

      const createdDon = response?.don || response?.data || {};
      const createdMaDon = createdDon?.maDonDangKy || response?.maDonDangKy;

      if (cloneAfterSave && !fromFlow) {
        const savedCode = createdDon.maHoSoVuViec || maHoSoVuViec;
        await showSuccess(
          "Thành công!",
          `Đã lưu đơn ${savedCode || ""}! Sẵn sàng nhập đơn sao chép tiếp theo.`
        );
        const snapshot = {
          idKhachHang,
          idDoiTac,
          daiDienSHTT,
          ngayTiepNhan,
          ngayXuLy,
          ngayNopDon,
          maNguoiXuLy1: nguoiXuLyChinh,
          maNguoiXuLy2: nguoiXuLyPhu,
          clientsRef,
          ghiChu,
          idGUQ,
          giayUyQuyenGoc,
          maUyQuyen,
          coQuyenUuTien,
          soDonUuTien,
          ngayUuTien,
          maQuocGiaUuTien,
          maHoSoVuViec: savedCode,
          soDon: createdDon.soDon || soDon,
          maSPDVList,
          spdvDetails,
          mauSacYeuCauBaoHo,
          tuyenBoLoaiTruBaoHo,
          maNhanHieu: createdDon.maNhanHieu || maNhanHieuOld || null,
          nhanHieu: {
            maNhanHieu: createdDon.maNhanHieu || maNhanHieuOld || null,
            tenNhanHieu,
            linkAnh,
          },
          taiLieuList,
        };
        applyClonedStateKH(snapshot, {
          keepClientsRef: keepClientsRefOnClone,
          keepFilingDate: keepFilingDateOnClone,
          keepBrandImage: keepBrandImageOnClone,
          clonedCount: (cloneInfo?.clonedCount || 0) + 1,
        });
        return;
      }

      await showSuccess("Thành công!", "Thêm đơn đăng ký nhãn hiệu thành công!");
      if (fromFlow === "SD" && createdMaDon) {
        navigate(`/application_sd_nh_kh_add/${createdMaDon}`, {
          replace: true,
          state: { khongCoDonGocIPAC: isChiDinhNghiepVu },
        });
      } else if (fromFlow === "CQ" && createdMaDon) {
        navigate(`/application_cq_nh_kh_add/${createdMaDon}`, {
          replace: true,
          state: { khongCoDonGocIPAC: isChiDinhNghiepVu },
        });
      } else {
        navigate(-1);
      }
    } catch (error) {
      showError("Thất bại!", "Đã xảy ra lỗi.", error);
      console.error("Lỗi khi thêm đơn đăng ký KH!", error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = () => {
    handleApplication(false);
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
    const win = calcAffidavitWindow({ ngayCapBang: dateStr });
    setNgayMoNopTuyenThe(win.ngayMoNopTuyenThe);
    setHanChotNopTuyenThe(win.hanChotNopTuyenThe);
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
        <Spin spinning={loadingClone || submitting} tip="Đang xử lý..." size="large">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-semibold text-gray-700 uppercase">
              📌 Thêm đơn đăng ký nhãn hiệu mới Campuchia
            </h2>
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/8/83/Flag_of_Cambodia.svg"
              alt="Cờ Campuchia"
              className="w-20 h-15"
            />
          </div>

          {cloneInfo && (
            <div className="mb-4 px-4 py-3 rounded-lg border border-teal-300 bg-teal-50 text-left text-sm text-teal-900 space-y-1.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">
                    Đang tạo đơn sao chép từ hồ sơ{" "}
                    <span className="font-mono">{cloneInfo.sourceMaHoSo || "(vừa lưu)"}</span>{" "}
                    (Số đơn nguồn:{" "}
                    <span className="font-mono">{cloneInfo.sourceSoDon || "chưa có"}</span>)
                    {cloneInfo.clonedCount > 0 && (
                      <span className="ml-2 text-xs font-normal text-teal-700">
                        (Đã lưu {cloneInfo.clonedCount} đơn trong lượt này)
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-teal-800 mt-0.5">
                    Giấy ủy quyền đã chuyển sang <strong>bản sao</strong> trỏ về số đơn{" "}
                    <span className="font-mono font-semibold">
                      {cloneInfo.originalPoaSoDon || "chưa điền"}
                    </span>{" "}
                    — vui lòng nhập <strong>Mã hồ sơ</strong>, <strong>Số đơn</strong> và kiểm tra{" "}
                    <strong>Nhóm SP/DV</strong>.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCloneInfo(null)}
                  className="text-xs text-teal-700 hover:text-teal-900 underline shrink-0"
                >
                  Ẩn
                </button>
              </div>
              {(cloneInfo.missingOriginalSoDon || (!giayUyQuyenGoc && !(maUyQuyen || "").trim())) && (
                <p className="text-xs text-amber-800 bg-amber-100 border border-amber-300 rounded px-2 py-1">
                  ⚠️ Đơn nguồn chưa có số đơn gốc để làm bản sao GUQ. Vui lòng nhập{" "}
                  <strong>Số đơn có giấy ủy quyền gốc</strong> trước khi lưu.
                </p>
              )}
            </div>
          )}

          <div className="mb-4 px-3 py-2 rounded-lg border border-teal-200 bg-teal-50/60 flex items-center gap-2.5">
            <input
              id="laDonTiepNhanKH"
              type="checkbox"
              checked={isChiDinhNghiepVu ? true : laDonTiepNhan}
              disabled={isChiDinhNghiepVu}
              onChange={(e) => {
                if (isChiDinhNghiepVu) return;
                const checked = e.target.checked;
                setLaDonTiepNhan(checked);
                if (checked) {
                  setErrors((prev) => ({
                    ...prev,
                    maHoSoVuViec: "",
                    tenNhanHieu: "",
                    maSPDVList: "",
                  }));
                }
              }}
              className={`h-4 w-4 accent-[#009999] ${
                isChiDinhNghiepVu ? "cursor-not-allowed opacity-80" : "cursor-pointer"
              }`}
            />
            <label
              htmlFor="laDonTiepNhanKH"
              className={`${
                isChiDinhNghiepVu ? "cursor-not-allowed" : "cursor-pointer"
              } font-semibold text-gray-800 select-none`}
            >
              {isChiDinhNghiepVu
                ? "Đơn được chỉ định nghiệp vụ cho IPAC"
                : "Đơn chuyển đại diện cho IPAC"}
            </label>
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 mt-4">
            <div className="col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 text-left">Tình trạng đơn</label>
                <input
                  type="text"
                  value={trangThaiDon}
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
                      Nhóm hàng hóa / dịch vụ (Nice 1–45){" "}
                      {!laDonTiepNhan && <span className="text-red-500">*</span>}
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
                    value={ghiChu}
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
                  maNhanHieuOld={maNhanHieuOld}
                  setMaNhanHieuOld={setMaNhanHieuOld}
                  tenNhanHieu={tenNhanHieu}
                  setTenNhanHieu={setTenNhanHieu}
                  linkAnh={linkAnh}
                  setLinkAnh={setLinkAnh}
                  mauSacYeuCauBaoHo={mauSacYeuCauBaoHo}
                  setMauSacYeuCauBaoHo={setMauSacYeuCauBaoHo}
                  tuyenBoLoaiTruBaoHo={tuyenBoLoaiTruBaoHo}
                  setTuyenBoLoaiTruBaoHo={setTuyenBoLoaiTruBaoHo}
                  errors={errors}
                  setErrors={setErrors}
                  validateField={validateField}
                  brands={brands}
                  laDonTiepNhan={laDonTiepNhan}
                  originalBrandSnapshot={clonedSourceBrand}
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
                initialTaiLieus={taiLieuList.length > 0 ? taiLieuList : undefined}
                onTaiLieuChange={handleTaiLieuChange}
                isAddOnly={isAddOnly}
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
          </div>

          {!fromFlow && (
            <div className="flex flex-wrap justify-center gap-6 mt-4">
              <label className="inline-flex items-center gap-2 text-sm text-gray-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={keepFilingDateOnClone}
                  onChange={(e) => setKeepFilingDateOnClone(e.target.checked)}
                  className="h-4 w-4 accent-[#009999]"
                />
                Giữ Ngày nộp đơn khi sao chép tiếp
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-gray-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={keepClientsRefOnClone}
                  onChange={(e) => setKeepClientsRefOnClone(e.target.checked)}
                  className="h-4 w-4 accent-[#009999]"
                />
                Giữ Client's Ref khi sao chép tiếp
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-gray-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={keepBrandImageOnClone}
                  onChange={(e) => setKeepBrandImageOnClone(e.target.checked)}
                  className="h-4 w-4 accent-[#009999]"
                />
                Giữ ảnh nhãn hiệu khi sao chép tiếp
              </label>
            </div>
          )}

          <div className="flex flex-wrap justify-center gap-4 mt-4">
            <button
              onClick={() => navigate(-1)}
              className="bg-gray-300 hover:bg-gray-400 px-4 py-2 rounded-lg"
            >
              Quay lại
            </button>
            <button
              onClick={handleSubmit}
              disabled={!isFormValid || submitting}
              className={`px-4 py-2 rounded-lg text-white ${
                isFormValid && !submitting
                  ? "bg-blue-600 hover:bg-blue-700"
                  : "bg-blue-300 cursor-not-allowed"
              }`}
            >
              Lưu thông tin
            </button>
            {!fromFlow && (
              <button
                type="button"
                onClick={() => handleApplication(true)}
                disabled={!isFormValid || submitting}
                className={`px-4 py-2 rounded-lg text-white ${
                  isFormValid && !submitting
                    ? "bg-teal-600 hover:bg-teal-700"
                    : "bg-teal-300 cursor-not-allowed"
                }`}
              >
                Lưu &amp; Sao chép tiếp
              </button>
            )}
          </div>
        </Spin>
      </div>
    </div>
  );
}

export default ApplicationAdd_KH;
