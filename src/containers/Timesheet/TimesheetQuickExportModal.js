import React, { useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { Modal, DatePicker, Select } from "antd";
import dayjs from "dayjs";
import { toast } from "react-toastify";
import { FileSpreadsheet } from "lucide-react";
import SearchCreatableSelect from "../../components/commom/SearchCreatableSelect";
import callAPI from "../../utils/api";
import { getStaffIdentifier, formatStaffSelectLabel } from "../../utils/staffDisplay";
import {
  computePeriodRange,
  downloadTimesheetExcel,
} from "../../utils/timesheetExportHelper";
import { getDefaultReportParams } from "./TimesheetReportToolbar";

const PERIOD_OPTIONS = [
  { value: "all", label: "Tất cả" },
  { value: "week", label: "Theo tuần" },
  { value: "month", label: "Theo tháng" },
  { value: "quarter", label: "Theo quý" },
  { value: "year", label: "Theo năm" },
  { value: "custom", label: "Chọn ngày" },
];

const ADMIN_SCOPE_OPTIONS = [
  { value: "all", label: "Toàn công ty" },
  { value: "team", label: "Theo Team" },
  { value: "employee", label: "Theo Nhân sự" },
  { value: "self", label: "Chỉ riêng tôi" },
];

const MANAGER_SCOPE_OPTIONS = [
  { value: "team", label: "Cả team của tôi" },
  { value: "employee", label: "Nhân sự trong team" },
  { value: "self", label: "Chỉ riêng tôi" },
];

/**
 * Modal xuất báo cáo Excel Timesheet dùng chung (hỗ trợ đa phạm vi cho CEO/Admin/Manager và nhân viên).
 */
export default function TimesheetQuickExportModal({
  open,
  onClose,
  employeeCode,
  defaultScope = "self",
  defaultTeamManagerCode = "",
  allowScopeSwitch = true,
  onlyWithCaseCode = false,
  showCustomerPartner = false,
  caseOptions = [],
  activityOptions = [],
  customerOptions = [],
  partnerOptions = [],
  managerOptions = [],
  staffOptions = [],
  defaultPeriod = "month",
  defaultParams,
  defaultFilters = {},
  title = "Xuất báo cáo Excel Timesheet",
}) {
  const role = useSelector((s) => s.auth.role);
  const currentMaNhanSu = localStorage.getItem("maNhanSu") || "";

  const isAdmin = role === "admin" || role === "ceo";
  const isManager = role === "manager";
  const canSwitchScope = allowScopeSwitch && (isAdmin || isManager);

  const scopeOptions = useMemo(() => {
    if (isAdmin) return ADMIN_SCOPE_OPTIONS;
    if (isManager) return MANAGER_SCOPE_OPTIONS;
    return [];
  }, [isAdmin, isManager]);

  const [scope, setScope] = useState("self");
  const [selectedTeamManager, setSelectedTeamManager] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState("");

  const [period, setPeriod] = useState(defaultPeriod || "month");
  const [params, setParams] = useState(defaultParams || getDefaultReportParams());
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [caseCode, setCaseCode] = useState("");
  const [activity, setActivity] = useState("");
  const [customerCode, setCustomerCode] = useState("");
  const [partnerCode, setPartnerCode] = useState("");
  const [onlyMatterOnly, setOnlyMatterOnly] = useState(Boolean(onlyWithCaseCode));
  const [exporting, setExporting] = useState(false);

  // Lazy-loaded fallback options khi trang cha không truyền sẵn
  const [loadedCaseOptions, setLoadedCaseOptions] = useState([]);
  const [loadedActivityOptions, setLoadedActivityOptions] = useState([]);
  const [loadedCustomerOptions, setLoadedCustomerOptions] = useState([]);
  const [loadedPartnerOptions, setLoadedPartnerOptions] = useState([]);
  const [loadedManagerOptions, setLoadedManagerOptions] = useState([]);
  const [loadedStaffOptions, setLoadedStaffOptions] = useState([]);
  const fetchedRef = useRef({
    cases: false,
    activities: false,
    customers: false,
    partners: false,
    managers: false,
    staffs: false,
  });

  const effectiveCaseOptions = caseOptions.length > 0 ? caseOptions : loadedCaseOptions;
  const effectiveActivityOptions =
    activityOptions.length > 0 ? activityOptions : loadedActivityOptions;
  const effectiveCustomerOptions =
    customerOptions.length > 0 ? customerOptions : loadedCustomerOptions;
  const effectivePartnerOptions =
    partnerOptions.length > 0 ? partnerOptions : loadedPartnerOptions;
  const effectiveManagerOptions =
    managerOptions.length > 0 ? managerOptions : loadedManagerOptions;
  const effectiveStaffOptions =
    staffOptions.length > 0 ? staffOptions : loadedStaffOptions;

  const showCustPartnerFields = Boolean(
    showCustomerPartner || defaultFilters.customerCode || defaultFilters.partnerCode
  );

  useEffect(() => {
    if (!open) return;

    const allowedValues = new Set(scopeOptions.map((o) => o.value));
    const resolvedScope =
      canSwitchScope && allowedValues.has(defaultScope) ? defaultScope : "self";
    setScope(resolvedScope);

    setSelectedTeamManager(
      defaultTeamManagerCode || defaultFilters.teamManagerCode || ""
    );
    setSelectedEmployee(
      defaultFilters.employeeCode || employeeCode || currentMaNhanSu || ""
    );

    const initParams = defaultParams || getDefaultReportParams();
    setParams(initParams);

    const hasDateFilter = Boolean(defaultFilters.fromDate || defaultFilters.toDate);
    if (hasDateFilter) {
      setFromDate(defaultFilters.fromDate || "");
      setToDate(defaultFilters.toDate || "");
      const keepPeriod =
        defaultPeriod && defaultPeriod !== "all" && defaultPeriod !== "custom"
          ? defaultPeriod
          : "custom";
      setPeriod(keepPeriod);
    } else if (defaultPeriod === "all") {
      setPeriod("all");
      setFromDate("");
      setToDate("");
    } else {
      const initPeriod =
        defaultPeriod && defaultPeriod !== "custom" ? defaultPeriod : "month";
      setPeriod(initPeriod);
      const range = computePeriodRange({ period: initPeriod, ...initParams });
      setFromDate(range.fromDate);
      setToDate(range.toDate);
    }

    setCaseCode(defaultFilters.caseCode || "");
    setActivity(defaultFilters.activity || "");
    setCustomerCode(defaultFilters.customerCode || "");
    setPartnerCode(defaultFilters.partnerCode || "");
    setOnlyMatterOnly(Boolean(onlyWithCaseCode));
  }, [
    open,
    canSwitchScope,
    scopeOptions,
    defaultScope,
    defaultTeamManagerCode,
    employeeCode,
    currentMaNhanSu,
    defaultPeriod,
    defaultParams,
    defaultFilters,
    onlyWithCaseCode,
  ]);

  // Lazy-load dropdown options khi modal mở
  useEffect(() => {
    if (!open) return;

    if (caseOptions.length === 0 && !fetchedRef.current.cases) {
      fetchedRef.current.cases = true;
      callAPI({ method: "post", endpoint: "/timesheet/case-options", data: { pageSize: 100 } })
        .then((res) => {
          const raw = res?.data || [];
          setLoadedCaseOptions(
            raw.map((item) => ({ value: item.caseCode, label: item.caseCode }))
          );
        })
        .catch(() => {});
    }

    if (activityOptions.length === 0 && !fetchedRef.current.activities) {
      fetchedRef.current.activities = true;
      callAPI({ method: "post", endpoint: "/timesheet/activity-options", data: { limit: 200 } })
        .then((res) => {
          const raw = res?.data || [];
          setLoadedActivityOptions(
            raw.map((item) => ({ value: item.activity, label: item.activity }))
          );
        })
        .catch(() => {});
    }

    if (showCustPartnerFields && customerOptions.length === 0 && !fetchedRef.current.customers) {
      fetchedRef.current.customers = true;
      callAPI({ method: "post", endpoint: "/customers/by-name", data: {} })
        .then((res) => {
          const raw = Array.isArray(res) ? res : res?.data || [];
          setLoadedCustomerOptions(
            raw.map((c) => ({
              value: c.tenKhachHang || c.maKhachHang,
              label: `${c.tenKhachHang || ""}${c.maKhachHang ? ` (${c.maKhachHang})` : ""}`,
            }))
          );
        })
        .catch(() => {});
    }

    if (showCustPartnerFields && partnerOptions.length === 0 && !fetchedRef.current.partners) {
      fetchedRef.current.partners = true;
      callAPI({ method: "post", endpoint: "/partner/all", data: {} })
        .then((res) => {
          const raw = Array.isArray(res) ? res : res?.data || [];
          setLoadedPartnerOptions(
            raw.map((p) => ({
              value: p.tenDoiTac || p.maDoiTac,
              label: `${p.tenDoiTac || ""}${p.maDoiTac ? ` (${p.maDoiTac})` : ""}`,
            }))
          );
        })
        .catch(() => {});
    }

    if (isAdmin && managerOptions.length === 0 && !fetchedRef.current.managers) {
      fetchedRef.current.managers = true;
      callAPI({ method: "post", endpoint: "/team/list", data: { pageSize: 100 } })
        .then((res) => {
          const list = (res?.teams || []).map((t) => ({
            value: t.managerCode,
            label: `${t.managerName} (${getStaffIdentifier({
              email: t.managerEmail,
              maNhanSu: t.managerCode,
            })})`,
          }));
          setLoadedManagerOptions(list);
        })
        .catch(() => {});
    }

    if (canSwitchScope && staffOptions.length === 0 && !fetchedRef.current.staffs) {
      fetchedRef.current.staffs = true;
      if (isAdmin) {
        callAPI({ method: "post", endpoint: "/staff/basiclist", data: {} })
          .then((res) => {
            const raw = Array.isArray(res) ? res : res?.data || [];
            setLoadedStaffOptions(
              raw.map((s) => ({
                value: s.maNhanSu,
                label: formatStaffSelectLabel(s),
              }))
            );
          })
          .catch(() => {});
      } else if (isManager) {
        callAPI({ method: "post", endpoint: "/staff/myteam", data: {} })
          .then((res) => {
            const raw = res?.members || res?.data || (Array.isArray(res) ? res : []);
            setLoadedStaffOptions(
              raw.map((s) => ({
                value: s.maNhanSu,
                label: formatStaffSelectLabel(s),
              }))
            );
          })
          .catch(() => {});
      }
    }
  }, [
    open,
    isAdmin,
    isManager,
    canSwitchScope,
    showCustPartnerFields,
    caseOptions.length,
    activityOptions.length,
    customerOptions.length,
    partnerOptions.length,
    managerOptions.length,
    staffOptions.length,
  ]);

  const now = dayjs();
  const yearOptions = Array.from({ length: 5 }, (_, i) => now.year() - 2 + i);

  const handlePeriodSelect = (nextPeriod) => {
    setPeriod(nextPeriod);
    if (nextPeriod === "all") {
      setFromDate("");
      setToDate("");
    } else if (nextPeriod !== "custom") {
      const range = computePeriodRange({ period: nextPeriod, ...params });
      setFromDate(range.fromDate);
      setToDate(range.toDate);
    }
  };

  const handleParamChange = (field, val) => {
    const nextParams = { ...params, [field]: Number(val) };
    setParams(nextParams);
    if (period !== "all" && period !== "custom") {
      const range = computePeriodRange({ period, ...nextParams });
      setFromDate(range.fromDate);
      setToDate(range.toDate);
    }
  };

  const handleExport = async () => {
    if (canSwitchScope && scope === "team" && isAdmin && !selectedTeamManager) {
      toast.warning("Vui lòng chọn Team cần xuất báo cáo.");
      return;
    }
    if (canSwitchScope && scope === "employee" && !selectedEmployee) {
      toast.warning("Vui lòng chọn nhân sự cần xuất báo cáo.");
      return;
    }

    setExporting(true);
    try {
      const payload = {
        caseCode: caseCode ? caseCode.trim() : undefined,
        activity: activity ? activity.trim() : undefined,
        onlyWithCaseCode: onlyMatterOnly ? true : undefined,
      };

      if (!onlyMatterOnly) {
        payload.status = "APPROVED";
      }

      if (customerCode && customerCode.trim()) {
        payload.customerCode = customerCode.trim();
        payload.customerName = customerCode.trim();
      }
      if (partnerCode && partnerCode.trim()) {
        payload.partnerCode = partnerCode.trim();
        payload.partnerName = partnerCode.trim();
      }

      if (!canSwitchScope || scope === "self") {
        payload.employeeCode = employeeCode || currentMaNhanSu || undefined;
      } else if (scope === "employee") {
        payload.employeeCode = selectedEmployee;
      } else if (scope === "team") {
        if (isAdmin && selectedTeamManager) {
          payload.teamManagerCode = selectedTeamManager;
        }
      }

      if (period !== "all" && period !== "custom") {
        payload.period = period;
        payload.year = params.year;
        if (period === "month" || period === "week") payload.month = params.month;
        if (period === "week") payload.week = params.week;
        if (period === "quarter") payload.quarter = params.quarter;
      }
      if (fromDate) payload.fromDate = fromDate;
      if (toDate) payload.toDate = toDate;

      const scopeTag = !canSwitchScope ? "self" : scope;
      const ok = await downloadTimesheetExcel({
        endpoint: "/timesheet/export-excel",
        payload,
        fallbackFileName: `Bao_cao_Timesheet_${scopeTag}_${period}.xlsx`,
      });
      if (ok) onClose?.();
    } finally {
      setExporting(false);
    }
  };

  return (
    <Modal
      title={
        <div className="flex items-center gap-2 text-base font-bold text-gray-800">
          <FileSpreadsheet size={18} className="text-emerald-600" />
          <span>{title}</span>
        </div>
      }
      open={open}
      onCancel={onClose}
      footer={[
        <button
          key="cancel"
          type="button"
          onClick={onClose}
          disabled={exporting}
          className="px-4 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-medium cursor-pointer"
        >
          Đóng
        </button>,
        <button
          key="export"
          type="button"
          onClick={handleExport}
          disabled={exporting}
          className="ml-2 px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
        >
          <FileSpreadsheet size={14} />
          <span>{exporting ? "Đang tạo file..." : "Xuất file Excel"}</span>
        </button>,
      ]}
      width={600}
    >
      <div className="py-2 space-y-3 text-xs">
        {canSwitchScope && (
          <div className="space-y-2 pb-2 border-b border-gray-100">
            <div>
              <label className="block font-semibold text-gray-700 mb-1.5">
                Phạm vi dữ liệu
              </label>
              <div className="flex flex-wrap gap-1.5">
                {scopeOptions.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setScope(opt.value)}
                    className={`px-3 py-1.5 rounded-lg font-semibold border transition cursor-pointer ${
                      scope === opt.value
                        ? "bg-[#009999] text-white border-[#009999]"
                        : "bg-white text-gray-600 border-gray-200 hover:border-[#009999]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {scope === "team" && isAdmin && (
              <div>
                <label className="block font-medium text-gray-700 mb-1">
                  Chọn Team
                </label>
                <Select
                  showSearch
                  allowClear
                  className="w-full"
                  placeholder="Tìm và chọn Team..."
                  value={selectedTeamManager || undefined}
                  onChange={(val) => setSelectedTeamManager(val || "")}
                  options={effectiveManagerOptions}
                  filterOption={(input, option) =>
                    (option?.label ?? "").toLowerCase().includes(input.toLowerCase())
                  }
                />
              </div>
            )}

            {scope === "employee" && (
              <div>
                <label className="block font-medium text-gray-700 mb-1">
                  Chọn Nhân sự
                </label>
                <Select
                  showSearch
                  allowClear
                  className="w-full"
                  placeholder="Tìm và chọn nhân sự..."
                  value={selectedEmployee || undefined}
                  onChange={(val) => setSelectedEmployee(val || "")}
                  options={effectiveStaffOptions}
                  filterOption={(input, option) =>
                    (option?.label ?? "").toLowerCase().includes(input.toLowerCase())
                  }
                />
              </div>
            )}
          </div>
        )}

        <div>
          <label className="block font-semibold text-gray-700 mb-1.5">Kỳ báo cáo</label>
          <div className="flex flex-wrap gap-1.5">
            {PERIOD_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => handlePeriodSelect(opt.value)}
                className={`px-3 py-1.5 rounded-lg font-semibold border transition cursor-pointer ${
                  period === opt.value
                    ? "bg-[#009999] text-white border-[#009999]"
                    : "bg-white text-gray-600 border-gray-200 hover:border-[#009999]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {period !== "all" && period !== "custom" && (
          <div className="flex flex-wrap gap-2">
            <select
              value={params.year}
              onChange={(e) => handleParamChange("year", e.target.value)}
              className="border border-gray-200 rounded-lg px-2.5 py-1.5 bg-white text-gray-700"
            >
              {yearOptions.map((y) => (
                <option key={y} value={y}>
                  Năm {y}
                </option>
              ))}
            </select>
            {period === "quarter" && (
              <select
                value={params.quarter}
                onChange={(e) => handleParamChange("quarter", e.target.value)}
                className="border border-gray-200 rounded-lg px-2.5 py-1.5 bg-white text-gray-700"
              >
                {[1, 2, 3, 4].map((q) => (
                  <option key={q} value={q}>
                    Quý {q}
                  </option>
                ))}
              </select>
            )}
            {(period === "month" || period === "week") && (
              <select
                value={params.month}
                onChange={(e) => handleParamChange("month", e.target.value)}
                className="border border-gray-200 rounded-lg px-2.5 py-1.5 bg-white text-gray-700"
              >
                {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                  <option key={m} value={m}>
                    Tháng {m}
                  </option>
                ))}
              </select>
            )}
            {period === "week" && (
              <select
                value={params.week}
                onChange={(e) => handleParamChange("week", e.target.value)}
                className="border border-gray-200 rounded-lg px-2.5 py-1.5 bg-white text-gray-700"
              >
                {[1, 2, 3, 4, 5].map((w) => (
                  <option key={w} value={w}>
                    Tuần {w}
                  </option>
                ))}
              </select>
            )}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block font-medium text-gray-700 mb-1">Từ ngày</label>
            <DatePicker
              className="w-full"
              format="DD/MM/YYYY"
              value={fromDate ? dayjs(fromDate) : null}
              onChange={(d) => {
                setPeriod("custom");
                setFromDate(d?.format("YYYY-MM-DD") || "");
              }}
            />
          </div>
          <div>
            <label className="block font-medium text-gray-700 mb-1">Đến ngày</label>
            <DatePicker
              className="w-full"
              format="DD/MM/YYYY"
              value={toDate ? dayjs(toDate) : null}
              onChange={(d) => {
                setPeriod("custom");
                setToDate(d?.format("YYYY-MM-DD") || "");
              }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-medium text-gray-700 mb-1">
              Matter (Mã hồ sơ)
            </label>
            <SearchCreatableSelect
              value={caseCode}
              onChange={setCaseCode}
              options={effectiveCaseOptions}
              placeholder="Tất cả Matter..."
            />
          </div>
          <div>
            <label className="block font-medium text-gray-700 mb-1">Loại việc</label>
            <SearchCreatableSelect
              value={activity}
              onChange={setActivity}
              options={effectiveActivityOptions}
              placeholder="Tất cả loại việc..."
            />
          </div>
        </div>

        {showCustPartnerFields && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-gray-700 mb-1">Khách hàng</label>
              <SearchCreatableSelect
                value={customerCode}
                onChange={setCustomerCode}
                options={effectiveCustomerOptions}
                placeholder="Tất cả khách hàng..."
              />
            </div>
            <div>
              <label className="block font-medium text-gray-700 mb-1">Đối tác</label>
              <SearchCreatableSelect
                value={partnerCode}
                onChange={setPartnerCode}
                options={effectivePartnerOptions}
                placeholder="Tất cả đối tác..."
              />
            </div>
          </div>
        )}

        <label className="inline-flex items-center gap-2 text-gray-700 cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={onlyMatterOnly}
            onChange={(e) => setOnlyMatterOnly(e.target.checked)}
            className="rounded border-gray-300 text-[#009999] focus:ring-[#009999]"
          />
          <span>Chỉ xuất các việc có gắn Matter (Mã hồ sơ)</span>
        </label>
      </div>
    </Modal>
  );
}
