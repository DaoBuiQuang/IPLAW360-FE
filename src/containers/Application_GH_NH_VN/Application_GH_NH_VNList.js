import { useNavigate, useNavigationType } from "react-router-dom";
import React, { useState, useEffect } from "react";
import callAPI from "../../utils/api";
import Select from "react-select";
import dayjs from "dayjs";
import { useSelector } from "react-redux";
import { DatePicker, Modal, Spin, Pagination, Radio, Input } from "antd";
import { useTranslation } from "react-i18next";
import SearchCreatableSelect from "../../components/commom/SearchCreatableSelect";
import { exportToExcel } from "../../components/ExportFile/ExportExcel";
import { renderDeadlineCell } from "../../components/commom/GcnFeedbackRoundsSection";
import { isTraineeRestrictedHere, openTraineeRequestModal } from "../../utils/traineeRequestHelper";
import { showSuccess, showError } from "../../components/commom/Notification";
import CreateFollowUpGcnModal from "../../components/commom/CreateFollowUpGcnModal";

const FILTER_STORAGE_KEY_GH_VN = "applicationGhNhVnListFilters";
const STATE_STORAGE_KEY_GH_VN = "applicationGhNhVnListState";
const PAGE_STORAGE_KEY_GH_VN = "applicationGhNhVnListPage";

function Application_GH_NH_VNList() {
  const { t } = useTranslation();
  const role = useSelector((state) => state.auth.role);
  const navigate = useNavigate();
  const navigationType = useNavigationType();

  const [loading, setLoading] = useState(false);
  const [donGiaHans, setDonGiaHans] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [partnerName, setPartnerName] = useState("");
  const [brandName, setBrandName] = useState("");
  const [selectedTrangThaiDuyet, setSelectedTrangThaiDuyet] = useState(null);
  const [selectedPhamVi, setSelectedPhamVi] = useState(null);
  const [selectedHanTraLoi, setSelectedHanTraLoi] = useState(null);
  const [sortByHanTraLoi, setSortByHanTraLoi] = useState(false);
  const [selectedField, setSelectedField] = useState(null);
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);

  const [customerOptions, setCustomerOptions] = useState([]);
  const [partnerOptions, setPartnerOptions] = useState([]);
  const [brandOptions, setBrandOptions] = useState([]);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [recordToDelete, setRecordToDelete] = useState(null);
  const [pageIndex, setPageIndex] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalItems, setTotalItems] = useState(0);

  const [approvalModalOpen, setApprovalModalOpen] = useState(false);
  const [approvalRecord, setApprovalRecord] = useState(null);
  const [approvalStatus, setApprovalStatus] = useState(0);
  const [approvalSoDon, setApprovalSoDon] = useState("");
  const [approvalDate, setApprovalDate] = useState(dayjs().format("YYYY-MM-DD"));
  const [approvalSoQuyetDinh, setApprovalSoQuyetDinh] = useState("");
  const [approvalNgayQuyetDinh, setApprovalNgayQuyetDinh] = useState(null);
  const [approvalNgayDangBa, setApprovalNgayDangBa] = useState(null);
  const [approvalNgayHetHanMoi, setApprovalNgayHetHanMoi] = useState(null);
  const [rejectDate, setRejectDate] = useState(dayjs().format("YYYY-MM-DD"));
  const [rejectReason, setRejectReason] = useState("");
  const [approvalNote, setApprovalNote] = useState("");
  const [submittingApproval, setSubmittingApproval] = useState(false);

  const ghSearchOptions = React.useMemo(() => {
    const list = [];
    const seen = new Set();
    (donGiaHans || []).forEach((item) => {
      const gcn = item.gcn;
      if (item.soDon && !seen.has(`gh_${item.soDon}`)) {
        seen.add(`gh_${item.soDon}`);
        list.push({
          value: item.soDon,
          label: `Số đơn GH: ${item.soDon}${gcn?.NhanHieu?.tenNhanHieu ? ` - ${gcn.NhanHieu.tenNhanHieu}` : ""}`,
        });
      }
      if (gcn?.soBang && !seen.has(`sb_${gcn.soBang}`)) {
        seen.add(`sb_${gcn.soBang}`);
        list.push({
          value: gcn.soBang,
          label: `Số bằng: ${gcn.soBang}${gcn?.NhanHieu?.tenNhanHieu ? ` - ${gcn.NhanHieu.tenNhanHieu}` : ""}`,
        });
      }
      if (gcn?.soDon && !seen.has(`sd_${gcn.soDon}`)) {
        seen.add(`sd_${gcn.soDon}`);
        list.push({
          value: gcn.soDon,
          label: `Số đơn gốc: ${gcn.soDon}${gcn?.NhanHieu?.tenNhanHieu ? ` - ${gcn.NhanHieu.tenNhanHieu}` : ""}`,
        });
      }
      if (gcn?.maHoSo && !seen.has(`hs_${gcn.maHoSo}`)) {
        seen.add(`hs_${gcn.maHoSo}`);
        list.push({
          value: gcn.maHoSo,
          label: `Mã HS: ${gcn.maHoSo}${gcn?.NhanHieu?.tenNhanHieu ? ` - ${gcn.NhanHieu.tenNhanHieu}` : ""}`,
        });
      }
    });
    return list;
  }, [donGiaHans]);

  const fetchGCNs = async (searchValue, page = 1, size = 10, overrides = {}) => {
    setLoading(true);
    try {
      localStorage.setItem(PAGE_STORAGE_KEY_GH_VN, page.toString());
      const term = searchValue !== undefined ? searchValue : searchTerm;
      const cn = overrides.customerName !== undefined ? overrides.customerName : customerName;
      const pn = overrides.partnerName !== undefined ? overrides.partnerName : partnerName;
      const bn = overrides.brandName !== undefined ? overrides.brandName : brandName;

      const response = await callAPI({
        method: "post",
        endpoint: "/application_gh_nh_vn/list",
        data: {
          soBang: term,
          searchText: term,
          customerName: cn,
          partnerName: pn,
          brandName: bn,
          trangThaiDuyet:
            overrides.selectedTrangThaiDuyet !== undefined
              ? overrides.selectedTrangThaiDuyet
              : selectedTrangThaiDuyet,
          phamViGiaHan:
            overrides.selectedPhamVi !== undefined ? overrides.selectedPhamVi : selectedPhamVi,
          hanTraLoiFilter:
            overrides.hanTraLoiFilter !== undefined
              ? overrides.hanTraLoiFilter
              : selectedHanTraLoi?.value || "",
          sortByHanTraLoi:
            overrides.sortByHanTraLoi !== undefined ? overrides.sortByHanTraLoi : sortByHanTraLoi,
          selectedField:
            overrides.selectedField !== undefined ? overrides.selectedField : selectedField?.value || "",
          fromDate: overrides.fromDate !== undefined ? overrides.fromDate : fromDate || "",
          toDate: overrides.toDate !== undefined ? overrides.toDate : toDate || "",
          pageSize: size,
          pageIndex: page,
        },
      });
      setDonGiaHans(response.data || []);
      setTotalItems(response.pagination?.totalItems || 0);
      setPageIndex(response.pagination?.pageIndex || 1);
      setPageSize(response.pagination?.pageSize || 10);
    } catch (error) {
      console.error("Lỗi khi lấy dữ liệu đơn gia hạn GCN VN:", error);
      setDonGiaHans([]);
      setTotalItems(0);
    } finally {
      setLoading(false);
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

  useEffect(() => {
    const savedPage = parseInt(localStorage.getItem(PAGE_STORAGE_KEY_GH_VN) || "1", 10);
    const savedFiltersString = localStorage.getItem(FILTER_STORAGE_KEY_GH_VN);
    const savedStateString = localStorage.getItem(STATE_STORAGE_KEY_GH_VN);

    fetchFilterOptions();

    if (navigationType === "POP" && savedStateString) {
      try {
        const savedFilters = savedFiltersString ? JSON.parse(savedFiltersString) : {};
        const savedState = JSON.parse(savedStateString);

        setSearchTerm(savedFilters.searchTerm || "");
        setCustomerName(savedFilters.customerName || "");
        setPartnerName(savedFilters.partnerName || "");
        setBrandName(savedFilters.brandName || "");

        setDonGiaHans(savedState.donGiaHans || []);
        setTotalItems(savedState.totalItems || 0);
        setPageIndex(savedState.pageIndex || savedPage || 1);
        setPageSize(savedState.pageSize || 10);

        fetchGCNs(savedFilters.searchTerm || "", savedPage, savedState?.pageSize || pageSize, savedFilters);
      } catch (e) {
        console.error("Error parsing saved state/filters (GH_NH_VN)", e);
        fetchGCNs("", savedPage, pageSize);
      }
    } else if (savedFiltersString) {
      try {
        const savedFilters = JSON.parse(savedFiltersString);
        setSearchTerm(savedFilters.searchTerm || "");
        setCustomerName(savedFilters.customerName || "");
        setPartnerName(savedFilters.partnerName || "");
        setBrandName(savedFilters.brandName || "");

        fetchGCNs(savedFilters.searchTerm || "", savedPage, pageSize, savedFilters);
      } catch (e) {
        console.error("Error parsing saved filters (GH_NH_VN)", e);
        fetchGCNs("", savedPage, pageSize);
      }
    } else {
      fetchGCNs("", savedPage, pageSize);
    }

    if (!localStorage.getItem(PAGE_STORAGE_KEY_GH_VN)) {
      localStorage.setItem(PAGE_STORAGE_KEY_GH_VN, "1");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigationType]);

  useEffect(() => {
    localStorage.setItem(
      FILTER_STORAGE_KEY_GH_VN,
      JSON.stringify({ searchTerm, customerName, partnerName, brandName })
    );
  }, [searchTerm, customerName, partnerName, brandName]);

  useEffect(() => {
    localStorage.setItem(
      STATE_STORAGE_KEY_GH_VN,
      JSON.stringify({ donGiaHans, totalItems, pageIndex, pageSize })
    );
  }, [donGiaHans, totalItems, pageIndex, pageSize]);

  const handleDeleteRecord = async () => {
    const id = recordToDelete?.id;
    if (!id) return;
    if (isTraineeRestrictedHere()) {
      setShowDeleteModal(false);
      openTraineeRequestModal({
        actionType: "DELETE",
        moduleName: "GH_GCN_NH_VN",
        targetId: String(id),
        targetLabel: `Đơn gia hạn GCN ${recordToDelete?.soDon || `#${id}`}`,
        requestPayload: {
          endpoint: "/application_gh_nh_vn/delete",
          method: "post",
          body: { id, maDonGiaHan: id },
        },
      });
      return;
    }
    try {
      await callAPI({
        method: "post",
        endpoint: "/application_gh_nh_vn/delete",
        data: { id, maDonGiaHan: id },
      });
      await showSuccess("Thành công", "Đã xóa đơn gia hạn giấy chứng nhận.");
      setShowDeleteModal(false);
      setRecordToDelete(null);
      fetchGCNs(searchTerm, pageIndex, pageSize);
    } catch (error) {
      console.error("Lỗi khi xóa đơn gia hạn GCN:", error);
      showError("Thất bại", "Không thể xóa đơn gia hạn GCN.", error);
    }
  };

  const openApprovalModal = (item) => {
    const st = Number(item.trangThaiDuyet ?? (item.ngayQuyetDinhGiaHan || item.ngayDangBa ? 1 : 0));
    setApprovalRecord(item);
    setApprovalStatus(st);
    setApprovalSoDon(item.soDon || "");
    setApprovalDate(
      item.ngayQuyetDinhGiaHan || item.ngayChapThuan
        ? dayjs(item.ngayQuyetDinhGiaHan || item.ngayChapThuan).format("YYYY-MM-DD")
        : dayjs().format("YYYY-MM-DD")
    );
    setApprovalSoQuyetDinh(item.soQuyetDinh || "");
    setApprovalNgayQuyetDinh(
      item.ngayQuyetDinh ? dayjs(item.ngayQuyetDinh).format("YYYY-MM-DD") : null
    );
    setApprovalNgayDangBa(item.ngayDangBa ? dayjs(item.ngayDangBa).format("YYYY-MM-DD") : null);
    setApprovalNgayHetHanMoi(
      item.ngayHetHanMoi ||
        (item.gcn?.ngayHetHanBang && dayjs(item.gcn.ngayHetHanBang).isValid()
          ? dayjs(item.gcn.ngayHetHanBang).add(10, "year").format("YYYY-MM-DD")
          : null)
    );
    setRejectDate(
      item.ngayTuChoi ? dayjs(item.ngayTuChoi).format("YYYY-MM-DD") : dayjs().format("YYYY-MM-DD")
    );
    setRejectReason(item.lyDoTuChoi || "");
    setApprovalNote(item.ghiChu || "");
    setApprovalModalOpen(true);
  };

  const handleConfirmApproval = async () => {
    if (!approvalRecord?.id) return;
    setSubmittingApproval(true);
    try {
      const st = Number(approvalStatus);
      const cleanSoDon = st === 2 ? null : (approvalSoDon.trim() || null);
      await callAPI({
        method: "put",
        endpoint: "/application_gh_nh_vn/update",
        data: {
          id: approvalRecord.id,
          idGCN_NH: approvalRecord.idGCN_NH || approvalRecord.gcn?.id,
          trangThaiDuyet: st,
          soDon: cleanSoDon,
          ngayChapThuan: st === 1 ? approvalDate : null,
          ngayQuyetDinhGiaHan: st === 1 ? approvalDate : null,
          ngayDangBa: st === 1 ? approvalNgayDangBa : null,
          ngayHetHanMoi: st === 1 ? approvalNgayHetHanMoi : null,
          hanGiaHanMoi:
            st === 1 && approvalNgayHetHanMoi
              ? dayjs(approvalNgayHetHanMoi).subtract(6, "month").format("YYYY-MM-DD")
              : null,
          ngayTuChoi: st === 2 ? rejectDate : null,
          lyDoTuChoi: st === 2 ? rejectReason : null,
          soQuyetDinh: st === 0 ? null : (approvalSoQuyetDinh.trim() || null),
          ngayQuyetDinh: st === 0 ? null : (approvalNgayQuyetDinh || null),
          ghiChu: approvalNote,
        },
      });
      await showSuccess("Thành công", "Đã cập nhật trạng thái xét duyệt đơn gia hạn!");
      setApprovalModalOpen(false);
      setApprovalRecord(null);
      fetchGCNs(searchTerm, pageIndex, pageSize);
    } catch (err) {
      console.error("Lỗi cập nhật xét duyệt gia hạn GCN:", err);
      showError("Thất bại", "Không thể cập nhật trạng thái xét duyệt.", err);
    } finally {
      setSubmittingApproval(false);
    }
  };

  const handleClearFilters = () => {
    setSearchTerm("");
    setCustomerName("");
    setPartnerName("");
    setBrandName("");
    setSelectedTrangThaiDuyet(null);
    setSelectedPhamVi(null);
    setSelectedHanTraLoi(null);
    setSortByHanTraLoi(false);
    setSelectedField(null);
    setFromDate(null);
    setToDate(null);
    fetchGCNs("", 1, pageSize, {
      customerName: "",
      partnerName: "",
      brandName: "",
      selectedTrangThaiDuyet: null,
      selectedPhamVi: null,
      hanTraLoiFilter: "",
      sortByHanTraLoi: false,
      selectedField: "",
      fromDate: "",
      toDate: "",
    });
  };

  const handleExportExcel = () => {
    const columns = [
      { label: "Số đơn gia hạn", key: "soDon" },
      { label: "Trạng thái duyệt", key: "trangThaiText" },
      { label: "Phạm vi gia hạn", key: "phamViText" },
      { label: "Lần gia hạn", key: "lanGiaHan" },
      { label: "Số bằng", key: "soBang" },
      { label: "Mã hồ sơ", key: "maHoSo" },
      { label: "Chủ bằng", key: "tenKhachHang" },
      { label: "Đại diện SHCN", key: "tenDoiTac" },
      { label: "Tên nhãn hiệu", key: "tenNhanHieu" },
      { label: "Ngày nộp YC", key: "ngayNopYC" },
      { label: "Số quyết định", key: "soQuyetDinh" },
      { label: "Ngày QĐ gia hạn", key: "ngayQDGiaHan" },
      { label: "Ngày đăng bạ", key: "ngayDangBaText" },
      { label: "Hạn trả lời Cục", key: "hanTraLoiText" },
      { label: "Ghi chú", key: "ghiChu" },
    ];
    const rows = (donGiaHans || []).map((item) => {
      const st = Number(item.trangThaiDuyet ?? (item.ngayQuyetDinhGiaHan || item.ngayDangBa ? 1 : 0));
      return {
        soDon: item.soDon || "",
        trangThaiText: st === 1 ? "Được chấp thuận" : st === 2 ? "Từ chối cuối cùng" : "Chưa chấp thuận",
        phamViText: item.phamViGiaHan === "MOT_PHAN" ? "Một phần" : "Toàn bộ",
        lanGiaHan: item.lanGiaHan || 1,
        soBang: item.gcn?.soBang || "",
        maHoSo: item.gcn?.maHoSo || "",
        tenKhachHang: item.gcn?.KhachHangCuoi?.tenKhachHang || "",
        tenDoiTac: item.gcn?.DoiTac?.tenDoiTac || "",
        tenNhanHieu: item.gcn?.NhanHieu?.tenNhanHieu || "",
        ngayNopYC: item.ngayNopYCGiaHan ? dayjs(item.ngayNopYCGiaHan).format("DD/MM/YYYY") : "",
        soQuyetDinh: item.soQuyetDinh || "",
        ngayQDGiaHan: item.ngayQuyetDinhGiaHan ? dayjs(item.ngayQuyetDinhGiaHan).format("DD/MM/YYYY") : "",
        ngayDangBaText: item.ngayDangBa ? dayjs(item.ngayDangBa).format("DD/MM/YYYY") : "",
        hanTraLoiText: item.hanTraLoi ? dayjs(item.hanTraLoi).format("DD/MM/YYYY") : "",
        ghiChu: item.ghiChu || "",
      };
    });
    exportToExcel(rows, columns, "DanhSachDonGiaHanGCN_VN");
  };

  const trangThaiDuyetOptions = [
    { value: 0, label: "⏳ Chưa chấp thuận" },
    { value: 1, label: "✅ Được chấp thuận" },
    { value: 2, label: "❌ Từ chối cuối cùng" },
  ];

  const phamViOptions = [
    { value: "TOAN_BO", label: "Gia hạn toàn bộ" },
    { value: "MOT_PHAN", label: "Gia hạn một phần" },
  ];

  const hanOptions = [
    { value: "<7", label: "Còn hạn dưới 7 ngày" },
    { value: "<3", label: "Còn hạn dưới 3 ngày" },
    { value: "overdue", label: "Đã quá hạn" },
  ];

  const dateFieldOptions = [
    { value: "ngayNopYCGiaHan", label: "Ngày nộp YC gia hạn" },
    { value: "ngayChapThuan", label: "Ngày chấp thuận" },
    { value: "ngayDangBa", label: "Ngày đăng bạ" },
    { value: "hanTraLoi", label: "Hạn trả lời Cục" },
  ];

  return (
    <div className="p-1 bg-gray-100 min-h-screen">
      <div className="bg-white p-4 rounded-lg shadow-md">
        <h2 className="text-2xl font-semibold text-gray-700 mb-4">
          📌 Danh sách Đơn gia hạn Giấy chứng nhận Việt Nam
        </h2>

        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-4">
          <div className="w-full md:w-1/3">
            <SearchCreatableSelect
              value={searchTerm}
              onChange={(val) => setSearchTerm(val)}
              onSearch={(keyword) =>
                fetchGCNs(keyword !== undefined ? keyword : searchTerm, 1, pageSize)
              }
              options={ghSearchOptions}
              placeholder="🔍 Nhập số đơn gia hạn, số bằng hoặc mã hồ sơ"
            />
          </div>

          <div className="flex gap-3 flex-wrap">
            <button
              onClick={() => fetchGCNs(searchTerm, 1, pageSize)}
              className="bg-[#009999] hover:bg-[#007a7a] text-white px-5 py-3 rounded-lg shadow-md transition"
            >
              Tìm kiếm
            </button>
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="bg-[#009999] hover:bg-[#007a7a] text-white px-5 py-3 rounded-lg shadow-md transition"
            >
              Thêm mới
            </button>
            <button
              type="button"
              onClick={handleExportExcel}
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

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
              Chủ bằng / Khách hàng
            </label>
            <SearchCreatableSelect
              value={customerName}
              onChange={(val) => setCustomerName(val)}
              onSearch={() => fetchGCNs(searchTerm, 1, pageSize)}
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
              onSearch={() => fetchGCNs(searchTerm, 1, pageSize)}
              options={partnerOptions}
              placeholder="Nhập tên đại diện"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
              Nhãn hiệu
            </label>
            <SearchCreatableSelect
              value={brandName}
              onChange={(val) => setBrandName(val)}
              onSearch={() => fetchGCNs(searchTerm, 1, pageSize)}
              options={brandOptions}
              placeholder="Nhập tên nhãn hiệu"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
              Trạng thái xét duyệt
            </label>
            <Select
              options={trangThaiDuyetOptions}
              value={trangThaiDuyetOptions.find((o) => o.value === selectedTrangThaiDuyet) || null}
              onChange={(opt) => setSelectedTrangThaiDuyet(opt ? opt.value : null)}
              placeholder="Tất cả trạng thái"
              className="text-left"
              isClearable
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
              Phạm vi gia hạn
            </label>
            <Select
              options={phamViOptions}
              value={phamViOptions.find((o) => o.value === selectedPhamVi) || null}
              onChange={(opt) => setSelectedPhamVi(opt ? opt.value : null)}
              placeholder="Tất cả phạm vi"
              className="text-left"
              isClearable
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
              Hạn trả lời Cục
            </label>
            <Select
              options={hanOptions}
              value={selectedHanTraLoi}
              onChange={(opt) => setSelectedHanTraLoi(opt || null)}
              placeholder="Lọc theo hạn"
              className="text-left"
              isClearable
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
              Trường ngày
            </label>
            <Select
              options={dateFieldOptions}
              value={selectedField}
              onChange={(opt) => setSelectedField(opt || null)}
              placeholder="Chọn trường ngày"
              className="text-left"
              isClearable
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
              Từ ngày
            </label>
            <DatePicker
              className="w-full"
              format="DD/MM/YYYY"
              value={fromDate ? dayjs(fromDate) : null}
              onChange={(d) => setFromDate(d ? d.format("YYYY-MM-DD") : null)}
              placeholder="Từ ngày"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="block text-sm font-medium text-gray-700 text-left">Đến ngày</label>
            <div className="flex items-center gap-2">
              <DatePicker
                className="w-full"
                format="DD/MM/YYYY"
                value={toDate ? dayjs(toDate) : null}
                onChange={(d) => setToDate(d ? d.format("YYYY-MM-DD") : null)}
                placeholder="Đến ngày"
              />
              <label className="flex items-center gap-1 text-xs whitespace-nowrap cursor-pointer">
                <input
                  type="checkbox"
                  checked={sortByHanTraLoi}
                  onChange={(e) => setSortByHanTraLoi(e.target.checked)}
                />
                Sắp xếp hạn
              </label>
            </div>
          </div>
        </div>
      </div>

      <div className="mb-2 mt-3 text-left text-gray-600 text-xl">
        {t("Tìm thấy")} <b className="text-blue-600">{totalItems}</b> {t("kết quả")}
      </div>

      <div className="w-full overflow-x-auto">
        <Spin spinning={loading} tip="Đang tải dữ liệu..." size="large">
          <table className="w-full border-collapse bg-white text-sm mt-2 overflow-hidden rounded-lg border shadow">
            <thead>
              <tr className="text-[#667085] text-center font-normal">
                <th className="p-2 text-table">STT</th>
                <th className="p-2 text-table">Số đơn gia hạn</th>
                <th className="p-2 text-table">Trạng thái xét duyệt</th>
                <th className="p-2 text-table">Phạm vi</th>
                <th className="p-2 text-table">Lần GH</th>
                <th className="p-2 text-table">Hạn trả lời Cục</th>
                <th className="p-2 text-table">Số bằng</th>
                <th className="p-2 text-table">Số QĐ</th>
                <th className="p-2 text-table">Mã hồ sơ</th>
                <th className="p-2 text-table">Tên chủ bằng</th>
                <th className="p-2 text-table">Đại diện SHCN</th>
                <th className="p-2 text-table">Tên nhãn hiệu</th>
                <th className="p-2 text-table">Nhóm SPDV</th>
                <th className="p-2 text-table">Ngày nộp YC</th>
                <th className="p-2 text-table">Ngày QĐ gia hạn</th>
                <th className="p-2 text-table">Ngày đăng bạ</th>
                <th className="p-2 text-table">Hạn gia hạn bằng</th>
                <th className="p-2 text-center text-table"></th>
              </tr>
            </thead>
            <tbody>
              {donGiaHans.length > 0 ? (
                donGiaHans.map((donGiaHan, index) => {
                  const st = Number(
                    donGiaHan.trangThaiDuyet ??
                      (donGiaHan.ngayQuyetDinhGiaHan || donGiaHan.ngayDangBa ? 1 : 0)
                  );
                  return (
                    <tr
                      key={donGiaHan.id || index}
                      className="group hover:bg-gray-100 text-center border-b relative cursor-pointer"
                      onClick={() => navigate(`/application_gh_nh_vn_detail/${donGiaHan.id}`)}
                    >
                      <td className="p-2 text-table">{(pageIndex - 1) * pageSize + index + 1}</td>
                      <td className="p-2 text-table text-blue-600 font-semibold hover:underline">
                        {donGiaHan.soDon || `#GH-${donGiaHan.id}`}
                      </td>
                      <td className="p-2 text-table">
                        <div className="flex flex-col items-center gap-1">
                          {st === 0 && (
                            <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                              ⏳ Chưa chấp thuận
                            </span>
                          )}
                          {st === 1 && (
                            <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                              ✅ Được chấp thuận
                            </span>
                          )}
                          {st === 2 && (
                            <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-red-100 text-red-700 border border-red-300">
                              ❌ Từ chối cuối cùng
                            </span>
                          )}
                          {st === 2 && donGiaHan.lyDoTuChoi && (
                            <span className="text-[11px] text-red-600 italic">
                              Lý do: {donGiaHan.lyDoTuChoi}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-2 text-table">
                        {donGiaHan.phamViGiaHan === "MOT_PHAN" ? "Một phần" : "Toàn bộ"}
                      </td>
                      <td className="p-2 text-table">{donGiaHan.lanGiaHan || 1}</td>
                      <td className="p-2 text-table">
                        {renderDeadlineCell(donGiaHan.hanTraLoi, st)}
                      </td>
                      <td
                        className="p-2 text-table font-medium text-indigo-600 hover:underline"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (donGiaHan.gcn?.id) navigate(`/gcn_nhdetail/${donGiaHan.gcn.id}`);
                        }}
                      >
                        {donGiaHan.gcn?.soBang || "—"}
                      </td>
                      <td className="p-2 text-table">{donGiaHan.soQuyetDinh || "—"}</td>
                      <td className="p-2 text-table">{donGiaHan.gcn?.maHoSo || ""}</td>
                      <td className="p-2 text-table">
                        {donGiaHan.gcn?.KhachHangCuoi?.tenKhachHang || ""}
                      </td>
                      <td className="p-2 text-table">{donGiaHan.gcn?.DoiTac?.tenDoiTac || ""}</td>
                      <td className="p-2 text-table">
                        {donGiaHan.gcn?.NhanHieu?.tenNhanHieu || ""}
                      </td>
                      <td className="p-2 text-table">{donGiaHan.gcn?.dsNhomSPDV || ""}</td>
                      <td className="p-2 text-table">
                        {donGiaHan.ngayNopYCGiaHan
                          ? new Date(donGiaHan.ngayNopYCGiaHan).toLocaleDateString("vi-VN")
                          : ""}
                      </td>
                      <td className="p-2 text-table">
                        {donGiaHan.ngayQuyetDinhGiaHan
                          ? new Date(donGiaHan.ngayQuyetDinhGiaHan).toLocaleDateString("vi-VN")
                          : ""}
                      </td>
                      <td className="p-2 text-table">
                        {donGiaHan.ngayDangBa
                          ? new Date(donGiaHan.ngayDangBa).toLocaleDateString("vi-VN")
                          : ""}
                      </td>
                      <td className="p-2 text-table">
                        {donGiaHan.gcn?.hanGiaHan
                          ? new Date(donGiaHan.gcn.hanGiaHan).toLocaleDateString("vi-VN")
                          : ""}
                      </td>
                      <td className="p-2 relative" onClick={(e) => e.stopPropagation()}>
                        {(role === "admin" || role === "staff" || role === "trainee") && (
                          <div className="hidden group-hover:flex gap-1.5 absolute right-2 top-1/2 -translate-y-1/2 bg-white p-1 rounded shadow-md z-10">
                            <button
                              className="px-2.5 py-1 bg-teal-100 text-teal-700 rounded-md hover:bg-teal-200"
                              onClick={() => navigate(`/application_gh_nh_vn_detail/${donGiaHan.id}`)}
                              title="Xem chi tiết"
                            >
                              👁️
                            </button>
                            {(role === "admin" || role === "staff") && (
                              <>
                                <button
                                  className="px-2.5 py-1 bg-gray-200 rounded-md hover:bg-gray-300"
                                  onClick={() => navigate(`/application_gh_nh_vn_edit/${donGiaHan.id}`)}
                                  title="Chỉnh sửa"
                                >
                                  📝
                                </button>
                                <button
                                  className="px-2.5 py-1 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200"
                                  onClick={() => openApprovalModal(donGiaHan)}
                                  title="Xét duyệt"
                                >
                                  ⚖️
                                </button>
                                <button
                                  className="px-2.5 py-1 bg-red-200 text-red-600 rounded-md hover:bg-red-300"
                                  onClick={() => {
                                    setRecordToDelete(donGiaHan);
                                    setShowDeleteModal(true);
                                  }}
                                  title="Xóa"
                                >
                                  🗑️
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={18} className="p-4 text-center text-gray-500">
                    Không tìm thấy bản ghi nào
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </Spin>
      </div>

      <div className="mt-4 flex flex-col items-center space-y-2">
        {totalItems > 0 && (
          <div className="text-sm text-gray-500 text-center">
            <span className="font-medium text-gray-800">
              {(pageIndex - 1) * pageSize + 1} - {Math.min(pageIndex * pageSize, totalItems)}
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
            fetchGCNs(searchTerm, page, size);
          }}
          showSizeChanger
          pageSizeOptions={["5", "10", "20", "50"]}
          locale={{ items_per_page: t("bản ghi") }}
        />
      </div>

      <Modal
        title="⚖️ Cập nhật kết quả xét duyệt Đơn gia hạn GCN"
        open={approvalModalOpen}
        onOk={handleConfirmApproval}
        onCancel={() => setApprovalModalOpen(false)}
        confirmLoading={submittingApproval}
        okText="Lưu kết quả"
        cancelText="Hủy"
        width={650}
      >
        {approvalRecord && (
          <div className="space-y-4">
            <div className="bg-gray-50 p-3 rounded border text-sm">
              Số bằng: <b>{approvalRecord.gcn?.soBang || "—"}</b> | Nhãn hiệu:{" "}
              <b>{approvalRecord.gcn?.NhanHieu?.tenNhanHieu || "—"}</b>
            </div>

            <Radio.Group
              value={Number(approvalStatus)}
              onChange={(e) => {
                const v = Number(e.target.value);
                setApprovalStatus(v);
                if (v === 2) setApprovalSoDon("");
              }}
              className="flex flex-col gap-2"
            >
              <Radio value={0}>⏳ Chưa chấp thuận</Radio>
              <Radio value={1}>✅ Được chấp thuận</Radio>
              <Radio value={2}>❌ Từ chối cuối cùng</Radio>
            </Radio.Group>

            {Number(approvalStatus) !== 2 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Số đơn gia hạn</label>
                <Input
                  value={approvalSoDon}
                  onChange={(e) => setApprovalSoDon(e.target.value)}
                  placeholder="Nhập số đơn gia hạn"
                />
              </div>
            )}

            {Number(approvalStatus) === 1 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ngày quyết định gia hạn
                  </label>
                  <DatePicker
                    value={approvalDate ? dayjs(approvalDate) : null}
                    onChange={(d) => setApprovalDate(d ? d.format("YYYY-MM-DD") : null)}
                    format="DD/MM/YYYY"
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Ngày đăng bạ</label>
                  <DatePicker
                    value={approvalNgayDangBa ? dayjs(approvalNgayDangBa) : null}
                    onChange={(d) => setApprovalNgayDangBa(d ? d.format("YYYY-MM-DD") : null)}
                    format="DD/MM/YYYY"
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Số quyết định</label>
                  <Input
                    value={approvalSoQuyetDinh}
                    onChange={(e) => setApprovalSoQuyetDinh(e.target.value)}
                    placeholder="Nhập số quyết định"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Ngày quyết định</label>
                  <DatePicker
                    value={approvalNgayQuyetDinh ? dayjs(approvalNgayQuyetDinh) : null}
                    onChange={(d) => setApprovalNgayQuyetDinh(d ? d.format("YYYY-MM-DD") : null)}
                    format="DD/MM/YYYY"
                    className="w-full"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ngày hết hạn mới
                  </label>
                  <DatePicker
                    value={approvalNgayHetHanMoi ? dayjs(approvalNgayHetHanMoi) : null}
                    onChange={(d) => setApprovalNgayHetHanMoi(d ? d.format("YYYY-MM-DD") : null)}
                    format="DD/MM/YYYY"
                    className="w-full"
                  />
                </div>
              </div>
            )}

            {Number(approvalStatus) === 2 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Số quyết định</label>
                  <Input
                    value={approvalSoQuyetDinh}
                    onChange={(e) => setApprovalSoQuyetDinh(e.target.value)}
                    placeholder="Nhập số quyết định"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Ngày quyết định</label>
                  <DatePicker
                    value={approvalNgayQuyetDinh ? dayjs(approvalNgayQuyetDinh) : null}
                    onChange={(d) => setApprovalNgayQuyetDinh(d ? d.format("YYYY-MM-DD") : null)}
                    format="DD/MM/YYYY"
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ngày từ chối cuối cùng
                  </label>
                  <DatePicker
                    value={rejectDate ? dayjs(rejectDate) : null}
                    onChange={(d) => setRejectDate(d ? d.format("YYYY-MM-DD") : null)}
                    format="DD/MM/YYYY"
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Lý do từ chối cuối cùng
                  </label>
                  <Input
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    placeholder="Nhập lý do từ chối"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Ghi chú</label>
              <Input.TextArea
                rows={2}
                value={approvalNote}
                onChange={(e) => setApprovalNote(e.target.value)}
                placeholder="Nhập ghi chú..."
              />
            </div>
          </div>
        )}
      </Modal>

      <Modal
        title="Xác nhận xóa"
        open={showDeleteModal}
        onOk={handleDeleteRecord}
        onCancel={() => {
          setShowDeleteModal(false);
          setRecordToDelete(null);
        }}
        okText="Xác nhận xóa"
        cancelText="Hủy"
        okButtonProps={{ className: "bg-red-500 hover:bg-red-600 text-white" }}
      >
        <p>Bạn có chắc chắn muốn xóa đơn gia hạn giấy chứng nhận này không?</p>
      </Modal>

      <CreateFollowUpGcnModal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        flowType="GH"
      />
    </div>
  );
}

export default Application_GH_NH_VNList;
