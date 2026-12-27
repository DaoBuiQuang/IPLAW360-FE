import axios from "axios";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
    isTraineeRestrictedHere,
    openTraineeRequestModal,
} from "./traineeRequestHelper";
const api = axios.create({
    baseURL: process.env.REACT_APP_API_URL,
    headers: {
        "Content-Type": "application/json",
    },
});

api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401 ) {
            localStorage.removeItem("token");
            window.location.href = "/login";
        }
        return Promise.reject(error);
    }
);

/**
 * Gọi API linh hoạt
 * @param {string} method - Phương thức HTTP ('get', 'post', 'put', 'delete')
 * @param {string} endpoint - Đường dẫn API (ví dụ: '/users')
 * @param {Object} data - Dữ liệu gửi đi (dành cho post, put)
 * @param {Object} params - Tham số query (dành cho get, delete)
 * @returns {Promise} - Trả về kết quả API
 */
const isTimesheetApiEndpoint = (endpoint) => {
    const ep = String(endpoint || "").toLowerCase();
    return (
        ep.startsWith("/timesheet") ||
        ep.startsWith("timesheet") ||
        ep.startsWith("/ds-cong-viec") ||
        ep.startsWith("ds-cong-viec") ||
        ep.startsWith("/trainee-requests")
    );
};

const isDeleteApiCall = (method, endpoint) => {
    const m = String(method || "").toLowerCase();
    const ep = String(endpoint || "").toLowerCase();
    if (m === "delete") return true;
    return /\/delete(\/|$|\?)/.test(ep);
};

const callAPI = async ({
    method = "post",
    endpoint,
    data = null,
    params = null,
    signal = undefined,
    timeout = undefined,
    silent = false,
    silentStatusCodes = [],
}) => {
    // Chặn & chuyển sang luồng gửi yêu cầu lên Admin nếu tài khoản Thực tập sinh gọi API xóa ngoài Timesheet
    if (
        isTraineeRestrictedHere() &&
        !isTimesheetApiEndpoint(endpoint) &&
        isDeleteApiCall(method, endpoint)
    ) {
        const targetId =
            data?.id ??
            data?.maDonDangKy ??
            data?.maKhachHang ??
            data?.maDoiTac ??
            data?.maNhanHieu ??
            data?.maQuocGia ??
            data?.maHoSoVuViec ??
            null;
        openTraineeRequestModal({
            actionType: "DELETE",
            moduleName: window.location.pathname || endpoint,
            targetId: targetId !== null ? String(targetId) : null,
            targetLabel: targetId ? `${endpoint} (${targetId})` : endpoint,
            requestPayload: {
                endpoint,
                method: String(method || "post").toLowerCase(),
                body: data || {},
            },
        });
        return { traineeRequestPrompted: true };
    }

    const maNhanSu = localStorage.getItem("maNhanSu");
    try {
        const response = await api({
            method,
            url: endpoint,
            data: { ...data, maNhanSuCapNhap: maNhanSu, },
            params,
            ...(signal ? { signal } : {}),
            ...(timeout ? { timeout } : {}),
        });
        if (
            method.toLowerCase() === "post" &&
            endpoint.toLowerCase().endsWith("/delete") &&
            response.data?.message
        ) {
            toast.success(`${response.data.message}`, { position: "top-right", autoClose: 3000 });
        }
        return response.data;
    } catch (error) {
        if (
            axios.isCancel(error) ||
            error?.code === "ERR_CANCELED" ||
            error?.name === "CanceledError"
        ) {
            const cancelErr = new Error("REQUEST_CANCELED");
            cancelErr.isCanceled = true;
            throw cancelErr;
        }
        const statusCode = error?.response?.status;
        let errorMessage =
            error?.code === "ECONNABORTED"
                ? "Hệ thống phản hồi chậm, vui lòng thử lại."
                : error.response?.data?.message || "Lỗi kết nối đến server!";
        if (
            typeof errorMessage === "string" &&
            (errorMessage.toLowerCase() === "validation error" ||
             errorMessage.toLowerCase().includes("validation error"))
        ) {
            errorMessage = "Dữ liệu không hợp lệ hoặc mã công việc đã tồn tại trong hệ thống. Vui lòng kiểm tra lại!";
        }
        if (!silent && !silentStatusCodes.includes(statusCode)) {
            toast.error(`🚨 ${errorMessage}`, { position: "top-right", autoClose: 3500 });
            console.error("Lỗi API:", errorMessage);
        }
        throw errorMessage;
    }
};

export default callAPI;
