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
import {
  isTraineeRestrictedHere,
  openTraineeRequestModal,
} from "../../utils/traineeRequestHelper";
import { showSuccess, showError } from "../../components/commom/Notification";
import CreateFollowUpGcnModal from "../../components/commom/CreateFollowUpGcnModal";

const FILTER_STORAGE_KEY_CQ_GCN_VN = "gcnCqNhVnListFilters";
const STATE_STORAGE_KEY_CQ_GCN_VN = "gcnCqNhVnListState";
const PAGE_STORAGE_KEY_CQ_GCN_VN = "gcnCqNhVnListPage";

function GCN_CQ_NH_VNList() {
  const role = useSelector((state) => state.auth.role);
  const { t } = useTranslation();
  const navigate = useNavigate();
  const navigationType = useNavigationType();

  const [loading, setLoading] = useState(false);
  const [records, setRecords] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [partnerName, setPartnerName] = useState("");
  const [brandName, setBrandName] = useState("");
  const [selectedTrangThaiDuyet, setSelectedTrangThaiDuyet] = useState(null);
  const [selectedLoaiThayDoi, setSelectedLoaiThayDoi] = useState(null);
  const [selectedPhamVi, setSelectedPhamVi] = useState(null);
  const [selectedHanTraLoi, setSelectedHanTraLoi] = useState(null);
  const [sortByHanTraLoi, setSortByHanTraLoi] = useState(false);
  const [selectedField, setSelectedField] = useState(null);
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);

  const [customerOptions, setCustomerOptions] = useState([]);
  const [partnerOptions, setPartnerOptions] = useState([]);
  const [brandOptions, setBrandOptions] = useState([]);

  const [pageIndex, setPageIndex] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalItems, setTotalItems] = useState(0);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [recordToDelete, setRecordToDelete] = useState(null);

  const [approvalModalOpen, setApprovalModalOpen] = useState(false);
  const [approvalRecord, setApprovalRecord] = useState(null);
  const [approvalStatus, setApprovalStatus] = useState(0);
  const [approvalSoDon, setApprovalSoDon] = useState("");
  const [approvalDate, setApprovalDate] = useState(dayjs().format("YYYY-MM-DD"));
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
      const soDonCQ = item.soDonCQ || item.soDon;
      if (soDonCQ && !seen.has(`cn_${soDonCQ}`)) {
        seen.add(`cn_${soDonCQ}`);
        list.push({
          value: soDonCQ,
          label: `Số đơn CN: ${soDonCQ}${item.tenNhanHieu ? ` - ${item.tenNhanHieu}` : ""}`,
        });
      }
      const soBang = item.soBangGoc || item.soBang || item.gcn?.soBang;
      if (soBang && !seen.has(`sb_${soBang}`)) {
        seen.add(`sb_${soBang}`);
        list.push({
          value: soBang,
          label: `Số bằng: ${soBang}${item.tenNhanHieu ? ` - ${item.tenNhanHieu}` : ""}`,
        });
      }
      if (item.maHoSo && !seen.has(`hs_${item.maHoSo}`)) {
        seen.add(`hs_${item.maHoSo}`);
        list.push({
          value: item.maHoSo,
          label: `Mã HS: ${item.maHoSo}`,
        });
      }
    });
    return list;
  }, [records]);

  const fetchRecords = async (searchValue, page = 1, size = 10, overrides = {}) => {
    setLoading(true);
    try {
      localStorage.setItem(PAGE_STORAGE_KEY_CQ_GCN_VN, page.toString());
      const term = searchValue !== undefined ? searchValue : searchTerm;

      const response = await callAPI({
        method: "post",
        endpoint: "/gcn_cq_nh_vn/list",
        data: {
          searchText: term,
          soBang: term,
          customerName: overrides.customerName !== undefined ? overrides.customerName : customerName,
          partnerName: overrides.partnerName !== undefined ? overrides.partnerName : partnerName,
          brandName: overrides.brandName !== undefined ? overrides.brandName : brandName,
          trangThaiDuyet:
            overrides.selectedTrangThaiDuyet !== undefined
              ? overrides.selectedTrangThaiDuyet
              : selectedTrangThaiDuyet,
          loaiThayDoi:
            overrides.selectedLoaiThayDoi !== undefined
              ? overrides.selectedLoaiThayDoi
              : selectedLoaiThayDoi,
          phamViChuyenNhuong:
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
          pageIndex: page,
          pageSize: size,
        },
      });
      setRecords(response.data || []);
      setTotalItems(response.pagination?.totalItems || 0);
      setPageIndex(response.pagination?.pageIndex || 1);
      setPageSize(response.pagination?.pageSize || 10);
    } catch (error) {
      console.error("Lỗi khi lấy danh sách đơn chuyển nhượng GCN:", error);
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
    const savedPage = parseInt(localStorage.getItem(PAGE_STORAGE_KEY_CQ_GCN_VN) || "1", 10);
    const savedFiltersString = localStorage.getItem(FILTER_STORAGE_KEY_CQ_GCN_VN);
    const savedStateString = localStorage.getItem(STATE_STORAGE_KEY_CQ_GCN_VN);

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
        setSelectedLoaiThayDoi(savedFilters.selectedLoaiThayDoi || null);
        setSelectedPhamVi(savedFilters.selectedPhamVi || null);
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
        console.error("Lỗi khôi phục state lọc chuyển nhượng GCN VN:", e);
      }
    } else {
      localStorage.removeItem(FILTER_STORAGE_KEY_CQ_GCN_VN);
      localStorage.removeItem(STATE_STORAGE_KEY_CQ_GCN_VN);
      localStorage.setItem(PAGE_STORAGE_KEY_CQ_GCN_VN, "1");
    }

    fetchRecords("", 1, pageSize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    localStorage.setItem(
      FILTER_STORAGE_KEY_CQ_GCN_VN,
      JSON.stringify({
        searchTerm,
        customerName,
        partnerName,
        brandName,
        selectedTrangThaiDuyet,
        selectedLoaiThayDoi,
        selectedPhamVi,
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
    selectedLoaiThayDoi,
    selectedPhamVi,
    selectedHanTraLoi,
    sortByHanTraLoi,
    selectedField,
    fromDate,
    toDate,
  ]);

  useEffect(() => {
    localStorage.setItem(
      STATE_STORAGE_KEY_CQ_GCN_VN,
      JSON.stringify({
        records,
        totalItems,
        pageIndex,
        pageSize,
      })
    );
  }, [records, totalItems, pageIndex, pageSize]);

  const handleClearFilters = () => {
    setSearchTerm("");
    setCustomerName("");
    setPartnerName("");
    setBrandName("");
    setSelectedTrangThaiDuyet(null);
    setSelectedLoaiThayDoi(null);
    setSelectedPhamVi(null);
    setSelectedHanTraLoi(null);
    setSortByHanTraLoi(false);
    setSelectedField(null);
    setFromDate(null);
    setToDate(null);
    fetchRecords("", 1, pageSize, {
      customerName: "",
      partnerName: "",
      brandName: "",
      selectedTrangThaiDuyet: null,
      selectedLoaiThayDoi: null,
      selectedPhamVi: null,
      hanTraLoiFilter: "",
      sortByHanTraLoi: false,
      selectedField: "",
      fromDate: "",
      toDate: "",
    });
  };

  const openApprovalModal = (item) => {
    setApprovalRecord(item);
    setApprovalStatus(Number(item.trangThaiDuyet ?? 0));
    setApprovalSoDon(item.soDonCQ || item.soDon || "");
    setApprovalDate(
      item.ngayChapThuan || item.ngayGhiNhanCQ
        ? dayjs(item.ngayChapThuan || item.ngayGhiNhanCQ).format("YYYY-MM-DD")
        : dayjs().format("YYYY-MM-DD")
    );
    setApprovalSoQuyetDinh(item.soQuyetDinh || "");
    setApprovalNgayQuyetDinh(
      item.ngayQuyetDinh ? dayjs(item.ngayQuyetDinh).format("YYYY-MM-DD") : null
    );
    setRejectDate(
      item.ngayTuChoi ? dayjs(item.ngayTuChoi).format("YYYY-MM-DD") : dayjs().format("YYYY-MM-DD")
    );
    setRejectReason(item.lyDoTuChoi || "");
    setApprovalNote(item.moTa || item.noiDung || "");
    setApprovalModalOpen(true);
  };

  const handleConfirmApproval = async () => {
    const id = approvalRecord?.idDonCQ_GCN || approvalRecord?.id;
    if (!id) {
      showError("Lỗi", "Không tìm thấy ID tờ khai chuyển nhượng GCN.");
      return;
    }
    const targetState = Number(approvalStatus);
    const cleanSoDon = targetState === 2 ? null : (approvalSoDon.trim() || null);
    const payload = {
      id,
      trangThaiDuyet: targetState,
      soDon: cleanSoDon,
      soDonChuyenQuyen: cleanSoDon,
      ngayChapThuan: targetState === 1 ? approvalDate : null,
      ngayGhiNhanCQ: targetState === 1 ? approvalDate : null,
      ngayTuChoi: targetState === 2 ? rejectDate : null,
      lyDoTuChoi: targetState === 2 ? rejectReason : null,
      soQuyetDinh: targetState === 0 ? null : (approvalSoQuyetDinh.trim() || null),
      ngayQuyetDinh: targetState === 0 ? null : (approvalNgayQuyetDinh || null),
      moTa: approvalNote,
    };

    if (isTraineeRestrictedHere()) {
      openTraineeRequestModal({
        actionType: "edit",
        moduleName: "DonCQSH_GCN_VN",
        targetId: id,
        targetLabel: `Xét duyệt đơn chuyển nhượng GCN ${approvalRecord.soDonCQ || approvalRecord.soDon || id}`,
        requestPayload: payload,
      });
      setApprovalModalOpen(false);
      return;
    }

    setSubmittingApproval(true);
    try {
      await callAPI({
        method: "post",
        endpoint: "/gcn_cq_nh_vn/update",
        data: payload,
      });
      await showSuccess("Thành công", "Đã cập nhật trạng thái xét duyệt đơn chuyển nhượng GCN!");
      setApprovalModalOpen(false);
      setApprovalRecord(null);
      fetchRecords(searchTerm, pageIndex, pageSize);
    } catch (error) {
      console.error("Lỗi cập nhật xét duyệt đơn chuyển nhượng GCN:", error);
      showError("Thất bại", "Không thể cập nhật kết quả xét duyệt.", error);
    } finally {
      setSubmittingApproval(false);
    }
  };

  const handleDeleteRecord = async () => {
    const id = recordToDelete?.idDonCQ_GCN || recordToDelete?.id;
    if (!id) return;

    if (isTraineeRestrictedHere()) {
      openTraineeRequestModal({
        actionType: "delete",
        moduleName: "DonCQSH_GCN_VN",
        targetId: id,
        targetLabel: `Đơn chuyển nhượng GCN ${recordToDelete.soDonCQ || recordToDelete.soDon || id}`,
        requestPayload: { id },
      });
      setShowDeleteModal(false);
      return;
    }

    try {
      await callAPI({
        method: "post",
        endpoint: "/gcn_cq_nh_vn/delete",
        data: { id },
      });
      await showSuccess("Thành công", "Đã xóa tờ khai chuyển nhượng GCN.");
      setShowDeleteModal(false);
      setRecordToDelete(null);
      fetchRecords(searchTerm, pageIndex, pageSize);
    } catch (error) {
      console.error("Lỗi xóa đơn chuyển nhượng GCN:", error);
      showError("Thất bại", "Không thể xóa tờ khai chuyển nhượng GCN.", error);
    }
  };

  const columns = [
    { key: "soDonCQ", label: "Số đơn chuyển nhượng" },
    { key: "soBang", label: "Số bằng gốc" },
    { key: "trangThaiDuyet", label: "Trạng thái duyệt" },
    { key: "loaiPhamVi", label: "Loại & Phạm vi" },
    { key: "soDonGoc", label: "Số đơn gốc" },
    { key: "maHoSo", label: "Mã hồ sơ" },
    { key: "chuBangCu", label: "Chủ bằng cũ" },
    { key: "chuBangMoi", label: "Chủ bằng mới" },
    { key: "tenNhanHieu", label: "Tên nhãn hiệu" },
    { key: "ngayYeuCau", label: "Ngày yêu cầu" },
    { key: "ngayGhiNhanCQ", label: "Ngày ghi nhận" },
    { key: "soQuyetDinh", label: "Số quyết định" },
    { key: "hanTraLoi", label: "Hạn trả lời Cục" },
    { key: "moTa", label: "Ghi chú / Mô tả" },
  ];

  const handleExportExcel = () => {
    const excelData = records.map((item) => {
      const gcnRef = item.gcn || item.gcnGoc || {};
      const st = Number(item.trangThaiDuyet ?? 0);
      const statusText =
        st === 1 ? "Được chấp thuận" : st === 2 ? "Từ chối" : "Chưa chấp thuận";
      return {
        soDonCQ: item.soDonCQ || item.soDon || "",
        soBang: item.soBangGoc || item.soBang || gcnRef.soBang || "",
        trangThaiDuyet: statusText,
        loaiPhamVi: `${item.loaiThayDoi === "THUA_KE_KE_THUA" ? "Thừa kế" : "Chuyển nhượng"} - ${item.phamViChuyenNhuong === "MOT_PHAN" ? "Một phần" : "Toàn bộ"}`,
        soDonGoc: item.soDonGoc || gcnRef.soDon || "",
        maHoSo: item.maHoSo || gcnRef.maHoSo || "",
        chuBangCu: item.tenKhachHangCu || "",
        chuBangMoi: item.tenKhachHangMoi || item.tenKhachHang || "",
        tenNhanHieu: item.tenNhanHieu || gcnRef?.NhanHieu?.tenNhanHieu || "",
        ngayYeuCau: item.ngayYeuCau ? dayjs(item.ngayYeuCau).format("DD/MM/YYYY") : "",
        ngayGhiNhanCQ: item.ngayGhiNhanCQ ? dayjs(item.ngayGhiNhanCQ).format("DD/MM/YYYY") : "",
        soQuyetDinh: item.soQuyetDinh || "",
        hanTraLoi: item.hanTraLoi ? dayjs(item.hanTraLoi).format("DD/MM/YYYY") : "",
        moTa: item.moTa || item.noiDung || "",
      };
    });
    exportToExcel(excelData, columns, "Danh_sach_don_chuyen_nhuong_GCN_VN");
  };

  const trangThaiDuyetOptions = [
    { value: 0, label: "⏳ Chưa chấp thuận" },
    { value: 1, label: "✅ Được chấp thuận" },
    { value: 2, label: "❌ Từ chối" },
  ];

  return (
    <div className="p-1 bg-gray-100 min-h-screen">
      <div className="bg-white p-4 rounded-lg shadow-md">
        <h2 className="text-2xl font-semibold text-gray-700 mb-4">
          📌 Danh sách Đơn chuyển nhượng Giấy chứng nhận Việt Nam
        </h2>

        {/* Hàng 1: Ô tìm kiếm + cụm nút */}
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-4">
          <div className="w-full md:w-1/3">
            <SearchCreatableSelect
              value={searchTerm}
              onChange={(val) => setSearchTerm(val || "")}
              onSearch={(keyword) =>
                fetchRecords(keyword !== undefined ? keyword : searchTerm, 1, pageSize)
              }
              options={searchOptions}
              placeholder="🔍 Nhập số đơn CN, số bằng hoặc mã hồ sơ"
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
              options={trangThaiDuyetOptions}
              value={
                selectedTrangThaiDuyet !== null && selectedTrangThaiDuyet !== undefined
                  ? trangThaiDuyetOptions.find(
                      (o) => Number(o.value) === Number(selectedTrangThaiDuyet)
                    )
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

        {/* Hàng 3: Loại, Phạm vi, Hạn trả lời & Khoảng ngày */}
        <div className="grid grid-cols-1 md:grid-cols-6 gap-3 items-end">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
              Loại thay đổi
            </label>
            <Select
              options={[
                { value: "CHUYEN_NHUONG", label: "Chuyển nhượng hợp đồng" },
                { value: "THUA_KE_KE_THUA", label: "Thừa kế / Kế thừa" },
              ]}
              value={
                selectedLoaiThayDoi
                  ? [
                      { value: "CHUYEN_NHUONG", label: "Chuyển nhượng hợp đồng" },
                      { value: "THUA_KE_KE_THUA", label: "Thừa kế / Kế thừa" },
                    ].find((o) => o.value === selectedLoaiThayDoi)
                  : null
              }
              onChange={(opt) => {
                const val = opt?.value || null;
                setSelectedLoaiThayDoi(val);
                fetchRecords(searchTerm, 1, pageSize, { selectedLoaiThayDoi: val });
              }}
              placeholder="Tất cả loại"
              isClearable
              className="text-left"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
              Phạm vi chuyển nhượng
            </label>
            <Select
              options={[
                { value: "TOAN_BO", label: "Toàn bộ văn bằng" },
                { value: "MOT_PHAN", label: "Một phần danh mục" },
              ]}
              value={
                selectedPhamVi
                  ? [
                      { value: "TOAN_BO", label: "Toàn bộ văn bằng" },
                      { value: "MOT_PHAN", label: "Một phần danh mục" },
                    ].find((o) => o.value === selectedPhamVi)
                  : null
              }
              onChange={(opt) => {
                const val = opt?.value || null;
                setSelectedPhamVi(val);
                fetchRecords(searchTerm, 1, pageSize, { selectedPhamVi: val });
              }}
              placeholder="Tất cả phạm vi"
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
                { value: "overdue", label: "🚨 Quá hạn trả lời Cục" },
                { value: "<15", label: "🔔 Sắp hết hạn (≤ 15 ngày)" },
                { value: "<30", label: "📅 Sắp hết hạn (≤ 30 ngày)" },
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
                { value: "ngayYeuCau", label: "Ngày yêu cầu" },
                { value: "ngayGhiNhanCQ", label: "Ngày ghi nhận" },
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
                  const rowId = item.idDonCQ_GCN || item.id;
                  const gcnRef = item.gcn || item.gcnGoc || {};
                  const gcnMoi = item.gcnMoi || null;
                  const st = Number(item.trangThaiDuyet ?? 0);

                  return (
                    <tr
                      key={rowId}
                      className="group border-b hover:bg-gray-100 text-center transition relative"
                    >
                      <td className="p-2 text-table font-medium">
                        {(pageIndex - 1) * pageSize + idx + 1}
                      </td>
                      <td className="p-2 text-table">
                          <button
                            type="button"
                            onClick={() => navigate(`/gcn_cq_nh_vn_detail/${rowId}`)}
                            className="text-blue-600 font-semibold hover:underline text-left"
                          >
                            {item.soDonCQ || item.soDon || `(Tờ khai #${rowId})`}
                          </button>
                          <div className="text-[11px] text-gray-500">
                            Lần {item.lanChuyenQuyen || 1}
                          </div>
                        </td>
                        <td className="p-2 text-table">
                          {gcnRef.id || item.idGCN_NH_Goc ? (
                            <button
                              type="button"
                              onClick={() => navigate(`/gcn_nhdetail/${gcnRef.id || item.idGCN_NH_Goc}`)}
                              className="text-indigo-600 underline font-medium"
                            >
                              {item.soBangGoc || item.soBang || gcnRef.soBang || "—"}
                            </button>
                          ) : (
                            item.soBangGoc || item.soBang || "—"
                          )}
                          {st === 1 && (gcnMoi?.id || item.idGCN_NH) && (
                            <div className="text-[11px] text-teal-700">
                              →{" "}
                              <button
                                type="button"
                                onClick={() => navigate(`/gcn_nhdetail/${gcnMoi?.id || item.idGCN_NH}`)}
                                className="underline"
                              >
                                Bằng mới #{gcnMoi?.id || item.idGCN_NH}
                              </button>
                            </div>
                          )}
                        </td>
                        <td className="p-2 text-table">
                          <div className="flex flex-col gap-1">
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
                        <td className="p-2 text-table">
                          <div className="flex flex-col gap-0.5 text-xs">
                            <span className="font-medium text-gray-800">
                              {item.loaiThayDoi === "THUA_KE_KE_THUA"
                                ? "Thừa kế / Kế thừa"
                                : "Chuyển nhượng"}
                            </span>
                            <span
                              className={`px-1.5 py-0.5 rounded w-fit text-[11px] ${
                                item.phamViChuyenNhuong === "MOT_PHAN"
                                  ? "bg-orange-100 text-orange-800"
                                  : "bg-teal-100 text-teal-800"
                              }`}
                            >
                              {item.phamViChuyenNhuong === "MOT_PHAN" ? "Một phần" : "Toàn bộ"}
                            </span>
                          </div>
                        </td>
                        <td className="p-2 text-table">{item.soDonGoc || gcnRef?.soDon || "—"}</td>
                        <td className="p-2 text-table">{item.maHoSo || gcnRef?.maHoSo || "—"}</td>
                        <td className="p-2 text-table">{item.tenKhachHangCu || "—"}</td>
                        <td className="p-2 text-table font-medium text-teal-700">
                          {item.tenKhachHangMoi || item.tenKhachHang || "—"}
                        </td>
                        <td className="p-2 text-table">
                          {item.tenNhanHieu || gcnRef?.NhanHieu?.tenNhanHieu || "—"}
                        </td>
                        <td className="p-2 text-table">
                          {item.ngayYeuCau ? dayjs(item.ngayYeuCau).format("DD/MM/YYYY") : "—"}
                        </td>
                        <td className="p-2 text-table">
                          {item.ngayGhiNhanCQ ? dayjs(item.ngayGhiNhanCQ).format("DD/MM/YYYY") : "—"}
                        </td>
                        <td className="p-2 text-table">{item.soQuyetDinh || "—"}</td>
                        <td className="p-2 text-table">
                          {renderDeadlineCell(item.hanTraLoi, st)}
                        </td>
                        <td className="p-2 text-table max-w-[180px] truncate" title={item.moTa || item.noiDung || ""}>
                          {item.moTa || item.noiDung || "—"}
                        </td>
                        <td className="p-2 relative">
                          <div className="hidden group-hover:flex gap-1.5 absolute right-2 top-1/2 -translate-y-1/2 bg-white p-1 rounded shadow-md z-10 border">
                            <button
                              type="button"
                              className="px-2.5 py-1 bg-teal-100 text-teal-700 rounded hover:bg-teal-200 text-xs font-medium"
                              onClick={() => navigate(`/gcn_cq_nh_vn_detail/${rowId}`)}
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
                                  onClick={() => navigate(`/gcn_cq_nh_vn_edit/${rowId}`)}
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
                      Không có đơn chuyển nhượng văn bằng nào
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
            fetchRecords(searchTerm, page, size);
          }}
          showSizeChanger
          pageSizeOptions={["5", "10", "20", "50"]}
          locale={{ items_per_page: t("bản ghi") }}
        />
      </div>

      <Modal
        title="⚖️ Cập nhật kết quả xét duyệt Đơn chuyển nhượng Giấy chứng nhận"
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
            <div className="bg-gray-50 p-3 rounded border text-sm space-y-1">
              <div>
                <span className="text-gray-500">Số bằng gốc: </span>
                <b className="text-indigo-600">{approvalRecord.soBangGoc || approvalRecord.soBang || "—"}</b>
              </div>
              <div>
                <span className="text-gray-500">Chủ bằng mới: </span>
                <b className="text-teal-700">{approvalRecord.tenKhachHangMoi || approvalRecord.tenKhachHang || "—"}</b>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Số đơn chuyển nhượng
              </label>
              <Input
                value={approvalSoDon}
                onChange={(e) => setApprovalSoDon(e.target.value)}
                disabled={Number(approvalStatus) === 2}
                placeholder="Nhập số đơn chuyển nhượng"
              />
            </div>

            <div>
              <label className="block font-medium text-gray-700 mb-2">
                Trạng thái xét duyệt của Cục SHTT:
              </label>
              <Radio.Group
                value={Number(approvalStatus)}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setApprovalStatus(val);
                  if (val === 2) setApprovalSoDon("");
                }}
                className="flex flex-col gap-2"
              >
                <Radio value={0}>⏳ Chưa chấp thuận</Radio>
                <Radio value={1}>✅ Được chấp thuận</Radio>
                <Radio value={2}>❌ Từ chối</Radio>
              </Radio.Group>
            </div>

            {Number(approvalStatus) === 1 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ngày ghi nhận chuyển nhượng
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
                    Ngày từ chối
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
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Ghi chú / Mô tả
              </label>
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
        <p>Bạn có chắc chắn muốn xóa tờ khai chuyển nhượng văn bằng này không?</p>
      </Modal>

      <CreateFollowUpGcnModal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        flowType="CQ"
      />
    </div>
  );
}

export default GCN_CQ_NH_VNList;
