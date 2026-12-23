import React, { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import dayjs from 'dayjs';
import callAPI from "../../utils/api.js";
import Select from "react-select";
import DocumentSection_KH from "../../components/TrademarkRegistrationProcess/KH/DocumentSection_KH.js";
import ContentReview_KH from "../../components/TrademarkRegistrationProcess/KH/ContentReview_KH.js";
import DegreeInformation_KH from "../../components/TrademarkRegistrationProcess/KH/DegreeInformation_KH.js";
import CompleteDocumentation_KH from "../../components/TrademarkRegistrationProcess/KH/CompleteDocumentation_KH.js";
import { DatePicker, Radio } from 'antd';
import 'dayjs/locale/vi';
import { showSuccess, showError } from "../../components/commom/Notification.js";
import BrandForm_KH from "../../components/TrademarkRegistrationProcess/KH/BrandForm_KH.js";
import FormHoSo_KH from "../../components/commom/FormHoSo_KH.js";
import DonProgress_KH from "../../components/commom/DonProgress_KH.js";
import {
    TRANG_THAI_HO_SO_KH_OPTIONS,
    calcHanHoanThanhTaiLieuKH,
    calcHanNopBanGocGUQ,
    calcHanNopBanGocUuTien,
    validatePriority6Months,
    isLikelyClassHeading,
} from "../../constants/gcnCamConstants.js";
import DSVuViec from "../../components/VuViecForm/DSVuViec.js";
function ApplicationAdd_KH() {
    const navigate = useNavigate();
    const location = useLocation();
    const navState = location.state || {};
    const fromFlow = navState.fromFlow || null; // "SD" | "CQ" | null
    const isChiDinhNghiepVu = Boolean(navState.isChiDinhNghiepVu);

    const isAddOnly = true
    const [maHoSoVuViec, setMaHoSoVuViec] = useState("");
    const [loaiDon, setLoaiDon] = useState(1)
    const [idKhachHang, setIdKhachHang] = useState(null);
    const [maKhachHang, setMaKhachHang] = useState("");
    const [idDoiTac, setIdDoiTac] = useState(null)
    const [maDoiTac, setMaDoiTac] = useState("");
    const [clientsRef, setClientsRef] = useState("");
    const [ngayTiepNhan, setNgayTiepNhan] = useState(null);
    const [ngayXuLy, setNgayXuLy] = useState(null);
    const [trangThaiVuViec, setTrangThaiVuViec] = useState(navState.defaultStatus || "");
    const [nhanSuVuViec, setNhanSuVuViec] = useState("");
    const [nguoiXuLyChinh, setNguoiXuLyChinh] = useState("");
    const [nguoiXuLyPhu, setNguoiXuLyPhu] = useState("");
    const [ngayDongHS, setNgayDongHS] = useState(null);
    const [ngayRutHS, setNgayRutHS] = useState(null);
    const [soDon, setSoDon] = useState("")
    const [ngayNopDon, setNgayNopDon] = useState(null);
    const [maNhanHieuOld, setMaNhanHieuOld] = useState("");
    const [tenNhanHieu, setTenNhanHieu] = useState("");
    const [linkAnh, setLinkAnh] = useState("");
    const [loaiDauHieu, setLoaiDauHieu] = useState("KET_HOP");
    const [mauSacYeuCauBaoHo, setMauSacYeuCauBaoHo] = useState("");
    const [maPhanLoaiVienna, setMaPhanLoaiVienna] = useState("");
    const [phienAm, setPhienAm] = useState("");
    const [dichNghia, setDichNghia] = useState("");
    const [tuyenBoLoaiTruBaoHo, setTuyenBoLoaiTruBaoHo] = useState("");
    const nhanHieu = {
        tenNhanHieu,
        linkAnh,
        loaiDauHieu,
        mauSacYeuCauBaoHo,
        maPhanLoaiVienna,
        phienAm,
        dichNghia,
        tuyenBoLoaiTruBaoHo,
    };
    const [maSPDVList, setMaSPDVList] = useState([]);
    const [spdvDetails, setSpdvDetails] = useState([]);
    const [ghiChu, setGhiChu] = useState("");
    const [ngayHoanThanhHSTL_DuKien, setNgayHoanThanhHSTL_DuKien] = useState(null);
    const [ngayHoanThanhHSTL, setNgayHoanThanhHSTL] = useState(null);
    const [trangThaiHoanThanhHSTL, setTrangThaiHoanThanhHSTL] = useState("");
    const [trangThaiBanGocGUQ, setTrangThaiBanGocGUQ] = useState("CHUA_NOP");
    const [hanNopBanGocGUQ, setHanNopBanGocGUQ] = useState(null);
    const [ngayNopBanGocGUQ, setNgayNopBanGocGUQ] = useState(null);
    const [hanNopBanGocUuTien, setHanNopBanGocUuTien] = useState(null);
    const [daNopBanGocUuTien, setDaNopBanGocUuTien] = useState(false);

    // Trường đặc thù Campuchia
    const [kenhNopDon, setKenhNopDon] = useState("QUOC_GIA");
    const [soDangKyQuocTe, setSoDangKyQuocTe] = useState("");
    const [diaChiGiaoDichDaiDienKH, setDiaChiGiaoDichDaiDienKH] = useState("");
    const [trangThaiHoSoKH, setTrangThaiHoSoKH] = useState("KHOI_TAO_TRA_CUU");
    const [yeuCauThamDinhNhanh, setYeuCauThamDinhNhanh] = useState(false);
    const [lyDoThamDinhNhanh, setLyDoThamDinhNhanh] = useState("");
    const [lePhiTronGoi, setLePhiTronGoi] = useState("");
    const [coQuyenUuTien, setCoQuyenUuTien] = useState(false);
    const [soDonUuTien, setSoDonUuTien] = useState("");
    const [ngayUuTien, setNgayUuTien] = useState(null);
    const [maQuocGiaUuTien, setMaQuocGiaUuTien] = useState("");
    const [isForeignOwner, setIsForeignOwner] = useState(false);

    const [ngayKQThamDinhND_DuKien, setNgayKQThamDinhND_DuKien] = useState(null);
    const [ngayKQThamDinhND, setNgayKQThamDinhND] = useState(null);
    const [lichSuThamDinhND, setLichSuThamDinhND] = useState([])
    const [ngayKQThamDinhND_DK_SauKN, setNgayKQThamDinhND_DK_SauKN] = useState(null)
    const [trangThaiTraLoiKQThamDinhND, setTrangThaiTraLoiKQThamDinhND] = useState(null)

    const [ngayCongBo, setNgayCongBo] = useState(null);
    const [soCongBao, setSoCongBao] = useState("");
    const [hanPhanDoi, setHanPhanDoi] = useState(null);
    const [laVanBangDienTu, setLaVanBangDienTu] = useState(true);
    const [fileVanBangDienTu, setFileVanBangDienTu] = useState("");
    const [maXacThucDienTu, setMaXacThucDienTu] = useState("");
    const [thongTinChuKySo, setThongTinChuKySo] = useState("");
    const [soBang, setSoBang] = useState("");
    const [quyetDinhSo, setQuyetDinhSo] = useState("");
    const [ngayCapBang, setNgayCapBang] = useState(null);
    const [ngayHetHanBang, setNgayHetHanBang] = useState(null);
    const [ngayGuiBangChoKH, setNgayGuiBangChoKH] = useState(null);
    const [idGUQ, setIdGUQ] = useState(null);
    const [trangThaiDon, setTrangThaiDon] = useState("Khởi tạo / Tra cứu sơ bộ");
    const [buocXuLy, setBuocXuLy] = useState("");
    const [daiDienSHTT, setDaiDienSHTT] = useState("Công ty tư vấn SHTT IPAC");
    const [taiLieuList, setTaiLieuList] = useState([]);
    const [vuViecList, setVuViecList] = useState([])
    const [giayUyQuyenGoc, setGiayUyQuyenGoc] = useState(true);
    const [maUyQuyen, setMaUyQuyen] = useState(null);
    const [brands, setBrands] = useState([]);
    const [productAndService, setProductAndService] = useState([]);
    const isKH = true;
    const [laDonTiepNhan, setLaDonTiepNhan] = useState(Boolean(navState.autoTiepNhan));
    const [errors, setErrors] = useState({});
    const hasTenNhanHieu =
        (tenNhanHieu || "").trim() !== "" || String(maNhanHieuOld || "").trim() !== "";
    const hasSPDV = Array.isArray(maSPDVList) && maSPDVList.length > 0;
    const hasSoDon = (soDon || "").trim() !== "";

    // Khi là Đơn chuyển đại diện cho IPAC: trường bắt buộc duy nhất là Số đơn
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
    const [daChonNgayNopDon, setDaChonNgayNopDon] = useState(false);
    const [daChonNgayHoanThanhHSTL, setDaChonNgayHoanThanhHSTL] = useState(false);
    const [daChonNgayThamDinhNoiDung, setDaChonNgayThamDinhNoiDung] = useState(false);
    const [daChonHoanTatThuTucNhapBang, setDaChonHoanTatThuTucNhapBang] = useState(false)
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
    }, [])
    const trangThaiDonRef = useRef();

    const updateTrangThaiDon = (trangThaiMoi) => {
        if (trangThaiDonRef.current !== trangThaiMoi) {
            setTrangThaiDon(trangThaiMoi);
            trangThaiDonRef.current = trangThaiMoi;
        }
    };

    useEffect(() => {
        if (soBang) {
            setTrangThaiDon("Đã cấp văn bằng điện tử");
            setTrangThaiHoSoKH((prev) =>
                prev === "HET_HIEU_LUC_TU_BO" ? prev : "DA_CAP_VAN_BANG_DIEN_TU"
            );
            setDaChonNgayNopDon(true);
            setDaChonNgayHoanThanhHSTL(true);
            setDaChonNgayThamDinhNoiDung(true);
            setDaChonHoanTatThuTucNhapBang(true);
        }

        if (ngayNopDon) {
            const han1Thang = calcHanNopBanGocGUQ(ngayNopDon);
            const han2Thang = calcHanHoanThanhTaiLieuKH(ngayNopDon);
            setHanNopBanGocGUQ(han1Thang);
            setNgayHoanThanhHSTL_DuKien(han2Thang);
            setHanNopBanGocUuTien(coQuyenUuTien ? calcHanNopBanGocUuTien(ngayNopDon) : null);

            if (!ngayHetHanBang && soBang) {
                const hetHanBang = dayjs(ngayNopDon).add(10, "year").format("YYYY-MM-DD");
                setNgayHetHanBang(hetHanBang);
            }

            setDaChonNgayNopDon(true);
            if (!soBang && trangThaiHoSoKH === "KHOI_TAO_TRA_CUU") {
                setTrangThaiHoSoKH("DA_NOP_DON");
                updateTrangThaiDon("Đã nộp đơn");
            }
        } else {
            setHanNopBanGocGUQ(null);
            setHanNopBanGocUuTien(null);
            setNgayHoanThanhHSTL_DuKien(null);
            if (!soBang) setNgayHetHanBang(null);
        }

        const baseExamDate = ngayHoanThanhHSTL || ngayNopDon;
        if (baseExamDate) {
            const examMonths = yeuCauThamDinhNhanh ? 3 : 9;
            setNgayKQThamDinhND_DuKien(
                dayjs(baseExamDate).add(examMonths, "month").format("YYYY-MM-DD")
            );
            if (ngayHoanThanhHSTL && !soBang && (trangThaiHoSoKH === "KHOI_TAO_TRA_CUU" || trangThaiHoSoKH === "DA_NOP_DON")) {
                setTrangThaiHoSoKH("DANG_THAM_DINH");
                updateTrangThaiDon("Đang thẩm định");
            }
        } else {
            setNgayKQThamDinhND_DuKien(null);
        }

        if (ngayKQThamDinhND && !soBang) {
            updateTrangThaiDon("Chấp nhận cấp văn bằng");
        }
    }, [
        soBang,
        ngayNopDon,
        ngayHoanThanhHSTL,
        ngayKQThamDinhND,
        yeuCauThamDinhNhanh,
        coQuyenUuTien,
    ]);

    const formatOptions = (data, valueKey, labelKey) => {
        return data.map(item => ({
            value: item[valueKey],
            label: item[labelKey]
        }));
    };

    const handleApplication = async () => {
        const isReusingExistingOnly =
            Boolean(maNhanHieuOld) &&
            !(tenNhanHieu || "").trim() &&
            !linkAnh;

        try {
            const response = await callAPI({
                method: "post",
                endpoint: "/application_kh/add",
                data: {
                    laDonTiepNhan: laDonTiepNhan,
                    laDonChiDinhNghiepVu: isChiDinhNghiepVu,
                    maHoSo: maHoSoVuViec?.trim() || null,
                    idKhachHang: idKhachHang || null,
                    // maKhachHang: maKhachHang,

                    idDoiTac: idDoiTac,
                    // maDoiTac: maDoiTac,

                    clientsRef: clientsRef,
                    ngayTiepNhan: ngayTiepNhan,
                    ngayXuLy: ngayXuLy,
                    maNguoiXuLy1: nguoiXuLyChinh,
                    maNguoiXuLy2: nguoiXuLyPhu,
                    trangThaiVuViec: trangThaiVuViec,
                    ngayDongHS: ngayDongHS,
                    ngayRutHS: ngayRutHS,

                    soDon: soDon?.trim() || "",
                    maNhanHieu: maNhanHieuOld || null,
                    maSPDVList: maSPDVList,
                    spdvDetails: spdvDetails,
                    trangThaiDon: trangThaiDon,
                    trangThaiHoSoKH: trangThaiHoSoKH,
                    buocXuLy: buocXuLy,
                    ghiChu: ghiChu,
                    ngayNopDon: ngayNopDon,
                    ngayHoanThanhHoSoTaiLieu_DuKien: ngayHoanThanhHSTL_DuKien,
                    ngayHoanThanhHoSoTaiLieu: ngayHoanThanhHSTL,
                    trangThaiHoanThienHoSoTaiLieu: trangThaiHoanThanhHSTL,
                    trangThaiBanGocGUQ: trangThaiBanGocGUQ,
                    hanNopBanGocGUQ: hanNopBanGocGUQ,
                    ngayNopBanGocGUQ: ngayNopBanGocGUQ,
                    hanNopBanGocUuTien: hanNopBanGocUuTien,
                    daNopBanGocUuTien: daNopBanGocUuTien,
                    ngayKQThamDinh_DuKien: ngayKQThamDinhND_DuKien,
                    ngayKQThamDinh: ngayKQThamDinhND,
                    ngayKQThamDinhND_DuKien: ngayKQThamDinhND_DuKien,
                    ngayKQThamDinhND: ngayKQThamDinhND,
                    lichSuThamDinh: lichSuThamDinhND,
                    ngayKQThamDinh_DK_SauKN: ngayKQThamDinhND_DK_SauKN,

                    kenhNopDon: kenhNopDon,
                    soDangKyQuocTe: kenhNopDon === "MADRID" ? (soDangKyQuocTe?.trim() || null) : null,
                    diaChiGiaoDichDaiDienKH: diaChiGiaoDichDaiDienKH?.trim() || null,
                    yeuCauThamDinhNhanh: yeuCauThamDinhNhanh,
                    lyDoThamDinhNhanh: yeuCauThamDinhNhanh ? (lyDoThamDinhNhanh?.trim() || null) : null,
                    lePhiTronGoi: lePhiTronGoi !== "" && lePhiTronGoi !== null ? Number(lePhiTronGoi) : null,
                    coQuyenUuTien: coQuyenUuTien,
                    soDonUuTien: coQuyenUuTien ? (soDonUuTien?.trim() || null) : null,
                    ngayUuTien: coQuyenUuTien ? ngayUuTien : null,
                    maQuocGiaUuTien: coQuyenUuTien ? (maQuocGiaUuTien || null) : null,

                    ngayGuiBangChoKhachHang: ngayGuiBangChoKH,
                    ngayCapBang: ngayCapBang,
                    ngayHetHanBang: ngayHetHanBang,
                    soBang: soBang,
                    quyetDinhSo: quyetDinhSo,
                    ngayCongBo: ngayCongBo,
                    soCongBao: soCongBao?.trim() || null,
                    hanPhanDoi: hanPhanDoi,
                    laVanBangDienTu: laVanBangDienTu,
                    fileVanBangDienTu: fileVanBangDienTu || null,
                    maXacThucDienTu: maXacThucDienTu?.trim() || null,
                    thongTinChuKySo: thongTinChuKySo?.trim() || null,
                    taiLieus: taiLieuList,
                    giayUyQuyenGoc: giayUyQuyenGoc,
                    maUyQuyen: maUyQuyen || null,
                    ...(isReusingExistingOnly ? {} : { nhanHieu }),
                    vuViecs: vuViecList,
                    idGUQ: idGUQ,
                    daiDienSHTT: daiDienSHTT,
                },
            });
            await showSuccess("Thành công!", "Thêm đơn đăng ký nhãn hiệu thành công!");
            const createdMaDon = response?.don?.maDonDangKy || response?.maDonDangKy || response?.data?.maDonDangKy;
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
            console.error("Lỗi khi thêm đơn đăng ký!", error);
        }
    };
    const handleSubmit = () => {
        if (!loaiDauHieu) {
            showError("Thiếu thông tin", "Vui lòng chọn loại dấu hiệu nhìn thấy được theo quy định Campuchia.");
            return;
        }
        if (isForeignOwner && !laDonTiepNhan && (!daiDienSHTT?.trim() || !diaChiGiaoDichDaiDienKH?.trim())) {
            showError(
                "Thiếu thông tin đại diện Campuchia",
                "Chủ đơn không cư trú tại Campuchia bắt buộc phải khai báo Tên đại diện và Địa chỉ giao dịch tại Campuchia."
            );
            return;
        }
        if (coQuyenUuTien && ngayUuTien && ngayNopDon) {
            const pCheck = validatePriority6Months(ngayUuTien, ngayNopDon);
            if (!pCheck.valid) {
                showError("Vi phạm thời hạn ưu tiên Paris (6 tháng)", pCheck.reason);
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
                return existing || {
                    maSPDV,
                    tenSPDV: opt?.tenSPDV || maSPDV,
                    danhSachChiTiet: "",
                };
            });
        });
    };

    const handleSpdvDetailChange = (maSPDV, value) => {
        setSpdvDetails((prev) =>
            (prev || []).map((item) =>
                item.maSPDV === maSPDV ? { ...item, danhSachChiTiet: value } : item
            )
        );
    };

    const handleVuViecChange = (list) => {
        setVuViecList(list);
    }
    return (
        <div className="p-1 bg-gray-100 flex items-start justify-center gap-4">
            <DonProgress_KH trangThaiHoSoKH={trangThaiHoSoKH} trangThaiDon={trangThaiDon} />
            <div className="bg-white p-4 rounded-lg shadow-md w-full max-w-4xl">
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
                        className={`h-4 w-4 accent-[#009999] ${isChiDinhNghiepVu ? "cursor-not-allowed opacity-80" : "cursor-pointer"}`}
                    />
                    <label
                        htmlFor="laDonTiepNhanKH"
                        className={`${isChiDinhNghiepVu ? "cursor-not-allowed" : "cursor-pointer"} font-semibold text-gray-800 select-none`}
                    >
                        {isChiDinhNghiepVu ? "Đơn được chỉ định nghiệp vụ cho IPAC" : "Đơn chuyển đại diện cho IPAC"}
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
                    diaChiGiaoDichDaiDienKH={diaChiGiaoDichDaiDienKH}
                    setDiaChiGiaoDichDaiDienKH={setDiaChiGiaoDichDaiDienKH}
                    kenhNopDon={kenhNopDon}
                    setKenhNopDon={setKenhNopDon}
                    soDangKyQuocTe={soDangKyQuocTe}
                    setSoDangKyQuocTe={setSoDangKyQuocTe}
                    trangThaiHoSoKH={trangThaiHoSoKH}
                    setTrangThaiHoSoKH={setTrangThaiHoSoKH}
                    yeuCauThamDinhNhanh={yeuCauThamDinhNhanh}
                    setYeuCauThamDinhNhanh={setYeuCauThamDinhNhanh}
                    lyDoThamDinhNhanh={lyDoThamDinhNhanh}
                    setLyDoThamDinhNhanh={setLyDoThamDinhNhanh}
                    lePhiTronGoi={lePhiTronGoi}
                    setLePhiTronGoi={setLePhiTronGoi}
                    soLuongNhomNice={Array.isArray(maSPDVList) ? maSPDVList.length : 0}
                    coQuyenUuTien={coQuyenUuTien}
                    setCoQuyenUuTien={setCoQuyenUuTien}
                    soDonUuTien={soDonUuTien}
                    setSoDonUuTien={setSoDonUuTien}
                    ngayUuTien={ngayUuTien}
                    setNgayUuTien={setNgayUuTien}
                    maQuocGiaUuTien={maQuocGiaUuTien}
                    setMaQuocGiaUuTien={setMaQuocGiaUuTien}
                    onForeignOwnerChange={setIsForeignOwner}
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div className="col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-gray-700 text-left">Trạng thái nghiệp vụ Campuchia</label>
                            <Select
                                options={TRANG_THAI_HO_SO_KH_OPTIONS}
                                value={TRANG_THAI_HO_SO_KH_OPTIONS.find((o) => o.value === trangThaiHoSoKH) || null}
                                onChange={(opt) => {
                                    const val = opt?.value || "KHOI_TAO_TRA_CUU";
                                    setTrangThaiHoSoKH(val);
                                    if (opt?.label) setTrangThaiDon(opt.label);
                                }}
                                className="w-full mt-1 text-left"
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
                                    <label className="block text-gray-700 text-left">Ngày nộp đơn</label>
                                    <DatePicker
                                        value={ngayNopDon ? dayjs(ngayNopDon) : null}
                                        onChange={(date) => {
                                            if (dayjs.isDayjs(date) && date.isValid()) {
                                                setNgayNopDon(date.format("YYYY-MM-DD"));
                                            } else {
                                                setNgayNopDon(null);
                                            }
                                        }}
                                        format="DD/MM/YYYY"
                                        placeholder="Chọn ngày nộp đơn"
                                        className="mt-1 w-full"
                                        disabledDate={(current) => {
                                            return current && current > dayjs().endOf("day");
                                        }}
                                    />
                                </div>

                                <div>
                                    <label className="block text-gray-700 text-left">
                                        Danh mục hàng hóa / dịch vụ (Nice 1–45) {!laDonTiepNhan && <span className="text-red-500">*</span>}
                                    </label>
                                    <Select
                                        options={formatOptions(productAndService, "maSPDV", "tenSPDV")}
                                        value={
                                            maSPDVList && maSPDVList.length > 0
                                                ? formatOptions(productAndService, "maSPDV", "tenSPDV").filter(opt => maSPDVList.includes(opt.value))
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
                                    className="w-full p-2 mt-1 border rounded-lg min-h-[120px] resize-none"
                                />
                            </div>
                        </div>

                        {spdvDetails.length > 0 && (
                            <div className="col-span-2 p-3 rounded-lg border border-teal-200 bg-teal-50/40 space-y-2 text-left">
                                <div className="text-sm font-semibold text-[#009999]">
                                    Danh sách sản phẩm / dịch vụ chi tiết từng nhóm (Campuchia không chấp nhận tiêu đề nhóm chung chung)
                                </div>
                                {spdvDetails.map((item) => {
                                    const warnHeading = item.danhSachChiTiet && isLikelyClassHeading(item.danhSachChiTiet);
                                    return (
                                        <div key={item.maSPDV} className="bg-white p-2.5 rounded border border-gray-200">
                                            <label className="block text-xs font-semibold text-gray-700 mb-1">
                                                {item.tenSPDV || item.maSPDV}
                                            </label>
                                            <textarea
                                                rows={2}
                                                value={item.danhSachChiTiet || ""}
                                                onChange={(e) => handleSpdvDetailChange(item.maSPDV, e.target.value)}
                                                placeholder="Liệt kê cụ thể từng sản phẩm / dịch vụ tiếng Anh hoặc tiếng Việt..."
                                                className="w-full p-2 text-sm border rounded focus:outline-none focus:ring-1 focus:ring-[#009999]"
                                            />
                                            {warnHeading && (
                                                <p className="text-xs text-amber-700 mt-1">
                                                    Cảnh báo: Nội dung có thể bị coi là tiêu đề nhóm chung chung (Class Heading), DIP Campuchia có thể yêu cầu sửa đổi.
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
                                loaiDauHieu={loaiDauHieu}
                                setLoaiDauHieu={setLoaiDauHieu}
                                mauSacYeuCauBaoHo={mauSacYeuCauBaoHo}
                                setMauSacYeuCauBaoHo={setMauSacYeuCauBaoHo}
                                maPhanLoaiVienna={maPhanLoaiVienna}
                                setMaPhanLoaiVienna={setMaPhanLoaiVienna}
                                phienAm={phienAm}
                                setPhienAm={setPhienAm}
                                dichNghia={dichNghia}
                                setDichNghia={setDichNghia}
                                tuyenBoLoaiTruBaoHo={tuyenBoLoaiTruBaoHo}
                                setTuyenBoLoaiTruBaoHo={setTuyenBoLoaiTruBaoHo}
                                errors={errors}
                                setErrors={setErrors}
                                validateField={validateField}
                                brands={brands}
                                laDonTiepNhan={laDonTiepNhan}
                            />
                        </div>
                    </div>

                    <div className="col-span-2">
                        <CompleteDocumentation_KH
                            ngayHoanThanhHSTL_DuKien={ngayHoanThanhHSTL_DuKien}
                            ngayHoanThanhHSTL={ngayHoanThanhHSTL}
                            setNgayHoanThanhHSTL={setNgayHoanThanhHSTL}
                            trangThaiBanGocGUQ={trangThaiBanGocGUQ}
                            setTrangThaiBanGocGUQ={setTrangThaiBanGocGUQ}
                            hanNopBanGocGUQ={hanNopBanGocGUQ}
                            ngayNopBanGocGUQ={ngayNopBanGocGUQ}
                            setNgayNopBanGocGUQ={setNgayNopBanGocGUQ}
                            coQuyenUuTien={coQuyenUuTien}
                            hanNopBanGocUuTien={hanNopBanGocUuTien}
                            daNopBanGocUuTien={daNopBanGocUuTien}
                            setDaNopBanGocUuTien={setDaNopBanGocUuTien}
                        />
                    </div>
                    <div className="col-span-2">
                        <DocumentSection_KH
                            onTaiLieuChange={handleTaiLieuChange}
                            isAddOnly={isAddOnly}
                            maHoSoVuViec={maHoSoVuViec}
                            giayUyQuyenGoc={giayUyQuyenGoc}
                            setGiayUyQuyenGoc={setGiayUyQuyenGoc}
                            maUyQuyen={maUyQuyen}
                            setMaUyQuyen={setMaUyQuyen}
                            idGUQ={idGUQ}
                            setIdGUQ={setIdGUQ}
                            idKhachHang={idKhachHang}
                            ngayNopDon={ngayNopDon}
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
                        />
                    </div>

                    <div className="col-span-2">
                        <DegreeInformation_KH
                            soBang={soBang}
                            setSoBang={setSoBang}
                            quyetDinhSo={quyetDinhSo}
                            setQuyetDinhSo={setQuyetDinhSo}
                            ngayCapBang={ngayCapBang}
                            setNgayCapBang={setNgayCapBang}
                            ngayHetHanBang={ngayHetHanBang}
                            setNgayHetHanBang={setNgayHetHanBang}
                            ngayGuiBangChoKH={ngayGuiBangChoKH}
                            setNgayGuiBangChoKH={setNgayGuiBangChoKH}
                            ngayCongBo={ngayCongBo}
                            setNgayCongBo={setNgayCongBo}
                            soCongBao={soCongBao}
                            setSoCongBao={setSoCongBao}
                            hanPhanDoi={hanPhanDoi}
                            setHanPhanDoi={setHanPhanDoi}
                            laVanBangDienTu={laVanBangDienTu}
                            setLaVanBangDienTu={setLaVanBangDienTu}
                            fileVanBangDienTu={fileVanBangDienTu}
                            setFileVanBangDienTu={setFileVanBangDienTu}
                            maXacThucDienTu={maXacThucDienTu}
                            setMaXacThucDienTu={setMaXacThucDienTu}
                            thongTinChuKySo={thongTinChuKySo}
                            setThongTinChuKySo={setThongTinChuKySo}
                        />
                    </div>
                </div>

                <div className="flex justify-center gap-4 mt-4">
                    <button onClick={() => navigate(-1)} className="bg-gray-300 hover:bg-gray-400 px-4 py-2 rounded-lg">Quay lại</button>
                    <button onClick={handleSubmit} disabled={!isFormValid}
                        className={`px-4 py-2 rounded-lg text-white ${isFormValid
                            ? "bg-blue-600 hover:bg-blue-700"
                            : "bg-blue-300 cursor-not-allowed"
                            }`}>Lưu thông tin</button>
                </div>
            </div>
        </div>
    );
}

export default ApplicationAdd_KH;
