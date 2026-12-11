import { useNavigate, useNavigationType } from "react-router-dom";
import React, { useState, useEffect } from "react";
import callAPI from "../../utils/api";
import { isDisplayableImage, resolveFileUrl } from "../../utils/fileUrlHelper";
import Select from "react-select";
import { exportToExcel } from "../../components/ExportFile/ExportExcel";
import FieldSelector from "../../components/FieldSelector";
import dayjs from 'dayjs';
import { useSelector } from 'react-redux';
import { DatePicker, Modal, Spin, Pagination } from 'antd';
import { useTranslation } from "react-i18next";
import SearchCreatableSelect from "../../components/commom/SearchCreatableSelect";
import { showInfo } from "../../components/commom/Notification";

const FILTER_STORAGE_KEY_TD = "applicationTdNhVnListFilters";
const STATE_STORAGE_KEY_TD = "applicationTdNhVnListState";
const PAGE_STORAGE_KEY_TD = "applicationTdNhVnListPage";

function Application_TD_NH_VNList() {
  const role = useSelector((state) => state.auth.role);
  const { t } = useTranslation();
  const navigate = useNavigate();
  const navigationType = useNavigationType();

  const [loading, setLoading] = useState(false);
  const [applications, setApplications] = useState([]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [applicationToDelete, setApplicationToDelete] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [productAndService, setProductAndService] = useState([]);
  const [selectedProductAndService, setSelectedProductAndService] = useState([]);
  const [selectedTrangThaiDon, setSelectedTrangThaiDon] = useState(null);

  const [selectedField, setSelectedField] = useState(null);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [selectedHanXuLy, setSelectedHanXuLy] = useState(null);
  const [sortByHanXuLy, setSortByHanXuLy] = useState(false);
  const [selectedHanTraLoi, setSelectedHanTraLoi] = useState(null);
  const [sortByHanTraLoi, setSortByHanTraLoi] = useState(false);
  const [pageIndex, setPageIndex] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalItems, setTotalItems] = useState(0);

  const [customerName, setCustomerName] = useState("");
  const [partnerName, setPartnerName] = useState("");
  const [brandName, setBrandName] = useState("");
  const [customerOptions, setCustomerOptions] = useState([]);
  const [partnerOptions, setPartnerOptions] = useState([]);
  const [brandOptions, setBrandOptions] = useState([]);

  const applicationSearchOptions = React.useMemo(() => {
    const list = [];
    const seen = new Set();
    (applications || []).forEach((app) => {
      if (app.soDon && !seen.has(app.soDon)) {
        seen.add(app.soDon);
        list.push({
          value: app.soDon,
          label: `Số đơn: ${app.soDon}${app.tenNhanHieu ? ` - ${app.tenNhanHieu}` : ""}`,
        });
      }
      if (app.maHoSoVuViec && !seen.has(app.maHoSoVuViec)) {
        seen.add(app.maHoSoVuViec);
        list.push({
          value: app.maHoSoVuViec,
          label: `Mã HSVV: ${app.maHoSoVuViec}${app.tenNhanHieu ? ` - ${app.tenNhanHieu}` : ""}`,
        });
      }
    });
    return list;
  }, [applications]);

  const filterCondition = {
    selectedField: selectedField?.value || "",
    fromDate,
    toDate,
    hanXuLyFilter: selectedHanXuLy?.value || "",
    hanTraLoiFilter: selectedHanTraLoi?.value || "",
    sortByHanXuLy: sortByHanXuLy,
    sortByHanTraLoi: sortByHanTraLoi,
  };

  const trangThaiDonOptions = [
    { value: "Nộp đơn", label: "Nộp đơn" },
    { value: "Hoàn thành tài liệu", label: "Hoàn thành tài liệu" },
    { value: "Thẩm định hình thức", label: "Thẩm định hình thức" },
    { value: "Công bố đơn", label: "Công bố đơn" },
    { value: "Thẩm định nội dung", label: "Thẩm định nội dung" },
    { value: "Trả lời thẩm định nội dung", label: "Trả lời thẩm định nội dung" },
    { value: "Hoàn tất nhận bằng", label: "Hoàn tất nhận bằng" },
    { value: "Chờ nhận bằng", label: "Chờ nhận bằng" },
    { label: "Loại đơn", labelEn: "Application Type", key: "loaiDon" },
  ];

  const allFieldOptions = [
    { label: "Số Đơn tách", labelEn: "Divisional App No", key: "soDon" },
    { label: "Số Đơn gốc", labelEn: "Parent App No", key: "soDonGoc" },
    { label: "Ngày nộp đơn gốc", labelEn: "Parent Filing Date", key: "ngayNopDonGoc" },
    { label: "Ngày nộp đơn tách", labelEn: "Filing Date", key: "ngayNopDon" },
    { label: "Mã HSVV", labelEn: "Matter code", key: "maHoSoVuViec" },
    { label: "Ngày yêu cầu tách đơn", key: "ngayYeuCau" },
    { label: "Ngày ghi nhận tách đơn", key: "ngayGhiNhanTachDon" },
    { label: "Lần tách đơn", key: "lanTachDon" },
    { label: "Tên khách hàng", labelEn: "Client Name", key: "tenKhachHang" },
    { label: "Tên đối tác", labelEn: "Partner Name", key: "tenDoiTac" },
    { label: "Tên nhãn hiệu", labelEn: "Trademark", key: "tenNhanHieu" },
    { label: "Ảnh nhãn hiệu", labelEn: "Image", key: "linkAnh" },
    { label: "Nhóm SPDV", labelEn: "Class", key: "dsSPDV" },
    { label: "Tình trạng xử lý đơn", labelEn: "Next stage", key: "tinhTrangDon" },
    { label: "Trạng thái đơn", labelEn: "Next stage", key: "trangThaiVuViec" },
    { label: "Hạn trả lời Cục", labelEn: "Official Deadline", key: "hanTraLoi" },
    { label: "Hạn Cục xử lý", labelEn: "Soft Deadline", key: "hanXuLy" },
    { label: "Trạng thái hoàn thành TL", labelEn: "Outstanding Documents", key: "trangThaiHoanThienHoSoTaiLieu" },
    { label: "Ngày hoàn thành TL", labelEn: "Doc Completion", key: "ngayHoanThanhHoSoTaiLieu" },
    { label: "Ngày có KQ thẩm định hình thức", labelEn: "Formality Exam Result", key: "ngayKQThamDinhHinhThuc" },
    { label: "Ngày công bố đơn", labelEn: "Publication", key: "ngayCongBoDon" },
    { label: "Ngày kết quả thẩm định nội dung", labelEn: "Substantive Exam Result", key: "ngayKQThamDinhND" },
    { label: "Ngày TL kết quả thẩm định nội dung", labelEn: "Response To SE", key: "ngayTraLoiKQThamDinhND" },
    { label: "Ngày thông báo cấp bằng", labelEn: "Notice of Protection", key: "ngayThongBaoCapBang" },
    { label: "Hạn nộp phí cấp bằng", labelEn: "Deadline For Granting Payment", key: "hanNopPhiCapBang" },
    { label: "Ngày nộp phí cấp bằng", labelEn: "For Granting Payment", key: "ngayNopPhiCapBang" },
    { label: "Ngày nhận bằng", labelEn: "Certificate Receipt", key: "ngayNhanBang" },
    { label: "Số bằng", key: "soBang" },
    { label: "Ngày cấp bằng", key: "ngayCapBang" },
    { label: "Ngày hết hạn bằng", key: "ngayHetHanBang" },
    { label: "Ngày gửi bằng cho khách hàng", key: "ngayGuiBangChoKhachHang" },
    { label: "Loại đơn", labelEn: "Application Type", key: "loaiDon" },
  ];

  const hiddenFieldKeys = [
    "ngayHoanThanhHoSoTaiLieu",
    "ngayKQThamDinhHinhThuc",
    "ngayCongBoDon",
    "ngayKQThamDinhND",
    "ngayTraLoiKQThamDinhND",
    "ngayNopPhiCapBang",
    "soBang",
    "ngayCapBang",
    "ngayHetHanBang",
    "ngayGuiBangChoKhachHang",
    "ngayNhanBang",
    "ngayTraLoiKQThamDinhND",
    "dsSPDV",
    "ngayThongBaoCapBang",
    "hanNopPhiCapBang",
  ];

  const [showFieldModal, setShowFieldModal] = useState(false);
  const [selectedFields, setSelectedFields] = useState(
    allFieldOptions
      .filter((field) => !hiddenFieldKeys.includes(field.key))
      .map((field) => field.key)
  );

  const fetchApplications = async (
    searchValue,
    page = 1,
    size = 10,
    customFilterCondition = null,
    overrides = {}
  ) => {
    setLoading(true);
    try {
      localStorage.setItem(PAGE_STORAGE_KEY_TD, page.toString());

      const payload = {
        searchText: searchValue !== undefined ? searchValue : searchTerm,
        customerName: overrides.customerName !== undefined ? overrides.customerName : customerName,
        partnerName: overrides.partnerName !== undefined ? overrides.partnerName : partnerName,
        brandName: overrides.brandName !== undefined ? overrides.brandName : brandName,
        maSPDVList: overrides.selectedProductAndService !== undefined ? overrides.selectedProductAndService : selectedProductAndService,
        trangThaiDon: overrides.selectedTrangThaiDon !== undefined ? overrides.selectedTrangThaiDon : selectedTrangThaiDon,
        fields: (() => {
          const rawFields = overrides.selectedFields !== undefined ? overrides.selectedFields : selectedFields;
          const fieldsToSend = [...rawFields];
          if (fieldsToSend.includes("ngayGhiNhanTachDon") && !fieldsToSend.includes("ngayGhiNhanSuaDoi")) {
            fieldsToSend.push("ngayGhiNhanSuaDoi");
          }
          if (fieldsToSend.includes("lanTachDon") && !fieldsToSend.includes("lanSuaDoi")) {
            fieldsToSend.push("lanSuaDoi");
          }
          return fieldsToSend;
        })(),
        filterCondition: customFilterCondition || filterCondition,
        pageIndex: page,
        pageSize: size,
      };

      const response = await callAPI({
        method: "post",
        endpoint: "/application_td_nh_vn/list",
        data: payload,
      });

      setApplications(response.data || []);
      setTotalItems(response.pagination?.totalItems || 0);
      setPageIndex(response.pagination?.pageIndex || 1);
      setPageSize(response.pagination?.pageSize || 10);
    } catch (error) {
      console.error("Lỗi khi lấy danh sách tờ khai tách đơn đăng ký:", error);
      setApplications([]);
      setTotalItems(0);
    } finally {
      setLoading(false);
    }
  };

  const fetchItems = async () => {
    try {
      const response = await callAPI({
        method: "post",
        endpoint: "/productsandservices/list",
        data: {},
      });
      setProductAndService(response);
    } catch (error) {
      console.error("Lỗi khi lấy danh sách sản phẩm/dịch vụ:", error);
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

  const formatOptions = (data, valueKey, labelKey) => {
    return data.map((item) => ({
      value: item[valueKey],
      label: item[labelKey],
    }));
  };

  useEffect(() => {
    const savedPage = parseInt(localStorage.getItem(PAGE_STORAGE_KEY_TD) || "1", 10);
    const savedFiltersString = localStorage.getItem(FILTER_STORAGE_KEY_TD);
    const savedStateString = localStorage.getItem(STATE_STORAGE_KEY_TD);

    fetchItems();
    fetchFilterOptions();

    if (navigationType === "POP" && savedStateString) {
      try {
        const savedFilters = savedFiltersString ? JSON.parse(savedFiltersString) : {};
        const savedState = JSON.parse(savedStateString);

        setSearchTerm(savedFilters.searchTerm || "");
        setCustomerName(savedFilters.customerName || "");
        setPartnerName(savedFilters.partnerName || "");
        setBrandName(savedFilters.brandName || "");
        setSelectedProductAndService(savedFilters.selectedProductAndService || []);
        setSelectedTrangThaiDon(savedFilters.selectedTrangThaiDon || null);
        setSelectedField(savedFilters.selectedField || null);
        setFromDate(savedFilters.fromDate || "");
        setToDate(savedFilters.toDate || "");
        setSelectedHanXuLy(savedFilters.selectedHanXuLy || null);
        setSortByHanXuLy(savedFilters.sortByHanXuLy || false);
        setSelectedHanTraLoi(savedFilters.selectedHanTraLoi || null);
        setSortByHanTraLoi(savedFilters.sortByHanTraLoi || false);

        setApplications(savedState.applications || []);
        setTotalItems(savedState.totalItems || 0);
        setPageIndex(savedState.pageIndex || savedPage || 1);
        setPageSize(savedState.pageSize || 10);

        const restoredFilterCondition = {
          selectedField: savedFilters.selectedField?.value || "",
          fromDate: savedFilters.fromDate || "",
          toDate: savedFilters.toDate || "",
          hanXuLyFilter: savedFilters.selectedHanXuLy?.value || "",
          hanTraLoiFilter: savedFilters.selectedHanTraLoi?.value || "",
          sortByHanXuLy: savedFilters.sortByHanXuLy || false,
          sortByHanTraLoi: savedFilters.sortByHanTraLoi || false,
        };

        fetchApplications(
          savedFilters.searchTerm || "",
          savedPage,
          savedState?.pageSize || pageSize,
          restoredFilterCondition,
          savedFilters
        );
      } catch (e) {
        console.error("Error parsing saved state/filters (TD_NH_VN)", e);
        fetchApplications("", savedPage, pageSize);
      }
    } else {
      if (savedFiltersString) {
        try {
          const savedFilters = JSON.parse(savedFiltersString);
          setSearchTerm(savedFilters.searchTerm || "");
          setCustomerName(savedFilters.customerName || "");
          setPartnerName(savedFilters.partnerName || "");
          setBrandName(savedFilters.brandName || "");
          setSelectedProductAndService(savedFilters.selectedProductAndService || []);
          setSelectedTrangThaiDon(savedFilters.selectedTrangThaiDon || null);
          setSelectedField(savedFilters.selectedField || null);
          setFromDate(savedFilters.fromDate || "");
          setToDate(savedFilters.toDate || "");
          setSelectedHanXuLy(savedFilters.selectedHanXuLy || null);
          setSortByHanXuLy(savedFilters.sortByHanXuLy || false);
          setSelectedHanTraLoi(savedFilters.selectedHanTraLoi || null);
          setSortByHanTraLoi(savedFilters.sortByHanTraLoi || false);

          const restoredFilterCondition = {
            selectedField: savedFilters.selectedField?.value || "",
            fromDate: savedFilters.fromDate || "",
            toDate: savedFilters.toDate || "",
            hanXuLyFilter: savedFilters.selectedHanXuLy?.value || "",
            hanTraLoiFilter: savedFilters.selectedHanTraLoi?.value || "",
            sortByHanXuLy: savedFilters.sortByHanXuLy || false,
            sortByHanTraLoi: savedFilters.sortByHanTraLoi || false,
          };

          fetchApplications(
            savedFilters.searchTerm || "",
            savedPage,
            pageSize,
            restoredFilterCondition,
            savedFilters
          );
        } catch (e) {
          console.error("Error parsing saved filters (TD_NH_VN)", e);
          fetchApplications("", savedPage, pageSize);
        }
      } else {
        fetchApplications("", savedPage, pageSize);
      }
    }

    if (!localStorage.getItem(PAGE_STORAGE_KEY_TD)) {
      localStorage.setItem(PAGE_STORAGE_KEY_TD, "1");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigationType]);

  useEffect(() => {
    const filtersToSave = {
      searchTerm,
      customerName,
      partnerName,
      brandName,
      selectedProductAndService,
      selectedTrangThaiDon,
      selectedField,
      fromDate,
      toDate,
      selectedHanXuLy,
      sortByHanXuLy,
      selectedHanTraLoi,
      sortByHanTraLoi,
      selectedFields,
    };
    localStorage.setItem(FILTER_STORAGE_KEY_TD, JSON.stringify(filtersToSave));
  }, [
    searchTerm,
    customerName,
    partnerName,
    brandName,
    selectedProductAndService,
    selectedTrangThaiDon,
    selectedField,
    fromDate,
    toDate,
    selectedHanXuLy,
    sortByHanXuLy,
    selectedHanTraLoi,
    sortByHanTraLoi,
    selectedFields,
  ]);

  useEffect(() => {
    const stateToSave = {
      applications,
      totalItems,
      pageIndex,
      pageSize,
    };
    localStorage.setItem(STATE_STORAGE_KEY_TD, JSON.stringify(stateToSave));
  }, [applications, totalItems, pageIndex, pageSize]);

  const columns = allFieldOptions
    .filter((field) => selectedFields.includes(field.key))
    .map((field) => ({ label: field.label, labelEn: field.labelEn, key: field.key }));

  const fieldOptions = [
    { value: "ngayNopDon", label: "Ngày nộp đơn" },
    { value: "ngayYeuCau", label: "Ngày yêu cầu tách đơn" },
    { value: "ngayGhiNhanTachDon", label: "Ngày ghi nhận tách đơn" },
    { value: "ngayHoanThanhHoSoTaiLieu", label: "Ngày Hoàn thành tài liệu" },
    { value: "ngayKQThamDinhHinhThuc", label: "Ngày chấp nhận đơn hợp lệ" },
    { value: "ngayCongBoDon", label: "Ngày công bố đơn" },
    { value: "ngayKQThamDinhND", label: "Ngày kết quả thẩm định nội dung đơn" },
    { value: "ngayThongBaoCapBang", label: "Ngày thông báo cấp bằng" },
    { value: "ngayNopPhiCapBang", label: "Ngày nộp phí cấp bằng" },
    { value: "ngayGuiBangChoKhachHang", label: "Ngày gửi bằng cho khách hàng" },
    { value: "ngayHetHanBang", label: "Ngày hết hạn bằng" },
  ];

  const hanOptions = [
    { value: "<30", label: "Còn hạn dưới 30 ngày" },
    { value: "<15", label: "Còn hạn dưới 15 ngày" },
    { value: "<7", label: "Còn hạn dưới 7 ngày" },
    { value: "overdue", label: "Đã quá hạn" },
  ];

  const getTenSPDVChuoi = (spdvList) => {
    if (!Array.isArray(spdvList) || spdvList.length === 0) return "";
    return spdvList
      .map((sp) => {
        const found = productAndService.find((p) => p.maSPDV === sp.maSPDV);
        return found?.tenSPDV || `${sp.maSPDV}`;
      })
      .join(", ");
  };

  const handleDeleteApplication = async () => {
    try {
      await callAPI({
        method: "post",
        endpoint: "/application/delete",
        data: { maDonDangKy: applicationToDelete },
      });
      setShowDeleteModal(false);
      setApplicationToDelete(null);
      fetchApplications(searchTerm, pageIndex, pageSize);
    } catch (error) {
      console.error("Lỗi khi xóa đơn đăng ký:", error);
      setShowDeleteModal(false);
      setApplicationToDelete(null);
    }
  };

  const handleClearFilters = () => {
    setSelectedProductAndService([]);
    setSelectedTrangThaiDon(null);
    setSelectedField(null);
    setFromDate("");
    setToDate("");
    setSelectedHanXuLy(null);
    setSortByHanXuLy(false);
    setSelectedHanTraLoi(null);
    setSortByHanTraLoi(false);
    setCustomerName("");
    setPartnerName("");
    setBrandName("");
    setSearchTerm("");
    fetchApplications("", 1, pageSize, {
      selectedField: "",
      fromDate: "",
      toDate: "",
      hanXuLyFilter: "",
      hanTraLoiFilter: "",
      sortByHanXuLy: false,
      sortByHanTraLoi: false,
    }, {
      customerName: "",
      partnerName: "",
      brandName: "",
      selectedProductAndService: [],
      selectedTrangThaiDon: null,
    });
  };

  return (
    <div className="p-1 bg-gray-100 min-h-screen">
      <div className="bg-white p-4 rounded-lg shadow-md">
        <h2 className="text-2xl font-semibold text-gray-700 mb-4">
          📌 Danh sách đơn tách nhãn hiệu Việt Nam
        </h2>

        {/* Hàng Search chính */}
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-4">
          <div className="w-full md:w-1/3">
            <SearchCreatableSelect
              value={searchTerm}
              onChange={(val) => setSearchTerm(val)}
              onSearch={(keyword) =>
                fetchApplications(keyword !== undefined ? keyword : searchTerm, 1, pageSize)
              }
              options={applicationSearchOptions}
              placeholder="🔍 Nhập số đơn hoặc mã hồ sơ"
            />
          </div>
          <div className="flex gap-3 flex-wrap">
            <button
              onClick={() => fetchApplications(searchTerm, 1, pageSize)}
              className="bg-[#009999] hover:bg-[#007a7a] text-white px-5 py-3 rounded-lg shadow-md transition"
            >
              Tìm kiếm
            </button>
            <button
              type="button"
              onClick={() => {
                showInfo("Thông báo", "Vui lòng tách đơn trong danh sách Đơn đăng ký.");
                navigate("/applicationlist");
              }}
              className="bg-[#009999] hover:bg-[#007a7a] text-white px-5 py-3 rounded-lg shadow-md transition"
            >
              Thêm mới
            </button>
            <button
              onClick={() => exportToExcel(applications, allFieldOptions, "DanhSachDonDK_TachDon")}
              className="bg-[#009999] hover:bg-[#007a7a] text-white px-5 py-3 rounded-lg shadow-md transition"
            >
              Xuất Excel
            </button>
            <button
              onClick={() => setShowFieldModal(true)}
              className="bg-[#009999] hover:bg-[#007a7a] text-white px-5 py-3 rounded-lg shadow-md transition"
            >
              Chọn cột hiển thị
            </button>
            <button
              onClick={handleClearFilters}
              className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-5 py-3 rounded-lg shadow-md transition"
            >
              Xóa lọc
            </button>
          </div>
        </div>

        {/* Filters */}
        <div>
          <div className="flex flex-wrap gap-3">
            <div className="w-full md:w-1/6">
              <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
                Khách hàng
              </label>
              <SearchCreatableSelect
                value={customerName || ""}
                onChange={(val) => setCustomerName(val)}
                onSearch={() => fetchApplications(searchTerm, 1, pageSize)}
                options={customerOptions}
                placeholder="Nhập tên khách hàng"
              />
            </div>
            <div className="w-full md:w-1/6">
              <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
                Đối tác
              </label>
              <SearchCreatableSelect
                value={partnerName || ""}
                onChange={(val) => setPartnerName(val)}
                onSearch={() => fetchApplications(searchTerm, 1, pageSize)}
                options={partnerOptions}
                placeholder="Nhập tên đối tác"
              />
            </div>
            <div className="w-full md:w-1/6">
              <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
                Nhãn hiệu
              </label>
              <SearchCreatableSelect
                value={brandName || ""}
                onChange={(val) => setBrandName(val)}
                onSearch={() => fetchApplications(searchTerm, 1, pageSize)}
                options={brandOptions}
                placeholder="Nhập tên nhãn hiệu"
              />
            </div>

            {/* Sản phẩm dịch vụ */}
            <div className="w-full md:w-1/6">
              <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
                Sản phẩm dịch vụ
              </label>
              <Select
                options={formatOptions(productAndService, "maSPDV", "tenSPDV")}
                value={formatOptions(productAndService, "maSPDV", "tenSPDV").filter((opt) =>
                  selectedProductAndService?.includes(opt.value)
                )}
                onChange={(selectedOptions) =>
                  setSelectedProductAndService(
                    selectedOptions ? selectedOptions.map((opt) => opt.value) : []
                  )
                }
                placeholder="Chọn SPDV"
                className="text-left"
                isClearable
                isMulti
              />
            </div>

            {/* Trạng thái đơn */}
            <div className="w-full md:w-1/6">
              <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
                Trạng thái đơn
              </label>
              <Select
                options={trangThaiDonOptions}
                value={trangThaiDonOptions.find((opt) => opt.value === selectedTrangThaiDon)}
                onChange={(selectedOption) =>
                  setSelectedTrangThaiDon(selectedOption ? selectedOption.value : null)
                }
                placeholder="Chọn trạng thái đơn"
                className="text-left"
                isClearable
              />
            </div>

            {/* Hạn xử lý */}
            <div className="w-full md:w-1/6">
              <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
                Lọc theo hạn xử lý
              </label>
              <Select
                options={hanOptions}
                value={selectedHanXuLy}
                onChange={(option) => setSelectedHanXuLy(option)}
                placeholder="Lọc theo hạn xử lý"
                isClearable
                className="text-left"
              />
              <div className="mt-2 flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={sortByHanXuLy}
                  onChange={(e) => {
                    setSortByHanXuLy(e.target.checked);
                    if (e.target.checked) setSortByHanTraLoi(false);
                  }}
                />
                <label>Sắp xếp theo hạn xử lý</label>
              </div>
            </div>

            {/* Hạn trả lời */}
            <div className="w-full md:w-1/6">
              <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
                Lọc theo hạn trả lời
              </label>
              <Select
                options={hanOptions}
                value={selectedHanTraLoi}
                onChange={(option) => setSelectedHanTraLoi(option)}
                placeholder="Lọc theo hạn trả lời"
                isClearable
                className="text-left"
              />
              <div className="mt-2 flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={sortByHanTraLoi}
                  onChange={(e) => {
                    setSortByHanTraLoi(e.target.checked);
                    if (e.target.checked) setSortByHanXuLy(false);
                  }}
                />
                <label>Sắp xếp theo hạn trả lời</label>
              </div>
            </div>

            {/* Dòng 2: Lọc theo thời gian */}
            <div className="w-full ">
              <div className="flex flex-wrap gap-3">
                <div className="w-full md:w-1/4">
                  <Select
                    options={fieldOptions}
                    value={selectedField}
                    onChange={(option) => setSelectedField(option)}
                    placeholder="Chọn trường ngày"
                    className="text-left"
                    isClearable
                  />
                </div>
                <DatePicker
                  value={fromDate ? dayjs(fromDate) : null}
                  onChange={(date) =>
                    setFromDate(dayjs.isDayjs(date) && date.isValid() ? date.format("YYYY-MM-DD") : "")
                  }
                  format="DD/MM/YYYY"
                  placeholder="Từ ngày"
                  className="w-full md:w-1/6"
                />
                <DatePicker
                  value={toDate ? dayjs(toDate) : null}
                  onChange={(date) =>
                    setToDate(dayjs.isDayjs(date) && date.isValid() ? date.format("YYYY-MM-DD") : "")
                  }
                  format="DD/MM/YYYY"
                  placeholder="Đến ngày"
                  className="w-full md:w-1/6"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="mb-2 text-left text-gray-600 text-xl">
        {t("Tìm thấy")} <b className="text-blue-600">{totalItems}</b> {t("kết quả")}
      </div>

      <div class="overflow-x-auto mt-4 overflow-hidden rounded-lg border shadow">

        <Spin spinning={loading} tip="Loading..." size="large">
          <table className="w-full border-collapse bg-white text-sm ">
            <thead>
              <tr className="text-[#667085] text-center font-normal">
                <th className="p-2 text-table">
                  <div className="leading-tight">
                    STT
                    <div className="text-xs text-gray-700">No.</div> {/* đổi từ gray-400 sang gray-700 */}
                  </div>
                </th>
                {columns.map((col) => (
                  <th key={col.key} className="p-2 text-table">
                    <div className="leading-tight">
                      {col.label}
                      <div className="text-xs text-gray-700">{col.labelEn}</div> {/* đổi màu tại đây */}
                    </div>
                  </th>
                ))}
                <th className="p-2 text-table"></th>
              </tr>
            </thead>
            <tbody>
              {applications.length > 0 ? (applications.map((app, index) => (
                <tr key={app.maDonDangKy} className="group hover:bg-gray-100 text-center border-b relative">
                  <td className="p-2 text-table ">{index + 1}</td>
                  {columns.map((col, colIndex) => {
                    const commonClass = `p-2 text-table ${colIndex < columns.length - 1 ? "" : ""}`;
                    let content = app[col.key];

                    if (col.key === "ngayGhiNhanTachDon" || col.key === "ngayGhiNhanSuaDoi") {
                      content = app.ngayGhiNhanTachDon || app.ngayGhiNhanSuaDoi;
                    }
                    if (col.key === "lanTachDon" || col.key === "lanSuaDoi") {
                      content = app.lanTachDon ?? app.lanSuaDoi;
                    }
                    if (col.key === "soDonGoc") {
                      const maDonGoc = app.maDonDangKyGoc || app.donCha?.maDonDangKy;
                      const soDonGocVal = app.soDonGoc || app.donCha?.soDon || maDonGoc;
                      return (
                        <td
                          key={col.key}
                          className={`p-2 text-table ${maDonGoc ? "text-indigo-600 cursor-pointer hover:underline font-medium" : "text-gray-500"}`}
                          onClick={(e) => {
                            if (maDonGoc) {
                              e.stopPropagation();
                              navigate(`/applicationdetail/${maDonGoc}`);
                            }
                          }}
                        >
                          {soDonGocVal || "—"}
                        </td>
                      );
                    }
                    if (col.key === "ngayNopDonGoc") {
                      const rawDate = app.ngayNopDonGoc || app.donCha?.ngayNopDon;
                      return (
                        <td key={col.key} className={commonClass}>
                          {rawDate ? new Date(rawDate).toLocaleDateString("vi-VN") : "—"}
                        </td>
                      );
                    }

                    const isDateField = [
                      "ngayNopDon", "ngayNopDonGoc", "ngayHoanThanhHoSoTaiLieu", "ngayKQThamDinhHinhThuc",
                      "ngayCongBoDon", "ngayKQThamDinhND", "ngayTraLoiKQThamDinhND",
                      "ngayThongBaoCapBang", "ngayNopPhiCapBang", "ngayNhanBang",
                      "ngayCapBang", "ngayHetHanBang", "ngayGuiBangChoKhachHang", "hanNopPhiCapBang",
                      "ngayYeuCau", "ngayGhiNhanTachDon", "ngayGhiNhanSuaDoi"
                    ];

                    if (isDateField.includes(col.key)) {
                      return (
                        <td key={col.key} className={commonClass}>
                          {content ? new Date(content).toLocaleDateString("vi-VN") : ""}
                        </td>
                      );
                    }
                    if (col.key === "soDon") {
                      const maDon = app.maDonDangKy;
                      const hasDon = !!maDon;
                      const hasSoDon = !!content;

                      return (
                        <td
                          key={col.key}
                          className={`p-2 text-table ${hasDon ? "text-blue-500 cursor-pointer hover:underline" : "text-gray-500"
                            }`}
                          onClick={(e) => {
                            if (hasDon) {
                              e.stopPropagation();
                              navigate(`/applicationdetail/${maDon}`);
                            }
                          }}
                        >
                          {hasDon
                            ? hasSoDon
                              ? content
                              : "Chưa có số đơn"
                            : "Không có đơn đăng ký"}
                        </td>
                      );
                    }
                    if (col.key === "loaiDon") {
                      let text = "";
                      switch (app.loaiDon) {
                        case 1:
                          text = "Đơn gốc";
                          break;
                        case 2:
                          text = "Đơn sửa đổi";
                          break;
                        case 3:
                          text = "Đơn tách";
                          break;
                        default:
                          text = "Không xác định";
                          break;
                      }

                      return (
                        <td key={col.key} className="p-2 text-table">
                          {text}
                        </td>
                      );
                    }
                    if (col.key === "trangThaiVuViec") {
                      let text = "";
                      switch (app.trangThaiVuViec) {
                        case "1":
                          text = "Đang giải quyết";
                          break;
                        case "2":
                          text = "Cấp bằng";
                          break;
                        case "3":
                          text = "Từ chối";
                          break;
                        case "4":
                          text = "Rút đơn";
                          break;
                        case "5":
                          text = "Đóng đơn";
                          break;
                        default:
                          text = "Không xác định";
                          break;
                      }
                      return (
                        <td key={col.key} className="p-2 text-table">
                          {text}
                        </td>
                      );
                    }
                    // if (col.key === "maDonDangKy") {
                    //   return (
                    //     <td
                    //       key={col.key}
                    //       className={`${commonClass} text-blue-500 cursor-pointer hover:underline`}
                    //       onClick={(e) => {
                    //         e.stopPropagation();
                    //         navigate(`/applicationdetail/${app.maDonDangKy}`);
                    //       }}
                    //     >
                    //       {app.maDonDangKy}
                    //     </td>
                    //   );
                    // }

                    if (col.key === "dsSPDV") {
                      return (
                        <td key={col.key} className={commonClass}>
                          {getTenSPDVChuoi(app.dsSPDV)}
                        </td>
                      );
                    }
                    //hoàn thiện chỗ này
                    if (col.key === "hanXuLy") {
                      if (app.trangThaiVuViec === "5") {
                        return <td key={col.key} className="p-2 font-semibold"></td>;
                      }
                      let text = "";
                      let textColor = "";

                      if (app.hanXuLy) {
                        const today = new Date();
                        const hanXuLyDate = new Date(app.hanXuLy);

                        if (!isNaN(hanXuLyDate.getTime())) {
                          // Tính số ngày còn lại (so sánh ở mức ngày, tránh lệch giờ)
                          const diffTime = hanXuLyDate.setHours(0, 0, 0, 0) - today.setHours(0, 0, 0, 0);
                          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

                          if (diffDays < 0) {
                            text = `Quá hạn ${Math.abs(diffDays)} ngày`;
                            textColor = "text-red-600";
                          } else if (diffDays <= 7) {
                            text = `Còn ${diffDays} ngày`;
                            textColor = "text-orange-500";
                          } else {
                            text = `Còn ${diffDays} ngày`;
                            textColor = "text-emerald-600";
                          }
                        }
                      }

                      return (
                        <td
                          key={col.key}
                          className={`p-2 font-semibold ${textColor} ${colIndex < columns.length - 1 ? "" : ""}`}
                        >
                          {text}
                        </td>
                      );
                    }
                    if (col.key === "hanTraLoi") {
                      if (app.trangThaiVuViec === "5") {
                        return <td key={col.key} className="p-2 font-semibold"></td>;
                      }
                      let text = "";
                      let textColor = "";

                      if (app.hanTraLoi) {
                        const today = new Date();
                        const hanTraLoiDate = new Date(app.hanTraLoi);

                        if (!isNaN(hanTraLoiDate.getTime())) {
                          // Tính số ngày còn lại (so sánh ở mức ngày, tránh lệch giờ)
                          const diffTime = hanTraLoiDate.setHours(0, 0, 0, 0) - today.setHours(0, 0, 0, 0);
                          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

                          if (diffDays < 0) {
                            text = `Quá hạn ${Math.abs(diffDays)} ngày`;
                            textColor = "text-red-600";
                          } else if (diffDays <= 7) {
                            text = `Còn ${diffDays} ngày`;
                            textColor = "text-orange-500";
                          } else {
                            text = `Còn ${diffDays} ngày`;
                            textColor = "text-emerald-600";
                          }
                        }
                      }

                      return (
                        <td
                          key={col.key}
                          className={`p-2 font-semibold ${textColor} ${colIndex < columns.length - 1 ? "" : ""}`}
                        >
                          {text}
                        </td>
                      );
                    }
                    if (col.key === "trangThaiHoanThienHoSoTaiLieu") {
                      return (
                        <td className={`p-2 min-w-[120px] ${colIndex < columns.length - 1 ? "" : ""}`} key={col.key}>
                          <div className="flex flex-col text-table">
                            <span>
                              {app.trangThaiHoanThienHoSoTaiLieu}
                            </span>

                            {app.ngayHoanThanhHoSoTaiLieu_DuKien &&
                              app.trangThaiHoanThienHoSoTaiLieu !== "Hoàn thành" && (() => {
                                const today = new Date();
                                const dueDate = new Date(app.ngayHoanThanhHoSoTaiLieu_DuKien);
                                const diffTime = dueDate - today;
                                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                                const textColor = diffDays < 0 ? "text-red-500" : "text-orange-500";

                                return (
                                  <div>
                                    <span className={`text-xs ${textColor}`}>
                                      {diffDays > 0
                                        ? `Còn ${diffDays} ngày`
                                        : diffDays === 0
                                          ? "Hạn là hôm nay"
                                          : `Quá hạn ${Math.abs(diffDays)} ngày`}
                                    </span>

                                  </div>
                                );
                              })()}
                            {app.taiLieuChuaNop?.length > 0 && (
                              <ul className="mt-1 list-disc list-inside text-xs text-gray-600">
                                {app.taiLieuChuaNop.map((tl, index) => (
                                  <li key={index}>{tl.tenTaiLieu}</li>
                                ))}
                              </ul>
                            )}
                          </div>
                        </td>
                      );
                    }
                    if (col.key === "linkAnh") {
                      return (
                        <td key={col.key} className={commonClass}>
                          {isDisplayableImage(content) ? (
                            <img
                              src={resolveFileUrl(content)}
                              alt="Ảnh"
                              className="mx-auto max-h-20 rounded shadow-sm object-contain"
                            />
                          ) : (
                            <span className="text-gray-500 italic">Không có ảnh</span>
                          )}
                        </td>
                      );
                    }

                    return (
                      <td key={col.key} className={commonClass}>
                        {content}
                      </td>
                    );
                  })}
                  <td className="p-2 text-table">
                    {(role === "admin" || role === "staff") && (
                      <div className="hidden group-hover:flex gap-2 absolute right-2 top-1/2 -translate-y-1/2 bg-white p-1 rounded shadow-md z-10">
                        <button
                          className="px-3 py-1 bg-gray-200 rounded-md hover:bg-gray-300"
                          onClick={() => navigate(`/applicationedit/${app.maDonDangKy}`)}
                        >
                          📝
                        </button>
                        <button
                          className="px-3 py-1 bg-red-200 text-red-600 rounded-md hover:bg-red-300"
                          onClick={() => {
                            setApplicationToDelete(app.maDonDangKy);
                            setShowDeleteModal(true);
                          }}
                        >
                          🗑️
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              )
              )) : (
                <tr>
                  <td colSpan={columns.length + 1} className="p-4 text-center text-gray-500">
                    Không có đơn đăng ký nào
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </Spin>
      </div>
      <div className="mt-4 flex flex-col items-center space-y-2">
        {totalItems > 0 && (
          <div className="text-sm text-gray-500 text-center ">
            <span className="mr-1"></span>
            <span className="font-medium text-gray-800">
              {(pageIndex - 1) * pageSize + 1} - {Math.min(pageIndex * pageSize, totalItems)}
            </span>
            <span className="mx-1"> / </span>
            <span className="font-medium text-gray-800">{totalItems}</span>
            <span className="ml-1"></span>
          </div>
        )}
        <Pagination
          current={pageIndex}
          total={totalItems}
          pageSize={pageSize}
          onChange={(page, size) => {
            setPageIndex(page);
            setPageSize(size);
            fetchApplications(searchTerm, page, size)
          }}
          showSizeChanger
          pageSizeOptions={['5', '10', '20', '50']}
          locale={{ items_per_page: t("bản ghi") }}
        />
      </div>
      <FieldSelector
        visible={showFieldModal}
        allFieldOptions={allFieldOptions}
        selectedFields={selectedFields}
        setSelectedFields={setSelectedFields}
        onClose={() => setShowFieldModal(false)}
        onConfirm={() => setShowFieldModal(false)}
      />

      <Modal
        title="Xác nhận xóa"
        open={showDeleteModal}
        onOk={handleDeleteApplication}
        onCancel={() => setShowDeleteModal(false)}
        okText="Xác nhận xóa"
        cancelText="Hủy"
        okButtonProps={{
          className: "bg-red-500 hover:bg-red-600 text-white",
        }}
      >
        <p>Bạn có chắc chắn muốn xóa đơn đăng ký này không?</p>
      </Modal>
    </div>
  );
}

export default Application_TD_NH_VNList;
