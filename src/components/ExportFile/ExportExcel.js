import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import {
  isTraineeRestrictedHere,
  openTraineeRequestModal,
  tryConsumeApprovedExport,
} from "../../utils/traineeRequestHelper";

/**
 * Thực thi xuất file Excel trực tiếp (không kiểm tra phân quyền thực tập sinh)
 */
export const exportToExcelDirect = (data, columns, fileName = "ExportedData") => {
  const mappedData = (data || []).map((item, index) => {
    const row = { STT: index + 1 };
    (columns || []).forEach((col) => {
      row[col.label] = item[col.key];
    });
    return row;
  });

  const worksheet = XLSX.utils.json_to_sheet(mappedData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");

  const excelBuffer = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array",
  });

  const blob = new Blob([excelBuffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });

  saveAs(blob, `${fileName}.xlsx`);
};

/**
 * Xuất file Excel tổng quát
 * - Nếu là thực tập sinh (trainee) ngoài module Timesheet:
 *   Kiểm tra xem đã có yêu cầu EXPORT được Admin duyệt chưa; nếu chưa -> mở modal gửi yêu cầu lên Admin.
 */
export const exportToExcel = async (data, columns, fileName = "ExportedData") => {
  if (isTraineeRestrictedHere()) {
    const pathname = typeof window !== "undefined" ? window.location.pathname : "";
    const targetLabel = `${fileName}.xlsx`;
    const check = await tryConsumeApprovedExport({
      moduleName: pathname,
      targetLabel,
    });
    if (!check.allowed) {
      openTraineeRequestModal({
        actionType: "EXPORT",
        moduleName: pathname || "EXCEL_EXPORT",
        targetLabel,
        requestPayload: {
          exportKind: "CLIENT_EXCEL",
          fileName,
          rowCount: Array.isArray(data) ? data.length : 0,
          path: pathname,
        },
        clientExportCache: { data, columns, fileName },
      });
      return;
    }
  }

  exportToExcelDirect(data, columns, fileName);
};
