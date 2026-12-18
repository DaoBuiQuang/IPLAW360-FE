export const TIMESHEET_STAFF_ROLE = "timesheet_staff";
export const TIMESHEET_STAFF_LABEL = "Nhân viên chỉ dùng Timesheet";
export const TIMESHEET_HOME = "/timesheet/mytime";
export const TRAINEE_ROLE = "trainee";

const normalizeRole = (role) => String(role || "").trim().toLowerCase();

const normalizeDeptText = (text) =>
  String(text || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");

export const isTimesheetOnlyRole = (role) => normalizeRole(role) === TIMESHEET_STAFF_ROLE;
export const isTraineeRole = (role) => normalizeRole(role) === TRAINEE_ROLE;
export const isAdminRole = (role) => ["admin", "ceo"].includes(normalizeRole(role));
export const canDirectModifyBusiness = (role) => ["admin", "staff"].includes(normalizeRole(role));
export const isAccountingDepartment = (phongBan) => {
  const clean = normalizeDeptText(phongBan);
  if (!clean) return false;
  return clean.includes("ke toan") || clean.includes("accounting");
};
export const canAccessBillingAudit = (role, phongBan) => {
  const r = normalizeRole(role);
  return ["admin", "ceo", "manager", "accountant"].includes(r) || isAccountingDepartment(phongBan);
};
export const isTimesheetPath = (pathname) => {
  const p = String(pathname || "").toLowerCase();
  return p.startsWith("/timesheet") || p.startsWith("/dscongviec");
};
