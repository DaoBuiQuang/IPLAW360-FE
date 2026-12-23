import React, { useState, useEffect, useRef } from "react";
import { Form, useLocation, useNavigate, useParams } from "react-router-dom";
import dayjs from 'dayjs';
import callAPI from "../../utils/api";
import Select from "react-select";
import DocumentSection from "../../components/UpdateDocument/DocumentSection";
import AnnouncementOfApplication from "../../components/TrademarkRegistrationProcess/AnnouncementOfApplication";
import FormalDetermination from "../../components/TrademarkRegistrationProcess/FormalDetermination";
import ReplyContentRating from "../../components/TrademarkRegistrationProcess/ReplyContentRating";
import DiphimaProcess from "../../components/TrademarkRegistrationProcess/DiphimaProcess";
import DegreeInformation from "../../components/TrademarkRegistrationProcess/DegreeInformation";
import ContentReview from "../../components/TrademarkRegistrationProcess/ContentReview";
import CompleteDocumentation from "../../components/TrademarkRegistrationProcess/CompleteDocumentation";
import TrademarkExtendedFieldsSection from "../../components/TrademarkRegistrationProcess/TrademarkExtendedFieldsSection";
import DonProgress from "../../components/commom/DonProgess.js";
import { DatePicker, Radio, Spin } from 'antd';
import 'dayjs/locale/vi';
import { showSuccess, showError } from "../../components/commom/Notification";
import BrandBasicForm from "../../components/BrandBasicForm";
import FormHoSo from "../../components/commom/FormHoSo.js";
import DSVuViec from "../../components/VuViecForm/DSVuViec.js";
import useVietnamTrademarkDeadlines from "../../utils/useVietnamTrademarkDeadlines";
import useVietnamTrademarkOutcomeDeadlines from "../../utils/useVietnamTrademarkOutcomeDeadlines";
import {
    buildClonedApplicationState,
} from "../../utils/applicationCloneHelper";
import {
    computeVietnamApplicationProgress,
    sanitizeExaminationHistory,
    validateExaminationHistory,
} from "../../utils/applicationProcessHelper";
function ApplicationAdd() {
    const navigate = useNavigate();
    const location = useLocation();
    const navState = location.state || {};
    const fromFlow = navState.fromFlow || null; // "SD" | "CQ" | null
    const isChiDinhNghiepVu = Boolean(navState.isChiDinhNghiepVu);

    const { id } = useParams();
    const [maHoSoVuViec, setMaHoSoVuViec] = useState("");
    const [loaiDon, setLoaiDon] = useState(1); // 1: Đơn gốc, 2: Đơn sửa đổi, 3: Đơn tách, 4: Đơn chuyển nhượng
    const [idKhachHang, setIdKhachHang] = useState(null);
    const [maKhachHang, setMaKhachHang] = useState("");
    const [idDoiTac, setIdDoiTac] = useState(null)
    const [maDoiTac, setMaDoiTac] = useState("");
    const [clientsRef, setClientsRef] = useState("");
    const [ngayTiepNhan, setNgayTiepNhan] = useState(null);
    const [ngayXuLy, setNgayXuLy] = useState(null);
    const [trangThaiVuViec, setTrangThaiVuViec] = useState(navState.defaultStatus || null);
    const [nhanSuVuViec, setNhanSuVuViec] = useState("");
    const [nguoiXuLyChinh, setNguoiXuLyChinh] = useState("");
    const [nguoiXuLyPhu, setNguoiXuLyPhu] = useState("");
    const [ngayDongHS, setNgayDongHS] = useState(null);
    const [ngayRutHS, setNgayRutHS] = useState(null);

    const isAddOnly = true
    const [soDon, setSoDon] = useState("")
    const [ngayNopDon, setNgayNopDon] = useState(null);
    const [maNhanHieuOld, setMaNhanHieuOld] = useState("");
    // const [maNhanHieu, setMaNhanHieu] = useState("");
    const [tenNhanHieu, setTenNhanHieu] = useState("");
    const [linkAnh, setLinkAnh] = useState("");
    const nhanHieu = {
        // maNhanHieu,
        tenNhanHieu,
        linkAnh,
    };
    const [maSPDVList, setMaSPDVList] = useState([]);
    const [ghiChu, setGhiChu] = useState("");
    const [expenseNotes, setExpenseNotes] = useState("");
    const [ngayHoanThanhHSTL_DuKien, setNgayHoanThanhHSTL_DuKien] = useState(null);
    const [ngayHoanThanhHSTL, setNgayHoanThanhHSTL] = useState(null);
    const [trangThaiHoanThanhHSTL, setTrangThaiHoanThanhHSTL] = useState("");

    const [ngayKQThamDinhHinhThuc_DuKien, setNgayKQThamDinhHinhThuc_DuKien] = useState(null);
    const [ngayKQThamDinhHinhThuc, setNgayKQThamDinhHinhThuc] = useState(null);
    const [lichSuThamDinhHT, setLichSuThamDinhHT] = useState([])
    const [ngayKQThamDinhHinhThuc_DK_SauKN, setNgayKQThamDinhHinhThuc_DK_SauKN] = useState(null)

    const [ngayCongBo_DuKien, setNgayCongBo_DuKien] = useState(null);
    const [ngayCongBo, setNgayCongBo] = useState(null);

    const [ngayKQThamDinhND_DuKien, setNgayKQThamDinhND_DuKien] = useState(null);
    useVietnamTrademarkDeadlines({
        filingDate: ngayNopDon,
        formalAcceptanceDate: ngayKQThamDinhHinhThuc,
        publicationDate: ngayCongBo,
        setPublicationDeadline: setNgayCongBo_DuKien,
        setContentReviewDeadline: setNgayKQThamDinhND_DuKien,
    });
    const [ngayKQThamDinhND, setNgayKQThamDinhND] = useState(null);
    const [lichSuThamDinhND, setLichSuThamDinhND] = useState([])
    const [ngayKQThamDinhND_DK_SauKN, setNgayKQThamDinhND_DK_SauKN] = useState(null)
    const [trangThaiTraLoiKQThamDinhND, setTrangThaiTraLoiKQThamDinhND] = useState(null)

    const [ngayTraLoiKQThamDinhND_DuKien, setNgayTraLoiKQThamDinhND_DuKien] = useState(null);
    const [ngayTraLoiKQThamDinhND, setNgayTraLoiKQThamDinhND] = useState(null);

    const [ngayThongBaoCapBang, setNgayThongBaoCapBang] = useState(null);
    const [trangThaiCapBang, setTrangThaiCapBang] = useState(null);
    const [hanNopYKien, setHanNopYKien] = useState(null);
    const [ngayNopYKien, setNgayNopYKien] = useState(null);
    const [ngayNhanKQYKien, setNgayNhanKQYKien] = useState(null);
    const [ketQuaYKien, setKetQuaYKien] = useState(null);
    const [hanNopPhiCapBang, setHanNopPhiCapBang] = useState(null);

    const responseMonths = useVietnamTrademarkOutcomeDeadlines({
        filingDate: ngayNopDon,
        contentResultDate: ngayKQThamDinhND,
        grantNoticeDate: ngayThongBaoCapBang,
        grantAccepted: trangThaiCapBang,
        opinionResultDate: ngayNhanKQYKien,
        opinionAccepted: ketQuaYKien,
        setResponseDeadline: setNgayTraLoiKQThamDinhND_DuKien,
        setFeeDeadline: setHanNopPhiCapBang,
        setOpinionDeadline: setHanNopYKien,
    });

    const [ngayNopPhiCapBang, setNgayNopPhiCapBang] = useState(null);
    const [ngayNhanBang, setNgayNhanBang] = useState(null);
    const [ngayGuiBangChoKH, setNgayGuiBangChoKH] = useState(null);
    const [soBang, setSoBang] = useState("");
    const [quyetDinhSo, setQuyetDinhSo] = useState("");
    const [ngayCapBang, setNgayCapBang] = useState(null);
    const [ngayHetHanBang, setNgayHetHanBang] = useState(null);

    const [trangThaiDon, setTrangThaiDon] = useState("Nộp đơn");
    const [buocXuLy, setBuocXuLy] = useState("");

    const [taiLieuList, setTaiLieuList] = useState([]);
    const [vuViecList, setVuViecList] = useState([])
    const [giayUyQuyenGoc, setGiayUyQuyenGoc] = useState(true);
    const [maUyQuyen, setMaUyQuyen] = useState(null);
    const [brands, setBrands] = useState([]);
    const [productAndService, setProductAndService] = useState([]);
    const [idSoBangOld, setIdSoBangOld] = useState(null);
    const [idGUQ, setIdGUQ] = useState(null);
    const [daiDienSHTT, setDaiDienSHTT] = useState("Công ty tư vấn SHTT IPAC");
    const [idDaiDienSHTT, setIdDaiDienSHTT] = useState(null);
    const [maHoSoTTHC, setMaHoSoTTHC] = useState("");
    const [maThamChieuToKhai, setMaThamChieuToKhai] = useState("");
    const [kenhNopDon, setKenhNopDon] = useState("QUOC_GIA");
    const [soDangKyQuocTe, setSoDangKyQuocTe] = useState("");
    const [loaiNhanHieu, setLoaiNhanHieu] = useState("THONG_THUONG");
    const [loaiDauHieu, setLoaiDauHieu] = useState("");
    const [mauSacYeuCauBaoHo, setMauSacYeuCauBaoHo] = useState("");
    const [moTaNhanHieu, setMoTaNhanHieu] = useState("");
    const [tuyenBoLoaiTruBaoHo, setTuyenBoLoaiTruBaoHo] = useState("");
    const [phienAm, setPhienAm] = useState("");
    const [dichNghia, setDichNghia] = useState("");
    const [maPhanLoaiVienna, setMaPhanLoaiVienna] = useState("");
    const [laNhanHinhThuanTuy, setLaNhanHinhThuanTuy] = useState(false);
    const [phanChuNhanHieu, setPhanChuNhanHieu] = useState("");
    const [tongLePhiToKhai, setTongLePhiToKhai] = useState("");
    const [ngayKyToKhai, setNgayKyToKhai] = useState(null);
    const [trangThaiBanGocGUQ, setTrangThaiBanGocGUQ] = useState("BAN_GOC_KEM_THEO");
    const [hanNopBanGocGUQ, setHanNopBanGocGUQ] = useState(null);
    const [ngayNopBanGocGUQ, setNgayNopBanGocGUQ] = useState(null);
    const [soQuyetDinhChapNhanHopLe, setSoQuyetDinhChapNhanHopLe] = useState("");
    const [soCongBaoDon, setSoCongBaoDon] = useState("");
    const [soThongBaoCapBang, setSoThongBaoCapBang] = useState("");
    const [spdvDetails, setSpdvDetails] = useState([]);
    const [dongChuDon, setDongChuDon] = useState([]);
    const [quyenUuTiens, setQuyenUuTiens] = useState([]);
    const [chiTietPhis, setChiTietPhis] = useState([]);
    const [laDonTiepNhan, setLaDonTiepNhan] = useState(Boolean(navState.autoTiepNhan));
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
        (tenNhanHieu || "").trim() !== "" ||
        String(maNhanHieuOld || "").trim() !== "" ||
        (laNhanHinhThuanTuy && Boolean(linkAnh));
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
    const [daChonNgayCongBoDon, setDaChonNgayCongBoDon] = useState(false);
    const [daChonNgayThamDinhNoiDung, setDaChonNgayThamDinhNoiDung] = useState(false);
    const [daChonNgayTraLoiThamDinhNoiDung, setDaChonNgayTraLoiThamDinhNoiDung] = useState(false)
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
        const prev = prevIdKhachHangRef.current;
        prevIdKhachHangRef.current = idKhachHang;
        if (prev !== null && prev !== undefined && String(prev) !== String(idKhachHang || "")) {
            setIdGUQ(null);
            setMaUyQuyen(null);
            setGiayUyQuyenGoc(true);
        }
    }, [idKhachHang]);

    const applyClonedState = (
        source,
        { keepClientsRef = false, keepFilingDate = false, keepBrandImage = true, clonedCount = 0 } = {}
    ) => {
        const cloned = buildClonedApplicationState(source, {
            keepClientsRef,
            keepFilingDate,
            keepBrandImage,
        });

        prevIdKhachHangRef.current = cloned.idKhachHang;
        setLoaiDon(cloned.loaiDon);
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
        setMaNhanHieuOld(cloned.maNhanHieuOld);
        setTenNhanHieu(cloned.tenNhanHieu);
        setLinkAnh(cloned.linkAnh);
        setClonedSourceBrand(cloned.sourceBrandSnapshot || null);
        setTaiLieuList(cloned.taiLieuList);

        setMaHoSoVuViec(cloned.maHoSoVuViec);
        setSoDon(cloned.soDon);
        setMaSPDVList(cloned.maSPDVList);
        setNgayDongHS(null);
        setNgayRutHS(null);
        setExpenseNotes("");

        // Reset tiến trình sau nộp đơn
        setDaChonNgayNopDon(Boolean(cloned.ngayNopDon));
        setDaChonNgayHoanThanhHSTL(Boolean(cloned.ngayNopDon));
        setDaChonNgayCongBoDon(false);
        setDaChonNgayThamDinhNoiDung(false);
        setDaChonNgayTraLoiThamDinhNoiDung(false);
        setDaChonHoanTatThuTucNhapBang(false);

        setNgayHoanThanhHSTL(null);
        setTrangThaiHoanThanhHSTL("");
        setNgayKQThamDinhHinhThuc(null);
        setLichSuThamDinhHT([]);
        setNgayKQThamDinhHinhThuc_DK_SauKN(null);
        setNgayCongBo_DuKien(null);
        setNgayCongBo(null);
        setNgayKQThamDinhND_DuKien(null);
        setNgayKQThamDinhND(null);
        setLichSuThamDinhND([]);
        setNgayKQThamDinhND_DK_SauKN(null);
        setTrangThaiTraLoiKQThamDinhND(null);
        setNgayTraLoiKQThamDinhND_DuKien(null);
        setNgayTraLoiKQThamDinhND(null);
        setNgayThongBaoCapBang(null);
        setTrangThaiCapBang(null);
        setHanNopYKien(null);
        setNgayNopYKien(null);
        setNgayNhanKQYKien(null);
        setKetQuaYKien(null);
        setHanNopPhiCapBang(null);
        setNgayNopPhiCapBang(null);
        setNgayNhanBang(null);
        setNgayGuiBangChoKH(null);
        setSoBang("");
        setQuyetDinhSo("");
        setNgayCapBang(null);
        setNgayHetHanBang(null);
        setIdSoBangOld(null);
        setVuViecList([]);
        setBuocXuLy("");
        setErrors({});
        updateTrangThaiDon(cloned.trangThaiDon);

        setCloneInfo({
            ...cloned.cloneMeta,
            clonedCount,
        });

        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    useEffect(() => {
        fetchBrands();
        fetchItems();
    }, []);

    useEffect(() => {
        const cloneId = navState.cloneFromMaDonDangKy;
        if (!cloneId) return;

        let cancelled = false;
        const loadSourceApplication = async () => {
            setLoadingClone(true);
            try {
                const detail = await callAPI({
                    method: "post",
                    endpoint: "application/detail",
                    data: { maDonDangKy: cloneId },
                });
                if (!cancelled && detail) {
                    applyClonedState(detail, {
                        keepClientsRef: false,
                        keepFilingDate: false,
                        keepBrandImage: true,
                        clonedCount: 0,
                    });
                }
            } catch (error) {
                if (!cancelled) {
                    console.error("Lỗi khi tải thông tin đơn nguồn để sao chép:", error);
                    showError("Thất bại!", "Không thể tải thông tin đơn nguồn để sao chép.", error);
                }
            } finally {
                if (!cancelled) {
                    setLoadingClone(false);
                }
            }
        };

        loadSourceApplication();
        return () => {
            cancelled = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [navState.cloneFromMaDonDangKy]);
    const trangThaiDonRef = useRef();

    const updateTrangThaiDon = (trangThaiMoi) => {
        if (trangThaiDonRef.current !== trangThaiMoi) {
            setTrangThaiDon(trangThaiMoi);
            trangThaiDonRef.current = trangThaiMoi;
        }
    };

    useEffect(() => {
        if (soBang) {
            setDaChonNgayNopDon(true);
            setDaChonNgayHoanThanhHSTL(true);
            setDaChonNgayCongBoDon(true);
            setDaChonNgayThamDinhNoiDung(true);
            setDaChonNgayTraLoiThamDinhNoiDung(true);
            setDaChonHoanTatThuTucNhapBang(true);
        }
        if (ngayNopDon) {
            const duKien = dayjs(ngayNopDon).add(1, 'month').format('YYYY-MM-DD');
            setNgayHoanThanhHSTL_DuKien(duKien);
            setNgayKQThamDinhHinhThuc_DuKien(duKien);
            // 👉 Chỉ set ngày hết hạn nếu chưa có
            if (!ngayHetHanBang && soBang) {
                const hetHanBang = dayjs(ngayNopDon).add(10, 'year').format('YYYY-MM-DD');
                setNgayHetHanBang(hetHanBang);
            }

            setDaChonNgayNopDon(true);
            setDaChonNgayHoanThanhHSTL(true);
        } else {
            setNgayHoanThanhHSTL_DuKien(null);
            setNgayKQThamDinhHinhThuc_DuKien(null);
            setNgayHetHanBang(null);
        }

        if (ngayCongBo) {
            setDaChonNgayCongBoDon(true);
        }

        if (ngayKQThamDinhND) {
            setDaChonNgayThamDinhNoiDung(true);
        }

        if (
            ngayTraLoiKQThamDinhND ||
            (trangThaiTraLoiKQThamDinhND === false && daChonNgayThamDinhNoiDung) || ngayThongBaoCapBang
        ) {
            setDaChonNgayTraLoiThamDinhNoiDung(true);
        }

        if (ngayNhanBang) {
            setDaChonHoanTatThuTucNhapBang(true);
        }

        const { trangThaiDon: nextTrangThaiDon, buocXuLy: nextBuocXuLy } = computeVietnamApplicationProgress({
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
            lichSuThamDinhHT,
            lichSuThamDinhND,
        });
        updateTrangThaiDon(nextTrangThaiDon);
        setBuocXuLy(nextBuocXuLy);

    }, [
        soBang,
        ngayNopDon,
        ngayHoanThanhHSTL,
        ngayKQThamDinhHinhThuc,
        ngayCongBo,
        ngayKQThamDinhND,
        ngayTraLoiKQThamDinhND,
        trangThaiTraLoiKQThamDinhND,
        ngayNhanKQYKien,
        ngayThongBaoCapBang,
        ngayNhanBang,
        ngayGuiBangChoKH,
        ngayHoanThanhHSTL_DuKien,
        ngayKQThamDinhHinhThuc_DuKien,
        ngayCongBo_DuKien,
        ngayKQThamDinhND_DuKien,
        ngayTraLoiKQThamDinhND_DuKien,
        hanNopPhiCapBang,
        daChonNgayThamDinhNoiDung,
        trangThaiCapBang,
        lichSuThamDinhHT,
        lichSuThamDinhND,
    ]);

    const formatOptions = (data, valueKey, labelKey) => {
        return data.map(item => ({
            value: item[valueKey],
            label: item[labelKey]
        }));
    };

    const handleApplication = async (cloneAfterSave = false) => {
        if (
            !laDonTiepNhan &&
            giayUyQuyenGoc === false &&
            trangThaiBanGocGUQ !== "BAN_SAO_NOP_GOC_SAU" &&
            !(maUyQuyen || "").trim()
        ) {
            showError(
                "Thiếu thông tin!",
                "Vui lòng nhập số đơn có giấy ủy quyền gốc khi sử dụng bản sao giấy ủy quyền."
            );
            return;
        }

        const htValidationErr = validateExaminationHistory(lichSuThamDinhHT, "từ chối thẩm định hình thức");
        if (htValidationErr) {
            showError("Thiếu thông tin!", htValidationErr);
            return;
        }
        const ndValidationErr = validateExaminationHistory(lichSuThamDinhND, "từ chối thẩm định nội dung");
        if (ndValidationErr) {
            showError("Thiếu thông tin!", ndValidationErr);
            return;
        }

        const isReusingExistingOnly =
            Boolean(maNhanHieuOld) &&
            !(tenNhanHieu || "").trim() &&
            !linkAnh &&
            !laNhanHinhThuanTuy;

        setSubmitting(true);
        try {
            const response = await callAPI({
                method: "post",
                endpoint: "/application/add",
                data: {
                    laDonTiepNhan: laDonTiepNhan,
                    laDonChiDinhNghiepVu: isChiDinhNghiepVu,
                    maHoSo: maHoSoVuViec?.trim() || null,
                    loaiDon: loaiDon,
                    idKhachHang: idKhachHang || null,
                    idDoiTac: idDoiTac,
                    clientsRef: clientsRef,
                    ngayTiepNhan: ngayTiepNhan,
                    ngayXuLy: ngayXuLy,
                    trangThaiVuViec: trangThaiVuViec,
                    ngayDongHS: ngayDongHS,
                    ngayRutHS: ngayRutHS,

                    soDon: soDon?.trim() || "",
                    maNhanHieu: maNhanHieuOld || null,
                    maSPDVList: maSPDVList,
                    trangThaiDon: trangThaiDon,
                    buocXuLy: buocXuLy,
                    ghiChu: ghiChu,
                    ngayNopDon: ngayNopDon,
                    ngayHoanThanhHoSoTaiLieu_DuKien: ngayHoanThanhHSTL_DuKien,
                    ngayHoanThanhHoSoTaiLieu: ngayHoanThanhHSTL,
                    trangThaiHoanThienHoSoTaiLieu: trangThaiHoanThanhHSTL,
                    ngayKQThamDinhHinhThuc_DuKien: ngayKQThamDinhHinhThuc_DuKien,
                    ngayKQThamDinhHinhThuc: ngayKQThamDinhHinhThuc,
                    lichSuThamDinhHT: sanitizeExaminationHistory(lichSuThamDinhHT, "HinhThuc"),
                    ngayKQThamDinhHinhThuc_DK_SauKN: ngayKQThamDinhHinhThuc_DK_SauKN,
                    ngayCongBoDonDuKien: ngayCongBo_DuKien,
                    ngayCongBoDon: ngayCongBo,
                    ngayKQThamDinhND_DuKien: ngayKQThamDinhND_DuKien,
                    ngayKQThamDinhND: ngayKQThamDinhND,
                    lichSuThamDinhND: sanitizeExaminationHistory(lichSuThamDinhND, "NoiDung"),
                    ngayKQThamDinhND_DK_SauKN: ngayKQThamDinhND_DK_SauKN,
                    trangThaiTraLoiKQThamDinhND: trangThaiTraLoiKQThamDinhND,
                    ngayTraLoiKQThamDinhND_DuKien: ngayTraLoiKQThamDinhND_DuKien,
                    ngayTraLoiKQThamDinhND: ngayTraLoiKQThamDinhND,
                    ngayThongBaoCapBang: ngayThongBaoCapBang,
                    trangThaiDYTBCapBang: trangThaiCapBang ?? null,
                    ngayNopYKien: ngayNopYKien || null,
                    ngayNhanKQYKien: ngayNhanKQYKien || null,
                    ketQuaYKien: ketQuaYKien ?? null,
                    hanNopPhiCapBang: hanNopPhiCapBang || null,

                    ngayNopPhiCapBang: ngayNopPhiCapBang,
                    ngayNhanBang: ngayNhanBang,
                    ngayGuiBangChoKhachHang: ngayGuiBangChoKH,
                    ngayCapBang: ngayCapBang,
                    ngayHetHanBang: ngayHetHanBang,
                    soBang: soBang,
                    quyetDinhSo: quyetDinhSo,
                    taiLieus: taiLieuList,
                    giayUyQuyenGoc: giayUyQuyenGoc,
                    maUyQuyen: maUyQuyen || null,
                    trangThaiBanGocGUQ: trangThaiBanGocGUQ || null,
                    hanNopBanGocGUQ: hanNopBanGocGUQ || null,
                    ngayNopBanGocGUQ: ngayNopBanGocGUQ || null,
                    ...(isReusingExistingOnly
                        ? {}
                        : {
                              nhanHieu: {
                                  ...nhanHieu,
                                  laNhanHinhThuanTuy,
                                  phanChuNhanHieu: phanChuNhanHieu || null,
                                  moTa: moTaNhanHieu || null,
                              },
                          }),
                    vuViecs: vuViecList,
                    idSoBangOld: idSoBangOld,
                    idGUQ: idGUQ,
                    idDaiDienSHTT: idDaiDienSHTT || null,
                    daiDienSHTT: daiDienSHTT,
                    maHoSoTTHC: maHoSoTTHC || null,
                    maThamChieuToKhai: maThamChieuToKhai || null,
                    kenhNopDon: kenhNopDon || "QUOC_GIA",
                    soDangKyQuocTe: soDangKyQuocTe || null,
                    loaiNhanHieu: loaiNhanHieu || "THONG_THUONG",
                    loaiDauHieu: loaiDauHieu || null,
                    mauSacYeuCauBaoHo: mauSacYeuCauBaoHo || null,
                    moTaNhanHieu: moTaNhanHieu || null,
                    tuyenBoLoaiTruBaoHo: tuyenBoLoaiTruBaoHo || null,
                    phienAm: phienAm || null,
                    dichNghia: dichNghia || null,
                    maPhanLoaiVienna: maPhanLoaiVienna || null,
                    coQuyenUuTien: quyenUuTiens.length > 0,
                    tongLePhiToKhai: tongLePhiToKhai !== "" && tongLePhiToKhai !== null ? Number(tongLePhiToKhai) : null,
                    ngayKyToKhai: ngayKyToKhai || null,
                    soQuyetDinhChapNhanHopLe: soQuyetDinhChapNhanHopLe || null,
                    soCongBaoDon: soCongBaoDon || null,
                    soThongBaoCapBang: soThongBaoCapBang || null,
                    spdvDetails,
                    dongChuDon: dongChuDon.length > 0 ? dongChuDon : undefined,
                    quyenUuTiens,
                    chiTietPhis,
                    expense_notes: expenseNotes,
                    maNguoiXuLy1: nguoiXuLyChinh,
                    maNguoiXuLy2: nguoiXuLyPhu,
                },
            });
            const createdDon = response?.don || response?.data || {};
            const createdMaDon = createdDon?.maDonDangKy || response?.maDonDangKy;

            if (cloneAfterSave && !fromFlow) {
                const savedCode = createdDon.maHoSoVuViec || maHoSoVuViec;
                await showSuccess(
                    "Thành công!",
                    `Đã lưu đơn ${savedCode || ""}! Đã sẵn sàng nhập đơn sao chép tiếp theo.`
                );
                const snapshot = {
                    idKhachHang,
                    idDoiTac,
                    loaiDon,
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
                    maHoSoVuViec: savedCode,
                    soDon: createdDon.soDon || soDon,
                    maSPDVList,
                    maNhanHieu: createdDon.maNhanHieu || maNhanHieuOld || null,
                    nhanHieu: {
                        maNhanHieu: createdDon.maNhanHieu || maNhanHieuOld || null,
                        tenNhanHieu,
                        linkAnh,
                    },
                    taiLieuList,
                };
                applyClonedState(snapshot, {
                    keepClientsRef: keepClientsRefOnClone,
                    keepFilingDate: keepFilingDateOnClone,
                    keepBrandImage: keepBrandImageOnClone,
                    clonedCount: (cloneInfo?.clonedCount || 0) + 1,
                });
                return;
            }

            await showSuccess("Thành công!", "Thêm đơn đăng ký nhãn hiệu thành công!");
            if (fromFlow === "SD" && createdMaDon) {
                navigate(`/application_sd_nh_vn_add/${createdMaDon}`, {
                    replace: true,
                    state: { khongCoDonGocIPAC: isChiDinhNghiepVu },
                });
            } else if (fromFlow === "CQ" && createdMaDon) {
                navigate(`/application_cq_nh_vn_add/${createdMaDon}`, {
                    replace: true,
                    state: { khongCoDonGocIPAC: isChiDinhNghiepVu },
                });
            } else {
                navigate(-1);
            }
        } catch (error) {
            showError("Thất bại!", "Đã xảy ra lỗi.", error);
            console.error("Lỗi khi thêm đơn đăng ký!", error);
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

    const handleVuViecChange = (list) => {
        setVuViecList(list);
    }
    return (
        <div className="p-1 bg-gray-100 flex  items-center justify-center space-y-4">
            <DonProgress trangThaiDon={trangThaiDon} />
            <div className="bg-white p-4 rounded-lg shadow-md w-full max-w-4xl">
                <Spin spinning={loadingClone || submitting} tip="Đang xử lý..." size="large">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-semibold text-gray-700 uppercase">
                        📌 Thêm đơn đăng ký nhãn hiệu mới Việt Nam
                    </h2>
                    <img
                        src="https://upload.wikimedia.org/wikipedia/commons/2/21/Flag_of_Vietnam.svg"
                        alt="Cờ Việt Nam"
                        className="w-20 h-15"
                    />
                </div>
                {cloneInfo && (
                    <div className="mb-4 px-4 py-3 rounded-lg border border-teal-300 bg-teal-50 text-left text-sm text-teal-900 space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                            <div>
                                <p className="font-semibold">
                                    Đang tạo đơn sao chép từ hồ sơ{" "}
                                    <span className="font-mono">{cloneInfo.sourceMaHoSo || "(vừa lưu)"}</span>
                                    {" "}(Số đơn nguồn:{" "}
                                    <span className="font-mono">{cloneInfo.sourceSoDon || "chưa có"}</span>)
                                    {cloneInfo.clonedCount > 0 && (
                                        <span className="ml-2 text-xs font-normal text-teal-700">
                                            (Đã lưu {cloneInfo.clonedCount} đơn trong lượt này)
                                        </span>
                                    )}
                                </p>
                                <p className="text-xs text-teal-800 mt-0.5">
                                    Giấy ủy quyền đã tự chuyển sang <strong>bản sao</strong> trỏ về số đơn{" "}
                                    <span className="font-mono font-semibold">
                                        {cloneInfo.originalPoaSoDon || "chưa điền"}
                                    </span>{" "}
                                    — vui lòng nhập <strong>Mã hồ sơ vụ việc</strong>, <strong>Số đơn</strong>,{" "}
                                    <strong>Ngày nộp đơn</strong> và kiểm tra <strong>Nhóm SP/DV</strong>.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setCloneInfo(null)}
                                className="text-xs text-teal-700 hover:text-teal-900 underline shrink-0"
                            >
                                Ẩn thông báo
                            </button>
                        </div>
                        {(cloneInfo.missingOriginalSoDon || (!giayUyQuyenGoc && !(maUyQuyen || "").trim())) && (
                            <p className="text-xs text-amber-800 bg-amber-100 border border-amber-300 rounded px-2 py-1">
                                ⚠️ Đơn nguồn chưa có số đơn gốc để làm bản sao GUQ. Vui lòng nhập{" "}
                                <strong>Số đơn có giấy ủy quyền gốc</strong> ở mục Danh sách tài liệu trước khi lưu.
                            </p>
                        )}
                    </div>
                )}
                <div className="mb-4 px-3 py-2 rounded-lg border border-teal-200 bg-teal-50/60 flex items-center gap-2.5">
                    <input
                        id="laDonTiepNhan"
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
                        htmlFor="laDonTiepNhan"
                        className={`${isChiDinhNghiepVu ? "cursor-not-allowed" : "cursor-pointer"} font-semibold text-gray-800 select-none`}
                    >
                        {isChiDinhNghiepVu ? "Đơn được chỉ định nghiệp vụ cho IPAC" : "Đơn chuyển đại diện cho IPAC"}
                    </label>
                </div>
                <FormHoSo
                    laDonTiepNhan={laDonTiepNhan}
                    soDon={soDon}
                    setSoDon={setSoDon}
                    loaiDon={loaiDon}
                    setLoaiDon={setLoaiDon}
                    ngayNopDon={ngayNopDon}
                    setNgayNopDon={setNgayNopDon}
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
                    daiDienSHTT={daiDienSHTT}
                    setDaiDienSHTT={setDaiDienSHTT}
                    expenseNotes={expenseNotes}
                    setExpenseNotes={setExpenseNotes}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 mt-4">
                    <div className="col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-gray-700 text-left">Tình trạng đơn</label>
                            <input
                                type="text"
                                value={trangThaiDon}
                                disabled
                                onChange={(e) => setTrangThaiDon(e.target.value)}
                                className="w-full p-2 mt-1 border rounded-lg text-input h-10 bg-gray-200"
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
                                {/* <div>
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
                                </div> */}

                                <div>
                                    <label className="block text-gray-700 text-left">Danh sách sản phẩm dịch vụ {!laDonTiepNhan && <span className="text-red-500">*</span>}</label>
                                    <Select
                                        options={formatOptions(productAndService, "maSPDV", "tenSPDV")}
                                        value={
                                            maSPDVList && maSPDVList.length > 0
                                                ? formatOptions(productAndService, "maSPDV", "tenSPDV").filter(opt => maSPDVList.includes(opt.value))
                                                : []
                                        }
                                        onChange={(selectedOptions) => {
                                            const selectedValues = selectedOptions ? selectedOptions.map(opt => opt.value) : [];
                                            setMaSPDVList(selectedValues);
                                            validateField("maSPDVList", selectedValues);
                                        }}
                                        placeholder="Chọn mã nhãn hiệu"
                                        className="w-full mt-1 rounded-lg text-left"
                                        isClearable
                                        isMulti
                                    />
                                    {errors.maSPDVList && (
                                        <p className="text-red-500 text-xs mt-1 text-left">{errors.maSPDVList}</p>
                                    )}
                                </div>
                            </div>

                            {/* Cột phải: Ghi chú */}
                            <div>
                                <label className="block  text-left">Ghi chú</label>
                                <textarea
                                    value={ghiChu}
                                    placeholder="Nhập ghi chú"
                                    onChange={(e) => setGhiChu(e.target.value)}
                                    className="w-full p-2 mt-1 border rounded-lg  min-h-[120px] resize-none"
                                />
                            </div>
                        </div>
                        <div className="col-span-2">
                            <BrandBasicForm
                                maNhanHieuOld={maNhanHieuOld}
                                setMaNhanHieuOld={setMaNhanHieuOld}
                                tenNhanHieu={tenNhanHieu}
                                setTenNhanHieu={setTenNhanHieu}
                                linkAnh={linkAnh}
                                setLinkAnh={setLinkAnh}
                                errors={errors}
                                setErrors={setErrors}
                                validateField={validateField}
                                brands={brands}
                                laDonTiepNhan={laDonTiepNhan}
                                originalBrandSnapshot={clonedSourceBrand}
                            />
                        </div>
                        <TrademarkExtendedFieldsSection
                            maHoSoTTHC={maHoSoTTHC}
                            setMaHoSoTTHC={setMaHoSoTTHC}
                            maThamChieuToKhai={maThamChieuToKhai}
                            setMaThamChieuToKhai={setMaThamChieuToKhai}
                            kenhNopDon={kenhNopDon}
                            setKenhNopDon={setKenhNopDon}
                            soDangKyQuocTe={soDangKyQuocTe}
                            setSoDangKyQuocTe={setSoDangKyQuocTe}
                            loaiNhanHieu={loaiNhanHieu}
                            setLoaiNhanHieu={setLoaiNhanHieu}
                            loaiDauHieu={loaiDauHieu}
                            setLoaiDauHieu={setLoaiDauHieu}
                            mauSacYeuCauBaoHo={mauSacYeuCauBaoHo}
                            setMauSacYeuCauBaoHo={setMauSacYeuCauBaoHo}
                            moTaNhanHieu={moTaNhanHieu}
                            setMoTaNhanHieu={setMoTaNhanHieu}
                            tuyenBoLoaiTruBaoHo={tuyenBoLoaiTruBaoHo}
                            setTuyenBoLoaiTruBaoHo={setTuyenBoLoaiTruBaoHo}
                            phienAm={phienAm}
                            setPhienAm={setPhienAm}
                            dichNghia={dichNghia}
                            setDichNghia={setDichNghia}
                            maPhanLoaiVienna={maPhanLoaiVienna}
                            setMaPhanLoaiVienna={setMaPhanLoaiVienna}
                            laNhanHinhThuanTuy={laNhanHinhThuanTuy}
                            setLaNhanHinhThuanTuy={setLaNhanHinhThuanTuy}
                            phanChuNhanHieu={phanChuNhanHieu}
                            setPhanChuNhanHieu={setPhanChuNhanHieu}
                            tongLePhiToKhai={tongLePhiToKhai}
                            setTongLePhiToKhai={setTongLePhiToKhai}
                            ngayKyToKhai={ngayKyToKhai}
                            setNgayKyToKhai={setNgayKyToKhai}
                            idDaiDienSHTT={idDaiDienSHTT}
                            setIdDaiDienSHTT={setIdDaiDienSHTT}
                            daiDienSHTT={daiDienSHTT}
                            setDaiDienSHTT={setDaiDienSHTT}
                            dongChuDon={dongChuDon}
                            setDongChuDon={setDongChuDon}
                            maSPDVList={maSPDVList}
                            spdvDetails={spdvDetails}
                            setSpdvDetails={setSpdvDetails}
                            quyenUuTiens={quyenUuTiens}
                            setQuyenUuTiens={setQuyenUuTiens}
                            chiTietPhis={chiTietPhis}
                            setChiTietPhis={setChiTietPhis}
                        />
                    </div>

                    {daChonNgayNopDon && (
                        <div className="col-span-2">
                            <CompleteDocumentation
                                ngayHoanThanhHSTL_DuKien={ngayHoanThanhHSTL_DuKien}
                                setNgayHoanThanhHSTL_DuKien={setNgayHoanThanhHSTL_DuKien}
                                ngayHoanThanhHSTL={ngayHoanThanhHSTL}
                                setNgayHoanThanhHSTL={setNgayHoanThanhHSTL}
                                trangThaiHoanThanhHSTL={trangThaiHoanThanhHSTL}
                                setTrangThaiHoanThanhHSTL={setTrangThaiHoanThanhHSTL}
                                formatOptions={formatOptions}
                            />
                        </div>
                    )}
                    {(daChonNgayNopDon || giayUyQuyenGoc === false) && (
                        <div className="col-span-2">
                            <DocumentSection
                                initialTaiLieus={taiLieuList.length > 0 ? taiLieuList : undefined}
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
                                trangThaiBanGocGUQ={trangThaiBanGocGUQ}
                                setTrangThaiBanGocGUQ={setTrangThaiBanGocGUQ}
                                hanNopBanGocGUQ={hanNopBanGocGUQ}
                                setHanNopBanGocGUQ={setHanNopBanGocGUQ}
                                ngayNopBanGocGUQ={ngayNopBanGocGUQ}
                                setNgayNopBanGocGUQ={setNgayNopBanGocGUQ}
                                ngayNopDon={ngayNopDon}
                            />
                        </div>
                    )}
                    {daChonNgayHoanThanhHSTL && (
                        <div className="col-span-2">
                            <FormalDetermination
                                ngayKQThamDinhHinhThuc_DuKien={ngayKQThamDinhHinhThuc_DuKien}
                                setNgayKQThamDinhHinhThuc_DuKien={setNgayKQThamDinhHinhThuc_DuKien}
                                ngayKQThamDinhHinhThuc={ngayKQThamDinhHinhThuc}
                                setNgayKQThamDinhHinhThuc={setNgayKQThamDinhHinhThuc}
                                lichSuThamDinhHT={lichSuThamDinhHT}
                                setLichSuThamDinhHT={setLichSuThamDinhHT}
                                ngayKQThamDinhHinhThuc_DK_SauKN={ngayKQThamDinhHinhThuc_DK_SauKN}
                                setNgayKQThamDinhHinhThuc_DK_SauKN={setNgayKQThamDinhHinhThuc_DK_SauKN}
                                soQuyetDinhChapNhanHopLe={soQuyetDinhChapNhanHopLe}
                                setSoQuyetDinhChapNhanHopLe={setSoQuyetDinhChapNhanHopLe}
                                buocXuLy={buocXuLy}
                                setBuocXuLy={setBuocXuLy}
                                manageBuocXuLyExternally={true}
                            />
                        </div>
                    )}
                    {(ngayKQThamDinhHinhThuc || ngayCongBo) && (
                        <div className="col-span-2">
                            <AnnouncementOfApplication
                                ngayCongBo_DuKien={ngayCongBo_DuKien}
                                setNgayCongBo_DuKien={setNgayCongBo_DuKien}
                                ngayCongBo={ngayCongBo}
                                setNgayCongBo={setNgayCongBo}
                                soCongBaoDon={soCongBaoDon}
                                setSoCongBaoDon={setSoCongBaoDon}
                            />
                        </div>
                    )}
                    {daChonNgayCongBoDon && (
                        <div className="col-span-2">
                            <ContentReview
                                responseMonths={responseMonths}
                                ngayKQThamDinhND_DuKien={ngayKQThamDinhND_DuKien}
                                setNgayKQThamDinhND_DuKien={setNgayKQThamDinhND_DuKien}
                                ngayKQThamDinhND={ngayKQThamDinhND}
                                setNgayKQThamDinhND={setNgayKQThamDinhND}
                                lichSuThamDinhND={lichSuThamDinhND}
                                setLichSuThamDinhND={setLichSuThamDinhND}
                                ngayKQThamDinhND_DK_SauKN={ngayKQThamDinhND_DK_SauKN}
                                setNgayKQThamDinhND_DK_SauKN={setNgayKQThamDinhND_DK_SauKN}
                                buocXuLy={buocXuLy}
                                setBuocXuLy={setBuocXuLy}
                                manageBuocXuLyExternally={true}
                            />
                        </div>
                    )}
                    {daChonNgayThamDinhNoiDung && (
                        <div>
                            <Radio.Group
                                onChange={(e) => setTrangThaiTraLoiKQThamDinhND(e.target.value)}
                                value={trangThaiTraLoiKQThamDinhND}
                                className="mt-2"
                            >
                                <Radio value={true}>Phản hồi</Radio>
                                <Radio value={false}>Chờ nhận bằng</Radio>
                            </Radio.Group>
                        </div>
                    )}
                    {daChonNgayThamDinhNoiDung && trangThaiTraLoiKQThamDinhND === true && (
                        <div className="col-span-2">
                            <ReplyContentRating
                                ngayTraLoiKQThamDinhND_DuKien={ngayTraLoiKQThamDinhND_DuKien}
                                setNgayTraLoiKQThamDinhND_DuKien={setNgayTraLoiKQThamDinhND_DuKien}
                                ngayTraLoiKQThamDinhND={ngayTraLoiKQThamDinhND}
                                setNgayTraLoiKQThamDinhND={setNgayTraLoiKQThamDinhND}
                            />
                        </div>
                    )}
                    {(daChonNgayTraLoiThamDinhNoiDung || (trangThaiTraLoiKQThamDinhND === false && daChonNgayThamDinhNoiDung)) && (
                        <div className="col-span-2">
                            <DiphimaProcess
                                ngayThongBaoCapBang={ngayThongBaoCapBang}
                                setNgayThongBaoCapBang={setNgayThongBaoCapBang}
                                soThongBaoCapBang={soThongBaoCapBang}
                                setSoThongBaoCapBang={setSoThongBaoCapBang}
                                ngayNopPhiCapBang={ngayNopPhiCapBang}
                                setNgayNopPhiCapBang={setNgayNopPhiCapBang}
                                ngayNhanBang={ngayNhanBang}
                                setNgayNhanBang={setNgayNhanBang}
                                trangThaiCapBang={trangThaiCapBang}
                                setTrangThaiCapBang={setTrangThaiCapBang}
                                hanNopYKien={hanNopYKien}
                                setHanNopYKien={setHanNopYKien}
                                ngayNopYKien={ngayNopYKien}
                                setNgayNopYKien={setNgayNopYKien}
                                ngayNhanKQYKien={ngayNhanKQYKien}
                                setNgayNhanKQYKien={setNgayNhanKQYKien}
                                ketQuaYKien={ketQuaYKien}
                                setKetQuaYKien={setKetQuaYKien}
                                hanNopPhiCapBang={hanNopPhiCapBang}
                                setHanNopPhiCapBang={setHanNopPhiCapBang}
                            />
                        </div>
                    )}
                    {(daChonNgayTraLoiThamDinhNoiDung || (!trangThaiTraLoiKQThamDinhND && daChonNgayThamDinhNoiDung)) && (
                        <div className="col-span-2">
                            <DegreeInformation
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
                                idSoBangOld={idSoBangOld}
                                setIdSoBangOld={setIdSoBangOld}
                            />
                        </div>
                    )}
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
                    <button onClick={() => navigate(-1)} className="bg-gray-300 hover:bg-gray-400 px-4 py-2 rounded-lg">Quay lại</button>
                    <button onClick={handleSubmit} disabled={!isFormValid || submitting}
                        className={`px-4 py-2 rounded-lg text-white ${isFormValid && !submitting
                            ? "bg-blue-600 hover:bg-blue-700"
                            : "bg-blue-300 cursor-not-allowed"
                            }`}>Thêm đơn đăng ký</button>
                    {!fromFlow && (
                        <button
                            type="button"
                            onClick={() => handleApplication(true)}
                            disabled={!isFormValid || submitting}
                            className={`px-4 py-2 rounded-lg text-white ${isFormValid && !submitting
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

export default ApplicationAdd;
