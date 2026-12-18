import React, { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { DatePicker, Pagination, Spin, Tooltip } from "antd";
import dayjs from "dayjs";
import {
  ClipboardCheck,
  ChevronDown,
  ChevronRight,
  Search,
  RefreshCw,
  FileText,
  ExternalLink,
} from "lucide-react";
import SearchCreatableSelect from "../../components/commom/SearchCreatableSelect";
import TimesheetReportToolbar, { getDefaultReportParams } from "./TimesheetReportToolbar";
import { downloadTimesheetExcel } from "../../utils/timesheetExportHelper";
import { canAccessBillingAudit, isTimesheetOnlyRole } from "../../features/accountRoles";
import callAPI from "../../utils/api";

const formatDate = (v) => {
  if (!v) return "-";
  const [y, m, d] = String(v).slice(0, 10).split("-");
  return `${d}/${m}/${y}`;
};

const money = (v) => Number(v || 0).toLocaleString("vi-VN");

const STATUS_META = {
  UNBILLED: {
    label: "Chưa xuất Debit Note",
    badge: "bg-red-100 text-red-700 border-red-300",
    card: "border-red-400 bg-red-50/60",
    cardActive: "ring-2 ring-red-400 bg-red-50",
    dot: "bg-red-500",
  },
  NEW_WORK_AFTER_DN: {
    label: "Có việc mới sau DN",
    badge: "bg-orange-100 text-orange-700 border-orange-300",
    card: "border-orange-400 bg-orange-50/60",
    cardActive: "ring-2 ring-orange-400 bg-orange-50",
    dot: "bg-orange-500",
  },
  DN_NO_INVOICE: {
    label: "Đã xuất DN, chưa gửi HĐ",
    badge: "bg-amber-100 text-amber-800 border-amber-300",
    card: "border-amber-400 bg-amber-50/60",
    cardActive: "ring-2 ring-amber-400 bg-amber-50",
    dot: "bg-amber-500",
  },
  INVOICED_UNPAID: {
    label: "Đã gửi HĐ, chưa thanh toán",
    badge: "bg-blue-100 text-blue-700 border-blue-300",
    card: "border-blue-400 bg-blue-50/60",
    cardActive: "ring-2 ring-blue-400 bg-blue-50",
    dot: "bg-blue-500",
  },
  PAID: {
    label: "Đã thanh toán",
    badge: "bg-emerald-100 text-emerald-700 border-emerald-300",
    card: "border-emerald-400 bg-emerald-50/60",
    cardActive: "ring-2 ring-emerald-400 bg-emerald-50",
    dot: "bg-emerald-500",
  },
};

const EMPTY_SUMMARY = {
  totalMatters: 0,
  unbilledCount: 0,
  newWorkAfterDnCount: 0,
  dnNoInvoiceCount: 0,
  invoicedUnpaidCount: 0,
  paidCount: 0,
  totalHours: 0,
  unbilledHours: 0,
};

export default function TimesheetBillingAudit() {
  const navigate = useNavigate();
  const role = useSelector((s) => s.auth.role);
  const phongBan = useSelector((s) => s.auth.phongBan);
  const hasAccess = canAccessBillingAudit(role, phongBan);
  const timesheetOnly = isTimesheetOnlyRole(role);

  const [reportPeriod, setReportPeriod] = useState("all");
  const [reportParams, setReportParams] = useState(getDefaultReportParams);
  const [filters, setFilters] = useState({
    caseCode: "",
    activity: "",
    customerCode: "",
    partnerCode: "",
    fromDate: "",
    toDate: "",
    billingStatus: "ALL",
    includeNonBillable: false,
  });

  const [summary, setSummary] = useState(EMPTY_SUMMARY);
  const [matters, setMatters] = useState([]);
  const [pagination, setPagination] = useState({
    pageIndex: 1,
    pageSize: 20,
    totalItems: 0,
  });
  const [loading, setLoading] = useState(false);
  const [exportingExcel, setExportingExcel] = useState(false);
  const [expandedRows, setExpandedRows] = useState({});

  const [caseOptions, setCaseOptions] = useState([]);
  const [activityOptions, setActivityOptions] = useState([]);
  const [customerOptions, setCustomerOptions] = useState([]);
  const [partnerOptions, setPartnerOptions] = useState([]);

  useEffect(() => {
    if (!hasAccess) return;
    Promise.all([
      callAPI({ method: "post", endpoint: "/timesheet/case-options", data: { pageSize: 50 } }),
      callAPI({ method: "post", endpoint: "/timesheet/activity-options", data: { limit: 200 } }),
      callAPI({ method: "post", endpoint: "/customers/by-name", data: {} }),
      callAPI({ method: "post", endpoint: "/partner/all", data: {} }),
    ])
      .then(([csRes, actRes, custRes, partRes]) => {
        setCaseOptions((csRes?.data || []).map((i) => ({ value: i.caseCode, label: i.caseCode })));
        setActivityOptions((actRes?.data || []).map((i) => ({ value: i.activity, label: i.activity })));
        const rawC = Array.isArray(custRes) ? custRes : custRes?.data || [];
        setCustomerOptions(
          rawC.map((c) => ({
            value: c.tenKhachHang || c.maKhachHang,
            label: `${c.tenKhachHang || ""}${c.maKhachHang ? ` (${c.maKhachHang})` : ""}`,
          }))
        );
        const rawP = Array.isArray(partRes) ? partRes : partRes?.data || [];
        setPartnerOptions(
          rawP.map((p) => ({
            value: p.tenDoiTac || p.maDoiTac,
            label: `${p.tenDoiTac || ""}${p.maDoiTac ? ` (${p.maDoiTac})` : ""}`,
          }))
        );
      })
      .catch(() => {});
  }, [hasAccess]);

  const buildPayload = useCallback(
    (activeF, overridePeriod = reportPeriod, overrideParams = reportParams) => {
      const payload = {
        caseCode: activeF.caseCode ? activeF.caseCode.trim() : undefined,
        activity: activeF.activity ? activeF.activity.trim() : undefined,
        customerCode: activeF.customerCode ? activeF.customerCode.trim() : undefined,
        customerName: activeF.customerCode ? activeF.customerCode.trim() : undefined,
        partnerCode: activeF.partnerCode ? activeF.partnerCode.trim() : undefined,
        partnerName: activeF.partnerCode ? activeF.partnerCode.trim() : undefined,
        fromDate: activeF.fromDate || undefined,
        toDate: activeF.toDate || undefined,
        billingStatus: activeF.billingStatus || "ALL",
        includeNonBillable: Boolean(activeF.includeNonBillable),
      };
      if (overridePeriod !== "all" && overridePeriod !== "custom") {
        payload.period = overridePeriod;
        payload.year = overrideParams.year;
        if (overridePeriod === "month" || overridePeriod === "week") payload.month = overrideParams.month;
        if (overridePeriod === "week") payload.week = overrideParams.week;
        if (overridePeriod === "quarter") payload.quarter = overrideParams.quarter;
      }
      return payload;
    },
    [reportPeriod, reportParams]
  );

  const fetchAudit = useCallback(
    async (
      pi = pagination.pageIndex,
      ps = pagination.pageSize,
      overrideFilters = null,
      overridePeriod = reportPeriod,
      overrideParams = reportParams
    ) => {
      if (!hasAccess) return;
      setLoading(true);
      try {
        const activeF = overrideFilters || filters;
        const payload = buildPayload(activeF, overridePeriod, overrideParams);
        const res = await callAPI({
          method: "post",
          endpoint: "/timesheet/billing-audit",
          data: { ...payload, pageIndex: pi, pageSize: ps },
        });
        setSummary(res?.summary || EMPTY_SUMMARY);
        setMatters(res?.data || []);
        setPagination({
          pageIndex: res?.pagination?.pageIndex || pi,
          pageSize: res?.pagination?.pageSize || ps,
          totalItems: res?.pagination?.totalItems || 0,
        });
      } catch {
        setMatters([]);
      } finally {
        setLoading(false);
      }
    },
    [hasAccess, filters, buildPayload, pagination.pageIndex, pagination.pageSize, reportPeriod, reportParams]
  );

  useEffect(() => {
    if (hasAccess) {
      fetchAudit(1, 20);
    }
  }, [hasAccess]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleFieldSearch = (fieldKey, value) => {
    const nextFilters = { ...filters, [fieldKey]: value };
    setFilters(nextFilters);
    let nextPeriod = reportPeriod;
    if (fieldKey === "fromDate" || fieldKey === "toDate") {
      nextPeriod = "custom";
      setReportPeriod("custom");
    }
    fetchAudit(1, pagination.pageSize, nextFilters, nextPeriod, reportParams);
  };

  const handleReportPeriodChange = (nextPeriod, nextParams, range) => {
    setReportPeriod(nextPeriod);
    setReportParams(nextParams);
    const nextFilters = {
      ...filters,
      fromDate: range?.fromDate || "",
      toDate: range?.toDate || "",
    };
    setFilters(nextFilters);
    fetchAudit(1, pagination.pageSize, nextFilters, nextPeriod, nextParams);
  };

  const handleCardFilter = (statusKey) => {
    const nextStatus = filters.billingStatus === statusKey ? "ALL" : statusKey;
    handleFieldSearch("billingStatus", nextStatus);
  };

  const handleClearFilters = () => {
    const empty = {
      caseCode: "",
      activity: "",
      customerCode: "",
      partnerCode: "",
      fromDate: "",
      toDate: "",
      billingStatus: "ALL",
      includeNonBillable: false,
    };
    setFilters(empty);
    setReportPeriod("all");
    setExpandedRows({});
    fetchAudit(1, pagination.pageSize, empty, "all", reportParams);
  };

  const handleExportExcel = async () => {
    setExportingExcel(true);
    try {
      const payload = buildPayload(filters);
      await downloadTimesheetExcel({
        endpoint: "/timesheet/billing-audit/export-excel",
        payload,
        fallbackFileName: `Tra_soat_tinh_phi_${reportPeriod || "all"}.xlsx`,
      });
    } finally {
      setExportingExcel(false);
    }
  };

  const toggleRow = (caseCode) => {
    setExpandedRows((prev) => ({ ...prev, [caseCode]: !prev[caseCode] }));
  };

  if (!hasAccess) {
    return (
      <div className="p-6 bg-white rounded-xl shadow-md max-w-xl mx-auto mt-8 text-center">
        <h2 className="text-lg font-bold text-red-600 mb-2">Không có quyền truy cập</h2>
        <p className="text-sm text-gray-600">
          Chức năng Tra soát phí chỉ dành cho Quản trị viên, Trưởng nhóm và phòng Hành chính - Kế toán.
        </p>
      </div>
    );
  }

  const statCards = [
    { key: "UNBILLED", title: "Chưa xuất Debit Note", count: summary.unbilledCount },
    { key: "NEW_WORK_AFTER_DN", title: "Có việc mới sau DN", count: summary.newWorkAfterDnCount },
    { key: "DN_NO_INVOICE", title: "Đã xuất DN, chưa gửi HĐ", count: summary.dnNoInvoiceCount },
    { key: "INVOICED_UNPAID", title: "Đã gửi HĐ, chưa thanh toán", count: summary.invoicedUnpaidCount },
  ];

  return (
    <div className="p-2 sm:p-4 bg-gray-100 min-h-screen">
      {/* Header */}
      <div className="bg-white p-4 rounded-xl shadow-sm mb-4 border-l-4 border-[#009999] flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-800 flex items-center gap-2">
            <ClipboardCheck className="text-[#009999]" size={24} />
            TRA SOÁT PHÍ — Đối chiếu công việc &amp; Debit Note
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Tổng {summary.totalMatters || 0} Matter • {Number(summary.totalHours || 0).toFixed(1)}h đã ghi nhận •{" "}
            <span className="font-semibold text-red-600">
              {Number(summary.unbilledHours || 0).toFixed(1)}h chưa xuất DN
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchAudit(pagination.pageIndex, pagination.pageSize)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium cursor-pointer self-start md:self-auto"
        >
          <RefreshCw size={14} />
          <span>Làm mới</span>
        </button>
      </div>

      {/* 4 thẻ thống kê click-để-lọc */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        {statCards.map((card) => {
          const meta = STATUS_META[card.key];
          const isActive = filters.billingStatus === card.key;
          return (
            <button
              key={card.key}
              type="button"
              onClick={() => handleCardFilter(card.key)}
              className={`text-left p-3.5 rounded-xl border-l-4 shadow-sm transition cursor-pointer bg-white ${
                isActive ? meta.cardActive : meta.card
              }`}
            >
              <div className="flex items-center gap-2 text-xs text-gray-600 font-medium">
                <span className={`w-2.5 h-2.5 rounded-full ${meta.dot}`} />
                <span>{card.title}</span>
              </div>
              <div className="text-2xl font-bold text-gray-800 mt-1">{card.count || 0}</div>
            </button>
          );
        })}
      </div>

      {/* Bộ lọc + chọn kỳ + Xuất Excel */}
      <div className="bg-white p-4 rounded-xl shadow-sm mb-4">
        <TimesheetReportToolbar
          period={reportPeriod}
          params={reportParams}
          onPeriodChange={handleReportPeriodChange}
          onExport={handleExportExcel}
          exporting={exportingExcel}
          exportLabel="Xuất Excel tra soát"
        />

        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchAudit(1, pagination.pageSize);
          }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end"
        >
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Matter (Mã hồ sơ)</label>
            <SearchCreatableSelect
              value={filters.caseCode}
              onChange={(v) => setFilters((f) => ({ ...f, caseCode: v }))}
              onSearch={(v) => handleFieldSearch("caseCode", v)}
              options={caseOptions}
              placeholder="Chọn hoặc nhập mã HS..."
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Loại việc</label>
            <SearchCreatableSelect
              value={filters.activity}
              onChange={(v) => setFilters((f) => ({ ...f, activity: v }))}
              onSearch={(v) => handleFieldSearch("activity", v)}
              options={activityOptions}
              placeholder="Chọn hoặc nhập loại việc..."
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Khách hàng</label>
            <SearchCreatableSelect
              value={filters.customerCode}
              onChange={(v) => setFilters((f) => ({ ...f, customerCode: v }))}
              onSearch={(v) => handleFieldSearch("customerCode", v)}
              options={customerOptions}
              placeholder="Mã hoặc tên KH..."
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Đối tác</label>
            <SearchCreatableSelect
              value={filters.partnerCode}
              onChange={(v) => setFilters((f) => ({ ...f, partnerCode: v }))}
              onSearch={(v) => handleFieldSearch("partnerCode", v)}
              options={partnerOptions}
              placeholder="Mã hoặc tên đối tác..."
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Từ ngày</label>
              <DatePicker
                className="w-full"
                placeholder="Từ ngày"
                format="DD/MM/YYYY"
                value={filters.fromDate ? dayjs(filters.fromDate) : null}
                onChange={(d) => handleFieldSearch("fromDate", d?.format("YYYY-MM-DD") || "")}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Đến ngày</label>
              <DatePicker
                className="w-full"
                placeholder="Đến ngày"
                format="DD/MM/YYYY"
                value={filters.toDate ? dayjs(filters.toDate) : null}
                onChange={(d) => handleFieldSearch("toDate", d?.format("YYYY-MM-DD") || "")}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Trạng thái tính phí</label>
            <select
              value={filters.billingStatus}
              onChange={(e) => handleFieldSearch("billingStatus", e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm bg-white h-[38px] focus:outline-none focus:border-[#009999]"
            >
              <option value="ALL">Tất cả trạng thái</option>
              <option value="UNBILLED">Chưa xuất Debit Note</option>
              <option value="NEW_WORK_AFTER_DN">Có việc mới sau DN</option>
              <option value="DN_NO_INVOICE">Đã xuất DN, chưa gửi HĐ</option>
              <option value="INVOICED_UNPAID">Đã gửi HĐ, chưa thanh toán</option>
              <option value="PAID">Đã thanh toán</option>
            </select>
          </div>

          <div className="flex items-center h-[38px]">
            <label className="inline-flex items-center gap-2 text-xs text-gray-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={filters.includeNonBillable}
                onChange={(e) => handleFieldSearch("includeNonBillable", e.target.checked)}
                className="w-4 h-4 accent-[#009999] rounded cursor-pointer"
              />
              <span>Gồm việc không tính phí</span>
            </label>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="flex-1 bg-[#009999] hover:bg-[#007a7a] text-white px-4 py-2 rounded-lg text-xs font-semibold h-[38px] inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Search size={14} />
              <span>Tìm kiếm</span>
            </button>
            <button
              type="button"
              onClick={handleClearFilters}
              className="bg-gray-100 hover:bg-gray-200 text-gray-600 px-3 py-2 rounded-lg text-xs font-medium h-[38px] cursor-pointer whitespace-nowrap"
            >
              Xóa lọc
            </button>
          </div>
        </form>
      </div>

      {/* Bảng danh sách Matter */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <Spin spinning={loading}>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs text-left min-w-[1050px]">
              <thead className="bg-[#009999] text-white uppercase tracking-wider">
                <tr>
                  <th className="p-3 w-8 text-center"></th>
                  <th className="p-3 font-semibold text-white">Matter</th>
                  <th className="p-3 font-semibold text-white">Khách hàng / Đối tác</th>
                  <th className="p-3 font-semibold text-white">Loại việc đã làm</th>
                  <th className="p-3 font-semibold text-white text-center">Tổng giờ</th>
                  <th className="p-3 font-semibold text-white">YCTT / Debit Note</th>
                  <th className="p-3 font-semibold text-white">Hóa đơn / Thanh toán</th>
                  <th className="p-3 font-semibold text-white text-center">Trạng thái</th>
                  <th className="p-3 font-semibold text-white text-center">Kế toán</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {matters.length > 0 ? (
                  matters.map((m) => {
                    const isExpanded = Boolean(expandedRows[m.caseCode]);
                    const meta = STATUS_META[m.billingStatus] || STATUS_META.UNBILLED;
                    const showFinancials = m.totalAmount !== null && m.totalAmount !== undefined;

                    return (
                      <React.Fragment key={m.caseCode}>
                        <tr
                          onClick={() => toggleRow(m.caseCode)}
                          className={`hover:bg-[#f0fdfa] transition cursor-pointer ${
                            isExpanded ? "bg-[#f4fbfb]" : "bg-white"
                          }`}
                        >
                          <td className="p-3 text-center text-gray-400">
                            {isExpanded ? (
                              <ChevronDown size={16} className="text-[#009999]" />
                            ) : (
                              <ChevronRight size={16} />
                            )}
                          </td>
                          <td className="p-3 font-bold text-[#009999] whitespace-nowrap">
                            <div>{m.caseCode}</div>
                            <div className="text-[11px] font-normal text-gray-400">
                              {formatDate(m.earliestWorkDate)} – {formatDate(m.latestWorkDate)}
                            </div>
                          </td>
                          <td className="p-3 max-w-[210px]">
                            <p className="font-medium text-gray-800 truncate" title={m.customerName || m.customerCode}>
                              {m.customerName || m.customerCode || "-"}
                            </p>
                            {(m.partnerName || m.partnerCode) && (
                              <p className="text-[11px] text-gray-400 truncate" title={m.partnerName || m.partnerCode}>
                                ĐT: {m.partnerName || m.partnerCode}
                              </p>
                            )}
                          </td>
                          <td className="p-3 max-w-[220px]">
                            <div className="flex flex-wrap gap-1">
                              {(m.activities || []).slice(0, 3).map((act, idx) => (
                                <span
                                  key={idx}
                                  className="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[11px] font-medium truncate max-w-[190px]"
                                  title={act}
                                >
                                  {act}
                                </span>
                              ))}
                              {(m.activities || []).length > 3 && (
                                <span className="text-[11px] text-gray-400">
                                  +{m.activities.length - 3}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="p-3 text-center whitespace-nowrap">
                            <span className="font-bold text-orange-600 text-sm">
                              {Number(m.totalHours || 0).toFixed(1)}h
                            </span>
                            <div className="text-[11px] text-gray-400">{m.recordCount} lượt</div>
                            {m.billingStatus === "NEW_WORK_AFTER_DN" && m.unbilledHoursAfterLastDN > 0 && (
                              <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded bg-orange-100 text-orange-700 text-[10px] font-semibold">
                                +{Number(m.unbilledHoursAfterLastDN).toFixed(1)}h mới
                              </span>
                            )}
                          </td>
                          <td className="p-3" onClick={(e) => e.stopPropagation()}>
                            {m.debitNotes && m.debitNotes.length > 0 ? (
                              <div className="space-y-1">
                                {m.debitNotes.slice(0, 2).map((dn) => (
                                  <div key={dn.id} className="flex items-center gap-1 flex-wrap">
                                    {!timesheetOnly ? (
                                      <button
                                        type="button"
                                        onClick={() => navigate(`/debitnote_detail/${dn.id}`)}
                                        className="font-semibold text-[#009999] hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                                      >
                                        <span>{dn.deBitNoteNo}</span>
                                        <ExternalLink size={11} />
                                      </button>
                                    ) : (
                                      <span className="font-semibold text-gray-700">{dn.deBitNoteNo}</span>
                                    )}
                                    <span className="text-[11px] text-gray-400">
                                      ({formatDate(dn.ngayXuat || dn.ngayGui)})
                                    </span>
                                  </div>
                                ))}
                                {m.debitNotes.length > 2 && (
                                  <span className="text-[11px] text-gray-400">
                                    +{m.debitNotes.length - 2} DN khác
                                  </span>
                                )}
                              </div>
                            ) : (
                              <span className="text-gray-600">{m.ycttStatus || "Chưa xuất DN"}</span>
                            )}
                          </td>
                          <td className="p-3 whitespace-nowrap text-gray-600">
                            <div>HĐ: {m.latestInvoiceDate ? formatDate(m.latestInvoiceDate) : "-"}</div>
                            <div>TT: {m.latestPaymentDate ? formatDate(m.latestPaymentDate) : "-"}</div>
                          </td>
                          <td className="p-3 text-center whitespace-nowrap">
                            <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${meta.badge}`}>
                              {m.billingStatusLabel || meta.label}
                            </span>
                          </td>
                          <td className="p-3 text-center whitespace-nowrap">
                            {m.accountingRecordCount > 0 ? (
                              <Tooltip title={`Đã log ${m.accountingHours}h, gần nhất ${formatDate(m.latestAccountingDate)}`}>
                                <span className="px-2 py-0.5 rounded-full bg-teal-50 text-[#009999] border border-teal-200 text-[11px] font-semibold">
                                  {m.accountingRecordCount} lượt ({Number(m.accountingHours || 0).toFixed(1)}h)
                                </span>
                              </Tooltip>
                            ) : (
                              <span className="text-gray-400">Chưa có</span>
                            )}
                          </td>
                        </tr>

                        {isExpanded && (
                          <tr className="bg-gray-50">
                            <td colSpan={9} className="p-0 border-b border-gray-200">
                              <div className="p-3 pl-10 border-l-4 border-[#009999] bg-[#f9fcfc]">
                                <div className="flex items-center justify-between mb-2">
                                  <h4 className="font-bold text-gray-700 flex items-center gap-1.5 text-xs">
                                    <FileText size={14} className="text-[#009999]" />
                                    <span>Chi tiết log time của Matter #{m.caseCode}</span>
                                  </h4>
                                  {showFinancials && (
                                    <span className="text-xs font-semibold text-[#009999]">
                                      Tổng giá trị: {money(m.totalAmount)} đ
                                    </span>
                                  )}
                                </div>
                                <div className="overflow-x-auto rounded border border-gray-200 bg-white">
                                  <table className="w-full text-xs text-left">
                                    <thead className="bg-gray-100 text-gray-600 font-semibold border-b">
                                      <tr>
                                        <th className="p-2">Ngày</th>
                                        <th className="p-2">Nhân sự</th>
                                        <th className="p-2">Loại việc</th>
                                        <th className="p-2">Nội dung</th>
                                        <th className="p-2 text-center">Số giờ</th>
                                        <th className="p-2 text-center">Tính phí</th>
                                        {showFinancials && <th className="p-2 text-right">Thành tiền</th>}
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                      {(m.records || []).map((rec) => (
                                        <tr key={rec.id} className="hover:bg-teal-50/30">
                                          <td className="p-2 whitespace-nowrap text-gray-600">
                                            {formatDate(rec.workDate)}
                                          </td>
                                          <td className="p-2 whitespace-nowrap">
                                            <span className="font-medium text-gray-800">
                                              {rec.employeeName || rec.employeeCode}
                                            </span>
                                            {rec.department && (
                                              <span className="ml-1 text-[10px] text-gray-400">
                                                ({rec.department})
                                              </span>
                                            )}
                                          </td>
                                          <td className="p-2 font-medium text-indigo-700">{rec.activity}</td>
                                          <td className="p-2 text-gray-600 max-w-xs truncate" title={rec.description || ""}>
                                            {rec.description || "-"}
                                          </td>
                                          <td className="p-2 text-center font-semibold text-orange-600">
                                            {Number(rec.hours || 0)}h
                                          </td>
                                          <td className="p-2 text-center">
                                            {rec.isBillable === false ? (
                                              <span className="px-1.5 py-0.5 rounded bg-gray-100 text-gray-500 text-[10px]">
                                                Không tính phí
                                              </span>
                                            ) : (
                                              <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-medium">
                                                Có tính phí
                                              </span>
                                            )}
                                          </td>
                                          {showFinancials && (
                                            <td className="p-2 text-right font-semibold text-[#009999]">
                                              {money(rec.totalAmount)} đ
                                            </td>
                                          )}
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={9} className="p-10 text-center text-gray-400">
                      Không có dữ liệu phù hợp trong kỳ đang chọn
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Spin>
      </div>

      {/* Phân trang */}
      <div className="mt-4 flex justify-center">
        <Pagination
          current={pagination.pageIndex}
          total={pagination.totalItems}
          pageSize={pagination.pageSize}
          showSizeChanger
          pageSizeOptions={["20", "50", "100"]}
          showTotal={(t) => `Tổng ${t} Matter`}
          onChange={(p, s) => fetchAudit(p, Math.min(s, 100))}
        />
      </div>
    </div>
  );
}
