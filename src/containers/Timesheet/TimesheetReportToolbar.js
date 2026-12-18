import React from "react";
import dayjs from "dayjs";
import { FileSpreadsheet, CalendarRange } from "lucide-react";
import { computePeriodRange } from "../../utils/timesheetExportHelper";

const PERIOD_BUTTONS = [
  { value: "all", label: "Tất cả" },
  { value: "week", label: "Tuần" },
  { value: "month", label: "Tháng" },
  { value: "quarter", label: "Quý" },
  { value: "year", label: "Năm" },
];

export const getDefaultReportParams = () => {
  const now = dayjs();
  const month = now.month() + 1;
  return {
    year: now.year(),
    month,
    week: Math.ceil(now.date() / 7),
    quarter: Math.ceil(month / 3),
  };
};

/**
 * Thanh chọn kỳ báo cáo nhanh (Tuần / Tháng / Quý / Năm) + nút Xuất Excel dùng chung.
 */
export default function TimesheetReportToolbar({
  period = "all",
  params,
  onPeriodChange,
  onExport,
  exporting = false,
  exportLabel = "Xuất Excel",
  extraRight = null,
}) {
  const currentNow = dayjs();
  const safeParams = params || getDefaultReportParams();
  const yearOptions = Array.from({ length: 5 }, (_, i) => currentNow.year() - 2 + i);
  const monthOptions = Array.from({ length: 12 }, (_, i) => i + 1);
  const weekOptions = [1, 2, 3, 4, 5];
  const quarterOptions = [1, 2, 3, 4];

  const handleSelectPeriod = (nextPeriod) => {
    const baseParams =
      nextPeriod === "all"
        ? safeParams
        : getDefaultReportParams();
    const mergedParams =
      nextPeriod === "all"
        ? safeParams
        : {
            year: safeParams.year || baseParams.year,
            month: safeParams.month || baseParams.month,
            week: safeParams.week || baseParams.week,
            quarter: safeParams.quarter || baseParams.quarter,
          };
    const range = computePeriodRange({ period: nextPeriod, ...mergedParams });
    onPeriodChange?.(nextPeriod, mergedParams, range);
  };

  const handleParamChange = (field, val) => {
    const nextParams = { ...safeParams, [field]: Number(val) };
    const range = computePeriodRange({ period, ...nextParams });
    onPeriodChange?.(period, nextParams, range);
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-gray-100">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-gray-600 mr-1">
          <CalendarRange size={14} className="text-[#009999]" />
          Kỳ báo cáo:
        </span>

        <div className="inline-flex flex-wrap bg-gray-100 p-0.5 rounded-lg gap-0.5">
          {PERIOD_BUTTONS.map((btn) => (
            <button
              key={btn.value}
              type="button"
              onClick={() => handleSelectPeriod(btn.value)}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                period === btn.value
                  ? "bg-[#009999] text-white shadow-2xs"
                  : "text-gray-600 hover:text-[#009999] hover:bg-white/70"
              }`}
            >
              {btn.label}
            </button>
          ))}
          {period === "custom" && (
            <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-amber-100 text-amber-800">
              Tùy chọn
            </span>
          )}
        </div>

        {period !== "all" && period !== "custom" && (
          <div className="flex flex-wrap items-center gap-1.5">
            <select
              value={safeParams.year}
              onChange={(e) => handleParamChange("year", e.target.value)}
              className="border border-gray-200 rounded-md px-2 py-1 text-xs bg-white text-gray-700 cursor-pointer focus:outline-none focus:border-[#009999]"
            >
              {yearOptions.map((y) => (
                <option key={y} value={y}>
                  Năm {y}
                </option>
              ))}
            </select>

            {period === "quarter" && (
              <select
                value={safeParams.quarter}
                onChange={(e) => handleParamChange("quarter", e.target.value)}
                className="border border-gray-200 rounded-md px-2 py-1 text-xs bg-white text-gray-700 cursor-pointer focus:outline-none focus:border-[#009999]"
              >
                {quarterOptions.map((q) => (
                  <option key={q} value={q}>
                    Quý {q}
                  </option>
                ))}
              </select>
            )}

            {(period === "month" || period === "week") && (
              <select
                value={safeParams.month}
                onChange={(e) => handleParamChange("month", e.target.value)}
                className="border border-gray-200 rounded-md px-2 py-1 text-xs bg-white text-gray-700 cursor-pointer focus:outline-none focus:border-[#009999]"
              >
                {monthOptions.map((m) => (
                  <option key={m} value={m}>
                    Tháng {m}
                  </option>
                ))}
              </select>
            )}

            {period === "week" && (
              <select
                value={safeParams.week}
                onChange={(e) => handleParamChange("week", e.target.value)}
                className="border border-gray-200 rounded-md px-2 py-1 text-xs bg-white text-gray-700 cursor-pointer focus:outline-none focus:border-[#009999]"
              >
                {weekOptions.map((w) => (
                  <option key={w} value={w}>
                    Tuần {w}
                  </option>
                ))}
              </select>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        {extraRight}
        {onExport && (
          <button
            type="button"
            onClick={onExport}
            disabled={exporting}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold shadow-xs transition cursor-pointer whitespace-nowrap ${
              exporting
                ? "bg-emerald-400 text-white cursor-not-allowed"
                : "bg-emerald-600 hover:bg-emerald-700 text-white"
            }`}
          >
            <FileSpreadsheet size={15} />
            <span>{exporting ? "Đang xuất..." : exportLabel}</span>
          </button>
        )}
      </div>
    </div>
  );
}
