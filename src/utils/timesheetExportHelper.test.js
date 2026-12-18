jest.mock("axios", () => ({
  __esModule: true,
  default: { post: jest.fn() },
}));
jest.mock("file-saver", () => ({ saveAs: jest.fn() }));
jest.mock("react-toastify", () => ({
  toast: { success: jest.fn(), info: jest.fn(), error: jest.fn() },
}));

import { computePeriodRange } from "./timesheetExportHelper";
import { isAccountingDepartment, canAccessBillingAudit } from "../features/accountRoles";

describe("computePeriodRange", () => {
  test("returns empty range for all and custom", () => {
    expect(computePeriodRange({ period: "all", year: 2026 })).toEqual({ fromDate: "", toDate: "" });
    expect(computePeriodRange({ period: "custom", year: 2026 })).toEqual({ fromDate: "", toDate: "" });
  });

  test("computes month range accurately including leap year", () => {
    expect(computePeriodRange({ period: "month", year: 2024, month: 2 })).toEqual({
      fromDate: "2024-02-01",
      toDate: "2024-02-29",
    });
    expect(computePeriodRange({ period: "month", year: 2026, month: 12 })).toEqual({
      fromDate: "2026-12-01",
      toDate: "2026-12-31",
    });
  });

  test("computes quarter and year ranges accurately", () => {
    expect(computePeriodRange({ period: "quarter", year: 2026, quarter: 1 })).toEqual({
      fromDate: "2026-01-01",
      toDate: "2026-03-31",
    });
    expect(computePeriodRange({ period: "quarter", year: 2026, quarter: 4 })).toEqual({
      fromDate: "2026-10-01",
      toDate: "2026-12-31",
    });
    expect(computePeriodRange({ period: "year", year: 2026 })).toEqual({
      fromDate: "2026-01-01",
      toDate: "2026-12-31",
    });
  });

  test("computes week range clamped within month boundaries", () => {
    // Dec 2026 starts on Tuesday (Dec 1 = Tue -> week 1 Mon Nov 30 clamped to Dec 1 .. Sun Dec 6)
    expect(computePeriodRange({ period: "week", year: 2026, month: 12, week: 1 })).toEqual({
      fromDate: "2026-12-01",
      toDate: "2026-12-06",
    });
    // Week 5 of Dec 2026 (Mon Dec 28 .. Thu Dec 31)
    expect(computePeriodRange({ period: "week", year: 2026, month: 12, week: 5 })).toEqual({
      fromDate: "2026-12-28",
      toDate: "2026-12-31",
    });
  });
});

describe("isAccountingDepartment & canAccessBillingAudit", () => {
  test("recognizes accounting departments in Vietnamese and English", () => {
    expect(isAccountingDepartment("Hành chính - Kế toán")).toBe(true);
    expect(isAccountingDepartment("Kế toán")).toBe(true);
    expect(isAccountingDepartment("Ke toan")).toBe(true);
    expect(isAccountingDepartment("Accounting")).toBe(true);
    expect(isAccountingDepartment("CNTT")).toBe(false);
    expect(isAccountingDepartment("")).toBe(false);
    expect(isAccountingDepartment(null)).toBe(false);
  });

  test("grants billing audit access to admin, ceo, manager, and accounting staff", () => {
    expect(canAccessBillingAudit("admin", "")).toBe(true);
    expect(canAccessBillingAudit("ceo", null)).toBe(true);
    expect(canAccessBillingAudit("manager", "Nhãn hiệu")).toBe(true);
    expect(canAccessBillingAudit("staff", "Hành chính - Kế toán")).toBe(true);
    expect(canAccessBillingAudit("timesheet_staff", "Hành chính - Kế toán")).toBe(true);
    expect(canAccessBillingAudit("staff", "CNTT")).toBe(false);
    expect(canAccessBillingAudit("timesheet_staff", "Chuyên môn")).toBe(false);
  });
});
