export const TIMESHEET_STAFF_ROLE = "timesheet_staff";
export const TIMESHEET_STAFF_LABEL = "Nhân viên chỉ dùng Timesheet";
export const TIMESHEET_HOME = "/timesheet/mytime";
export const TRAINEE_ROLE = "trainee";

const normalizeRole = (role) => String(role || "").trim().toLowerCase();

export const isTimesheetOnlyRole = (role) => normalizeRole(role) === TIMESHEET_STAFF_ROLE;
export const isTraineeRole = (role) => normalizeRole(role) === TRAINEE_ROLE;
export const isAdminRole = (role) => ["admin", "ceo"].includes(normalizeRole(role));
export const canDirectModifyBusiness = (role) => ["admin", "staff"].includes(normalizeRole(role));
export const isTimesheetPath = (pathname) => {
  const p = String(pathname || "").toLowerCase();
  return p.startsWith("/timesheet") || p.startsWith("/dscongviec");
};
