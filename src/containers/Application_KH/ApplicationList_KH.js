import { useNavigate, useNavigationType, useLocation } from "react-router-dom";
import React, { useState, useEffect, useRef, useCallback } from "react";
import callAPI from "../../utils/api";
import { getCachedReference } from "../../utils/referenceCache";
import { isDisplayableImage, resolveFileUrl } from "../../utils/fileUrlHelper";
import Select from "react-select";
import { exportToExcel } from "../../components/ExportFile/ExportExcel";
import FieldSelector from "../../components/FieldSelector";
import dayjs from "dayjs";
import { useSelector } from "react-redux";
import { openTraineeRequestModal } from "../../utils/traineeRequestHelper";
import { DatePicker, Modal, Spin, Pagination } from "antd";
import { useTranslation } from "react-i18next";
import SearchCreatableSelect from "../../components/commom/SearchCreatableSelect";
import {
  TRANG_THAI_HO_SO_KH_OPTIONS,
} from "../../constants/gcnCamConstants";

const FILTER_STORAGE_KEY_KH = "applicationListKHFilters";
const STATE_STORAGE_KEY_KH = "applicationListKHState";
const PAGE_STORAGE_KEY_KH = "applicationListPage_KH";
const PAGE_SIZE_MIN = 5;
const PAGE_SIZE_MAX = 50;
const REFERENCE_TTL_MS = 5 * 60 * 1000;

const clampPageIndex = (val) => {
  const n = parseInt(val, 10);
  return Number.isFinite(n) && n >= 1 ? n : 1;
};

const clampPageSize = (val) => {
  const n = parseInt(val, 10);
  return Number.isFinite(n) ? Math.min(Math.max(n, PAGE_SIZE_MIN), PAGE_SIZE_MAX) : 10;
};
function ApplicationList_KH() {
  const role = useSelector((state) => state.auth.role);
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const navigationType = useNavigationType(); // 'PUSH' | 'POP' | 'REPLACE'
  // ===== XỬ LÝ CLICK 3 THÁNG GẦN NHẤT =====
  const applyMonthFilterAndSearch = (month) => {
    // month: "2025-12"
    const start = dayjs(`${month}-01`)
      .startOf("month")
      .format("YYYY-MM-DD");

    const end = dayjs(`${month}-01`)
      .endOf("month")
      .format("YYYY-MM-DD");

    // 1️⃣ Set UI filter (để dropdown hiển thị đúng)
    const fieldObj = { value: "ngayNopDon", label: "Ngày nộp đơn" };

    setSelectedField(fieldObj);
    setFromDate(start);
    setToDate(end);
    setSelectedTrangThaiHTTL(1); // Chưa hoàn thành

    // 2️⃣ Build filterCondition đúng format backend
    const customFilterCondition = {
      ...filterCondition,
      selectedField: "ngayNopDon",
      fromDate: start,
      toDate: end,
    };

    // 3️⃣ GỌI API NGAY
    fetchApplications(
      "",        // searchText
      1,         // page
      pageSize,  // size
      customFilterCondition,
      {
        selectedTrangThaiHTTL: 1,
        selectedField: fieldObj,
        fromDate: start,
        toDate: end,
      }
    );
  };

  // ===== CLICK THÁNG (TỔNG ĐƠN NỘP) =====
  const applyMonthTotalFilterAndSearch = (month) => {
    const start = dayjs(`${month}-01`).startOf("month").format("YYYY-MM-DD");
    const end = dayjs(`${month}-01`).endOf("month").format("YYYY-MM-DD");

    const fieldObj = { value: "ngayNopDon", label: "Ngày nộp đơn" };

    // set UI filter
    setSelectedField(fieldObj);
    setFromDate(start);
    setToDate(end);
    setSelectedTrangThaiHTTL(null); // ✅ không lọc HTTL

    // filterCondition gửi backend
    const customFilterCondition = {
      ...filterCondition,
      selectedField: "ngayNopDon",
      fromDate: start,
      toDate: end,
    };

    // gọi API ngay
    fetchApplications("", 1, pageSize, customFilterCondition, {
      selectedTrangThaiHTTL: null,
      selectedField: fieldObj,
      fromDate: start,
      toDate: end,
    });
  };

  // ===== CLICK NĂM (TỔNG ĐƠN NỘP) =====
  const applyYearTotalFilterAndSearch = (year) => {
    const start = dayjs(`${year}-01-01`).startOf("year").format("YYYY-MM-DD");
    const end = dayjs(`${year}-12-31`).endOf("year").format("YYYY-MM-DD");

    const fieldObj = { value: "ngayNopDon", label: "Ngày nộp đơn" };

    setSelectedField(fieldObj);
    setFromDate(start);
    setToDate(end);
    setSelectedTrangThaiHTTL(null); // ✅ không lọc HTTL

    const customFilterCondition = {
      ...filterCondition,
      selectedField: "ngayNopDon",
      fromDate: start,
      toDate: end,
    };

    fetchApplications("", 1, pageSize, customFilterCondition, {
      selectedTrangThaiHTTL: null,
      selectedField: fieldObj,
      fromDate: start,
      toDate: end,
    });
  };
  useEffect(() => {
    const st = location.state;

    if (!st?._fromDashboard) return;

    // ✅ Nếu muốn: vào từ dashboard thì bỏ qua cache cũ
    localStorage.removeItem(FILTER_STORAGE_KEY_KH);
    localStorage.removeItem(STATE_STORAGE_KEY_KH);
    localStorage.setItem(PAGE_STORAGE_KEY_KH, "1");
    hasInitializedFiltersRef.current = true;

    const goSearch = (overrides = {}, customFilterCondition = null) => {
      // đồng bộ UI filter state
      if (typeof overrides.selectedTrangThaiHTTL !== "undefined") {
        setSelectedTrangThaiHTTL(overrides.selectedTrangThaiHTTL);
      }
      if (typeof overrides.selectedHanXuLy !== "undefined") {
        setSelectedHanXuLy(overrides.selectedHanXuLy);
      }
      if (typeof overrides.selectedHanTraLoi !== "undefined") {
        setSelectedHanTraLoi(overrides.selectedHanTraLoi);
      }
      if (typeof overrides.selectedField !== "undefined") {
        setSelectedField(overrides.selectedField);
      }
      if (typeof overrides.fromDate !== "undefined") setFromDate(overrides.fromDate);
      if (typeof overrides.toDate !== "undefined") setToDate(overrides.toDate);
      if (st.preset === "MONTH_OUTSTANDING_DOCS") {
        applyMonthFilterAndSearch(st.month); // vd "2025-12"
        return;
      }
      // ===== ASSIGNEE (KH) =====
      if (st.preset === "ASSIGNEE") {
        const staffId = st.selectedNhanSu;
        if (!staffId) return; // ⛔ guard null

        setSelectedNhanSu(staffId);

        fetchApplications("", 1, pageSize, null, {
          selectedNhanSu: staffId,
        });

        return;
      }
      // ✅ MONTH_TOTAL_SUBMISSIONS: tổng đơn nộp theo tháng (KHÔNG ép HTTL)
      if (st.preset === "MONTH_TOTAL_SUBMISSIONS") {
        applyMonthTotalFilterAndSearch(st.month); // "YYYY-MM"
        return;
      }

      // ✅ YEAR_TOTAL_SUBMISSIONS: tổng đơn nộp theo năm
      if (st.preset === "YEAR_TOTAL_SUBMISSIONS") {
        applyYearTotalFilterAndSearch(st.year); // ví dụ 2026
        return;
      }

      // gọi API ngay
      fetchApplications("", 1, pageSize, customFilterCondition, overrides);
    };
    if (st.preset === "ASSIGNEE") {
      const staffId = st.selectedNhanSu;
      if (!staffId) return;

      setSelectedNhanSu(staffId);

      fetchApplications("", 1, pageSize, null, {
        selectedNhanSu: staffId,
      });
      return;
    }
    // ===== 1) OUTSTANDING_DOCS: Trạng thái tài liệu = 1 =====
    if (st.preset === "OUTSTANDING_DOCS") {
      goSearch({ selectedTrangThaiHTTL: 1 });
      return;
    }

    // ===== 2) DEADLINE_BUCKET: set đúng hạn trả lời / hạn xử lý =====
    if (st.preset === "DEADLINE_BUCKET") {
      const bucket = st.bucket; // "overdue" | "<7" | "<15" | "<30"
      const opt =
        hanOptions.find((x) => x.value === bucket) || { value: bucket, label: bucket };

      if (st.deadlineType === "hanTraLoi") {
        goSearch(
          { selectedHanTraLoi: opt },
          { ...filterCondition, hanTraLoiFilter: bucket }
        );
      } else {
        goSearch(
          { selectedHanXuLy: opt },
          { ...filterCondition, hanXuLyFilter: bucket }
        );
      }
      return;
    }

    // ===== 3) MONTH_OUTSTANDING_DOCS:
    // Trạng thái TL = 1
    // Trường ngày = ngàyNopDon
    // fromDate = đầu tháng, toDate = cuối tháng =====
    if (st.preset === "MONTH_OUTSTANDING_DOCS") {
      const month = st.month; // "YYYY-MM"
      const start = dayjs(month + "-01").startOf("month").format("YYYY-MM-DD");
      const end = dayjs(month + "-01").endOf("month").format("YYYY-MM-DD");

      const fieldObj = { value: "ngayNopDon", label: "Ngày nộp đơn" };

      const custom = {
        ...filterCondition,
        selectedField: "ngayNopDon",
        fromDate: start,
        toDate: end,
      };

      goSearch(
        {
          selectedTrangThaiHTTL: 1,
          selectedField: fieldObj,
          fromDate: start,
          toDate: end,
        },
        custom
      );
      return;
    }
  }, [location.key]); // dùng location.key để mỗi lần navigate đều chạy
  const [loading, setLoading] = useState(false);
  const [applications, setApplications] = useState([]);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [applicationToDelete, setApplicationToDelete] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const [brands, setBrands] = useState([]); // hiện chưa dùng đến nhiều, nhưng giữ lại
  const [selectedBrand, setSelectedBrand] = useState(null);

  const [productAndService, setProductAndService] = useState([]);
  const [selectedProductAndService, setSelectedProductAndService] = useState([]);
  const [selectedTrangThaiDon, setSelectedTrangThaiDon] = useState(null);
  const [selectedTrangThaiHoSoKH, setSelectedTrangThaiHoSoKH] = useState(null);
  const [selectedKenhNopDon, setSelectedKenhNopDon] = useState(null);

  const [selectedField, setSelectedField] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [selectedHanXuLy, setSelectedHanXuLy] = useState(null);
  const [selectedTrangThaiVV, setSelectedTrangThaiVV] = useState(null);
  const [selectedLoaiDon, setSelectedLoaiDon] = useState(null);
  const [selectedNhanSu, setSelectedNhanSu] = useState(null);
  const [selectedTrangThaiHTTL, setSelectedTrangThaiHTTL] = useState(null);
  const [sortByHanXuLy, setSortByHanXuLy] = useState(false);
  const [selectedHanTraLoi, setSelectedHanTraLoi] = useState(null);
  const [sortByHanTraLoi, setSortByHanTraLoi] = useState(true);
  const [sortByUpdatedAt, setSortByUpdatedAt] = useState(true);
  const [sortByCreatedAt, setSortByCreatedAt] = useState(false);

  const [pageIndex, setPageIndex] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalItems, setTotalItems] = useState(0);

  const [customerName, setCustomerName] = useState("");
  const [partnerName, setPartnerName] = useState("");
  const [brandName, setBrandName] = useState("");
  const [customerOptions, setCustomerOptions] = useState([]);
  const [partnerOptions, setPartnerOptions] = useState([]);
  const [brandOptions, setBrandOptions] = useState([]);

  const listAbortRef = useRef(null);
  const listReqSeqRef = useRef(0);
  const customerAbortRef = useRef(null);
  const brandAbortRef = useRef(null);
  const customerDebounceRef = useRef(null);
  const brandDebounceRef = useRef(null);
  const customerDefaultLoadedRef = useRef(false);
  const brandDefaultLoadedRef = useRef(false);
  const partnerLoadedRef = useRef(false);
  const hasInitializedFiltersRef = useRef(false);

  useEffect(() => {
    return () => {
      listAbortRef.current?.abort();
      customerAbortRef.current?.abort();
      brandAbortRef.current?.abort();
      if (customerDebounceRef.current) clearTimeout(customerDebounceRef.current);
      if (brandDebounceRef.current) clearTimeout(brandDebounceRef.current);
    };
  }, []);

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
  const [staffs, setStaffs] = useState([]);
  const filterCondition = {
    selectedField: selectedField?.value || "",
    fromDate,
    toDate,
    hanXuLyFilter: selectedHanXuLy?.value || "",
    hanTraLoiFilter: selectedHanTraLoi?.value || "",
    sortByHanXuLy: sortByHanXuLy,
    sortByHanTraLoi: sortByHanTraLoi,
    sortByUpdatedAt: sortByUpdatedAt,
    sortByCreatedAt: sortByCreatedAt,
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
  ];
  const trangThaiHTTLOptions = [
    { value: 1, label: "Chưa hoàn thành" },
    { value: 2, label: "Đã hoàn thành" },
  ];
  const loaiDonOptions = [
    { value: 1, label: "Đơn gốc" },
    { value: "DANG_SUA_DOI", label: "Đang sửa đổi" },
    { value: 2, label: "Đã sửa đổi" },
    { value: "DANG_CHUYEN_QUYEN", label: "Đang chuyển quyền sở hữu" },
    { value: 4, label: "Đã chuyển quyền sở hữu" },
    { value: 3, label: "Đơn tách" }
  ];
  const statusOptions = [
    { value: "1", label: "Đang giải quyết" },
    { value: "2", label: "Cấp bằng" },
    { value: "3", label: "Từ chối" },
    { value: "4", label: "Rút đơn" },
    { value: "6", label: "Không theo đuổi" },
    { value: "5", label: "Đóng đơn" }
  ];
  const allFieldOptions = [
    { label: "Số Đơn", labelEn: "App No", key: "soDon" },
    { label: "Mã HSVV", labelEn: "Matter code", key: "maHoSoVuViec" },
    { label: "Tên khách hàng", labelEn: "Client Name", key: "tenKhachHang" },
    { label: "Tên đối tác", labelEn: "Partner Name", key: "tenDoiTac" },
    { label: "Tên nhãn hiệu", labelEn: "Trademark", key: "tenNhanHieu" },
    { label: "Ảnh nhãn hiệu", labelEn: "Image", key: "linkAnh" },
    { label: "Nhóm SPDV", labelEn: "Class", key: "dsSPDV" },
    { label: "Tình trạng xử lý đơn", labelEn: "Next stage", key: "tinhTrangDon" },
    { label: "Trạng thái đơn", labelEn: "Next stage", key: "trangThaiVuViec" },
    { label: "Hạn trả lời Cục", labelEn: "Official Deadline", key: "hanTraLoi" },
    { label: "Hạn Cục xử lý", labelEn: "Soft Deadline", key: "hanXuLy" },
    {
      label: "Trạng thái hoàn thành TL",
      labelEn: "Outstanding Documents",
      key: "trangThaiHoanThienHoSoTaiLieu",
    },
    { label: "Ngày nộp đơn", labelEn: "Filing Date", key: "ngayNopDon" },
    { label: "Ngày hoàn thành TL", labelEn: "Doc Completion", key: "ngayHoanThanhHoSoTaiLieu" },
    { label: "Ngày có KQ thẩm định", labelEn: "Formality Exam Result", key: "ngayKQThamDinh" },
    { label: "Ngày nhận bằng", labelEn: "Certificate Receipt", key: "ngayNhanBang" },
    { label: "Số bằng", key: "soBang" },
    { label: "Ngày cấp bằng", key: "ngayCapBang" },
    { label: "Hạn nộp Affidavit", labelEn: "Affidavit Deadline", key: "hanNopTuyenThe" },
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
    "hanNopTuyenThe",
    "ngayGuiBangChoKhachHang",
    "ngayNhanBang",
    "ngayTraLoiKQThamDinhND",
    "dsSPDV",
  ];

  const [showFieldModal, setShowFieldModal] = useState(false);
  const [selectedFields, setSelectedFields] = useState(
    allFieldOptions
      .filter((field) => !hiddenFieldKeys.includes(field.key))
      .map((field) => field.key)
  );

  const fieldOptions = [
    { value: "ngayNopDon", label: "Ngày nộp đơn" },
    { value: "ngayGuiBangChoKhachHang", label: "Ngày gửi bằng cho khách hàng" },
    { value: "ngayHetHanBang", label: "Ngày hết hạn bằng" },
  ];

  const hanOptions = [
    { value: "<30", label: "Còn hạn dưới 30 ngày" },
    { value: "<15", label: "Còn hạn dưới 15 ngày" },
    { value: "<7", label: "Còn hạn dưới 7 ngày" },
    { value: "overdue", label: "Đã quá hạn" },
  ];

  const [showFilters, setShowFilters] = useState(false);

  const fetchApplications = async (
    searchValue,
    page = 1,
    size = 10,
    customFilterCondition,
    overrides = {}
  ) => {
    const safePage = clampPageIndex(page);
    const safeSize = clampPageSize(size);
    const pick = (key, fallback) =>
      Object.prototype.hasOwnProperty.call(overrides, key) && overrides[key] !== undefined
        ? overrides[key]
        : fallback;

    if (listAbortRef.current) {
      listAbortRef.current.abort();
    }
    const controller = new AbortController();
    listAbortRef.current = controller;
    const reqId = ++listReqSeqRef.current;

    setLoading(true);
    try {
      localStorage.setItem(PAGE_STORAGE_KEY_KH, safePage.toString());

      const payload = {
        searchText: searchValue,

        customerName: pick("customerName", customerName),
        partnerName: pick("partnerName", partnerName),
        brandName: pick("brandName", brandName),

        maNguoiXuLy1: pick("selectedNhanSu", selectedNhanSu),
        maSPDVList: pick("selectedProductAndService", selectedProductAndService),
        trangThaiDon: pick("selectedTrangThaiDon", selectedTrangThaiDon),
        trangThaiHoSoKH: pick("selectedTrangThaiHoSoKH", selectedTrangThaiHoSoKH),
        kenhNopDon: pick("selectedKenhNopDon", selectedKenhNopDon),
        trangThaiVuViec: pick("selectedTrangThaiVV", selectedTrangThaiVV),
        loaiDon: pick("selectedLoaiDon", selectedLoaiDon),

        // ✅ CÁI BẠN CẦN: nhận ngay giá trị 1 khi bấm dashboard
        trangThaiTaiLieu: pick("selectedTrangThaiHTTL", selectedTrangThaiHTTL),

        fields: (() => {
          const rawFields = pick("selectedFields", selectedFields);
          return Array.isArray(rawFields) && rawFields.length > 0 ? rawFields : selectedFields;
        })(),

        filterCondition: customFilterCondition || filterCondition,
        pageIndex: safePage,
        pageSize: safeSize,
      };

      const response = await callAPI({
        method: "post",
        endpoint: "/application_kh/list",
        data: payload,
        signal: controller.signal,
        timeout: 30000,
        silentStatusCodes: [404],
      });

      if (reqId !== listReqSeqRef.current) return;

      setApplications(response.data || []);
      setTotalItems(response.pagination?.totalItems || 0);
      setPageIndex(clampPageIndex(response.pagination?.pageIndex || safePage));
      setPageSize(clampPageSize(response.pagination?.pageSize || safeSize));
    } catch (error) {
      if (error?.isCanceled || reqId !== listReqSeqRef.current) return;
      console.error("Lỗi khi lấy danh sách đơn đăng ký (KH):", error);
      setApplications([]);
      setTotalItems(0);
    } finally {
      if (reqId === listReqSeqRef.current) {
        setLoading(false);
      }
    }
  };


  const fetchItems = async () => {
    try {
      const response = await getCachedReference(
        "productsandservices:list",
        () =>
          callAPI({
            method: "post",
            endpoint: "/productsandservices/list",
            data: {},
            silent: true,
          }),
        REFERENCE_TTL_MS
      );
      setProductAndService(Array.isArray(response) ? response : response?.data || []);
    } catch (error) {
      console.error("Lỗi khi lấy danh sách sản phẩm/dịch vụ:", error);
    }
  };
  const fetchStaffs = async () => {
    try {
      const response = await getCachedReference(
        "staff:basiclist",
        () =>
          callAPI({
            method: "post",
            endpoint: "/staff/basiclist",
            data: {},
            silent: true,
          }),
        REFERENCE_TTL_MS
      );
      setStaffs(Array.isArray(response) ? response : response?.data || []);
    } catch (error) {
      console.error("Lỗi khi lấy danh sách nhân sự:", error);
    }
  };
  const loadPartnerOptions = useCallback(async () => {
    if (partnerLoadedRef.current) return;
    try {
      const response = await getCachedReference(
        "partner:all",
        () =>
          callAPI({
            method: "post",
            endpoint: "/partner/all",
            data: {},
            silent: true,
          }),
        REFERENCE_TTL_MS
      );
      const raw = Array.isArray(response) ? response : response?.data || [];
      setPartnerOptions(
        raw.map((p) => ({
          value: p.tenDoiTac,
          label: `${p.tenDoiTac}${p.maDoiTac ? ` (${p.maDoiTac})` : ""}`,
        }))
      );
      partnerLoadedRef.current = true;
    } catch (error) {
      console.error("Lỗi khi tải danh sách đối tác:", error);
    }
  }, []);

  const loadCustomerOptions = useCallback(async (keyword = "") => {
    const trimmed = String(keyword || "").trim();
    if (!trimmed && customerDefaultLoadedRef.current) return;

    if (customerAbortRef.current) {
      customerAbortRef.current.abort();
    }
    const controller = new AbortController();
    customerAbortRef.current = controller;

    try {
      const response = await callAPI({
        method: "post",
        endpoint: "/customers/by-name",
        data: trimmed ? { search: trimmed, limit: 50 } : { limit: 50 },
        signal: controller.signal,
        timeout: 15000,
        silent: true,
      });
      const raw = Array.isArray(response) ? response : response?.data || [];
      setCustomerOptions(
        raw.map((c) => ({
          value: c.tenKhachHang,
          label: `${c.tenKhachHang}${c.maKhachHang ? ` (${c.maKhachHang})` : ""}`,
        }))
      );
      if (!trimmed) {
        customerDefaultLoadedRef.current = true;
      }
    } catch (error) {
      if (error?.isCanceled) return;
      console.error("Lỗi khi tải gợi ý khách hàng:", error);
    }
  }, []);

  const loadBrandOptions = useCallback(async (keyword = "") => {
    const trimmed = String(keyword || "").trim();
    if (!trimmed && brandDefaultLoadedRef.current) return;

    if (brandAbortRef.current) {
      brandAbortRef.current.abort();
    }
    const controller = new AbortController();
    brandAbortRef.current = controller;

    try {
      const response = await callAPI({
        method: "post",
        endpoint: "/brand/shortlist",
        data: trimmed ? { search: trimmed, limit: 50 } : { limit: 50 },
        signal: controller.signal,
        timeout: 15000,
        silent: true,
      });
      const raw = Array.isArray(response) ? response : response?.data || [];
      setBrandOptions(
        raw.map((b) => ({
          value: b.tenNhanHieu,
          label: `${b.tenNhanHieu}${b.maNhanHieu ? ` (${b.maNhanHieu})` : ""}`,
        }))
      );
      if (!trimmed) {
        brandDefaultLoadedRef.current = true;
      }
    } catch (error) {
      if (error?.isCanceled) return;
      console.error("Lỗi khi tải gợi ý nhãn hiệu:", error);
    }
  }, []);

  const handleCustomerInputChange = (val) => {
    setCustomerName(val);
    if (customerDebounceRef.current) clearTimeout(customerDebounceRef.current);
    customerDebounceRef.current = setTimeout(() => {
      loadCustomerOptions(val);
    }, 300);
  };

  const handleBrandInputChange = (val) => {
    setBrandName(val);
    if (brandDebounceRef.current) clearTimeout(brandDebounceRef.current);
    brandDebounceRef.current = setTimeout(() => {
      loadBrandOptions(val);
    }, 300);
  };

  const restoreFiltersFromStorage = (savedFilters = {}) => {
    setSearchTerm(savedFilters.searchTerm || "");
    setCustomerName(savedFilters.customerName || "");
    setPartnerName(savedFilters.partnerName || "");
    setBrandName(savedFilters.brandName || "");
    setSelectedBrand(savedFilters.selectedBrand || null);
    setSelectedProductAndService(
      Array.isArray(savedFilters.selectedProductAndService)
        ? savedFilters.selectedProductAndService
        : []
    );
    setSelectedTrangThaiDon(savedFilters.selectedTrangThaiDon || null);
    setSelectedTrangThaiHoSoKH(savedFilters.selectedTrangThaiHoSoKH || null);
    setSelectedKenhNopDon(savedFilters.selectedKenhNopDon || null);
    setSelectedTrangThaiVV(savedFilters.selectedTrangThaiVV || null);
    setSelectedTrangThaiHTTL(
      savedFilters.selectedTrangThaiHTTL !== undefined
        ? savedFilters.selectedTrangThaiHTTL
        : null
    );
    setSelectedNhanSu(savedFilters.selectedNhanSu || null);
    setSelectedLoaiDon(
      savedFilters.selectedLoaiDon !== undefined
        ? savedFilters.selectedLoaiDon
        : null
    );
    setSelectedField(savedFilters.selectedField || null);
    setFromDate(savedFilters.fromDate || "");
    setToDate(savedFilters.toDate || "");
    setSelectedHanXuLy(savedFilters.selectedHanXuLy || null);
    setSortByHanXuLy(Boolean(savedFilters.sortByHanXuLy));
    setSelectedHanTraLoi(savedFilters.selectedHanTraLoi || null);
    setSortByHanTraLoi(
      typeof savedFilters.sortByHanTraLoi === "boolean"
        ? savedFilters.sortByHanTraLoi
        : true
    );
    setSortByUpdatedAt(
      typeof savedFilters.sortByUpdatedAt === "boolean"
        ? savedFilters.sortByUpdatedAt
        : true
    );
    setSortByCreatedAt(Boolean(savedFilters.sortByCreatedAt));
    if (Array.isArray(savedFilters.selectedFields) && savedFilters.selectedFields.length > 0) {
      setSelectedFields(savedFilters.selectedFields);
    }

    return {
      selectedField: savedFilters.selectedField?.value || "",
      fromDate: savedFilters.fromDate || "",
      toDate: savedFilters.toDate || "",
      hanXuLyFilter: savedFilters.selectedHanXuLy?.value || "",
      hanTraLoiFilter: savedFilters.selectedHanTraLoi?.value || "",
      sortByHanXuLy: Boolean(savedFilters.sortByHanXuLy),
      sortByHanTraLoi:
        typeof savedFilters.sortByHanTraLoi === "boolean"
          ? savedFilters.sortByHanTraLoi
          : true,
      sortByUpdatedAt:
        typeof savedFilters.sortByUpdatedAt === "boolean"
          ? savedFilters.sortByUpdatedAt
          : true,
      sortByCreatedAt: Boolean(savedFilters.sortByCreatedAt),
    };
  };
  const formatOptions = (data, valueKey, labelKey) => {
    return data.map((item) => ({
      value: item[valueKey],
      label: item[labelKey],
    }));
  };

  // ✅ Khởi tạo: hợp nhất luồng Dashboard, vào mới và quay lại (Back)
  useEffect(() => {
    if (!location.state?._fromDashboard) {
      const savedPage = clampPageIndex(localStorage.getItem(PAGE_STORAGE_KEY_KH) || "1");
      const savedFiltersString = localStorage.getItem(FILTER_STORAGE_KEY_KH);
      const savedStateString = localStorage.getItem(STATE_STORAGE_KEY_KH);

      if (savedFiltersString || (navigationType === "POP" && savedStateString)) {
        try {
          const savedFilters = savedFiltersString ? JSON.parse(savedFiltersString) : {};
          const savedState = savedStateString ? JSON.parse(savedStateString) : null;
          const restoredPageSize = clampPageSize(savedState?.pageSize ?? pageSize);
          const restoredPageIndex =
            navigationType === "POP"
              ? clampPageIndex(savedState?.pageIndex || savedPage)
              : savedPage;

          if (savedState) {
            setTotalItems(savedState.totalItems || 0);
            setPageIndex(restoredPageIndex);
            setPageSize(restoredPageSize);
          }

          const restoredFilterCondition = restoreFiltersFromStorage(savedFilters);
          fetchApplications(
            savedFilters.searchTerm || "",
            restoredPageIndex,
            restoredPageSize,
            restoredFilterCondition,
            savedFilters
          );
        } catch (e) {
          console.error("Error parsing saved state or filters (KH)", e);
          fetchApplications("", savedPage, clampPageSize(pageSize));
        }
      } else {
        fetchApplications("", savedPage, clampPageSize(pageSize));
      }

      if (!localStorage.getItem(PAGE_STORAGE_KEY_KH)) {
        localStorage.setItem(PAGE_STORAGE_KEY_KH, "1");
      }
      hasInitializedFiltersRef.current = true;
    }

    // Chỉ tải danh mục nhỏ có cache; Khách hàng/Nhãn hiệu/Đối tác tải theo nhu cầu
    fetchItems();
    fetchStaffs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigationType]);

  // ✅ Lưu filter (chỉ sau khi đã khôi phục xong để không ghi đè rỗng localStorage)
  useEffect(() => {
    if (!hasInitializedFiltersRef.current) return;
    const filtersToSave = {
      searchTerm,
      customerName,
      partnerName,
      brandName,
      selectedProductAndService,
      selectedTrangThaiDon,
      selectedTrangThaiHoSoKH,
      selectedKenhNopDon,
      selectedTrangThaiVV,
      selectedTrangThaiHTTL,
      selectedNhanSu,
      selectedLoaiDon,
      selectedField,
      fromDate,
      toDate,
      selectedHanXuLy,
      sortByHanXuLy,
      selectedHanTraLoi,
      sortByHanTraLoi,
      sortByUpdatedAt,
      sortByCreatedAt,
      selectedFields,
    };

    localStorage.setItem(FILTER_STORAGE_KEY_KH, JSON.stringify(filtersToSave));
  }, [
    searchTerm,
    customerName,
    partnerName,
    brandName,
    selectedProductAndService,
    selectedTrangThaiDon,
    selectedTrangThaiHoSoKH,
    selectedKenhNopDon,
    selectedTrangThaiVV,
    selectedTrangThaiHTTL,
    selectedNhanSu,
    selectedLoaiDon,
    selectedField,
    fromDate,
    toDate,
    selectedHanXuLy,
    sortByHanXuLy,
    selectedHanTraLoi,
    sortByHanTraLoi,
    sortByUpdatedAt,
    sortByCreatedAt,
    selectedFields,
  ]);

  // ✅ Lưu list + paging
  useEffect(() => {
    const stateToSave = {
      totalItems,
      pageIndex,
      pageSize,
    };
    localStorage.setItem(STATE_STORAGE_KEY_KH, JSON.stringify(stateToSave));
  }, [totalItems, pageIndex, pageSize]);

  const columns = allFieldOptions
    .filter((field) => selectedFields.includes(field.key))
    .map((field) => ({ label: field.label, labelEn: field.labelEn, key: field.key }));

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
        endpoint: "/application_kh/delete",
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
    setSelectedBrand(null);
    setSelectedProductAndService([]);
    setSelectedTrangThaiDon(null);
    setSelectedTrangThaiHoSoKH(null);
    setSelectedKenhNopDon(null);
    setSelectedTrangThaiVV(null);
    setSelectedTrangThaiHTTL(null);
    setSelectedNhanSu(null);
    setSelectedLoaiDon(null);
    setSelectedField(null);
    setFromDate("");
    setToDate("");
    setSelectedHanXuLy(null);
    setSortByHanXuLy(false);
    setSelectedHanTraLoi(null);
    setSortByHanTraLoi(true);
    setSortByUpdatedAt(true);
    setSortByCreatedAt(false);
    setCustomerName("");
    setPartnerName("");
    setBrandName("");
    setSearchTerm("");
  };

  return (
    <div className="p-1 bg-gray-100 min-h-screen">
      <div className="bg-white p-4 rounded-lg shadow-md">
        <h2 className="text-2xl font-semibold text-gray-700 mb-4">
          📌 Danh sách đơn đăng ký nhãn hiệu Campuchia
        </h2>
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-4">
          <div className="w-full md:w-1/3">
            <SearchCreatableSelect
              value={searchTerm}
              onChange={(val) => setSearchTerm(val)}
              onSearch={(keyword) => fetchApplications(keyword !== undefined ? keyword : searchTerm, 1, pageSize)}
              options={applicationSearchOptions}
              placeholder="🔍 Nhập mã đơn hoặc mã hồ sơ"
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
              onClick={() => navigate("/applicationadd_kh")}
              className="bg-[#009999] hover:bg-[#007a7a] text-white px-5 py-3 rounded-lg shadow-md transition"
            >
              Thêm mới
            </button>
            <button
              onClick={() => exportToExcel(applications, allFieldOptions, "DanhSachDonDK_KH")}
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

        {/* Bộ lọc */}
        <div>
          <div className="flex flex-wrap gap-3">
            <div className="w-full md:w-1/6">
              <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
                Khách hàng
              </label>
              <SearchCreatableSelect
                value={customerName || ""}
                onChange={handleCustomerInputChange}
                onFocus={() => loadCustomerOptions(customerName || "")}
                onSearch={(keyword) => {
                  if (customerDebounceRef.current) clearTimeout(customerDebounceRef.current);
                  const nextCustomer = keyword !== undefined ? keyword : customerName;
                  fetchApplications(searchTerm, 1, pageSize, null, { customerName: nextCustomer });
                }}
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
                onFocus={loadPartnerOptions}
                onSearch={(keyword) => {
                  const nextPartner = keyword !== undefined ? keyword : partnerName;
                  fetchApplications(searchTerm, 1, pageSize, null, { partnerName: nextPartner });
                }}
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
                onChange={handleBrandInputChange}
                onFocus={() => loadBrandOptions(brandName || "")}
                onSearch={(keyword) => {
                  if (brandDebounceRef.current) clearTimeout(brandDebounceRef.current);
                  const nextBrand = keyword !== undefined ? keyword : brandName;
                  fetchApplications(searchTerm, 1, pageSize, null, { brandName: nextBrand });
                }}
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
            <div className="w-full md:w-1/6">
              <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
                Trạng thái vụ việc
              </label>
              <Select
                options={statusOptions}
                value={statusOptions.find((opt) => opt.value === selectedTrangThaiVV)}
                onChange={(selectedOption) =>
                  setSelectedTrangThaiVV(selectedOption ? selectedOption.value : null)
                }
                placeholder="Chọn trạng thái vụ việc"
                className="text-left"
                isClearable
              />
            </div>
            <div className="w-full md:w-1/6">
              <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
                Trạng thái Tài liệu
              </label>
              <Select
                options={trangThaiHTTLOptions}
                value={trangThaiHTTLOptions.find((opt) => opt.value === selectedTrangThaiHTTL)}
                onChange={(selectedOption) =>
                  setSelectedTrangThaiHTTL(selectedOption ? selectedOption.value : null)
                }
                placeholder="Chọn trạng thái"
                className="text-left"
                isClearable
              />
            </div>
            <div className="w-full md:w-1/6">
              <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
                Loại đơn
              </label>
              <Select
                options={loaiDonOptions}
                value={loaiDonOptions.find((opt) => opt.value === selectedLoaiDon)}
                onChange={(selectedOption) =>
                  setSelectedLoaiDon(selectedOption ? selectedOption.value : null)
                }
                placeholder="Chọn trạng loại đơn"
                className="text-left"
                isClearable
              />
            </div>
            <div className="w-full md:w-1/6">
              <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
                Trạng thái HS (KH)
              </label>
              <Select
                options={TRANG_THAI_HO_SO_KH_OPTIONS}
                value={TRANG_THAI_HO_SO_KH_OPTIONS.find((opt) => opt.value === selectedTrangThaiHoSoKH) || null}
                onChange={(selectedOption) =>
                  setSelectedTrangThaiHoSoKH(selectedOption ? selectedOption.value : null)
                }
                placeholder="Trạng thái Campuchia"
                className="text-left"
                isClearable
              />
            </div>
            <div>
              <label className="block text-gray-700 text-left">Người xử lý</label>
              <Select
                options={formatOptions(staffs, "maNhanSu", "hoTen")}
                value={formatOptions(staffs, "maNhanSu", "hoTen").find(opt => opt.value === selectedNhanSu) || null}
                onChange={(selectedOption) =>
                  setSelectedNhanSu(selectedOption?.value || null)
                }
                placeholder="Chọn người xử lý chính"
                className="w-full mt-1 rounded-lg text-left"
                isClearable
              />
            </div>
            {/* Lọc theo hạn xử lý */}
            <div className="w-full md:w-1/6">
              <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
                Lọc theo hạn xử lý
              </label>
              <Select
                options={hanOptions}
                value={selectedHanXuLy}
                onChange={(option) => setSelectedHanXuLy(option)}
                placeholder="Chọn TG"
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

            {/* Lọc theo hạn trả lời */}
            <div className="w-full md:w-1/6">
              <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
                Lọc theo hạn trả lời
              </label>
              <Select
                options={hanOptions}
                value={selectedHanTraLoi}
                onChange={(option) => setSelectedHanTraLoi(option)}
                placeholder="Chọn TG"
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

            {/* Sắp xếp theo thời gian */}
            <div className="w-full md:w-1/6">
              <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
                Sắp xếp theo thời gian
              </label>

              <div className="mt-1 flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={sortByUpdatedAt}
                  onChange={(e) => {
                    setSortByUpdatedAt(e.target.checked);
                    if (e.target.checked) {
                      setSortByCreatedAt(false);
                    }
                  }}
                />
                <span className="text-sm">Ngày cập nhật gần nhất</span>
              </div>

              <div className="mt-1 flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={sortByCreatedAt}
                  onChange={(e) => {
                    setSortByCreatedAt(e.target.checked);
                    if (e.target.checked) {
                      setSortByUpdatedAt(false);
                    }
                  }}
                />
                <span className="text-sm">Ngày tạo gần nhất</span>
              </div>
            </div>

            {/* Lọc theo thời gian (field + from/to) */}
            <div className="w-full">
              <div className="flex flex-wrap items-end gap-4">
                {/* Chọn trường ngày */}
                <div className="w-full md:w-1/3 lg:w-1/4">
                  <label className="mb-1 block text-sm font-medium text-gray-700 text-left">
                    Trường ngày
                  </label>
                  <Select
                    options={fieldOptions}
                    value={selectedField}
                    onChange={(option) => setSelectedField(option)}
                    placeholder="Chọn trường ngày"
                    className="text-left"
                    isClearable
                  />
                </div>

                {/* Từ ngày */}
                <div className="w-full md:w-1/3 lg:w-1/5">
                  <label className="mb-1 block text-sm font-medium text-gray-700 text-left">
                    Từ ngày
                  </label>
                  <DatePicker
                    value={fromDate ? dayjs(fromDate) : null}
                    onChange={(date) =>
                      setFromDate(
                        dayjs.isDayjs(date) && date.isValid()
                          ? date.format("YYYY-MM-DD")
                          : ""
                      )
                    }
                    format="DD/MM/YYYY"
                    placeholder="Từ ngày"
                    className="w-full"
                  />
                </div>

                {/* Đến ngày */}
                <div className="w-full md:w-1/3 lg:w-1/5">
                  <label className="mb-1 block text-sm font-medium text-gray-700 text-left">
                    Đến ngày
                  </label>
                  <DatePicker
                    value={toDate ? dayjs(toDate) : null}
                    onChange={(date) =>
                      setToDate(
                        dayjs.isDayjs(date) && date.isValid()
                          ? date.format("YYYY-MM-DD")
                          : ""
                      )
                    }
                    format="DD/MM/YYYY"
                    placeholder="Đến ngày"
                    className="w-full"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tổng kết quả */}
      <div className="mb-2 text-left text-gray-600 text-xl">
        {t("Tìm thấy")} <b className="text-blue-600">{totalItems}</b> {t("kết quả")}
      </div>

      {/* Bảng */}
      <div className="overflow-x-auto mt-4 overflow-hidden rounded-lg border shadow">
        <Spin spinning={loading} tip="Loading..." size="large">
          <table className="w-full border-collapse bg-white text-sm ">
            <thead>
              <tr className="text-[#667085] text-center font-normal">
                <th className="p-2 text-table">
                  <div className="leading-tight">
                    STT
                    <div className="text-xs text-gray-700">No.</div>
                  </div>
                </th>
                {columns.map((col) => (
                  <th key={col.key} className="p-2 text-table">
                    <div className="leading-tight">
                      {col.label}
                      <div className="text-xs text-gray-700">{col.labelEn}</div>
                    </div>
                  </th>
                ))}
                <th className="p-2 text-table"></th>
              </tr>
            </thead>
            <tbody>
              {applications.length > 0 ? (
                applications.map((app, index) => (
                  <tr
                    key={app.maDonDangKy || index}
                    className="group hover:bg-gray-100 text-center border-b relative cursor-pointer"
                    onClick={() => {
                      if (app.maDonDangKy) {
                        navigate(`/applicationdetail_kh/${app.maDonDangKy}`);
                      }
                    }}
                  >
                    <td className="p-2 text-table ">{index + 1}</td>
                    {columns.map((col, colIndex) => {
                      const commonClass = `p-2 text-table ${colIndex < columns.length - 1 ? "" : ""
                        }`;
                      let content = app[col.key];

                      const isDateField = [
                        "ngayNopDon",
                        "ngayHoanThanhHoSoTaiLieu",
                        "ngayKQThamDinhHinhThuc",
                        "ngayCongBoDon",
                        "ngayKQThamDinhND",
                        "ngayTraLoiKQThamDinhND",
                        "ngayThongBaoCapBang",
                        "ngayNopPhiCapBang",
                        "ngayNhanBang",
                        "ngayCapBang",
                        "ngayHetHanBang",
                        "ngayGuiBangChoKhachHang",
                        "hanNopPhiCapBang",
                      ];

                      if (isDateField.includes(col.key)) {
                        return (
                          <td key={col.key} className={commonClass}>
                            {content
                              ? new Date(content).toLocaleDateString("vi-VN")
                              : ""}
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
                            className={`p-2 text-table ${hasDon
                              ? "text-blue-500 cursor-pointer hover:underline"
                              : "text-gray-500"
                              }`}
                            onClick={(e) => {
                              if (hasDon) {
                                e.stopPropagation();
                                navigate(`/applicationdetail_kh/${maDon}`);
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

                      if (col.key === "maDonDangKy") {
                        return (
                          <td
                            key={col.key}
                            className={`${commonClass} text-blue-500 cursor-pointer hover:underline`}
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/applicationdetail_kh/${app.maDonDangKy}`);
                            }}
                          >
                            {app.maDonDangKy}
                          </td>
                        );
                      }

                      if (col.key === "dsSPDV") {
                        return (
                          <td key={col.key} className={commonClass}>
                            {getTenSPDVChuoi(app.dsSPDV)}
                          </td>
                        );
                      }
                      if (col.key === "loaiDon") {
                        let text = "";
                        let badgeClass = "bg-emerald-50 text-emerald-700 border-emerald-200";
                        switch (Number(app.loaiDon)) {
                          case 0:
                          case 1:
                            text = "Đơn gốc";
                            badgeClass = Number(app.donGoc) === 1
                              ? "bg-gray-200 text-gray-700 border-gray-300"
                              : "bg-emerald-50 text-emerald-700 border-emerald-200";
                            break;
                          case 2:
                            text = "Đã sửa đổi";
                            badgeClass = "bg-blue-50 text-blue-700 border-blue-200";
                            break;
                          case 3:
                          case 5:
                            text = "Đơn tách";
                            badgeClass = "bg-purple-50 text-purple-700 border-purple-200";
                            break;
                          case 4:
                            text = "Đã chuyển quyền sở hữu";
                            badgeClass = "bg-indigo-50 text-indigo-700 border-indigo-200";
                            break;
                          default:
                            text = "Đơn gốc";
                            break;
                        }

                        return (
                          <td key={col.key} className="p-2 text-table">
                            <div className="flex flex-col items-center justify-center gap-1">
                              {app.dangSuaDoi && (
                                <span className="inline-block px-2 py-0.5 text-xs font-semibold rounded-full border bg-amber-100 text-amber-800 border-amber-300 shadow-sm">
                                  ⏳ Đang sửa đổi
                                </span>
                              )}
                              {app.dangChuyenQuyen && (
                                <span className="inline-block px-2 py-0.5 text-xs font-semibold rounded-full border bg-orange-100 text-orange-800 border-orange-300 shadow-sm">
                                  ⏳ Đang chuyển quyền
                                </span>
                              )}
                              <span className={`inline-block px-2 py-0.5 text-xs font-medium rounded-full border ${badgeClass}`}>
                                {text}
                              </span>
                            </div>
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

                      if (col.key === "hanNopTuyenThe") {
                        const affDeadline = app.hanChotNopTuyenThe || app.hanNopTuyenThe;
                        if (!affDeadline) {
                          return <td key={col.key} className="p-2 text-table text-gray-400">—</td>;
                        }
                        const formattedDate = dayjs(affDeadline).isValid()
                          ? dayjs(affDeadline).format("DD/MM/YYYY")
                          : "";
                        const today = new Date();
                        const d = new Date(affDeadline);
                        let subText = "";
                        let textColor = "text-emerald-600";
                        if (!isNaN(d.getTime())) {
                          const diffTime = d.setHours(0, 0, 0, 0) - today.setHours(0, 0, 0, 0);
                          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                          if (diffDays < 0) {
                            subText = `Quá hạn ${Math.abs(diffDays)} ngày`;
                            textColor = "text-red-600";
                          } else if (diffDays === 0) {
                            subText = "Hạn hôm nay";
                            textColor = "text-red-600";
                          } else if (diffDays <= 30) {
                            subText = `Còn ${diffDays} ngày`;
                            textColor = "text-orange-500";
                          } else {
                            subText = `Còn ${diffDays} ngày`;
                            textColor = "text-emerald-600";
                          }
                        }
                        return (
                          <td key={col.key} className="p-2 text-table">
                            <div className="text-xs text-gray-700">{formattedDate}</div>
                            {subText && (
                              <div className={`text-xs font-semibold ${textColor}`}>{subText}</div>
                            )}
                          </td>
                        );
                      }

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
                            const diffTime =
                              hanXuLyDate.setHours(0, 0, 0, 0) -
                              today.setHours(0, 0, 0, 0);
                            const diffDays = Math.ceil(
                              diffTime / (1000 * 60 * 60 * 24)
                            );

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
                            className={`p-2 font-semibold ${textColor}`}
                          >
                            {text}
                          </td>
                        );
                      }

                      if (col.key === "hanTraLoi") {
                        if (app.trangThaiVuViec === "5") {
                          return <td key={col.key} className="p-2 font-semibold"></td>;
                        }
                        let formattedDate = "";
                        let text = "";
                        let textColor = "";

                        if (app.hanTraLoi) {
                          const today = new Date();
                          const hanTraLoiDate = new Date(app.hanTraLoi);

                          if (!isNaN(hanTraLoiDate.getTime())) {
                            formattedDate = dayjs(app.hanTraLoi).format("DD/MM/YYYY");
                            const diffTime =
                              hanTraLoiDate.setHours(0, 0, 0, 0) -
                              today.setHours(0, 0, 0, 0);
                            const diffDays = Math.ceil(
                              diffTime / (1000 * 60 * 60 * 24)
                            );

                            if (diffDays < 0) {
                              text = `Quá hạn ${Math.abs(diffDays)} ngày`;
                              textColor = "text-red-600";
                            } else if (diffDays === 0) {
                              text = "Hạn hôm nay";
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
                          <td key={col.key} className="p-2">
                            {formattedDate && (
                              <div className="text-xs text-gray-700">{formattedDate}</div>
                            )}
                            {text && (
                              <div className={`text-xs font-semibold ${textColor}`}>
                                {text}
                              </div>
                            )}
                          </td>
                        );
                      }

                      if (col.key === "trangThaiHoanThienHoSoTaiLieu") {
                        return (
                          <td
                            className={`p-2 min-w-[120px] ${colIndex < columns.length - 1 ? "" : ""
                              }`}
                            key={col.key}
                          >
                            <div className="flex flex-col text-table">
                              <span>{app.trangThaiHoanThienHoSoTaiLieu}</span>

                              {app.ngayHoanThanhHoSoTaiLieu_DuKien &&
                                app.trangThaiHoanThienHoSoTaiLieu !==
                                "Hoàn thành" &&
                                (() => {
                                  const today = new Date();
                                  const dueDate = new Date(
                                    app.ngayHoanThanhHoSoTaiLieu_DuKien
                                  );
                                  const diffTime = dueDate - today;
                                  const diffDays = Math.ceil(
                                    diffTime / (1000 * 60 * 60 * 24)
                                  );
                                  const textColor =
                                    diffDays < 0
                                      ? "text-red-500"
                                      : "text-orange-500";

                                  return (
                                    <div>
                                      <span
                                        className={`text-xs ${textColor}`}
                                      >
                                        {diffDays > 0
                                          ? `Còn ${diffDays} ngày`
                                          : diffDays === 0
                                            ? "Hạn là hôm nay"
                                            : `Quá hạn ${Math.abs(
                                              diffDays
                                            )} ngày`}
                                      </span>
                                    </div>
                                  );
                                })()}
                              {app.taiLieuChuaNop?.length > 0 && (
                                <ul className="mt-1 list-disc list-inside text-xs text-gray-600">
                                  {app.taiLieuChuaNop.map((tl, idx) => (
                                    <li key={idx}>{tl.tenTaiLieu}</li>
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
                                loading="lazy"
                                decoding="async"
                                className="mx-auto max-h-20 rounded shadow-sm object-contain"
                              />
                            ) : (
                              <span className="text-gray-500 italic">
                                Không có ảnh
                              </span>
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
                          <div
                            className="hidden group-hover:flex gap-2 absolute right-2 top-1/2 -translate-y-1/2 bg-white p-1 rounded shadow-md z-10"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              className="px-3 py-1 bg-teal-100 text-teal-700 rounded-md hover:bg-teal-200"
                              title="Sao chép đơn để nhập nhanh"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate("/applicationadd_kh", {
                                  state: { cloneFromMaDonDangKy: app.maDonDangKy },
                                });
                              }}
                            >
                              📋
                            </button>
                            <button
                              className="px-3 py-1 bg-gray-200 rounded-md hover:bg-gray-300"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/applicationedit_kh/${app.maDonDangKy}`);
                              }}
                            >
                              📝
                            </button>
                            <button
                              className="px-3 py-1 bg-red-200 text-red-600 rounded-md hover:bg-red-300"
                              onClick={(e) => {
                                e.stopPropagation();
                                setApplicationToDelete(app.maDonDangKy);
                                setShowDeleteModal(true);
                              }}
                            >
                              🗑️
                            </button>
                          </div>
                        )}
                      {role === "trainee" && (
                        <div
                          className="hidden group-hover:flex gap-2 absolute right-2 top-1/2 -translate-y-1/2 bg-white p-1 rounded shadow-md z-10"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            className="px-3 py-1 bg-amber-100 text-amber-700 rounded-md hover:bg-amber-200"
                            title="Gửi yêu cầu xóa lên Admin"
                            onClick={(e) => {
                              e.stopPropagation();
                              openTraineeRequestModal({
                                actionType: "DELETE",
                                moduleName: "APPLICATION_KH",
                                targetId: String(app.maDonDangKy),
                                targetLabel: `Đơn ĐK KH: ${app.soDon || app.maHoSoVuViec || app.maDonDangKy}`,
                                requestPayload: {
                                  endpoint: "/application_kh/delete",
                                  method: "post",
                                  body: { maDonDangKy: app.maDonDangKy },
                                },
                              });
                            }}
                          >
                            🗑️
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={columns.length + 1}
                    className="p-4 text-center text-gray-500"
                  >
                    Không có đơn đăng ký nào
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </Spin>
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
            fetchApplications(searchTerm, page, size);
          }}
          showSizeChanger
          pageSizeOptions={["5", "10", "20", "50"]}
          locale={{ items_per_page: t("bản ghi") }}
        />
      </div>

      {/* Field selector */}
      <FieldSelector
        visible={showFieldModal}
        allFieldOptions={allFieldOptions}
        selectedFields={selectedFields}
        setSelectedFields={setSelectedFields}
        onClose={() => setShowFieldModal(false)}
        onConfirm={() => setShowFieldModal(false)}
      />

      {/* Modal xóa */}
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

export default ApplicationList_KH;
