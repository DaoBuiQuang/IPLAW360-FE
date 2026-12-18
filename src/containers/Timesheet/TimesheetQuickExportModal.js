import React, { useEffect, useState } from "react";
import { Modal, DatePicker } from "antd";
import dayjs from "dayjs";
import { FileSpreadsheet } from "lucide-react";
import SearchCreatableSelect from "../../components/commom/SearchCreatableSelect";
import {
  computePeriodRange,
  downloadTimesheetExcel,
} from "../../utils/timesheetExportHelper";
import { getDefaultReportParams } from "./TimesheetReportToolbar";

const PERIOD_OPTIONS = [
  { value: "week", label: "Theo tuần" },
  { value: "month", label: "Theo tháng" },
  { value: "quarter", label: "Theo quý" },
  { value: "year", label: "Theo năm" },
  { value: "custom", label: "Chọn ngày" },
];

/**
 * Modal xuất báo cáo Excel nhanh từ trang MYTIME (dùng được ở cả tab Calendar & Task).
 */
export default function TimesheetQuickExportModal({
  open,
  onClose,
  employeeCode,
  caseOptions = [],
  activityOptions = [],
  defaultPeriod = "month",
  defaultParams,
  defaultFilters = {},
}) {
  const [period, setPeriod] = useState(defaultPeriod || "month");
  const [params, setParams] = useState(defaultParams || getDefaultReportParams());
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [caseCode, setCaseCode] = useState("");
  const [activity, setActivity] = useState("");
  const [isBillable, setIsBillable] = useState("ALL");
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    if (!open) return;
    const initPeriod =
      defaultPeriod && defaultPeriod !== "all" ? defaultPeriod : "month";
    const initParams = defaultParams || getDefaultReportParams();
    setPeriod(initPeriod);
    setParams(initParams);
    if (defaultFilters.fromDate || defaultFilters.toDate) {
      setFromDate(defaultFilters.fromDate || "");
      setToDate(defaultFilters.toDate || "");
      if (initPeriod === "custom") setPeriod("custom");
    } else {
      const range = computePeriodRange({ period: initPeriod, ...initParams });
      setFromDate(range.fromDate);
      setToDate(range.toDate);
    }
    setCaseCode(defaultFilters.caseCode || "");
    setActivity(defaultFilters.activity || "");
    setIsBillable("ALL");
  }, [open, defaultPeriod, defaultParams, defaultFilters]);

  const now = dayjs();
  const yearOptions = Array.from({ length: 5 }, (_, i) => now.year() - 2 + i);

  const handlePeriodSelect = (nextPeriod) => {
    setPeriod(nextPeriod);
    if (nextPeriod !== "custom") {
      const range = computePeriodRange({ period: nextPeriod, ...params });
      setFromDate(range.fromDate);
      setToDate(range.toDate);
    }
  };

  const handleParamChange = (field, val) => {
    const nextParams = { ...params, [field]: Number(val) };
    setParams(nextParams);
    if (period !== "custom") {
      const range = computePeriodRange({ period, ...nextParams });
      setFromDate(range.fromDate);
      setToDate(range.toDate);
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const payload = {
        employeeCode: employeeCode || undefined,
        status: "APPROVED",
        caseCode: caseCode ? caseCode.trim() : undefined,
        activity: activity ? activity.trim() : undefined,
        isBillable,
      };
      if (period !== "custom") {
        payload.period = period;
        payload.year = params.year;
        if (period === "month" || period === "week") payload.month = params.month;
        if (period === "week") payload.week = params.week;
        if (period === "quarter") payload.quarter = params.quarter;
      }
      if (fromDate) payload.fromDate = fromDate;
      if (toDate) payload.toDate = toDate;

      const ok = await downloadTimesheetExcel({
        endpoint: "/timesheet/export-excel",
        payload,
        fallbackFileName: `Bao_cao_Timesheet_${period}.xlsx`,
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
          <span>Xuất báo cáo Excel Timesheet</span>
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
      width={560}
    >
      <div className="py-2 space-y-3 text-xs">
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

        {period !== "custom" && (
          <div className="flex flex-wrap gap-2">
            <select
              value={params.year}
              onChange={(e) => handleParamChange("year", e.target.value)}
              className="border border-gray-200 rounded-lg px-2.5 py-1.5 bg-white text-gray-700"
            >
              {yearOptions.map((y) => (
                <option key={y} value={y}>Năm {y}</option>
              ))}
            </select>
            {period === "quarter" && (
              <select
                value={params.quarter}
                onChange={(e) => handleParamChange("quarter", e.target.value)}
                className="border border-gray-200 rounded-lg px-2.5 py-1.5 bg-white text-gray-700"
              >
                {[1, 2, 3, 4].map((q) => (
                  <option key={q} value={q}>Quý {q}</option>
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
                  <option key={m} value={m}>Tháng {m}</option>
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
                  <option key={w} value={w}>Tuần {w}</option>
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
            <label className="block font-medium text-gray-700 mb-1">Matter (Mã hồ sơ)</label>
            <SearchCreatableSelect
              value={caseCode}
              onChange={setCaseCode}
              options={caseOptions}
              placeholder="Tất cả Matter..."
            />
          </div>
          <div>
            <label className="block font-medium text-gray-700 mb-1">Loại việc</label>
            <SearchCreatableSelect
              value={activity}
              onChange={setActivity}
              options={activityOptions}
              placeholder="Tất cả loại việc..."
            />
          </div>
        </div>

        <div>
          <label className="block font-medium text-gray-700 mb-1">Phân loại tính phí</label>
          <select
            value={isBillable}
            onChange={(e) => setIsBillable(e.target.value)}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 bg-white text-gray-700"
          >
            <option value="ALL">Tất cả (Có tính phí &amp; Không tính phí)</option>
            <option value="true">Chỉ công việc có tính phí</option>
            <option value="false">Chỉ công việc không tính phí / nội bộ</option>
          </select>
        </div>
      </div>
    </Modal>
  );
}
