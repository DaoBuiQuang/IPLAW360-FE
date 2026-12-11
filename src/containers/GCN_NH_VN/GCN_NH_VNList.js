import { useNavigate, useNavigationType } from "react-router-dom";
import React, { useState, useEffect } from "react";
import callAPI from "../../utils/api";
import { isDisplayableImage, resolveFileUrl } from "../../utils/fileUrlHelper";
import Select from "react-select";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { Modal, Pagination } from "antd";
import dayjs from "dayjs";
import SearchCreatableSelect from "../../components/commom/SearchCreatableSelect";
import { exportToExcel } from "../../components/ExportFile/ExportExcel";
import GcnScanPreviewModal, { fetchGcnScanImage } from "../../components/commom/GcnScanPreviewModal";
import {
  TINH_TRANG_PHAP_LY_OPTIONS,
  getTinhTrangPhapLyLabel,
  getTinhTrangPhapLyBadgeClass,
  GCN_VN_DEADLINE_FILTER_OPTIONS,
} from "../../constants/gcnVnConstants";

const FILTER_STORAGE_KEY_GCN_VN = "gcnNhVnListFilters";
const STATE_STORAGE_KEY_GCN_VN = "gcnNhVnListState";
const PAGE_STORAGE_KEY_GCN_VN = "gcnNhVnListPage";

function GCN_NH_VNList() {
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
  const [customerOptions, setCustomerOptions] = useState([]);
  const [partnerOptions, setPartnerOptions] = useState([]);
  const [brandOptions, setBrandOptions] = useState([]);
  const [staffOptions, setStaffOptions] = useState([]);

  const [selectedTinhTrangPhapLy, setSelectedTinhTrangPhapLy] = useState(null);
  const [selectedMaNguoiTiepNhan, setSelectedMaNguoiTiepNhan] = useState(null);
  const [selectedDeadlineFilter, setSelectedDeadlineFilter] = useState(null);
  const [selectedChiDinhNV, setSelectedChiDinhNV] = useState(null);

  const [scanModalOpen, setScanModalOpen] = useState(false);
  const [scanImageSrc, setScanImageSrc] = useState(null);
  const [scanTarget, setScanTarget] = useState(null);
  const [loadingScan, setLoadingScan] = useState(false);

  const handleOpenScan = async (gcn) => {
    setScanTarget(gcn);
    setScanModalOpen(true);
    const inlineImg = gcn.anhBang || gcn.linkScan;
    if (inlineImg) {
      setScanImageSrc(inlineImg);
      setLoadingScan(false);
      return;
    }
    setScanImageSrc(null);
    setLoadingScan(true);
    try {
      const img = await fetchGcnScanImage({ id: gcn.id, isCam: false });
      setScanImageSrc(img);
    } catch (err) {
      console.error("Lỗi tải ảnh scan GCN VN:", err);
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
  const [gcnToDelete, setGcnToDelete] = useState(null);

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
      localStorage.setItem(PAGE_STORAGE_KEY_GCN_VN, page.toString());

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
      const ttp =
        overrideFilters && overrideFilters.tinhTrangPhapLy !== undefined
          ? overrideFilters.tinhTrangPhapLy
          : selectedTinhTrangPhapLy;
      const ntn =
        overrideFilters && overrideFilters.maNguoiTiepNhan !== undefined
          ? overrideFilters.maNguoiTiepNhan
          : selectedMaNguoiTiepNhan;
      const dl =
        overrideFilters && overrideFilters.deadlineFilter !== undefined
          ? overrideFilters.deadlineFilter
          : selectedDeadlineFilter;
      const cdnv =
        overrideFilters && overrideFilters.laBangChiDinhNghiepVu !== undefined
          ? overrideFilters.laBangChiDinhNghiepVu
          : selectedChiDinhNV;

      const response = await callAPI({
        method: "post",
        endpoint: "/gcn_nh/list",
        data: {
          soBang: searchValue,
          customerName: cn,
          partnerName: pn,
          brandName: bn,
          tinhTrangPhapLy: ttp || undefined,
          maNguoiTiepNhan: ntn || undefined,
          deadlineFilter: dl || undefined,
          laBangChiDinhNghiepVu:
            cdnv !== null && cdnv !== undefined && cdnv !== "" ? cdnv : undefined,
          // nếu API có filter maQuocGia thì thêm countryCode ở đây
          pageSize: size,
          pageIndex: page,
        },
      });

      setGCN_NHS(response.data || []);
      setTotalItems(response.pagination?.totalItems || 0);
      setPageIndex(response.pagination?.pageIndex || 1);
      setPageSize(response.pagination?.pageSize || 10);
    } catch (error) {
      console.error("Lỗi khi lấy dữ liệu GCN VN:", error);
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
      const [custRes, partnerRes, brandRes, staffRes] = await Promise.allSettled([
        callAPI({ method: "post", endpoint: "/customers/by-name", data: {} }),
        callAPI({ method: "post", endpoint: "/partner/all", data: {} }),
        callAPI({ method: "post", endpoint: "/brand/shortlist", data: {} }),
        callAPI({ method: "post", endpoint: "/staff/basiclist", data: {} }),
      ]);
      if (staffRes.status === "fulfilled") {
        const raw = Array.isArray(staffRes.value) ? staffRes.value : staffRes.value?.data || [];
        setStaffOptions(
          raw.map((s) => ({
            value: s.maNhanSu,
            label: `${s.hoTen || s.maNhanSu}${s.maNhanSu ? ` (${s.maNhanSu})` : ""}`,
          }))
        );
      }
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
      localStorage.getItem(PAGE_STORAGE_KEY_GCN_VN) || "1",
      10
    );
    const savedFiltersString = localStorage.getItem(FILTER_STORAGE_KEY_GCN_VN);
    const savedStateString = localStorage.getItem(STATE_STORAGE_KEY_GCN_VN);

    fetchCountries();
    fetchFilterOptions();

    if (navigationType === "POP" && savedStateString) {
      // 👉 Trường hợp Back: load từ cache, sau đó refresh dữ liệu mới nhất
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
        setSelectedTinhTrangPhapLy(savedFilters.tinhTrangPhapLy || null);
        setSelectedMaNguoiTiepNhan(savedFilters.maNguoiTiepNhan || null);
        setSelectedDeadlineFilter(savedFilters.deadlineFilter || null);
        setSelectedChiDinhNV(
          savedFilters.laBangChiDinhNghiepVu !== undefined
            ? savedFilters.laBangChiDinhNghiepVu
            : null
        );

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
        console.error("Error parsing saved state/filters (GCN_VN)", e);
        fetchGCNs("", "", savedPage, pageSize);
      }
    } else {
      // 👉 Vào mới / PUSH: lấy filter (nếu có) và gọi API
      if (savedFiltersString) {
        try {
          const savedFilters = JSON.parse(savedFiltersString);

          setSearchTerm(savedFilters.searchTerm || "");
          setSelectedCountry(savedFilters.selectedCountry || "");
          setCustomerName(savedFilters.customerName || "");
          setPartnerName(savedFilters.partnerName || "");
          setBrandName(savedFilters.brandName || "");
          setSelectedTinhTrangPhapLy(savedFilters.tinhTrangPhapLy || null);
          setSelectedMaNguoiTiepNhan(savedFilters.maNguoiTiepNhan || null);
          setSelectedDeadlineFilter(savedFilters.deadlineFilter || null);
          setSelectedChiDinhNV(
            savedFilters.laBangChiDinhNghiepVu !== undefined
              ? savedFilters.laBangChiDinhNghiepVu
              : null
          );

          fetchGCNs(
            savedFilters.searchTerm || "",
            savedFilters.selectedCountry || "",
            savedPage,
            pageSize,
            {
              customerName: savedFilters.customerName || "",
              partnerName: savedFilters.partnerName || "",
              brandName: savedFilters.brandName || "",
              tinhTrangPhapLy: savedFilters.tinhTrangPhapLy || null,
              maNguoiTiepNhan: savedFilters.maNguoiTiepNhan || null,
              deadlineFilter: savedFilters.deadlineFilter || null,
              laBangChiDinhNghiepVu: savedFilters.laBangChiDinhNghiepVu ?? null,
            }
          );
        } catch (e) {
          console.error("Error parsing saved filters (GCN_VN)", e);
          fetchGCNs("", "", savedPage, pageSize);
        }
      } else {
        fetchGCNs("", "", savedPage, pageSize);
      }
    }

    if (!localStorage.getItem(PAGE_STORAGE_KEY_GCN_VN)) {
      localStorage.setItem(PAGE_STORAGE_KEY_GCN_VN, "1");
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
      tinhTrangPhapLy: selectedTinhTrangPhapLy,
      maNguoiTiepNhan: selectedMaNguoiTiepNhan,
      deadlineFilter: selectedDeadlineFilter,
      laBangChiDinhNghiepVu: selectedChiDinhNV,
    };
    localStorage.setItem(
      FILTER_STORAGE_KEY_GCN_VN,
      JSON.stringify(filtersToSave)
    );
  }, [
    searchTerm,
    selectedCountry,
    customerName,
    partnerName,
    brandName,
    selectedTinhTrangPhapLy,
    selectedMaNguoiTiepNhan,
    selectedDeadlineFilter,
    selectedChiDinhNV,
  ]);

  // Lưu list + paging vào localStorage
  useEffect(() => {
    const stateToSave = {
      gcn_nhs,
      totalItems,
      pageIndex,
      pageSize,
    };
    localStorage.setItem(
      STATE_STORAGE_KEY_GCN_VN,
      JSON.stringify(stateToSave)
    );
  }, [gcn_nhs, totalItems, pageIndex, pageSize]);

  // Xử lý xóa Giấy chứng nhận
  const handleDeleteGCN = async () => {
    if (!gcnToDelete?.id) return;
    try {
      await callAPI({
        method: "post",
        endpoint: "/gcn_nh_vn/delete",
        data: { id: gcnToDelete.id },
      });
      setShowDeleteModal(false);
      setGcnToDelete(null);
      fetchGCNs(searchTerm, selectedCountry, pageIndex, pageSize);
    } catch (error) {
      console.error("Lỗi khi xóa giấy chứng nhận:", error);
    }
  };

  const handleClearFilters = () => {
    setSearchTerm("");
    setSelectedCountry("");
    setCustomerName("");
    setPartnerName("");
    setBrandName("");
    setSelectedTinhTrangPhapLy(null);
    setSelectedMaNguoiTiepNhan(null);
    setSelectedDeadlineFilter(null);
    setSelectedChiDinhNV(null);
    setPageIndex(1);
    localStorage.setItem(PAGE_STORAGE_KEY_GCN_VN, "1");
    localStorage.setItem(
      FILTER_STORAGE_KEY_GCN_VN,
      JSON.stringify({
        searchTerm: "",
        selectedCountry: "",
        customerName: "",
        partnerName: "",
        brandName: "",
        tinhTrangPhapLy: null,
        maNguoiTiepNhan: null,
        deadlineFilter: null,
        laBangChiDinhNghiepVu: null,
      })
    );
    fetchGCNs("", "", 1, pageSize, {
      customerName: "",
      partnerName: "",
      brandName: "",
      tinhTrangPhapLy: null,
      maNguoiTiepNhan: null,
      deadlineFilter: null,
      laBangChiDinhNghiepVu: null,
    });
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
          📌 Danh sách Giấy chứng nhận Việt Nam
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
              onClick={() => navigate("/gcn_nhadd")}
              className="bg-[#009999] hover:bg-[#007a7a] text-white px-5 py-3 rounded-lg shadow-md transition"
            >
              Thêm mới
            </button>
            <button
              type="button"
              onClick={() => {
                const exportCols = [
                  { key: "soBang", label: "Số bằng" },
                  { key: "soDon", label: "Số đơn gốc" },
                  { key: "maHoSo", label: "Mã hồ sơ" },
                  { key: "tenKhachHang", label: "Chủ bằng" },
                  { key: "tenDoiTac", label: "Đại diện SHCN" },
                  { key: "tenNhanHieu", label: "Tên nhãn hiệu" },
                  { key: "dsNhomSPDV", label: "Nhóm SP/DV" },
                  { key: "tinhTrangPhapLy", label: "Tình trạng pháp lý" },
                  { key: "maNguoiTiepNhan", label: "Người phụ trách" },
                  { key: "laBangChiDinhNghiepVu", label: "Chỉ định nghiệp vụ" },
                  { key: "ngayCapBang", label: "Ngày cấp bằng" },
                  { key: "ngayHetHanBang", label: "Ngày hết hạn bằng" },
                  { key: "hanGiaHan", label: "Hạn gia hạn" },
                ];
                const rows = (gcn_nhs || []).map((item) => ({
                  soBang: item.soBang || "",
                  soDon: item.soDon || "",
                  maHoSo: item.maHoSo || "",
                  tenKhachHang: item.tenKhachHang || "",
                  tenDoiTac: item.tenDoiTac || "",
                  tenNhanHieu: item.tenNhanHieu || "",
                  dsNhomSPDV: item.dsNhomSPDV || "",
                  tinhTrangPhapLy: getTinhTrangPhapLyLabel(item.tinhTrangPhapLy),
                  maNguoiTiepNhan: item.tenNguoiTiepNhan || item.maNguoiTiepNhan || "",
                  laBangChiDinhNghiepVu: item.laBangChiDinhNghiepVu ? "Có" : "Không",
                  ngayCapBang: item.ngayCapBang ? dayjs(item.ngayCapBang).format("DD/MM/YYYY") : "",
                  ngayHetHanBang: item.ngayHetHanBang ? dayjs(item.ngayHetHanBang).format("DD/MM/YYYY") : "",
                  hanGiaHan: item.hanGiaHan ? dayjs(item.hanGiaHan).format("DD/MM/YYYY") : "",
                }));
                exportToExcel(rows, exportCols, "Danh_sach_GCN_VN");
              }}
              className="bg-[#009999] hover:bg-[#007a7a] text-white px-5 py-3 rounded-lg shadow-md transition"
            >
              Xuất Excel
            </button>
            <button
              onClick={handleClearFilters}
              className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-5 py-3 rounded-lg shadow-md transition"
            >
              Xóa lọc
            </button>
          </div>
        </div>

        {/* Hàng filter nâng cao: chủ bằng / đại diện SHCN / nhãn hiệu + BA */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-3">
          <div>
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

          <div>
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

          <div>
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

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
              Người phụ trách
            </label>
            <Select
              options={staffOptions}
              value={
                selectedMaNguoiTiepNhan
                  ? staffOptions.find((s) => s.value === selectedMaNguoiTiepNhan) || {
                      value: selectedMaNguoiTiepNhan,
                      label: selectedMaNguoiTiepNhan,
                    }
                  : null
              }
              onChange={(opt) => {
                const val = opt?.value || null;
                setSelectedMaNguoiTiepNhan(val);
                fetchGCNs(searchTerm, selectedCountry, 1, pageSize, {
                  maNguoiTiepNhan: val,
                });
              }}
              placeholder="Chọn người phụ trách"
              className="text-left"
              isClearable
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
              Tình trạng pháp lý
            </label>
            <Select
              options={TINH_TRANG_PHAP_LY_OPTIONS}
              value={
                selectedTinhTrangPhapLy
                  ? TINH_TRANG_PHAP_LY_OPTIONS.find((o) => o.value === selectedTinhTrangPhapLy) || null
                  : null
              }
              onChange={(opt) => {
                const val = opt?.value || null;
                setSelectedTinhTrangPhapLy(val);
                fetchGCNs(searchTerm, selectedCountry, 1, pageSize, {
                  tinhTrangPhapLy: val,
                });
              }}
              placeholder="Tất cả tình trạng pháp lý"
              className="text-left"
              isClearable
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
              Hạn gia hạn / Hết hạn
            </label>
            <Select
              options={GCN_VN_DEADLINE_FILTER_OPTIONS}
              value={
                selectedDeadlineFilter
                  ? GCN_VN_DEADLINE_FILTER_OPTIONS.find((o) => o.value === selectedDeadlineFilter) || null
                  : null
              }
              onChange={(opt) => {
                const val = opt?.value || null;
                setSelectedDeadlineFilter(val);
                fetchGCNs(searchTerm, selectedCountry, 1, pageSize, {
                  deadlineFilter: val,
                });
              }}
              placeholder="Lọc theo hạn văn bằng"
              className="text-left"
              isClearable
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
              Phân loại chỉ định nghiệp vụ
            </label>
            <Select
              options={[
                { value: true, label: "📌 Bằng chỉ định nghiệp vụ" },
                { value: false, label: "✅ Bằng IPAC theo đuổi" },
              ]}
              value={
                selectedChiDinhNV !== null && selectedChiDinhNV !== undefined
                  ? [
                      { value: true, label: "📌 Bằng chỉ định nghiệp vụ" },
                      { value: false, label: "✅ Bằng IPAC theo đuổi" },
                    ].find((o) => o.value === selectedChiDinhNV) || null
                  : null
              }
              onChange={(opt) => {
                const val = opt ? opt.value : null;
                setSelectedChiDinhNV(val);
                fetchGCNs(searchTerm, selectedCountry, 1, pageSize, {
                  laBangChiDinhNghiepVu: val,
                });
              }}
              placeholder="Tất cả văn bằng"
              className="text-left"
              isClearable
            />
          </div>
        </div>
      </div>

      {/* Tổng số kết quả */}
      <div className="mb-2 text-left text-gray-600 text-xl">
        {t("Tìm thấy")} <b className="text-blue-600">{totalItems}</b>{" "}
        {t("kết quả")}
      </div>

      {/* Bảng */}
      <div className="w-full overflow-x-auto">
        <table className="w-full border-collapse bg-white text-sm mt-4 overflow-hidden rounded-lg border shadow">
          <thead>
            <tr className=" text-[#667085] text-center font-normal">
              <th className="p-2 text-table">STT</th>
              <th className="p-2 text-table">Số bằng</th>
              <th className="p-2 text-table">Loại bằng</th>
              <th className="p-2 text-table">Số đơn</th>
              <th className="p-2 text-table">Mã hồ sơ</th>
              <th className="p-2 text-table">Tên chủ bằng</th>
              <th className="p-2 text-table">Đại diện SHCN</th>
              <th className="p-2 text-table">Tên nhãn hiệu</th>
              <th className="p-2 text-table">Ảnh nhãn hiệu</th>
              <th className="p-2 text-table">Ảnh scan GCN</th>
              <th className="p-2 text-table">Nhóm SPDV</th>
              <th className="p-2 text-table">Ngày nộp đơn</th>
              <th className="p-2 text-table">Ngày cấp bằng</th>
              <th className="p-2 text-table">Ghi chú</th>
              <th className="p-2 text-table">Mã quốc gia</th>
              <th className="p-2 text-table">Ngày yêu cầu gia hạn</th>
              <th className="p-2 text-table">Ngày hết hạn bằng</th>
              <th className="p-2 text-center text-table"></th>
            </tr>
          </thead>
          <tbody>
            {gcn_nhs.map((gcn_nh, index) => {
              const isFrozenOriginal = Number(gcn_nh.bangGoc) === 1;
              const idGcnGoc = gcn_nh.idGCN_NH_Goc || gcn_nh.gcnCha?.id;
              const soBangGoc = gcn_nh.soBangGoc || gcn_nh.gcnCha?.soBang;
              const ngayCapGoc = gcn_nh.ngayCapBangGoc || gcn_nh.gcnCha?.ngayCapBang;

              let baseText = "Bằng gốc";
              let baseBadgeClass = isFrozenOriginal
                ? "bg-gray-200 text-gray-700 border-gray-300"
                : "bg-emerald-50 text-emerald-700 border-emerald-200";

              if (Number(gcn_nh.loaiBang) === 2) {
                baseText = "Đã sửa đổi";
                baseBadgeClass = "bg-blue-50 text-blue-700 border-blue-200";
              } else if (Number(gcn_nh.loaiBang) === 3 || Number(gcn_nh.loaiBang) === 4) {
                baseText = "Đã chuyển nhượng";
                baseBadgeClass = "bg-indigo-50 text-indigo-700 border-indigo-200";
              }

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
                    navigate(`/gcn_nhdetail/${gcn_nh.id}`);
                  }
                }}
              >
                <td className="p-2 text-table">{index + 1}</td>
                <td
                  className="p-2 text-table text-blue-500 hover:underline font-medium"
                >
                  <div className="flex flex-col items-center gap-0.5">
                    <span>{gcn_nh.soBang}</span>
                  </div>
                </td>
                <td className="p-2 text-table">
                  <div className="flex flex-col items-center justify-center gap-1">
                    {gcn_nh.dangSuaDoi && (
                      <span className="inline-block px-2 py-0.5 text-xs font-semibold rounded-full border bg-amber-100 text-amber-800 border-amber-300 shadow-sm">
                        ⏳ Đang sửa đổi
                      </span>
                    )}
                    {gcn_nh.dangChuyenQuyen && (
                      <span className="inline-block px-2 py-0.5 text-xs font-semibold rounded-full border bg-orange-100 text-orange-800 border-orange-300 shadow-sm">
                        ⏳ Đang chuyển nhượng
                      </span>
                    )}
                    <span className={`inline-block px-2 py-0.5 text-xs font-medium rounded-full border ${baseBadgeClass}`}>
                      {baseText}
                    </span>
                    {gcn_nh.tinhTrangPhapLy && gcn_nh.tinhTrangPhapLy !== "CON_HIEU_LUC" && (
                      <span
                        className={`inline-block px-2 py-0.5 text-[11px] font-medium rounded-full border ${getTinhTrangPhapLyBadgeClass(
                          gcn_nh.tinhTrangPhapLy
                        )}`}
                      >
                        {getTinhTrangPhapLyLabel(gcn_nh.tinhTrangPhapLy)}
                      </span>
                    )}
                    {gcn_nh.laBangChiDinhNghiepVu && (
                      <span className="inline-block px-2 py-0.5 text-[11px] font-medium rounded-full border bg-purple-50 text-purple-700 border-purple-200">
                        📌 Chỉ định NV
                      </span>
                    )}
                  </div>
                </td>
                <td className="p-2 text-table">{gcn_nh.soDon}</td>
                <td className="p-2 text-table">{gcn_nh.maHoSo}</td>
                <td className="p-2 text-table">{gcn_nh.tenKhachHang}</td>
                <td className="p-2 text-table">{gcn_nh.tenDoiTac}</td>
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
                  {gcn_nh.hasAnhBang === false ? (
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
                      📄 Xem scan
                    </button>
                  )}
                </td>
                <td className="p-2 text-table">{gcn_nh.dsNhomSPDV}</td>
                <td className="p-2 text-table">
                  {gcn_nh.ngayNopDon
                    ? new Date(gcn_nh.ngayNopDon).toLocaleDateString("vi-VN")
                    : ""}
                </td>
                <td className="p-2 text-table">
                  {gcn_nh.ngayCapBang
                    ? new Date(gcn_nh.ngayCapBang).toLocaleDateString("vi-VN")
                    : ""}
                </td>
                <td className="p-2 text-table">{gcn_nh.ghiChu}</td>
                <td className="p-2 text-table">{gcn_nh.maQuocGia}</td>

                {/* Hạn gia hạn */}
                <td className="p-2 text-table">
                  {gcn_nh.hanGiaHan ? (
                    <>
                      {new Date(gcn_nh.hanGiaHan).toLocaleDateString("vi-VN")}
                      <div
                        className={`text-xs font-semibold ${
                          (() => {
                            const diff = Math.ceil(
                              (new Date(gcn_nh.hanGiaHan) - new Date()) /
                                (1000 * 60 * 60 * 24)
                            );
                            return diff < 0 ? "text-red-600" : "text-sky-600";
                          })()
                        }`}
                      >
                        {(() => {
                          const diff = Math.ceil(
                            (new Date(gcn_nh.hanGiaHan) - new Date()) /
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

                {/* Ngày hết hạn bằng */}
                <td className="p-2 text-table">
                  {(() => {
                    const effectiveNgayHetHan =
                      gcn_nh.ngayHetHanBang ||
                      (gcn_nh.ngayNopDon && dayjs(gcn_nh.ngayNopDon).isValid()
                        ? dayjs(gcn_nh.ngayNopDon).add(10, "year").format("YYYY-MM-DD")
                        : null);
                    if (!effectiveNgayHetHan) return "";
                    const diff = Math.ceil(
                      (new Date(effectiveNgayHetHan) - new Date()) /
                        (1000 * 60 * 60 * 24)
                    );
                    return (
                      <>
                        {new Date(effectiveNgayHetHan).toLocaleDateString("vi-VN")}
                        <div
                          className={`text-xs font-semibold ${
                            diff < 0 ? "text-red-600" : "text-sky-600"
                          }`}
                        >
                          {diff < 0
                            ? `Quá ${Math.abs(diff)} ngày`
                            : `Còn ${diff} ngày`}
                        </div>
                      </>
                    );
                  })()}
                </td>

                <td className="p-2 relative">
                  {(role === "admin" || role === "staff") && (
                    <div
                      className="hidden group-hover:flex gap-2 absolute right-2 top-1/2 -translate-y-1/2 bg-white p-1 rounded shadow-md z-10"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        className="px-3 py-1 bg-gray-200 rounded-md hover:bg-gray-300"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/gcn_nh_vnedit/${gcn_nh.id}`);
                        }}
                        title="Sửa thông tin"
                      >
                        📝
                      </button>
                      <button
                        className="px-3 py-1 bg-red-200 text-red-600 rounded-md hover:bg-red-300"
                        onClick={(e) => {
                          e.stopPropagation();
                          setGcnToDelete(gcn_nh);
                          setShowDeleteModal(true);
                        }}
                        title="Xóa giấy chứng nhận"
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

      {/* Modal xóa Giấy chứng nhận */}
      <Modal
        title="Xác nhận xóa"
        open={showDeleteModal}
        onOk={handleDeleteGCN}
        onCancel={() => {
          setShowDeleteModal(false);
          setGcnToDelete(null);
        }}
        okText="Xác nhận xóa"
        cancelText="Hủy"
        okButtonProps={{
          className: "bg-red-500 hover:bg-red-600 text-white",
        }}
      >
        <p>
          Bạn có chắc chắn muốn xóa Giấy chứng nhận số{" "}
          <b className="text-red-600">{gcnToDelete?.soBang || gcnToDelete?.id}</b> không?
        </p>
        <p className="text-xs text-gray-500 mt-2">
          Thao tác này sẽ hủy các vụ việc và giải phóng liên kết liên quan đến giấy chứng nhận.
        </p>
      </Modal>

      <GcnScanPreviewModal
        open={scanModalOpen}
        onClose={() => setScanModalOpen(false)}
        title={`Ảnh scan Giấy chứng nhận - ${scanTarget?.soBang || `#${scanTarget?.id || ""}`}`}
        imageSrc={scanImageSrc}
        loading={loadingScan}
        fileName={`GCN_VN_${scanTarget?.soBang || scanTarget?.id || "scan"}.png`}
      />
    </div>
  );
}

export default GCN_NH_VNList;
