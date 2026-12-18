import axios from "axios";
import { saveAs } from "file-saver";
import { toast } from "react-toastify";

const pad2 = (n) => String(n).padStart(2, "0");

const formatLocalYmd = (dateObj) => {
  const y = dateObj.getFullYear();
  const m = pad2(dateObj.getMonth() + 1);
  const d = pad2(dateObj.getDate());
  return `${y}-${m}-${d}`;
};

/**
 * Tính khoảng ngày (YYYY-MM-DD) theo kỳ Tuần / Tháng / Quý / Năm khớp với Backend.
 * @param {Object} params
 * @param {"all"|"custom"|"week"|"month"|"quarter"|"year"} params.period
 * @param {number} [params.year]
 * @param {number} [params.month] 1-12
 * @param {number} [params.week] 1-5
 * @param {number} [params.quarter] 1-4
 * @returns {{ fromDate: string, toDate: string }}
 */
export const computePeriodRange = ({ period, year, month, week, quarter } = {}) => {
  if (!period || period === "all" || period === "custom") {
    return { fromDate: "", toDate: "" };
  }

  const now = new Date();
  const y = Number(year) || now.getFullYear();
  const mZeroBased = (Number(month) || now.getMonth() + 1) - 1;
  let fromDate;
  let toDate;

  if (period === "week") {
    const w = Number(week) || 1;
    const firstDay = new Date(y, mZeroBased, 1);
    const dayOfWeek = firstDay.getDay() || 7; // Mon = 1 .. Sun = 7
    const startOffset = (w - 1) * 7 - (dayOfWeek - 1);
    const startDate = new Date(y, mZeroBased, 1 + startOffset);
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 6);

    const monthStart = new Date(y, mZeroBased, 1);
    const monthEnd = new Date(y, mZeroBased + 1, 0);
    fromDate = startDate < monthStart ? monthStart : startDate;
    toDate = endDate > monthEnd ? monthEnd : endDate;
  } else if (period === "month") {
    fromDate = new Date(y, mZeroBased, 1);
    toDate = new Date(y, mZeroBased + 1, 0);
  } else if (period === "quarter") {
    const q = Number(quarter) || Math.floor(now.getMonth() / 3) + 1;
    const startMonth = (q - 1) * 3;
    fromDate = new Date(y, startMonth, 1);
    toDate = new Date(y, startMonth + 3, 0);
  } else if (period === "year") {
    fromDate = new Date(y, 0, 1);
    toDate = new Date(y, 11, 31);
  } else {
    return { fromDate: "", toDate: "" };
  }

  return {
    fromDate: formatLocalYmd(fromDate),
    toDate: formatLocalYmd(toDate),
  };
};

const extractFilenameFromDisposition = (disposition, fallbackFileName) => {
  if (!disposition || typeof disposition !== "string") return fallbackFileName;

  const utf8Match = disposition.match(/filename\*=UTF-8''([^;\n]+)/i);
  if (utf8Match?.[1]) {
    try {
      return decodeURIComponent(utf8Match[1].trim().replace(/^["']|["']$/g, ""));
    } catch {
      // ignore decode error
    }
  }

  const asciiMatch = disposition.match(/filename="?([^";\n]+)"?/i);
  if (asciiMatch?.[1]) {
    return asciiMatch[1].trim();
  }

  return fallbackFileName;
};

const readBlobErrorMessage = async (blob) => {
  if (!(blob instanceof Blob)) return "";
  try {
    const text = await blob.text();
    const parsed = JSON.parse(text);
    return parsed?.message || "";
  } catch {
    return "";
  }
};

/**
 * Gọi API xuất file Excel (responseType: blob) với Bearer token và tải xuống qua file-saver.
 */
export const downloadTimesheetExcel = async ({
  endpoint,
  payload = {},
  fallbackFileName = "Bao_cao_Timesheet.xlsx",
}) => {
  const token = localStorage.getItem("token");
  try {
    const response = await axios.post(
      `${process.env.REACT_APP_API_URL}${endpoint}`,
      payload,
      {
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        responseType: "blob",
      }
    );

    const disposition =
      response.headers?.["content-disposition"] ||
      response.headers?.["Content-Disposition"];
    const fileName = extractFilenameFromDisposition(disposition, fallbackFileName);

    const blob = new Blob([response.data], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    saveAs(blob, fileName);
    toast.success("Xuất báo cáo Excel thành công!", {
      position: "top-right",
      autoClose: 2500,
    });
    return true;
  } catch (error) {
    const status = error?.response?.status;
    let message =
      (await readBlobErrorMessage(error?.response?.data)) ||
      error?.response?.data?.message ||
      error?.message ||
      "";

    if (status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/login";
      return false;
    }

    if (status === 404) {
      toast.info(message || "Không có dữ liệu phù hợp để xuất báo cáo", {
        position: "top-right",
        autoClose: 3500,
      });
      return false;
    }

    toast.error(`🚨 ${message || "Không thể xuất báo cáo Excel"}`, {
      position: "top-right",
      autoClose: 3500,
    });
    return false;
  }
};
