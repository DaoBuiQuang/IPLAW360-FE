import axios from "axios";
import callAPI from "../../utils/api";
import { getApiBaseUrl } from "../../utils/fileUrlHelper";
import { setAutoFillSettings } from "../../features/uiSlice";

export async function fetchAutoFillSettings(dispatch) {
  try {
    const token = localStorage.getItem("token");
    const response = await axios.get(`${getApiBaseUrl()}/autofill/settings`, {
      timeout: 15000,
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    const res = response?.data;
    const data = res?.data && typeof res.data === "object" ? res.data : res;
    const next = {
      requireApproval: Boolean(data?.requireApproval),
      pendingApprovalCount: Number(data?.pendingApprovalCount || 0),
      pendingSystemApprovalCount: Number(data?.pendingSystemApprovalCount || 0),
      updatedAt: data?.updatedAt || null,
      updatedBy: data?.updatedBy || null,
      loaded: true,
      supported: true,
    };
    dispatch(setAutoFillSettings(next));
    return next;
  } catch (err) {
    if (err?.response?.status === 404) {
      const fallback = {
        requireApproval: true,
        pendingApprovalCount: 0,
        pendingSystemApprovalCount: 0,
        loaded: true,
        supported: false,
      };
      dispatch(setAutoFillSettings(fallback));
      return fallback;
    }
    dispatch(setAutoFillSettings({ loaded: true }));
    return null;
  }
}

export async function updateAutoFillSettings(dispatch, requireApproval) {
  const res = await callAPI({
    method: "put",
    endpoint: "/autofill/settings",
    data: { requireApproval: Boolean(requireApproval) },
  });
  const data = res?.data && typeof res.data === "object" ? res.data : res;
  dispatch(
    setAutoFillSettings({
      requireApproval: Boolean(data?.requireApproval ?? requireApproval),
      pendingApprovalCount: Number(data?.pendingApprovalCount || 0),
      pendingSystemApprovalCount: Number(data?.pendingSystemApprovalCount || 0),
      updatedAt: data?.updatedAt || new Date().toISOString(),
      updatedBy: data?.updatedBy || null,
      loaded: true,
      supported: true,
    })
  );
  return res;
}
