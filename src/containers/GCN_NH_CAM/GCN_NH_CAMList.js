import { useNavigate, useNavigationType } from "react-router-dom";
import React, { useState, useEffect } from "react";
import callAPI from "../../utils/api";
import { isDisplayableImage, resolveFileUrl } from "../../utils/fileUrlHelper";
import Select from "react-select";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { Modal, Pagination, DatePicker } from "antd";
import dayjs from "dayjs";
import SearchCreatableSelect from "../../components/commom/SearchCreatableSelect";
import {
    getGcnCamStatusLabel,
    getAffidavitTypeLabel,
    TRANG_THAI_HIEU_LUC_KH_OPTIONS,
    AFFIDAVIT_STATUS_OPTIONS,
    LY_DO_CHAM_DUT_HUY_BO_KH_OPTIONS,
    GCN_CAM_DEADLINE_FILTER_OPTIONS,
    getTrangThaiHieuLucKHLabel,
    getTrangThaiHieuLucKHBadgeClass,
    getAffidavitStatusLabel,
    getAffidavitStatusBadgeClass,
    getLyDoChamDutHuyBoKHLabel,
} from "../../constants/gcnCamConstants";
import ECertPreviewModal_KH, {
    fetchGcnCamPreview,
    resolveECertFileUrl,
} from "../../components/commom/ECertPreviewModal_KH";

const FILTER_STORAGE_KEY_GCN_CAM = "gcnNhCamListFilters";
const STATE_STORAGE_KEY_GCN_CAM = "gcnNhCamListState";
const PAGE_STORAGE_KEY_GCN_CAM = "gcnNhCamListPage";

function GCN_NH_CAMList() {
    const { t } = useTranslation();
    const role = useSelector((state) => state.auth.role);
    const navigate = useNavigate();
    const navigationType = useNavigationType(); // 'PUSH' | 'POP' | 'REPLACE'

    const [gcn_nhs, setGCN_NHS] = useState([]);
    const [countries, setCountries] = useState([]);

    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCountry, setSelectedCountry] = useState("");

    const [customerName, setCustomerName] = useState("");
    const [partnerName, setPartnerName] = useState("");
    const [brandName, setBrandName] = useState("");
    const [trangThaiHieuLucKH, setTrangThaiHieuLucKH] = useState("");
    const [tinhTrangAffidavit, setTinhTrangAffidavit] = useState("");
    const [lyDoChamDutHuyBo, setLyDoChamDutHuyBo] = useState("");
    const [deadlineFilter, setDeadlineFilter] = useState("");
    const [selectedDateField, setSelectedDateField] = useState("");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");

    const [customerOptions, setCustomerOptions] = useState([]);
    const [partnerOptions, setPartnerOptions] = useState([]);
    const [brandOptions, setBrandOptions] = useState([]);

    const KH_DATE_FIELD_OPTIONS = [
        { value: "ngayNopDon", label: "Ngày nộp đơn" },
        { value: "ngayCapBang", label: "Ngày cấp bằng" },
        { value: "ngayCongBo", label: "Ngày công bố" },
        { value: "hanPhanDoi", label: "Hạn phản đối (90 ngày)" },
        { value: "ngayMoNopTuyenThe", label: "Mở nộp Affidavit (+5 năm)" },
        { value: "hanChotNopTuyenThe", label: "Hạn chót Affidavit (+6 năm)" },
        { value: "ngayMoGiaHan", label: "Mở gia hạn (-6 tháng)" },
        { value: "ngayHetHanBang", label: "Ngày hết hạn bằng (10 năm)" },
        { value: "hanAnHanGiaHan", label: "Hạn ân hạn gia hạn (+6 tháng)" },
    ];

    const [scanModalOpen, setScanModalOpen] = useState(false);
    const [scanImageSrc, setScanImageSrc] = useState(null);
    const [scanRawFileName, setScanRawFileName] = useState("");
    const [scanTarget, setScanTarget] = useState(null);
    const [loadingScan, setLoadingScan] = useState(false);

    const handleOpenScan = async (gcn) => {
        setScanTarget(gcn);
        setScanModalOpen(true);
        const rawECert = gcn.fileVanBangDienTu || null;
        if (rawECert) {
            setScanRawFileName(rawECert);
            setScanImageSrc(resolveECertFileUrl(rawECert));
            setLoadingScan(false);
            return;
        }
        const inlineImg = gcn.anhBang || gcn.linkScan;
        if (inlineImg) {
            setScanRawFileName("");
            setScanImageSrc(inlineImg);
            setLoadingScan(false);
            return;
        }
        setScanRawFileName("");
        setScanImageSrc(null);
        setLoadingScan(true);
        try {
            const preview = await fetchGcnCamPreview(gcn.id);
            setScanRawFileName(preview?.fileVanBangDienTu || "");
            setScanImageSrc(preview?.url || null);
        } catch (err) {
            console.error("Lỗi tải văn bằng điện tử / scan GCN Campuchia:", err);
        } finally {
            setLoadingScan(false);
        }
    };

    const soBangSearchOptions = React.useMemo(() => {
        const list = [];
        const seen = new Set();
        (gcn_nhs || []).forEach((item) => {
            if (item.soBang && !seen.has(`soBang_${item.soBang}`)) {
                seen.add(`soBang_${item.soBang}`);
                list.push({
                    value: item.soBang,
                    label: `Số bằng: ${item.soBang}${item.tenNhanHieu ? ` - ${item.tenNhanHieu}` : ""}`,
                });
            }
            if (item.soDon && !seen.has(`soDon_${item.soDon}`)) {
                seen.add(`soDon_${item.soDon}`);
                list.push({
                    value: item.soDon,
                    label: `Số đơn: ${item.soDon}${item.tenNhanHieu ? ` - ${item.tenNhanHieu}` : ""}`,
                });
            }
            if (item.maHoSo && !seen.has(`maHoSo_${item.maHoSo}`)) {
                seen.add(`maHoSo_${item.maHoSo}`);
                list.push({
                    value: item.maHoSo,
                    label: `Mã hồ sơ: ${item.maHoSo}${item.tenNhanHieu ? ` - ${item.tenNhanHieu}` : ""}`,
                });
            }
        });
        return list;
    }, [gcn_nhs]);

    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [partnerToDelete, setPartnerToDelete] = useState(null);

    const [pageIndex, setPageIndex] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [totalItems, setTotalItems] = useState(0);

    const fetchGCNs = async (
        searchValue,
        countryCode,
        page = 1,
        size = 10,
        overrideFilters
    ) => {
        try {
            localStorage.setItem(PAGE_STORAGE_KEY_GCN_CAM, page.toString());

            const cn =
                overrideFilters && overrideFilters.customerName !== undefined
                    ? overrideFilters.customerName
                    : customerName;
            const pn =
                overrideFilters && overrideFilters.partnerName !== undefined
                    ? overrideFilters.partnerName
                    : partnerName;
            const bn =
                overrideFilters && overrideFilters.brandName !== undefined
                    ? overrideFilters.brandName
                    : brandName;
            const tthl =
                overrideFilters && overrideFilters.trangThaiHieuLucKH !== undefined
                    ? overrideFilters.trangThaiHieuLucKH
                    : trangThaiHieuLucKH;
            const ttAff =
                overrideFilters && overrideFilters.tinhTrangAffidavit !== undefined
                    ? overrideFilters.tinhTrangAffidavit
                    : tinhTrangAffidavit;
            const lydo =
                overrideFilters && overrideFilters.lyDoChamDutHuyBo !== undefined
                    ? overrideFilters.lyDoChamDutHuyBo
                    : lyDoChamDutHuyBo;
            const dlFilter =
                overrideFilters && overrideFilters.deadlineFilter !== undefined
                    ? overrideFilters.deadlineFilter
                    : deadlineFilter;
            const dateField =
                overrideFilters && overrideFilters.selectedDateField !== undefined
                    ? overrideFilters.selectedDateField
                    : selectedDateField;
            const fDate =
                overrideFilters && overrideFilters.fromDate !== undefined
                    ? overrideFilters.fromDate
                    : fromDate;
            const tDate =
                overrideFilters && overrideFilters.toDate !== undefined
                    ? overrideFilters.toDate
                    : toDate;

            const response = await callAPI({
                method: "post",
                endpoint: "/gcn_nh_kh/list",
                data: {
                    soBang: searchValue,
                    customerName: cn,
                    partnerName: pn,
                    brandName: bn,
                    trangThaiHieuLucKH: tthl || undefined,
                    tinhTrangAffidavit: ttAff || undefined,
                    lyDoChamDutHuyBo: lydo || undefined,
                    deadlineFilter: dlFilter || undefined,
                    selectedDateField: dateField || undefined,
                    fromDate: fDate || undefined,
                    toDate: tDate || undefined,
                    pageSize: size,
                    pageIndex: page,
                },
            });

            setGCN_NHS(response.data || []);
            setTotalItems(response.pagination?.totalItems || 0);
            setPageIndex(response.pagination?.pageIndex || 1);
            setPageSize(response.pagination?.pageSize || 10);
        } catch (error) {
            console.error("Lỗi khi lấy dữ liệu GCN:", error);
        }
    };

    const fetchCountries = async () => {
        try {
            const response = await callAPI({
                method: "post",
                endpoint: "/country/list",
                data: {},
            });
            setCountries(response);
        } catch (error) {
            console.error("Lỗi khi lấy dữ liệu quốc gia:", error);
        }
    };

    const fetchFilterOptions = async () => {
        try {
            const [custRes, partnerRes, brandRes] = await Promise.allSettled([
                callAPI({ method: "post", endpoint: "/customers/by-name", data: {} }),
                callAPI({ method: "post", endpoint: "/partner/all", data: {} }),
                callAPI({ method: "post", endpoint: "/brand/shortlist", data: {} }),
            ]);
            if (custRes.status === "fulfilled") {
                const raw = Array.isArray(custRes.value) ? custRes.value : custRes.value?.data || [];
                setCustomerOptions(
                    raw.map((c) => ({
                        value: c.tenKhachHang,
                        label: `${c.tenKhachHang}${c.maKhachHang ? ` (${c.maKhachHang})` : ""}`,
                    }))
                );
            }
            if (partnerRes.status === "fulfilled") {
                const raw = Array.isArray(partnerRes.value) ? partnerRes.value : partnerRes.value?.data || [];
                setPartnerOptions(
                    raw.map((p) => ({
                        value: p.tenDoiTac,
                        label: `${p.tenDoiTac}${p.maDoiTac ? ` (${p.maDoiTac})` : ""}`,
                    }))
                );
            }
            if (brandRes.status === "fulfilled") {
                const raw = Array.isArray(brandRes.value) ? brandRes.value : brandRes.value?.data || [];
                setBrandOptions(
                    raw.map((b) => ({
                        value: b.tenNhanHieu,
                        label: `${b.tenNhanHieu}${b.maNhanHieu ? ` (${b.maNhanHieu})` : ""}`,
                    }))
                );
            }
        } catch (error) {
            console.error("Lỗi khi tải filter options:", error);
        }
    };

    // Khởi tạo: phân biệt vào mới / back
    useEffect(() => {
        const savedPage = parseInt(
            localStorage.getItem(PAGE_STORAGE_KEY_GCN_CAM) || "1",
            10
        );
        const savedFiltersString = localStorage.getItem(
            FILTER_STORAGE_KEY_GCN_CAM
        );
        const savedStateString = localStorage.getItem(STATE_STORAGE_KEY_GCN_CAM);

        fetchCountries();
        fetchFilterOptions();

        if (navigationType === "POP" && savedStateString) {
            // 👉 Trường hợp Back: khôi phục state từ cache, sau đó refresh dữ liệu mới nhất
            try {
                const savedFilters = savedFiltersString
                    ? JSON.parse(savedFiltersString)
                    : {};
                const savedState = JSON.parse(savedStateString);

                setSearchTerm(savedFilters.searchTerm || "");
                setSelectedCountry(savedFilters.selectedCountry || "");
                setCustomerName(savedFilters.customerName || "");
                setPartnerName(savedFilters.partnerName || "");
                setBrandName(savedFilters.brandName || "");
                setTrangThaiHieuLucKH(savedFilters.trangThaiHieuLucKH || "");
                setTinhTrangAffidavit(savedFilters.tinhTrangAffidavit || "");
                setLyDoChamDutHuyBo(savedFilters.lyDoChamDutHuyBo || "");
                setDeadlineFilter(savedFilters.deadlineFilter || "");
                setSelectedDateField(savedFilters.selectedDateField || "");
                setFromDate(savedFilters.fromDate || "");
                setToDate(savedFilters.toDate || "");

                setGCN_NHS(savedState.gcn_nhs || []);
                setTotalItems(savedState.totalItems || 0);
                setPageIndex(savedState.pageIndex || savedPage || 1);
                setPageSize(savedState.pageSize || 10);

                fetchGCNs(
                    savedFilters.searchTerm || "",
                    savedFilters.selectedCountry || "",
                    savedPage,
                    savedState?.pageSize || pageSize,
                    savedFilters
                );
            } catch (e) {
                console.error("Error parsing saved state/filters (GCN_CAM)", e);
                fetchGCNs("", "", savedPage, pageSize);
            }
        } else {
            // 👉 Trường hợp vào mới / PUSH: khôi phục filter (nếu có) và gọi API
            if (savedFiltersString) {
                try {
                    const savedFilters = JSON.parse(savedFiltersString);

                    setSearchTerm(savedFilters.searchTerm || "");
                    setSelectedCountry(savedFilters.selectedCountry || "");
                    setCustomerName(savedFilters.customerName || "");
                    setPartnerName(savedFilters.partnerName || "");
                    setBrandName(savedFilters.brandName || "");
                    setTrangThaiHieuLucKH(savedFilters.trangThaiHieuLucKH || "");
                    setTinhTrangAffidavit(savedFilters.tinhTrangAffidavit || "");
                    setLyDoChamDutHuyBo(savedFilters.lyDoChamDutHuyBo || "");
                    setDeadlineFilter(savedFilters.deadlineFilter || "");
                    setSelectedDateField(savedFilters.selectedDateField || "");
                    setFromDate(savedFilters.fromDate || "");
                    setToDate(savedFilters.toDate || "");

                    fetchGCNs(
                        savedFilters.searchTerm || "",
                        savedFilters.selectedCountry || "",
                        savedPage,
                        pageSize,
                        savedFilters
                    );
                } catch (e) {
                    console.error("Error parsing saved filters (GCN_CAM)", e);
                    fetchGCNs("", "", savedPage, pageSize);
                }
            } else {
                fetchGCNs("", "", savedPage, pageSize);
            }
        }

        if (!localStorage.getItem(PAGE_STORAGE_KEY_GCN_CAM)) {
            localStorage.setItem(PAGE_STORAGE_KEY_GCN_CAM, "1");
        }

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [navigationType]);

    // Lưu filter vào localStorage
    useEffect(() => {
        const filtersToSave = {
            searchTerm,
            selectedCountry,
            customerName,
            partnerName,
            brandName,
            trangThaiHieuLucKH,
            tinhTrangAffidavit,
            lyDoChamDutHuyBo,
            deadlineFilter,
            selectedDateField,
            fromDate,
            toDate,
        };
        localStorage.setItem(
            FILTER_STORAGE_KEY_GCN_CAM,
            JSON.stringify(filtersToSave)
        );
    }, [
        searchTerm,
        selectedCountry,
        customerName,
        partnerName,
        brandName,
        trangThaiHieuLucKH,
        tinhTrangAffidavit,
        lyDoChamDutHuyBo,
        deadlineFilter,
        selectedDateField,
        fromDate,
        toDate,
    ]);

    // Lưu list + paging
    useEffect(() => {
        const stateToSave = {
            gcn_nhs,
            totalItems,
            pageIndex,
            pageSize,
        };
        localStorage.setItem(
            STATE_STORAGE_KEY_GCN_CAM,
            JSON.stringify(stateToSave)
        );
    }, [gcn_nhs, totalItems, pageIndex, pageSize]);

    // Xóa GCN
    const handleDeletePartner = async () => {
        try {
            await callAPI({
                method: "post",
                endpoint: "/gcn_nh_cam/delete",
                data: { id: partnerToDelete },
            });
            setShowDeleteModal(false);
            setPartnerToDelete(null);
            fetchGCNs(searchTerm, selectedCountry, pageIndex, pageSize);
        } catch (error) {
            console.error("Lỗi khi xóa Giấy chứng nhận (Văn bằng):", error);
        }
    };

    const handleClearFilters = () => {
        setSearchTerm("");
        setSelectedCountry("");
        setCustomerName("");
        setPartnerName("");
        setBrandName("");
        setTrangThaiHieuLucKH("");
        setTinhTrangAffidavit("");
        setLyDoChamDutHuyBo("");
        setDeadlineFilter("");
        setSelectedDateField("");
        setFromDate("");
        setToDate("");
        setPageIndex(1);
        localStorage.setItem(PAGE_STORAGE_KEY_GCN_CAM, "1");
        const cleared = {
            searchTerm: "",
            selectedCountry: "",
            customerName: "",
            partnerName: "",
            brandName: "",
            trangThaiHieuLucKH: "",
            tinhTrangAffidavit: "",
            lyDoChamDutHuyBo: "",
            deadlineFilter: "",
            selectedDateField: "",
            fromDate: "",
            toDate: "",
        };
        localStorage.setItem(FILTER_STORAGE_KEY_GCN_CAM, JSON.stringify(cleared));
        fetchGCNs("", "", 1, pageSize, cleared);
    };

    const formatOptions = (data, valueKey, labelKey) => {
        return data.map((item) => ({
            value: item[valueKey],
            label: item[labelKey],
        }));
    };

    return (
        <div className="p-1 bg-gray-100 min-h-screen">
            <div className="bg-white p-4 rounded-lg shadow-md">
                <h2 className="text-2xl font-semibold text-gray-700 mb-4">
                    📌 Danh sách giấy chứng nhận (văn bằng) Campuchia
                </h2>

                {/* Hàng search chính */}
                <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-4">
                    <div className="w-full md:w-1/3">
                        <SearchCreatableSelect
                            value={searchTerm}
                            onChange={(val) => setSearchTerm(val)}
                            onSearch={(keyword) =>
                                fetchGCNs(
                                    keyword !== undefined ? keyword : searchTerm,
                                    selectedCountry,
                                    1,
                                    pageSize
                                )
                            }
                            options={soBangSearchOptions}
                            placeholder="🔍 Nhập số bằng, số đơn hoặc mã hồ sơ"
                        />
                    </div>

                    <div className="flex gap-3 flex-wrap">
                        <button
                            onClick={() => fetchGCNs(searchTerm, selectedCountry, 1, pageSize)}
                            className="bg-[#009999] hover:bg-[#007a7a] text-white px-5 py-3 rounded-lg shadow-md transition"
                        >
                            Tìm kiếm
                        </button>
                        <button
                            onClick={() => navigate("/gcn_nh_camadd")}
                            className="bg-[#009999] hover:bg-[#007a7a] text-white px-5 py-3 rounded-lg shadow-md transition"
                        >
                            Thêm mới
                        </button>
                        <button
                            onClick={handleClearFilters}
                            className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-5 py-3 rounded-lg shadow-md transition"
                        >
                            Xóa lọc
                        </button>
                    </div>

                </div>

                {/* Hàng filter nâng cao: chủ bằng / đại diện SHCN / nhãn hiệu */}
                <div className="flex flex-wrap gap-3">
                    <div className="w-full md:w-1/4">
                        <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
                            Chủ bằng
                        </label>
                        <SearchCreatableSelect
                            value={customerName}
                            onChange={(val) => setCustomerName(val)}
                            onSearch={(keyword) =>
                                fetchGCNs(searchTerm, selectedCountry, 1, pageSize, {
                                    customerName: keyword !== undefined ? keyword : customerName,
                                })
                            }
                            options={customerOptions}
                            placeholder="Nhập tên chủ bằng"
                        />
                    </div>

                    <div className="w-full md:w-1/4">
                        <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
                            Đại diện SHCN
                        </label>
                        <SearchCreatableSelect
                            value={partnerName}
                            onChange={(val) => setPartnerName(val)}
                            onSearch={(keyword) =>
                                fetchGCNs(searchTerm, selectedCountry, 1, pageSize, {
                                    partnerName: keyword !== undefined ? keyword : partnerName,
                                })
                            }
                            options={partnerOptions}
                            placeholder="Nhập tên đại diện SHCN"
                        />
                    </div>

                    <div className="w-full md:w-1/4">
                        <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
                            Nhãn hiệu
                        </label>
                        <SearchCreatableSelect
                            value={brandName}
                            onChange={(val) => setBrandName(val)}
                            onSearch={(keyword) =>
                                fetchGCNs(searchTerm, selectedCountry, 1, pageSize, {
                                    brandName: keyword !== undefined ? keyword : brandName,
                                })
                            }
                            options={brandOptions}
                            placeholder="Nhập tên nhãn hiệu"
                        />
                    </div>
                </div>

                {/* Hàng filter pháp lý & thời hạn Campuchia (VN UI parity) */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mt-3">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
                            Trạng thái hiệu lực KH
                        </label>
                        <Select
                            options={TRANG_THAI_HIEU_LUC_KH_OPTIONS}
                            value={TRANG_THAI_HIEU_LUC_KH_OPTIONS.find((o) => o.value === trangThaiHieuLucKH) || null}
                            onChange={(opt) => setTrangThaiHieuLucKH(opt?.value || "")}
                            placeholder="Tất cả trạng thái hiệu lực"
                            isClearable
                            className="text-left"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
                            Tình trạng Affidavit
                        </label>
                        <Select
                            options={AFFIDAVIT_STATUS_OPTIONS}
                            value={AFFIDAVIT_STATUS_OPTIONS.find((o) => o.value === tinhTrangAffidavit) || null}
                            onChange={(opt) => setTinhTrangAffidavit(opt?.value || "")}
                            placeholder="Tất cả tình trạng Affidavit"
                            isClearable
                            className="text-left"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
                            Lọc nhanh thời hạn KH
                        </label>
                        <Select
                            options={GCN_CAM_DEADLINE_FILTER_OPTIONS}
                            value={GCN_CAM_DEADLINE_FILTER_OPTIONS.find((o) => o.value === deadlineFilter) || null}
                            onChange={(opt) => setDeadlineFilter(opt?.value || "")}
                            placeholder="Chọn cảnh báo thời hạn"
                            isClearable
                            className="text-left"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
                            Lý do chấm dứt / hủy bỏ
                        </label>
                        <Select
                            options={LY_DO_CHAM_DUT_HUY_BO_KH_OPTIONS}
                            value={LY_DO_CHAM_DUT_HUY_BO_KH_OPTIONS.find((o) => o.value === lyDoChamDutHuyBo) || null}
                            onChange={(opt) => setLyDoChamDutHuyBo(opt?.value || "")}
                            placeholder="Lọc theo lý do (nếu có)"
                            isClearable
                            className="text-left"
                        />
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
                            Trường ngày cần lọc
                        </label>
                        <Select
                            options={KH_DATE_FIELD_OPTIONS}
                            value={KH_DATE_FIELD_OPTIONS.find((o) => o.value === selectedDateField) || null}
                            onChange={(opt) => setSelectedDateField(opt?.value || "")}
                            placeholder="Chọn trường ngày"
                            isClearable
                            className="text-left"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1 text-left">Từ ngày</label>
                        <DatePicker
                            value={fromDate ? dayjs(fromDate) : null}
                            onChange={(d) => setFromDate(d && d.isValid() ? d.format("YYYY-MM-DD") : "")}
                            format="DD/MM/YYYY"
                            className="w-full"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1 text-left">Đến ngày</label>
                        <DatePicker
                            value={toDate ? dayjs(toDate) : null}
                            onChange={(d) => setToDate(d && d.isValid() ? d.format("YYYY-MM-DD") : "")}
                            format="DD/MM/YYYY"
                            className="w-full"
                        />
                    </div>
                </div>
            </div>

            {/* Tổng số kết quả */}
            <div className="mb-2 text-left text-gray-600 text-xl">
                {t("Tìm thấy")} <b className="text-blue-600">{totalItems}</b> {t("kết quả")}
            </div>

            {/* Bảng */}
            <div className="w-full overflow-x-auto">
                <table className="w-full border-collapse bg-white text-sm mt-4 overflow-hidden rounded-lg border shadow ">
                    <thead>
                        <tr className=" text-[#667085] text-center font-normal">
                            <th className="p-2 text-table">STT</th>
                            <th className="p-2 text-table">Số bằng</th>
                            <th className="p-2 text-table">Số đơn</th>
                            <th className="p-2 text-table">Mã hồ sơ</th>
                            <th className="p-2 text-table">Tên chủ bằng</th>
                            <th className="p-2 text-table">Đại diện SHCN</th>
                            <th className="p-2 text-table">Tên nhãn hiệu</th>
                            <th className="p-2 text-table">Ảnh nhãn hiệu</th>
                            <th className="p-2 text-table">Văn bằng ĐT / Scan</th>
                            <th className="p-2 text-table">Nhóm SPDV</th>
                            <th className="p-2 text-table">Ngày nộp / Ngày cấp</th>
                            <th className="p-2 text-table">Công bố &amp; Hạn phản đối (90d)</th>
                            <th className="p-2 text-table">Trạng thái hiệu lực KH</th>
                            <th className="p-2 text-table">Tình trạng Affidavit</th>
                            <th className="p-2 text-table">Hạn Affidavit (+5–6 năm)</th>
                            <th className="p-2 text-table">Gia hạn &amp; Ân hạn (+6 tháng)</th>
                            <th className="p-2 text-table">Ngày hết hạn bằng</th>
                            <th className="p-2 text-center text-table"></th>
                        </tr>
                    </thead>
                    <tbody>
                        {gcn_nhs.map((gcn_nh, index) => {
                            const isFrozenOriginal = Number(gcn_nh.bangGoc) === 1;
                            return (
                            <tr
                                key={gcn_nh.id || index}
                                className={`group text-center border-b relative cursor-pointer transition ${
                                    isFrozenOriginal
                                        ? "opacity-40 bg-gray-300 text-gray-700 hover:bg-gray-300"
                                        : "hover:bg-gray-100"
                                }`}
                                onClick={() => {
                                    if (gcn_nh.id) {
                                        navigate(`/gcn_nh_camdetail/${gcn_nh.id}`);
                                    }
                                }}
                            >
                                <td className="p-2 text-table">{index + 1}</td>
                                <td className="p-2 text-table text-blue-500 hover:underline font-medium">
                                    {gcn_nh.soBang}
                                </td>
                                <td className="p-2 text-table">{gcn_nh.soDon}</td>
                                <td className="p-2 text-table">{gcn_nh.maHoSo}</td>
                                <td className="p-2 text-table">{gcn_nh.tenKhachHang}</td>
                                <td className="p-2 text-table">{gcn_nh.tenDoiTac || gcn_nh.daiDienSHTT}</td>
                                <td className="p-2 text-table">{gcn_nh.tenNhanHieu}</td>
                                <td className="p-2 text-table">
                                    {isDisplayableImage(gcn_nh.linkAnh) ? (
                                        <img
                                            src={resolveFileUrl(gcn_nh.linkAnh)}
                                            alt="Ảnh nhãn hiệu"
                                            className="mx-auto max-h-20 rounded shadow-sm object-contain"
                                        />
                                    ) : (
                                        <span className="text-gray-500 italic">Không có ảnh</span>
                                    )}
                                </td>
                                <td className="p-2 text-table">
                                    {gcn_nh.hasAnhBang === false && !gcn_nh.fileVanBangDienTu ? (
                                        <span className="text-gray-400 italic">Chưa có</span>
                                    ) : (
                                        <button
                                            type="button"
                                            className="text-[#009999] hover:underline font-medium inline-flex items-center gap-1 bg-transparent border-0 p-0 cursor-pointer"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleOpenScan(gcn_nh);
                                            }}
                                        >
                                            {gcn_nh.fileVanBangDienTu ? "📜 Xem VB ĐT" : "📄 Xem scan"}
                                        </button>
                                    )}
                                </td>
                                <td className="p-2 text-table">{gcn_nh.dsNhomSPDV}</td>
                                <td className="p-2 text-table text-xs">
                                    <div>Nộp: {gcn_nh.ngayNopDon ? new Date(gcn_nh.ngayNopDon).toLocaleDateString("vi-VN") : "—"}</div>
                                    <div>Cấp: {gcn_nh.ngayCapBang ? new Date(gcn_nh.ngayCapBang).toLocaleDateString("vi-VN") : "—"}</div>
                                </td>
                                <td className="p-2 text-table text-xs">
                                    <div>CB: {gcn_nh.ngayCongBo ? new Date(gcn_nh.ngayCongBo).toLocaleDateString("vi-VN") : "—"}</div>
                                    {gcn_nh.hanPhanDoi && (
                                        <div className="text-amber-700 font-medium">
                                            Hạn PĐ: {new Date(gcn_nh.hanPhanDoi).toLocaleDateString("vi-VN")}
                                        </div>
                                    )}
                                </td>
                                <td className="p-2 text-table">
                                    <span className={`inline-block px-2 py-0.5 text-xs font-medium rounded-full border ${getTrangThaiHieuLucKHBadgeClass(gcn_nh.trangThaiHieuLucKH)}`}>
                                        {getTrangThaiHieuLucKHLabel(gcn_nh.trangThaiHieuLucKH)}
                                    </span>
                                    {gcn_nh.lyDoChamDutHuyBo && (
                                        <div className="text-[11px] text-rose-700 mt-0.5">
                                            {getLyDoChamDutHuyBoKHLabel(gcn_nh.lyDoChamDutHuyBo)}
                                        </div>
                                    )}
                                    {gcn_nh.trangThaiBang && (
                                        <div className="text-[11px] text-gray-500 mt-0.5">
                                            {getGcnCamStatusLabel(gcn_nh.trangThaiBang)}
                                        </div>
                                    )}
                                </td>
                                <td className="p-2 text-table">
                                    <span className={`inline-block px-2 py-0.5 text-xs font-medium rounded-full border ${getAffidavitStatusBadgeClass(gcn_nh.tinhTrangAffidavit)}`}>
                                        {getAffidavitStatusLabel(gcn_nh.tinhTrangAffidavit)}
                                    </span>
                                    {gcn_nh.loaiTuyenThe && (
                                        <div className="text-[11px] text-gray-600 mt-0.5">
                                            {getAffidavitTypeLabel(gcn_nh.loaiTuyenThe)}
                                        </div>
                                    )}
                                </td>

                                {/* Hạn Affidavit */}
                                <td className="p-2 text-table text-xs">
                                    {gcn_nh.ngayMoNopTuyenThe && (
                                        <div className="text-gray-600">
                                            Mở: {new Date(gcn_nh.ngayMoNopTuyenThe).toLocaleDateString("vi-VN")}
                                        </div>
                                    )}
                                    {(gcn_nh.hanChotNopTuyenThe || gcn_nh.hanNopTuyenThe) ? (
                                        <>
                                            <div>
                                                Hạn: {new Date(gcn_nh.hanChotNopTuyenThe || gcn_nh.hanNopTuyenThe).toLocaleDateString("vi-VN")}
                                            </div>
                                            <div
                                                className={`text-xs font-semibold ${(() => {
                                                    const diff = Math.ceil(
                                                        (new Date(gcn_nh.hanChotNopTuyenThe || gcn_nh.hanNopTuyenThe) - new Date()) /
                                                        (1000 * 60 * 60 * 24)
                                                    );
                                                    return diff < 0 ? "text-red-600" : "text-sky-600";
                                                })()}`}
                                            >
                                                {(() => {
                                                    const diff = Math.ceil(
                                                        (new Date(gcn_nh.hanChotNopTuyenThe || gcn_nh.hanNopTuyenThe) - new Date()) /
                                                        (1000 * 60 * 60 * 24)
                                                    );
                                                    return diff < 0 ? `Quá ${Math.abs(diff)} ngày` : `Còn ${diff} ngày`;
                                                })()}
                                            </div>
                                        </>
                                    ) : (
                                        "—"
                                    )}
                                </td>

                                {/* Hạn gia hạn & Ân hạn */}
                                <td className="p-2 text-table text-xs">
                                    {(gcn_nh.ngayMoGiaHan || gcn_nh.hanGiaHan) ? (
                                        <>
                                            <div>Mở GH: {new Date(gcn_nh.ngayMoGiaHan || gcn_nh.hanGiaHan).toLocaleDateString("vi-VN")}</div>
                                            {gcn_nh.hanAnHanGiaHan && (
                                                <div className="text-amber-700">
                                                    Ân hạn: {new Date(gcn_nh.hanAnHanGiaHan).toLocaleDateString("vi-VN")}
                                                </div>
                                            )}
                                        </>
                                    ) : (
                                        "—"
                                    )}
                                </td>

                                {/* Ngày hết hạn bằng */}
                                <td className="p-2 text-table">
                                    {gcn_nh.ngayHetHanBang ? (
                                        <>
                                            {new Date(gcn_nh.ngayHetHanBang).toLocaleDateString(
                                                "vi-VN"
                                            )}
                                            <div
                                                className={`text-xs font-semibold ${(() => {
                                                    const diff = Math.ceil(
                                                        (new Date(gcn_nh.ngayHetHanBang) - new Date()) /
                                                        (1000 * 60 * 60 * 24)
                                                    );
                                                    return diff < 0 ? "text-red-600" : "text-sky-600";
                                                })()
                                                    }`}
                                            >
                                                {(() => {
                                                    const diff = Math.ceil(
                                                        (new Date(gcn_nh.ngayHetHanBang) - new Date()) /
                                                        (1000 * 60 * 60 * 24)
                                                    );
                                                    return diff < 0
                                                        ? `Quá ${Math.abs(diff)} ngày`
                                                        : `Còn ${diff} ngày`;
                                                })()}
                                            </div>
                                        </>
                                    ) : (
                                        ""
                                    )}
                                </td>

                                <td className="p-2 relative">
                                    {(role === "admin" || role === "staff") && (
                                        <div className="hidden group-hover:flex gap-2 absolute right-2 top-1/2 -translate-y-1/2 bg-white p-1 rounded shadow-md z-10">
                                            <button
                                                className="px-3 py-1 bg-gray-200 rounded-md hover:bg-gray-300"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    navigate(`/gcn_nh_camedit/${gcn_nh.id}`);
                                                }}
                                            >
                                                📝
                                            </button>
                                            <button
                                                className="px-3 py-1 bg-red-200 text-red-600 rounded-md hover:bg-red-300"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setPartnerToDelete(gcn_nh.id);
                                                    setShowDeleteModal(true);
                                                }}
                                            >
                                                🗑️
                                            </button>
                                        </div>
                                    )}
                                </td>
                            </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            <div className="mt-4 flex flex-col items-center space-y-2">
                {totalItems > 0 && (
                    <div className="text-sm text-gray-500 text-center ">
                        <span className="font-medium text-gray-800">
                            {(pageIndex - 1) * pageSize + 1} -{" "}
                            {Math.min(pageIndex * pageSize, totalItems)}
                        </span>
                        <span className="mx-1"> / </span>
                        <span className="font-medium text-gray-800">{totalItems}</span>
                    </div>
                )}
                <Pagination
                    current={pageIndex}
                    total={totalItems}
                    pageSize={pageSize}
                    onChange={(page, size) => {
                        setPageIndex(page);
                        setPageSize(size);
                        fetchGCNs(searchTerm, selectedCountry, page, size);
                    }}
                    showSizeChanger
                    pageSizeOptions={["5", "10", "20", "50"]}
                    locale={{ items_per_page: t("bản ghi") }}
                />
            </div>

            {/* Modal xóa */}
            <Modal
                title="Xác nhận xóa"
                open={showDeleteModal}
                onOk={handleDeletePartner}
                onCancel={() => setShowDeleteModal(false)}
                okText="Xác nhận xóa"
                cancelText="Hủy"
                okButtonProps={{
                    className: "bg-red-500 hover:bg-red-600 text-white",
                }}
            >
                <p>Bạn có chắc chắn muốn xóa Giấy chứng nhận (Văn bằng) này không?</p>
            </Modal>

            <ECertPreviewModal_KH
                open={scanModalOpen}
                onClose={() => setScanModalOpen(false)}
                title={`Văn bằng điện tử / Scan GCN - ${scanTarget?.soBang || `#${scanTarget?.id || ""}`}`}
                fileSrc={scanImageSrc}
                rawFileName={scanRawFileName}
                loading={loadingScan}
                fileName={`GCN_KH_${scanTarget?.soBang || scanTarget?.id || "ecert"}`}
                laVanBangDienTu={scanTarget?.laVanBangDienTu !== undefined ? Boolean(scanTarget.laVanBangDienTu) : true}
                maXacThucDienTu={scanTarget?.maXacThucDienTu}
                thongTinChuKySo={scanTarget?.thongTinChuKySo}
            />
        </div>
    );
}

export default GCN_NH_CAMList;
