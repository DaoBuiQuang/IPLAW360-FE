import axios from "axios";

const getRawApiBase = () => {
  const raw = process.env.REACT_APP_API_URL || "http://localhost:3000/api";
  return String(raw).trim().replace(/^["']|["']$/g, "").replace(/\/+$/, "");
};

export const getApiBaseUrl = () => getRawApiBase();

export const getApiOrigin = () => {
  const apiBase = getRawApiBase();
  return apiBase.replace(/\/api$/i, "");
};

const KNOWN_CATEGORIES = new Set(["brands", "congvan", "autofill", "tailieu", "uyquyen"]);
const PRIVATE_CATEGORIES = new Set(["congvan", "autofill", "tailieu"]);

/**
 * Chuẩn hóa giá trị đường dẫn file / Base64 thành URL đầy đủ để hiển thị hoặc tải về.
 */
export const resolveFileUrl = (value) => {
  if (!value || typeof value !== "string") return "";
  const trimmed = value.trim();
  if (!trimmed) return "";

  if (
    trimmed.startsWith("data:") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("blob:")
  ) {
    return trimmed;
  }

  const normalized = trimmed.replace(/\\/g, "/").replace(/^\/+/, "");
  const apiBase = getApiBaseUrl();
  const origin = getApiOrigin();

  if (normalized.startsWith("api/")) {
    return `${origin}/${normalized}`;
  }

  if (normalized.startsWith("uploads/")) {
    const subPath = normalized.slice("uploads/".length);
    return `${apiBase}/files/view/${subPath}`;
  }

  const firstSeg = normalized.split("/")[0];
  if (KNOWN_CATEGORIES.has(firstSeg)) {
    return `${apiBase}/files/view/${normalized}`;
  }

  return `${apiBase}/files/view/${normalized}`;
};

export const resolveDownloadUrl = (value) => {
  const viewUrl = resolveFileUrl(value);
  if (!viewUrl) return "";
  if (viewUrl.startsWith("data:") || viewUrl.startsWith("blob:")) return viewUrl;
  return viewUrl.replace("/files/view/", "/files/download/");
};

export const isPrivateFileCategory = (value) => {
  if (!value || typeof value !== "string") return false;
  const normalized = value.trim().replace(/\\/g, "/").replace(/^\/+/, "");
  const sub = normalized.startsWith("uploads/")
    ? normalized.slice("uploads/".length)
    : normalized.startsWith("api/files/view/")
      ? normalized.slice("api/files/view/".length)
      : normalized.startsWith("api/files/download/")
        ? normalized.slice("api/files/download/".length)
        : normalized;
  const category = sub.split("/")[0];
  return PRIVATE_CATEGORIES.has(category);
};

export const isDisplayableImage = (value) => {
  if (!value || typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("data:image/")) return true;
  if (trimmed.startsWith("data:")) return false;
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("blob:") ||
    trimmed.startsWith("uploads/") ||
    trimmed.startsWith("/uploads/") ||
    trimmed.startsWith("api/files/") ||
    trimmed.startsWith("/api/files/") ||
    trimmed.startsWith("brands/")
  ) {
    return true;
  }
  return /\.(png|jpe?g|gif|webp|bmp)$/i.test(trimmed);
};

/**
 * Upload file multipart lên /api/upload/:category.
 * Trả về payload { category, fileName (relativePath), storedName, originalName, size, mimeType, url }.
 */
export const uploadFileToCategory = async (file, category = "brands") => {
  const token = localStorage.getItem("token");
  const formData = new FormData();
  formData.append("file", file);

  const response = await axios.post(`${getApiBaseUrl()}/upload/${category}`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  return response.data;
};

/**
 * Tải file có gắn Bearer token (an toàn cho thư mục bảo mật congvan / autofill / tailieu hoặc Base64).
 */
export const downloadProtectedFile = async (value, suggestedName = "tai-lieu") => {
  if (!value) return;
  if (typeof value === "string" && value.startsWith("data:")) {
    const a = document.createElement("a");
    a.href = value;
    a.download = suggestedName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    return;
  }

  const token = localStorage.getItem("token");
  const downloadUrl = resolveDownloadUrl(value);
  const response = await axios.get(downloadUrl, {
    responseType: "blob",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

  const blobUrl = URL.createObjectURL(response.data);
  const a = document.createElement("a");
  a.href = blobUrl;
  a.download = suggestedName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
};
