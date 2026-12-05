import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import dayjs from 'dayjs';
import callAPI from "../../utils/api.js";
import Select from "react-select";
import DocumentSection_KH from "../../components/TrademarkRegistrationProcess/KH/DocumentSection_KH.js";
import ContentReview_KH from "../../components/TrademarkRegistrationProcess/KH/ContentReview_KH.js";
import DegreeInformation_KH from "../../components/TrademarkRegistrationProcess/KH/DegreeInformation_KH.js";
import CompleteDocumentation_KH from "../../components/TrademarkRegistrationProcess/KH/CompleteDocumentation_KH.js";
import DonProgress_KH from "../../components/commom/DonProgress_KH.js";
import { DatePicker, Spin } from 'antd';
import 'dayjs/locale/vi';
import { showSuccess, showError } from "../../components/commom/Notification.js";
import BrandForm_KH from "../../components/TrademarkRegistrationProcess/KH/BrandForm_KH.js";
import FormHoSo_KH from "../../components/commom/FormHoSo_KH.js";
import DSVuViec from "../../components/VuViecForm/DSVuViec.js";
import FormTachDon from "../../components/commom/FormTachDon.js";
import {
    TRANG_THAI_HO_SO_KH_OPTIONS,
    calcHanHoanThanhTaiLieuKH,
    calcHanNopBanGocGUQ,
    calcHanNopBanGocUuTien,
    validatePriority6Months,
    isLikelyClassHeading,
} from "../../constants/gcnCamConstants.js";
function ApplicationEdit_KH() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const { maDonDangKy } = useParams();
    const [loaiDon, setLoaiDon] = useState(1)
    const [idKhachHang, setIdKhachHang] = useState(null);
    const [maKhachHang, setMaKhachHang] = useState("");
    const [idDoiTac, setIdDoiTac] = useState(null)
    const [maDoiTac, setMaDoiTac] = useState("");
    const [clientsRef, setClientsRef] = useState("");
    const [ngayTiepNhan, setNgayTiepNhan] = useState(null);
    const [ngayXuLy, setNgayXuLy] = useState(null);
    const [trangThaiVuViec, setTrangThaiVuViec] = useState("");
    const [nhanSuVuViec, setNhanSuVuViec] = useState("");
    const [nguoiXuLyChinh, setNguoiXuLyChinh] = useState("");
    const [nguoiXuLyPhu, setNguoiXuLyPhu] = useState("");
    const [ngayDongHS, setNgayDongHS] = useState(null);
    const [ngayRutHS, setNgayRutHS] = useState(null);
    const [daiDienSHTT, setDaiDienSHTT] = useState(null);

    const isEditOnly = true
    const [maHoSoVuViec, setMaHoSoVuViec] = useState("");
    const [soDon, setSoDon] = useState("")
    const [ngayNopDon, setNgayNopDon] = useState(null);
    const [maNhanHieu, setMaNhanHieu] = useState("");
    const [tenNhanHieu, setTenNhanHieu] = useState("");
    const [linkAnh, setLinkAnh] = useState("");
    const [loaiDauHieu, setLoaiDauHieu] = useState("KET_HOP");
    const [mauSacYeuCauBaoHo, setMauSacYeuCauBaoHo] = useState("");
    const [maPhanLoaiVienna, setMaPhanLoaiVienna] = useState("");
    const [phienAm, setPhienAm] = useState("");
    const [dichNghia, setDichNghia] = useState("");
    const [tuyenBoLoaiTruBaoHo, setTuyenBoLoaiTruBaoHo] = useState("");
    const isKH = true;
    const nhanHieu = {
        maNhanHieu,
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
    const [laDonTiepNhan, setLaDonTiepNhan] = useState(false);

    const [ngayKQThamDinhND_DuKien, setNgayKQThamDinhND_DuKien] = useState(null);
    const [ngayKQThamDinhND, setNgayKQThamDinhND] = useState(null);
    const [lichSuThamDinhND, setLichSuThamDinhND] = useState([]);
    const [ngayKQThamDinhND_DK_SauKN, setNgayKQThamDinhND_DK_SauKN] = useState(null);
    const [trangThaiTraLoiKQThamDinhND, setTrangThaiTraLoiKQThamDinhND] = useState(null);

    const [ngayCongBo, setNgayCongBo] = useState(null);
    const [soCongBao, setSoCongBao] = useState("");
    const [hanPhanDoi, setHanPhanDoi] = useState(null);
    const [laVanBangDienTu, setLaVanBangDienTu] = useState(true);
    const [fileVanBangDienTu, setFileVanBangDienTu] = useState("");
    const [maXacThucDienTu, setMaXacThucDienTu] = useState("");
    const [thongTinChuKySo, setThongTinChuKySo] = useState("");
    const [ngayGuiBangChoKH, setNgayGuiBangChoKH] = useState(null);
    const [soBang, setSoBang] = useState("");
    const [quyetDinhSo, setQuyetDinhSo] = useState("");
    const [ngayCapBang, setNgayCapBang] = useState(null);
    const [ngayHetHanBang, setNgayHetHanBang] = useState(null);

    const [trangThaiDon, setTrangThaiDon] = useState("");
    const [buocXuLy, setBuocXuLy] = useState("");
    const [idGUQ, setIdGUQ] = useState(null);
    const [taiLieuList, setTaiLieuList] = useState([]);
    const [vuViecList, setVuViecList] = useState([])
    const [giayUyQuyenGoc, setGiayUyQuyenGoc] = useState(true);
    const [maUyQuyen, setMaUyQuyen] = useState(null);
    const [brands, setBrands] = useState([]);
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
    const isFormValid =
        (maHoSoVuViec || "").trim() !== "" &&
        ((tenNhanHieu || "").trim() !== "") &&
        Array.isArray(maSPDVList) &&
        maSPDVList.length > 0;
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
        detailApplication();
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
            setHanNopBanGocGUQ((prev) => prev || han1Thang);
            setNgayHoanThanhHSTL_DuKien(han2Thang);
            if (coQuyenUuTien) {
                setHanNopBanGocUuTien((prev) => prev || calcHanNopBanGocUuTien(ngayNopDon));
            }
            if (!ngayHetHanBang && soBang) {
                setNgayHetHanBang(dayjs(ngayNopDon).add(10, "year").format("YYYY-MM-DD"));
            }
            setDaChonNgayNopDon(true);
            if (!soBang && trangThaiHoSoKH === "KHOI_TAO_TRA_CUU") {
                setTrangThaiHoSoKH("DA_NOP_DON");
                updateTrangThaiDon("Đã nộp đơn");
            }
        } else {
            setNgayHoanThanhHSTL_DuKien(null);
            if (!soBang) setNgayHetHanBang(null);
        }

        const baseExamDate = ngayHoanThanhHSTL || ngayNopDon;
        if (baseExamDate) {
            if (!ngayKQThamDinhND_DuKien) {
                const examMonths = yeuCauThamDinhNhanh ? 3 : 9;
                setNgayKQThamDinhND_DuKien(
                    dayjs(baseExamDate).add(examMonths, "month").format("YYYY-MM-DD")
                );
            }
            if (ngayHoanThanhHSTL && !soBang && (trangThaiHoSoKH === "KHOI_TAO_TRA_CUU" || trangThaiHoSoKH === "DA_NOP_DON")) {
                setTrangThaiHoSoKH("DANG_THAM_DINH");
                updateTrangThaiDon("Đang thẩm định");
            }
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
                data: { maDonDangKy }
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
                    setLoaiDauHieu(response.nhanHieu.loaiDauHieu || "KET_HOP");
                    setMauSacYeuCauBaoHo(response.nhanHieu.mauSacYeuCauBaoHo || "");
                    setMaPhanLoaiVienna(response.nhanHieu.maPhanLoaiVienna || "");
                    setPhienAm(response.nhanHieu.phienAm || "");
                    setDichNghia(response.nhanHieu.dichNghia || "");
                    setTuyenBoLoaiTruBaoHo(response.nhanHieu.tuyenBoLoaiTruBaoHo || "");
                }

                setTrangThaiDon(response.trangThaiDon);
                setTrangThaiHoSoKH(response.trangThaiHoSoKH || "KHOI_TAO_TRA_CUU");
                setBuocXuLy(response.buocXuLy);
                const spdvList = Array.isArray(response.maSPDVList) ? response.maSPDVList : [];
                setMaSPDVList(spdvList);
                if (Array.isArray(response.spdvDetails) && response.spdvDetails.length > 0) {
                    setSpdvDetails(response.spdvDetails);
                } else {
                    setSpdvDetails(
                        spdvList.map((maSPDV) => ({
                            maSPDV,
                            tenSPDV: maSPDV,
                            danhSachChiTiet: "",
                        }))
                    );
                }

                setGhiChu(response.ghiChu);
                setNgayNopDon(formatDate(response.ngayNopDon));
                setNgayHoanThanhHSTL_DuKien(formatDate(response.ngayHoanThanhHoSoTaiLieu_DuKien));
                setNgayHoanThanhHSTL(formatDate(response.ngayHoanThanhHoSoTaiLieu));
                setTrangThaiHoanThanhHSTL(response.trangThaiHoanThienHoSoTaiLieu);
                setTrangThaiBanGocGUQ(response.trangThaiBanGocGUQ || (response.giayUyQuyenGoc ? "DA_NOP_BAN_GOC" : "CHUA_NOP"));
                setHanNopBanGocGUQ(formatDate(response.hanNopBanGocGUQ));
                setNgayNopBanGocGUQ(formatDate(response.ngayNopBanGocGUQ));
                setHanNopBanGocUuTien(formatDate(response.hanNopBanGocUuTien));
                setDaNopBanGocUuTien(Boolean(response.daNopBanGocUuTien));

                // Sửa lỗi mapping BE dùng ngayKQThamDinh_DuKien & ngayKQThamDinh
                setNgayKQThamDinhND_DuKien(
                    formatDate(response.ngayKQThamDinh_DuKien ?? response.ngayKQThamDinhND_DuKien)
                );
                setNgayKQThamDinhND(
                    formatDate(response.ngayKQThamDinh ?? response.ngayKQThamDinhND)
                );
                setLichSuThamDinhND(response.lichSuThamDinh || []);
                setNgayKQThamDinhND_DK_SauKN(response.ngayKQThamDinh_DK_SauKN ?? response.ngayKQThamDinhND_DK_SauKN);
                setTrangThaiTraLoiKQThamDinhND(response.trangThaiTraLoiKQThamDinhND);

                setKenhNopDon(response.kenhNopDon || "QUOC_GIA");
                setSoDangKyQuocTe(response.soDangKyQuocTe || "");
                setDiaChiGiaoDichDaiDienKH(response.diaChiGiaoDichDaiDienKH || "");
                setYeuCauThamDinhNhanh(Boolean(response.yeuCauThamDinhNhanh));
                setLyDoThamDinhNhanh(response.lyDoThamDinhNhanh || "");
                setLePhiTronGoi(response.lePhiTronGoi ?? "");
                setCoQuyenUuTien(Boolean(response.coQuyenUuTien));
                setSoDonUuTien(response.soDonUuTien || "");
                setNgayUuTien(formatDate(response.ngayUuTien));
                setMaQuocGiaUuTien(response.maQuocGiaUuTien || "");

                setNgayGuiBangChoKH(formatDate(response.ngayGuiBangChoKhachHang));
                setSoBang(response.soBang);
                setQuyetDinhSo(response.quyetDinhSo);
                setNgayCapBang(formatDate(response.ngayCapBang));
                setNgayHetHanBang(formatDate(response.ngayHetHanBang));
                setNgayCongBo(formatDate(response.ngayCongBo));
                setSoCongBao(response.soCongBao || "");
                setHanPhanDoi(formatDate(response.hanPhanDoi));
                setLaVanBangDienTu(response.laVanBangDienTu !== undefined ? Boolean(response.laVanBangDienTu) : true);
                setFileVanBangDienTu(response.fileVanBangDienTu || "");
                setMaXacThucDienTu(response.maXacThucDienTu || "");
                setThongTinChuKySo(response.thongTinChuKySo || "");

                setTaiLieuList(response.taiLieuChuaNop_KH || []);
                setGiayUyQuyenGoc(response.giayUyQuyenGoc);
                setMaUyQuyen(response.maUyQuyen || null);
                setVuViecList(response.vuViec);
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
                    setNgayGhiNhanTD(response.donTach.ngayGhiNhanTachDon ? formatDate(response.donTach.ngayGhiNhanTachDon) : null);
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
        try {
            await callAPI({
                method: "put",
                endpoint: "/application_kh/edit",
                data: {
                    maHoSo: maHoSoVuViec,
                    idKhachHang: idKhachHang,
                    idDoiTac: idDoiTac,
                    clientsRef: clientsRef,
                    ngayTiepNhan: ngayTiepNhan,
                    ngayXuLy: ngayXuLy,
                    maNguoiXuLy1: nguoiXuLyChinh,
                    maNguoiXuLy2: nguoiXuLyPhu,
                    trangThaiVuViec: trangThaiVuViec,
                    ngayDongHS: ngayDongHS,
                    ngayRutHS: ngayRutHS,

                    maDonDangKy: maDonDangKy,
                    maHoSoVuViec: maHoSoVuViec,
                    soDon: soDon,
                    maNhanHieu: maNhanHieu,
                    maSPDVList: maSPDVList,
                    spdvDetails: spdvDetails,
                    ghiChu: ghiChu,
                    trangThaiDon: trangThaiDon,
                    trangThaiHoSoKH: trangThaiHoSoKH,
                    buocXuLy: buocXuLy,

                    ngayNopDon: ngayNopDon || null,
                    ngayHoanThanhHoSoTaiLieu_DuKien: ngayHoanThanhHSTL_DuKien || null,
                    ngayHoanThanhHoSoTaiLieu: ngayHoanThanhHSTL || null,
                    trangThaiHoanThienHoSoTaiLieu: trangThaiHoanThanhHSTL,
                    trangThaiBanGocGUQ: trangThaiBanGocGUQ,
                    hanNopBanGocGUQ: hanNopBanGocGUQ || null,
                    ngayNopBanGocGUQ: ngayNopBanGocGUQ || null,
                    hanNopBanGocUuTien: hanNopBanGocUuTien || null,
                    daNopBanGocUuTien: daNopBanGocUuTien,

                    ngayKQThamDinh_DuKien: ngayKQThamDinhND_DuKien || null,
                    ngayKQThamDinh: ngayKQThamDinhND || null,
                    ngayKQThamDinhND_DuKien: ngayKQThamDinhND_DuKien || null,
                    ngayKQThamDinhND: ngayKQThamDinhND || null,
                    lichSuThamDinh: lichSuThamDinhND,
                    ngayKQThamDinh_DK_SauKN: ngayKQThamDinhND_DK_SauKN,
                    ngayKQThamDinhND_DK_SauKN: ngayKQThamDinhND_DK_SauKN,
                    trangThaiTraLoiKQThamDinhND: trangThaiTraLoiKQThamDinhND,

                    kenhNopDon: kenhNopDon,
                    soDangKyQuocTe: kenhNopDon === "MADRID" ? (soDangKyQuocTe?.trim() || null) : null,
                    diaChiGiaoDichDaiDienKH: diaChiGiaoDichDaiDienKH?.trim() || null,
                    yeuCauThamDinhNhanh: yeuCauThamDinhNhanh,
                    lyDoThamDinhNhanh: yeuCauThamDinhNhanh ? (lyDoThamDinhNhanh?.trim() || null) : null,
                    lePhiTronGoi: lePhiTronGoi !== "" && lePhiTronGoi !== null ? Number(lePhiTronGoi) : null,
                    coQuyenUuTien: coQuyenUuTien,
                    soDonUuTien: coQuyenUuTien ? (soDonUuTien?.trim() || null) : null,
                    ngayUuTien: coQuyenUuTien ? (ngayUuTien || null) : null,
                    maQuocGiaUuTien: coQuyenUuTien ? (maQuocGiaUuTien || null) : null,

                    ngayGuiBangChoKhachHang: ngayGuiBangChoKH || null,
                    ngayCapBang: ngayCapBang || null,
                    ngayHetHanBang: ngayHetHanBang || null,
                    soBang: soBang,
                    quyetDinhSo: quyetDinhSo || "",
                    ngayCongBo: ngayCongBo || null,
                    soCongBao: soCongBao?.trim() || null,
                    hanPhanDoi: hanPhanDoi || null,
                    laVanBangDienTu: laVanBangDienTu,
                    fileVanBangDienTu: fileVanBangDienTu || null,
                    maXacThucDienTu: maXacThucDienTu?.trim() || null,
                    thongTinChuKySo: thongTinChuKySo?.trim() || null,

                    taiLieus: taiLieuList,
                    giayUyQuyenGoc: giayUyQuyenGoc,
                    maUyQuyen: maUyQuyen || null,
                    nhanHieu,
                    vuViecs: vuViecList,
                    idGUQ: idGUQ,
                    daiDienSHTT: daiDienSHTT,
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
    };

    return (
        <div className="p-1 bg-gray-100 flex items-start justify-center gap-4">
            <DonProgress_KH trangThaiHoSoKH={trangThaiHoSoKH} trangThaiDon={trangThaiDon} />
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
                <Spin spinning={loading} tip="Loading..." size="large">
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
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-gray-700 text-left">Danh mục hàng hóa / dịch vụ (Nice 1–45) <span className="text-red-500">*</span></label>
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
                                                    placeholder="Liệt kê cụ thể từng sản phẩm / dịch vụ..."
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
                                    maNhanHieuOld={maNhanHieu}
                                    setMaNhanHieuOld={setMaNhanHieu}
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
                                initialTaiLieus={taiLieuList}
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
                        <div className="col-span-2">
                            {loaiDon === 3 && (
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
                                ></FormTachDon>
                            )}
                        </div>
                        {/* )} */}
                    </div>
                </Spin>
                <div className="flex justify-center gap-4 mt-4">
                    <button onClick={() => navigate(-1)} className="bg-gray-300 hover:bg-gray-400 px-4 py-2 rounded-lg">Quay lại</button>
                    {Number(donGoc) !== 1 && (
                        <button onClick={handleSubmit} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg">Lưu thông tin</button>
                    )}
                </div>
                <div className="mt-4">
                    {/* <ExportWordButton
                        data={{
                            maHoSoVuViec: maHoSoVuViec,
                            soDon: soDon,
                            trangThaiDon: trangThaiDon,
                            ngayNopDon: ngayNopDon,
                            maNhanHieu: maNhanHieu,
                            ngayHoanThanhHSTL_DuKien: ngayHoanThanhHSTL_DuKien,
                            ngayHoanThanhHSTL: ngayHoanThanhHSTL,
                            ngayKQThamDinhHinhThuc_DuKien: ngayKQThamDinhHinhThuc_DuKien,
                            ngayKQThamDinhHinhThuc: ngayKQThamDinhHinhThuc,

                            ngayCongBo_DuKien: ngayCongBo_DuKien,
                            ngayCongBo: ngayCongBo,

                        }}
                        fileName={`ThongDonDangKy_${maDonDangKy}`}
                    /> */}
                </div>

            </div>
        </div>
    );
}

export default ApplicationEdit_KH;
