/**
 * Đọc File thành Data URL base64 và tự động nén xuống dưới giới hạn cột TEXT (64KB)
 * để lưu an toàn vào MySQL `anhBang TEXT` mà không gặp lỗi ER_DATA_TOO_LONG.
 */
const readFileAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Không thể đọc tệp ảnh đã chọn."));
    reader.readAsDataURL(file);
  });

const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Tệp ảnh không hợp lệ hoặc bị hỏng."));
    img.src = src;
  });

const COMPRESS_PRESETS = [
  { maxDim: 1200, quality: 0.72 },
  { maxDim: 1000, quality: 0.65 },
  { maxDim: 850, quality: 0.55 },
  { maxDim: 720, quality: 0.45 },
  { maxDim: 600, quality: 0.38 },
  { maxDim: 480, quality: 0.30 },
  { maxDim: 380, quality: 0.25 },
];

export async function compressImageFileToDataUrl(file, maxBase64Bytes = 61000) {
  const originalDataUrl = await readFileAsDataUrl(file);
  if (
    !originalDataUrl ||
    typeof originalDataUrl !== "string" ||
    originalDataUrl.length <= maxBase64Bytes ||
    !originalDataUrl.startsWith("data:image/") ||
    typeof Image === "undefined"
  ) {
    return { dataUrl: originalDataUrl, compressed: false };
  }

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext?.("2d");
  if (!ctx) {
    return { dataUrl: originalDataUrl, compressed: false };
  }

  const img = await loadImage(originalDataUrl);
  const srcW = img.naturalWidth || img.width || 1;
  const srcH = img.naturalHeight || img.height || 1;

  for (const { maxDim, quality } of COMPRESS_PRESETS) {
    const scale = Math.min(1, maxDim / Math.max(srcW, srcH));
    canvas.width = Math.max(1, Math.round(srcW * scale));
    canvas.height = Math.max(1, Math.round(srcH * scale));
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    const out = canvas.toDataURL("image/jpeg", quality);
    if (out.length <= maxBase64Bytes) {
      return { dataUrl: out, compressed: true };
    }
  }

  throw new Error(
    "Ảnh quá phức tạp/nặng, không thể nén dưới giới hạn 64KB của hệ thống. Vui lòng chọn ảnh nhẹ hơn."
  );
}
