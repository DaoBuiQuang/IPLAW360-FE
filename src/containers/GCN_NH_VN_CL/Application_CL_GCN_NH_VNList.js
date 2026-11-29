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
import CreateFollowUpGcnModal from "../../components/commom/CreateFollowUpGcnModal";
import {
  LOAI_CAP_LAI_OPTIONS,
  LY_DO_CAP_LAI_OPTIONS,
  getLoaiCapLaiLabel,
  getLyDoCapLaiLabel,
} from "../../constants/gcnVnConstants";
import {
  isTraineeRestrictedHere,
  openTraineeRequestModal,
} from "../../utils/traineeRequestHelper";
import { showSuccess, showError } from "../../components/commom/Notification";

const FILTER_STORAGE_KEY_CL_GCN_VN = "applicationClGcnNhVnListFilters";
const STATE_STORAGE_KEY_CL_GCN_VN = "applicationClGcnNhVnListState";
const PAGE_STORAGE_KEY_CL_GCN_VN = "applicationClGcnNhVnListPage";

function Application_CL_GCN_NH_VNList() {
  const { t } = useTranslation();
  const role = useSelector((state) => state.auth.role);
  const navigate = useNavigate();
  const navigationType = useNavigationType();

  const [loading, setLoading] = useState(false);
  const [records, setRecords] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [partnerName, setPartnerName] = useState("");
  const [brandName, setBrandName] = useState("");
  const [selectedTrangThaiDuyet, setSelectedTrangThaiDuyet] = useState(null);
  const [selectedLoaiCapLai, setSelectedLoaiCapLai] = useState(null);
  const [selectedLyDoCapLai, setSelectedLyDoCapLai] = useState(null);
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

  // Modal xét duyệt nhanh
  const [approvalModalOpen, setApprovalModalOpen] = useState(false);
  const [approvalRecord, setApprovalRecord] = useState(null);
  const [approvalStatus, setApprovalStatus] = useState(0);
  const [approvalSoDon, setApprovalSoDon] = useState("");
  const [approvalDate, setApprovalDate] = useState(dayjs().format("YYYY-MM-DD"));
  const [approvalNgayCapLai, setApprovalNgayCapLai] = useState(dayjs().format("YYYY-MM-DD"));
  const [approvalSoQuyetDinh, setApprovalSoQuyetDinh] = useState("");
  const [approvalNgayQuyetDinh, setApprovalNgayQuyetDinh] = useState(null);
  const [rejectDate, setRejectDate] = useState(dayjs().format("YYYY-MM-DD"));
  const [rejectReason, setRejectReason] = useState("");
  const [approvalNote, setApprovalNote] = useState("");
  const [submittingApproval, setSubmittingApproval] = useState(false);

  const searchOptions = React.useMemo(() => {
    const list = [];
    const seen = new Set();
    (records || []).forEach((item) => {
      const gcn = item.gcn || {};
      if (item.soDon && !seen.has(`cl_${item.soDon}`)) {
        seen.add(`cl_${item.soDon}`);
        list.push({
          value: item.soDon,
          label: `Số đơn CL: ${item.soDon}${item.tenNhanHieu ? ` - ${item.tenNhanHieu}` : ""}`,
        });
      }
      if ((item.soBang || gcn.soBang) && !seen.has(`sb_${item.soBang || gcn.soBang}`)) {
        const sb = item.soBang || gcn.soBang;
        seen.add(`sb_${sb}`);
        list.push({
          value: sb,
          label: `Số bằng: ${sb}${item.tenNhanHieu ? ` - ${item.tenNhanHieu}` : ""}`,
        });
      }
      if ((item.maHoSo || gcn.maHoSo) && !seen.has(`hs_${item.maHoSo || gcn.maHoSo}`)) {
        const hs = item.maHoSo || gcn.maHoSo;
        seen.add(`hs_${hs}`);
        list.push({
          value: hs,
          label: `Mã HS: ${hs}${item.tenNhanHieu ? ` - ${item.tenNhanHieu}` : ""}`,
        });
      }
    });
    return list;
  }, [records]);

  const fetchRecords = async (searchValue, page = 1, size = 10, overrides = {}) => {
    setLoading(true);
    try {
      localStorage.setItem(PAGE_STORAGE_KEY_CL_GCN_VN, page.toString());
      const term = searchValue !== undefined ? searchValue : searchTerm;
      const cn = overrides.customerName !== undefined ? overrides.customerName : customerName;
      const pn = overrides.partnerName !== undefined ? overrides.partnerName : partnerName;
      const bn = overrides.brandName !== undefined ? overrides.brandName : brandName;
      const useSort = overrides.sortByHanTraLoi !== undefined ? overrides.sortByHanTraLoi : sortByHanTraLoi;

      const response = await callAPI({
        method: "post",
        endpoint: "/application_cl_gcn_nh_vn/list",
        data: {
          searchText: term,
          customerName: cn,
          partnerName: pn,
          brandName: bn,
          trangThaiDuyet:
            overrides.selectedTrangThaiDuyet !== undefined
              ? overrides.selectedTrangThaiDuyet
              : selectedTrangThaiDuyet,
          loaiCapLai:
            overrides.selectedLoaiCapLai !== undefined
              ? overrides.selectedLoaiCapLai
              : selectedLoaiCapLai,
          lyDoCapLai:
            overrides.selectedLyDoCapLai !== undefined
              ? overrides.selectedLyDoCapLai
              : selectedLyDoCapLai,
          hanTraLoiFilter:
            overrides.hanTraLoiFilter !== undefined
              ? overrides.hanTraLoiFilter
              : selectedHanTraLoi?.value || "",
          sortByHanTraLoi: useSort ? "asc" : undefined,
          selectedField:
            overrides.selectedField !== undefined ? overrides.selectedField : selectedField?.value || "",
          fromDate: overrides.fromDate !== undefined ? overrides.fromDate : fromDate || "",
          toDate: overrides.toDate !== undefined ? overrides.toDate : toDate || "",
          pageSize: size,
          pageIndex: page,
        },
      });
      setRecords(response.data || []);
      setTotalItems(response.pagination?.totalItems || 0);
      setPageIndex(response.pagination?.pageIndex || 1);
      setPageSize(response.pagination?.pageSize || 10);
    } catch (error) {
      console.error("Lỗi khi lấy danh sách đơn cấp lại GCN:", error);
      setRecords([]);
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
    const savedPage = parseInt(localStorage.getItem(PAGE_STORAGE_KEY_CL_GCN_VN) || "1", 10);
    const savedFiltersString = localStorage.getItem(FILTER_STORAGE_KEY_CL_GCN_VN);
    const savedStateString = localStorage.getItem(STATE_STORAGE_KEY_CL_GCN_VN);

    fetchFilterOptions();

    if (navigationType === "POP" && savedStateString) {
      try {
        const savedFilters = savedFiltersString ? JSON.parse(savedFiltersString) : {};
        const savedState = JSON.parse(savedStateString);

        setSearchTerm(savedFilters.searchTerm || "");
        setCustomerName(savedFilters.customerName || "");
        setPartnerName(savedFilters.partnerName || "");
        setBrandName(savedFilters.brandName || "");
        setSelectedTrangThaiDuyet(
          savedFilters.selectedTrangThaiDuyet !== undefined
            ? savedFilters.selectedTrangThaiDuyet
            : null
        );
        setSelectedLoaiCapLai(savedFilters.selectedLoaiCapLai || null);
        setSelectedLyDoCapLai(savedFilters.selectedLyDoCapLai || null);
        setSelectedHanTraLoi(savedFilters.selectedHanTraLoi || null);
        setSortByHanTraLoi(Boolean(savedFilters.sortByHanTraLoi));
        setSelectedField(savedFilters.selectedField || null);
        setFromDate(savedFilters.fromDate || null);
        setToDate(savedFilters.toDate || null);

        setRecords(savedState.records || []);
        setTotalItems(savedState.totalItems || 0);
        setPageIndex(savedState.pageIndex || savedPage || 1);
        setPageSize(savedState.pageSize || 10);
        return;
      } catch (e) {
        console.error("Lỗi khôi phục state lọc CL GCN VN:", e);
      }
    } else {
      localStorage.removeItem(FILTER_STORAGE_KEY_CL_GCN_VN);
      localStorage.removeItem(STATE_STORAGE_KEY_CL_GCN_VN);
      localStorage.setItem(PAGE_STORAGE_KEY_CL_GCN_VN, "1");
    }

    fetchRecords("", 1, 10);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    localStorage.setItem(
      FILTER_STORAGE_KEY_CL_GCN_VN,
      JSON.stringify({
        searchTerm,
        customerName,
        partnerName,
        brandName,
        selectedTrangThaiDuyet,
        selectedLoaiCapLai,
        selectedLyDoCapLai,
        selectedHanTraLoi,
        sortByHanTraLoi,
        selectedField,
        fromDate,
        toDate,
      })
    );
  }, [
    searchTerm,
    customerName,
    partnerName,
    brandName,
    selectedTrangThaiDuyet,
    selectedLoaiCapLai,
    selectedLyDoCapLai,
    selectedHanTraLoi,
    sortByHanTraLoi,
    selectedField,
    fromDate,
    toDate,
  ]);

  useEffect(() => {
    localStorage.setItem(
      STATE_STORAGE_KEY_CL_GCN_VN,
      JSON.stringify({ records, totalItems, pageIndex, pageSize })
    );
  }, [records, totalItems, pageIndex, pageSize]);

  const handleClearFilters = () => {
    setSearchTerm("");
    setCustomerName("");
    setPartnerName("");
    setBrandName("");
    setSelectedTrangThaiDuyet(null);
    setSelectedLoaiCapLai(null);
    setSelectedLyDoCapLai(null);
    setSelectedHanTraLoi(null);
    setSortByHanTraLoi(false);
    setSelectedField(null);
    setFromDate(null);
    setToDate(null);
    setPageIndex(1);
    fetchRecords("", 1, pageSize, {
      customerName: "",
      partnerName: "",
      brandName: "",
      selectedTrangThaiDuyet: null,
      selectedLoaiCapLai: null,
      selectedLyDoCapLai: null,
      hanTraLoiFilter: "",
      sortByHanTraLoi: false,
      selectedField: "",
      fromDate: "",
      toDate: "",
    });
  };

  const handleDeleteRecord = async () => {
    if (!recordToDelete) return;
    if (isTraineeRestrictedHere()) {
      openTraineeRequestModal({
        actionType: "delete",
        moduleName: "DonCapLaiGCN_NH_VN",
        targetId: recordToDelete.id,
        targetLabel: `Đơn cấp lại GCN ${recordToDelete.soDon || recordToDelete.id}`,
        requestPayload: { id: recordToDelete.id },
      });
      setShowDeleteModal(false);
      return;
    }

    try {
      await callAPI({
        method: "post",
        endpoint: "/application_cl_gcn_nh_vn/delete",
        data: { id: recordToDelete.id },
      });
      setShowDeleteModal(false);
      setRecordToDelete(null);
      showSuccess("Thành công", "Đã xóa đơn cấp lại Giấy chứng nhận!");
      fetchRecords(searchTerm, pageIndex, pageSize);
    } catch (error) {
      showError("Thất bại", "Lỗi khi xóa đơn cấp lại Giấy chứng nhận.", error);
    }
  };

  const openApprovalModal = (record) => {
    const st = Number(record.trangThaiDuyet ?? 0);
    setApprovalRecord(record);
    setApprovalStatus(st);
    setApprovalSoDon(record.soDon || "");
    setApprovalDate(
      record.ngayChapThuan ? dayjs(record.ngayChapThuan).format("YYYY-MM-DD") : dayjs().format("YYYY-MM-DD")
    );
    setApprovalNgayCapLai(
      record.ngayCapLai ? dayjs(record.ngayCapLai).format("YYYY-MM-DD") : dayjs().format("YYYY-MM-DD")
    );
    setApprovalSoQuyetDinh(record.soQuyetDinh || "");
    setApprovalNgayQuyetDinh(
      record.ngayQuyetDinh ? dayjs(record.ngayQuyetDinh).format("YYYY-MM-DD") : null
    );
    setRejectDate(
      record.ngayTuChoi ? dayjs(record.ngayTuChoi).format("YYYY-MM-DD") : dayjs().format("YYYY-MM-DD")
    );
    setRejectReason(record.lyDoTuChoi || "");
    setApprovalNote(record.ghiChu || "");
    setApprovalModalOpen(true);
  };

  const handleConfirmApproval = async () => {
    if (!approvalRecord?.id) return;
    const st = Number(approvalStatus);
    const cleanSoDon = st === 2 ? null : (approvalSoDon.trim() || null);
    const payload = {
      id: approvalRecord.id,
      trangThaiDuyet: st,
      soDon: cleanSoDon,
      ngayChapThuan: st === 1 ? approvalDate : null,
      ngayCapLai: st === 1 ? (approvalNgayCapLai || approvalDate) : null,
      ngayTuChoi: st === 2 ? rejectDate : null,
      lyDoTuChoi: st === 2 ? rejectReason : null,
      soQuyetDinh: st === 0 ? null : (approvalSoQuyetDinh.trim() || null),
      ngayQuyetDinh: st === 0 ? null : (approvalNgayQuyetDinh || null),
      ghiChu: approvalNote,
    };

    if (isTraineeRestrictedHere()) {
      openTraineeRequestModal({
        actionType: "edit",
        moduleName: "DonCapLaiGCN_NH_VN",
        targetId: approvalRecord.id,
        targetLabel: `Xét duyệt đơn cấp lại GCN ${approvalRecord.soDon || approvalRecord.id}`,
        requestPayload: payload,
      });
      setApprovalModalOpen(false);
      return;
    }

    setSubmittingApproval(true);
    try {
      await callAPI({
        method: "put",
        endpoint: "/application_cl_gcn_nh_vn/update",
        data: payload,
      });
      await showSuccess("Thành công", "Đã cập nhật trạng thái xét duyệt đơn cấp lại!");
      setApprovalModalOpen(false);
      setApprovalRecord(null);
      fetchRecords(searchTerm, pageIndex, pageSize);
    } catch (error) {
      console.error("Lỗi cập nhật xét duyệt đơn cấp lại GCN:", error);
      showError("Thất bại", "Không thể cập nhật kết quả xét duyệt.", error);
    } finally {
      setSubmittingApproval(false);
    }
  };

  const columns = [
    { key: "soDon", label: "Số đơn cấp lại" },
    { key: "soBang", label: "Số bằng" },
    { key: "trangThaiDuyet", label: "Trạng thái duyệt" },
    { key: "loaiCapLai", label: "Loại & Lý do" },
    { key: "soDonGoc", label: "Số đơn gốc" },
    { key: "maHoSo", label: "Mã hồ sơ" },
    { key: "khachHang", label: "Chủ bằng" },
    { key: "doiTac", label: "Đại diện SHCN" },
    { key: "nhanHieu", label: "Tên nhãn hiệu" },
    { key: "ngayNopYeuCau", label: "Ngày nộp YC" },
    { key: "ngayCapLai", label: "Ngày cấp lại" },
    { key: "soQuyetDinh", label: "Số quyết định" },
    { key: "hanTraLoi", label: "Hạn trả lời Cục" },
    { key: "ghiChu", label: "Ghi chú" },
  ];

  const handleExportExcel = () => {
    const excelData = records.map((item) => {
      const gcn = item.gcn || {};
      const st = Number(item.trangThaiDuyet ?? 0);
      const statusText =
        st === 1 ? "Được chấp thuận" : st === 2 ? "Từ chối" : "Chưa chấp thuận";
      return {
        soDon: item.soDon || "",
        soBang: item.soBang || gcn.soBang || "",
        trangThaiDuyet: statusText,
        loaiCapLai: `${getLoaiCapLaiLabel(item.loaiCapLai)} - ${getLyDoCapLaiLabel(item.lyDoCapLai)}`,
        soDonGoc: item.soDonGoc || gcn.soDon || "",
        maHoSo: item.maHoSo || gcn.maHoSo || "",
        khachHang: item.tenKhachHang || gcn.KhachHangCuoi?.tenKhachHang || "",
        doiTac: item.tenDoiTac || gcn.DoiTac?.tenDoiTac || "",
        nhanHieu: item.tenNhanHieu || gcn.NhanHieu?.tenNhanHieu || "",
        ngayNopYeuCau: item.ngayNopYeuCau ? dayjs(item.ngayNopYeuCau).format("DD/MM/YYYY") : "",
        ngayCapLai: item.ngayCapLai ? dayjs(item.ngayCapLai).format("DD/MM/YYYY") : "",
        soQuyetDinh: item.soQuyetDinh || "",
        hanTraLoi: item.hanTraLoi ? dayjs(item.hanTraLoi).format("DD/MM/YYYY") : "",
        ghiChu: item.ghiChu || "",
      };
    });
    exportToExcel(excelData, columns, "Danh_sach_don_cap_lai_GCN_VN");
  };

  return (
    <div className="p-1 bg-gray-100 min-h-screen">
      <div className="bg-white p-4 rounded-lg shadow-md">
        <h2 className="text-2xl font-semibold text-gray-700 mb-4">
          📌 Danh sách Đơn cấp lại Giấy chứng nhận Việt Nam
        </h2>

        {/* Hàng 1: Ô tìm kiếm + cụm nút hành động */}
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-4">
          <div className="w-full md:w-1/3">
            <SearchCreatableSelect
              value={searchTerm}
              onChange={(val) => setSearchTerm(val || "")}
              onSearch={(keyword) =>
                fetchRecords(keyword !== undefined ? keyword : searchTerm, 1, pageSize)
              }
              options={searchOptions}
              placeholder="🔍 Nhập số đơn CL, số bằng hoặc mã hồ sơ"
            />
          </div>

          <div className="flex gap-3 flex-wrap">
            <button
              type="button"
              onClick={() => fetchRecords(searchTerm, 1, pageSize)}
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
              type="button"
              onClick={handleClearFilters}
              className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-5 py-3 rounded-lg shadow-md transition"
            >
              Xóa lọc
            </button>
          </div>
        </div>

        {/* Hàng 2: 4 bộ lọc chính */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
              Chủ bằng / Khách hàng
            </label>
            <Select
              options={customerOptions}
              value={
                customerName
                  ? customerOptions.find((c) => c.value === customerName) || {
                      value: customerName,
                      label: customerName,
                    }
                  : null
              }
              onChange={(opt) => {
                const val = opt?.value || "";
                setCustomerName(val);
                fetchRecords(searchTerm, 1, pageSize, { customerName: val });
              }}
              placeholder="Chọn hoặc tìm chủ bằng"
              isClearable
              className="text-left"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
              Đại diện SHCN
            </label>
            <Select
              options={partnerOptions}
              value={
                partnerName
                  ? partnerOptions.find((p) => p.value === partnerName) || {
                      value: partnerName,
                      label: partnerName,
                    }
                  : null
              }
              onChange={(opt) => {
                const val = opt?.value || "";
                setPartnerName(val);
                fetchRecords(searchTerm, 1, pageSize, { partnerName: val });
              }}
              placeholder="Chọn hoặc tìm đối tác"
              isClearable
              className="text-left"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
              Nhãn hiệu
            </label>
            <Select
              options={brandOptions}
              value={
                brandName
                  ? brandOptions.find((b) => b.value === brandName) || {
                      value: brandName,
                      label: brandName,
                    }
                  : null
              }
              onChange={(opt) => {
                const val = opt?.value || "";
                setBrandName(val);
                fetchRecords(searchTerm, 1, pageSize, { brandName: val });
              }}
              placeholder="Chọn hoặc tìm nhãn hiệu"
              isClearable
              className="text-left"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
              Trạng thái xét duyệt
            </label>
            <Select
              options={[
                { value: 0, label: "⏳ Chưa chấp thuận" },
                { value: 1, label: "✅ Được chấp thuận" },
                { value: 2, label: "❌ Từ chối" },
              ]}
              value={
                selectedTrangThaiDuyet !== null && selectedTrangThaiDuyet !== undefined
                  ? [
                      { value: 0, label: "⏳ Chưa chấp thuận" },
                      { value: 1, label: "✅ Được chấp thuận" },
                      { value: 2, label: "❌ Từ chối" },
                    ].find((o) => Number(o.value) === Number(selectedTrangThaiDuyet))
                  : null
              }
              onChange={(opt) => {
                const val = opt ? opt.value : null;
                setSelectedTrangThaiDuyet(val);
                fetchRecords(searchTerm, 1, pageSize, { selectedTrangThaiDuyet: val });
              }}
              placeholder="Tất cả trạng thái"
              isClearable
              className="text-left"
            />
          </div>
        </div>

        {/* Hàng 3: Loại, Lý do, Hạn trả lời & Khoảng ngày */}
        <div className="grid grid-cols-1 md:grid-cols-6 gap-3 items-end">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
              Loại yêu cầu
            </label>
            <Select
              options={LOAI_CAP_LAI_OPTIONS}
              value={
                selectedLoaiCapLai
                  ? LOAI_CAP_LAI_OPTIONS.find((o) => o.value === selectedLoaiCapLai)
                  : null
              }
              onChange={(opt) => {
                const val = opt?.value || null;
                setSelectedLoaiCapLai(val);
                fetchRecords(searchTerm, 1, pageSize, { selectedLoaiCapLai: val });
              }}
              placeholder="Tất cả loại"
              isClearable
              className="text-left"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
              Lý do cấp lại
            </label>
            <Select
              options={LY_DO_CAP_LAI_OPTIONS}
              value={
                selectedLyDoCapLai
                  ? LY_DO_CAP_LAI_OPTIONS.find((o) => o.value === selectedLyDoCapLai)
                  : null
              }
              onChange={(opt) => {
                const val = opt?.value || null;
                setSelectedLyDoCapLai(val);
                fetchRecords(searchTerm, 1, pageSize, { selectedLyDoCapLai: val });
              }}
              placeholder="Tất cả lý do"
              isClearable
              className="text-left"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
              Hạn trả lời Cục
            </label>
            <Select
              options={[
                { value: "pending", label: "⏳ Đang chờ trả lời Cục" },
                { value: "overdue", label: "🚨 Quá hạn trả lời Cục" },
                { value: "upcoming", label: "🔔 Sắp hết hạn (≤ 30 ngày)" },
              ]}
              value={selectedHanTraLoi}
              onChange={(opt) => {
                setSelectedHanTraLoi(opt || null);
                fetchRecords(searchTerm, 1, pageSize, { hanTraLoiFilter: opt?.value || "" });
              }}
              placeholder="Lọc theo hạn"
              isClearable
              className="text-left"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
              Trường ngày
            </label>
            <Select
              options={[
                { value: "ngayNopYeuCau", label: "Ngày nộp YC" },
                { value: "ngayCapLai", label: "Ngày cấp lại" },
                { value: "hanTraLoi", label: "Hạn trả lời Cục" },
              ]}
              value={selectedField}
              onChange={(opt) => setSelectedField(opt || null)}
              placeholder="Chọn trường ngày"
              isClearable
              className="text-left"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
              Từ ngày
            </label>
            <DatePicker
              className="w-full"
              value={fromDate ? dayjs(fromDate) : null}
              onChange={(d) => {
                const val = d ? d.format("YYYY-MM-DD") : null;
                setFromDate(val);
                fetchRecords(searchTerm, 1, pageSize, { fromDate: val || "" });
              }}
              format="DD/MM/YYYY"
              placeholder="Từ ngày"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="block text-sm font-medium text-gray-700 text-left">Đến ngày</label>
            <div className="flex items-center gap-2">
              <DatePicker
                className="w-full"
                value={toDate ? dayjs(toDate) : null}
                onChange={(d) => {
                  const val = d ? d.format("YYYY-MM-DD") : null;
                  setToDate(val);
                  fetchRecords(searchTerm, 1, pageSize, { toDate: val || "" });
                }}
                format="DD/MM/YYYY"
                placeholder="Đến ngày"
              />
              <label className="flex items-center gap-1 text-xs whitespace-nowrap cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={sortByHanTraLoi}
                  onChange={(e) => {
                    const next = e.target.checked;
                    setSortByHanTraLoi(next);
                    fetchRecords(searchTerm, 1, pageSize, { sortByHanTraLoi: next });
                  }}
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
              <tr className="text-center font-normal">
                <th className="p-2 text-table">STT</th>
                {columns.map((col) => (
                  <th key={col.key} className="p-2 text-table">
                    {col.label}
                  </th>
                ))}
                <th className="p-2 text-center text-table"></th>
              </tr>
            </thead>
            <tbody>
              {records.length > 0 ? (
                records.map((item, idx) => {
                  const gcn = item.gcn || {};
                  const st = Number(item.trangThaiDuyet ?? 0);
                  return (
                    <tr
                      key={item.id}
                      className="group border-b hover:bg-gray-100 text-center transition relative"
                    >
                      <td className="p-2 text-table font-medium">
                        {(pageIndex - 1) * pageSize + idx + 1}
                      </td>
                      <td className="p-2 text-table">
                        <button
                          type="button"
                          onClick={() => navigate(`/gcn_cl_nh_vn_detail/${item.id}`)}
                          className="text-blue-600 font-semibold hover:underline text-left"
                        >
                          {item.soDon || `(Tờ khai #${item.id})`}
                        </button>
                        <div className="text-[11px] text-gray-500">
                          Lần {item.lanCapLai || 1}
                        </div>
                      </td>
                      <td className="p-2 text-table">
                        {gcn.id ? (
                          <button
                            type="button"
                            onClick={() => navigate(`/gcn_nhdetail/${gcn.id}`)}
                            className="text-indigo-600 underline font-medium"
                          >
                            {item.soBang || gcn.soBang || "—"}
                          </button>
                        ) : (
                          item.soBang || "—"
                        )}
                      </td>
                      <td className="p-2 text-table">
                        <div className="flex flex-col items-center gap-1">
                          {st === 1 ? (
                            <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300 w-fit">
                              ✅ Được chấp thuận
                            </span>
                          ) : st === 2 ? (
                            <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700 border border-red-300 w-fit">
                              ❌ Từ chối
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-300 w-fit">
                              ⏳ Chưa chấp thuận
                            </span>
                          )}
                          {st === 2 && item.lyDoTuChoi && (
                            <span className="text-[11px] text-red-600 italic">
                              Lý do: {item.lyDoTuChoi}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-2 text-table text-xs">
                        <div className="font-medium text-gray-800">
                          {item.loaiCapLai === "CAP_PHO_BAN" ? "Phó bản" : "Cấp lại"}
                        </div>
                        <div className="text-gray-500">{getLyDoCapLaiLabel(item.lyDoCapLai)}</div>
                      </td>
                      <td className="p-2 text-table">{item.soDonGoc || gcn.soDon || "—"}</td>
                      <td className="p-2 text-table">{item.maHoSo || gcn.maHoSo || "—"}</td>
                      <td className="p-2 text-table">
                        {item.tenKhachHang || gcn.KhachHangCuoi?.tenKhachHang || "—"}
                      </td>
                      <td className="p-2 text-table">
                        {item.tenDoiTac || gcn.DoiTac?.tenDoiTac || "—"}
                      </td>
                      <td className="p-2 text-table font-medium">
                        {item.tenNhanHieu || gcn.NhanHieu?.tenNhanHieu || "—"}
                      </td>
                      <td className="p-2 text-table">
                        {item.ngayNopYeuCau ? dayjs(item.ngayNopYeuCau).format("DD/MM/YYYY") : "—"}
                      </td>
                      <td className="p-2 text-table">
                        {item.ngayCapLai ? dayjs(item.ngayCapLai).format("DD/MM/YYYY") : "—"}
                      </td>
                      <td className="p-2 text-table">{item.soQuyetDinh || "—"}</td>
                      <td className="p-2 text-table">
                        {renderDeadlineCell(item.hanTraLoi, st)}
                      </td>
                      <td className="p-2 text-table max-w-[180px] truncate" title={item.ghiChu || ""}>
                        {item.ghiChu || "—"}
                      </td>
                      <td className="p-2 relative">
                        <div className="hidden group-hover:flex gap-1.5 absolute right-2 top-1/2 -translate-y-1/2 bg-white p-1 rounded shadow-md z-10 border">
                          <button
                            type="button"
                            className="px-2.5 py-1 bg-teal-100 text-teal-700 rounded hover:bg-teal-200 text-xs font-medium"
                            onClick={() => navigate(`/gcn_cl_nh_vn_detail/${item.id}`)}
                            title="Xem chi tiết"
                          >
                            👁️
                          </button>
                          {(role === "admin" || role === "staff" || role === "trainee") && (
                            <>
                              <button
                                type="button"
                                className="px-2.5 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 text-xs font-medium"
                                onClick={() => openApprovalModal(item)}
                                title="Cập nhật kết quả xét duyệt"
                              >
                                ⚖️ Duyệt
                              </button>
                              <button
                                type="button"
                                className="px-2.5 py-1 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 text-xs"
                                onClick={() => navigate(`/gcn_cl_nh_vn_edit/${item.id}`)}
                                title="Chỉnh sửa"
                              >
                                📝
                              </button>
                              <button
                                type="button"
                                className="px-2.5 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200 text-xs"
                                onClick={() => {
                                  setRecordToDelete(item);
                                  setShowDeleteModal(true);
                                }}
                                title="Xóa"
                              >
                                🗑️
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={16} className="p-6 text-center text-gray-500">
                    Không có đơn cấp lại Giấy chứng nhận nào
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </Spin>
      </div>

      {/* Phân trang */}
      <div className="mt-4 flex flex-col items-center space-y-2">
        {totalItems > 0 && (
          <div className="text-sm text-gray-500">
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
            fetchRecords(searchTerm, page, size);
          }}
          showSizeChanger
          pageSizeOptions={["5", "10", "20", "50"]}
          locale={{ items_per_page: t("bản ghi") }}
        />
      </div>

      {/* Modal xét duyệt nhanh */}
      <Modal
        title="⚖️ Cập nhật kết quả xét duyệt Đơn cấp lại Giấy chứng nhận"
        open={approvalModalOpen}
        onOk={handleConfirmApproval}
        onCancel={() => setApprovalModalOpen(false)}
        confirmLoading={submittingApproval}
        okText="Lưu kết quả"
        cancelText="Hủy"
        width={640}
      >
        {approvalRecord && (
          <div className="space-y-4">
            <div className="bg-gray-50 p-3 rounded border text-sm">
              <div>
                Số bằng: <b className="text-indigo-700">{approvalRecord.soBang || "—"}</b>
              </div>
              <div>
                Loại yêu cầu: <b>{getLoaiCapLaiLabel(approvalRecord.loaiCapLai)}</b>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Số đơn cấp lại
              </label>
              <Input
                value={approvalSoDon}
                onChange={(e) => setApprovalSoDon(e.target.value)}
                disabled={Number(approvalStatus) === 2}
                placeholder="Nhập số đơn cấp lại"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Trạng thái xét duyệt của Cục SHTT:
              </label>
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
            </div>

            {Number(approvalStatus) === 1 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ngày chấp thuận
                  </label>
                  <DatePicker
                    value={approvalDate ? dayjs(approvalDate) : null}
                    onChange={(d) => setApprovalDate(d ? d.format("YYYY-MM-DD") : null)}
                    format="DD/MM/YYYY"
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ngày cấp lại
                  </label>
                  <DatePicker
                    value={approvalNgayCapLai ? dayjs(approvalNgayCapLai) : null}
                    onChange={(d) => setApprovalNgayCapLai(d ? d.format("YYYY-MM-DD") : null)}
                    format="DD/MM/YYYY"
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Số quyết định
                  </label>
                  <Input
                    value={approvalSoQuyetDinh}
                    onChange={(e) => setApprovalSoQuyetDinh(e.target.value)}
                    placeholder="Số QĐ"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ngày quyết định
                  </label>
                  <DatePicker
                    value={approvalNgayQuyetDinh ? dayjs(approvalNgayQuyetDinh) : null}
                    onChange={(d) => setApprovalNgayQuyetDinh(d ? d.format("YYYY-MM-DD") : null)}
                    format="DD/MM/YYYY"
                    className="w-full"
                  />
                </div>
              </div>
            )}

            {Number(approvalStatus) === 2 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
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
                    Số quyết định (nếu có)
                  </label>
                  <Input
                    value={approvalSoQuyetDinh}
                    onChange={(e) => setApprovalSoQuyetDinh(e.target.value)}
                    placeholder="Số QĐ từ chối"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ngày quyết định
                  </label>
                  <DatePicker
                    value={approvalNgayQuyetDinh ? dayjs(approvalNgayQuyetDinh) : null}
                    onChange={(d) => setApprovalNgayQuyetDinh(d ? d.format("YYYY-MM-DD") : null)}
                    format="DD/MM/YYYY"
                    className="w-full"
                  />
                </div>
                <div className="md:col-span-3">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Lý do từ chối
                  </label>
                  <Input
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    placeholder="Nhập lý do Cục từ chối"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Ghi chú</label>
              <Input.TextArea
                rows={3}
                value={approvalNote}
                onChange={(e) => setApprovalNote(e.target.value)}
                placeholder="Nhập ghi chú..."
              />
            </div>
          </div>
        )}
      </Modal>

      {/* Modal xác nhận xóa */}
      <Modal
        title="Xác nhận xóa"
        open={showDeleteModal}
        onOk={handleDeleteRecord}
        onCancel={() => setShowDeleteModal(false)}
        okText="Xác nhận xóa"
        cancelText="Hủy"
        okButtonProps={{
          className: "bg-red-500 hover:bg-red-600 text-white",
        }}
      >
        <p>Bạn có chắc chắn muốn xóa đơn cấp lại Giấy chứng nhận này không?</p>
      </Modal>

      <CreateFollowUpGcnModal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        flowType="CL"
      />
    </div>
  );
}

export default Application_CL_GCN_NH_VNList;
