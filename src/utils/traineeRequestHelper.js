import { store } from "../app/store";
import callAPI from "./api";
import { isTraineeRole, isTimesheetPath } from "../features/accountRoles";

const EXPORT_CACHE_PREFIX = "trainee_pending_export_";

export const getCurrentAuthRole = () => store.getState()?.auth?.role || "";

export const isTraineeRestrictedHere = (pathname) => {
  const role = getCurrentAuthRole();
  const path = pathname ?? (typeof window !== "undefined" ? window.location.pathname : "");
  return isTraineeRole(role) && !isTimesheetPath(path);
};

export const openTraineeRequestModal = ({
  actionType,
  moduleName,
  targetId = null,
  targetLabel = "",
  requestPayload = {},
  clientExportCache = null,
  onSubmitted = null,
}) => {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent("trainee:open-request", {
      detail: {
        actionType,
        moduleName: moduleName || window.location.pathname || "GENERAL",
        targetId,
        targetLabel,
        requestPayload,
        clientExportCache,
        onSubmitted,
      },
    })
  );
};

export const notifyTraineeRequestsUpdated = () => {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event("trainee:requests-updated"));
};

export const savePendingExportCache = (requestId, payload) => {
  if (!requestId || !payload) return;
  try {
    const serialized = JSON.stringify(payload);
    // Giới hạn ~1.5MB để tránh đầy localStorage
    if (serialized.length <= 1_500_000) {
      localStorage.setItem(`${EXPORT_CACHE_PREFIX}${requestId}`, serialized);
    }
  } catch (e) {
    console.warn("Không thể lưu cache xuất file tạm:", e);
  }
};

export const getPendingExportCache = (requestId) => {
  if (!requestId) return null;
  try {
    const raw = localStorage.getItem(`${EXPORT_CACHE_PREFIX}${requestId}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const removePendingExportCache = (requestId) => {
  if (!requestId) return;
  try {
    localStorage.removeItem(`${EXPORT_CACHE_PREFIX}${requestId}`);
  } catch {
    // ignore
  }
};

/**
 * Kiểm tra xem thực tập sinh đã có yêu cầu EXPORT được Admin duyệt (còn hạn) cho module/fileName này chưa.
 * Nếu có: gọi API consume-export để xác thực & tiêu thụ quyền xuất 1 lần.
 */
export const tryConsumeApprovedExport = async ({ moduleName, targetLabel }) => {
  try {
    const res = await callAPI({
      method: "post",
      endpoint: "/trainee-requests/my-list",
      data: { status: "APPROVED", actionType: "EXPORT", pageIndex: 1, pageSize: 50 },
    });
    const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
    const now = Date.now();
    const matched = list.find((item) => {
      if (item.status !== "APPROVED" || item.actionType !== "EXPORT") return false;
      if (item.expiresAt && new Date(item.expiresAt).getTime() < now) return false;
      const sameLabel =
        targetLabel &&
        String(item.targetLabel || "").trim().toLowerCase() === String(targetLabel).trim().toLowerCase();
      const sameModule =
        moduleName &&
        String(item.moduleName || "").trim().toLowerCase() === String(moduleName).trim().toLowerCase();
      return sameLabel || sameModule;
    });

    if (!matched) return { allowed: false };

    const consumeRes = await callAPI({
      method: "post",
      endpoint: "/trainee-requests/consume-export",
      data: { id: matched.id },
    });
    if (consumeRes?.allowed !== false) {
      removePendingExportCache(matched.id);
      notifyTraineeRequestsUpdated();
      return { allowed: true, requestId: matched.id };
    }
    return { allowed: false };
  } catch {
    return { allowed: false };
  }
};
