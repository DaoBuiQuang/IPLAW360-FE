import React from "react";
import { Modal, Spin } from "antd";
import callAPI from "../../utils/api";
import { resolveFileUrl, downloadProtectedFile } from "../../utils/fileUrlHelper";

/**
 * Tải ảnh scan văn bằng từ endpoint nhẹ của BE, fallback về endpoint detail nếu BE chưa cập nhật route riêng.
 */
export async function fetchGcnScanImage({ id, isCam = false }) {
  if (!id) return null;
  const primaryEndpoint = isCam ? "/gcn_nh_cam/anh-bang" : "/gcn_nh_vn/anh-bang";
  const fallbackEndpoint = isCam ? "/gcn_nh_kh/detail" : "/gcn_nh/detail";

  try {
    const res = await callAPI({
      method: "post",
      endpoint: primaryEndpoint,
      data: { id },
    });
    const img = res?.anhBang || res?.data?.anhBang;
    if (img) return img;
  } catch {
    // Fallback nếu BE chưa thêm endpoint /anh-bang
  }

  const detailRes = await callAPI({
    method: "post",
    endpoint: fallbackEndpoint,
    data: { id },
  });
  return detailRes?.anhBang || detailRes?.linkScan || detailRes?.data?.anhBang || null;
}

/**
 * Mở ảnh (kể cả Data URI base64) trong tab mới thông qua Blob URL để tránh bị trình duyệt chặn điều hướng data:.
 */
export async function openImageInNewTab(src) {
  const resolved = resolveFileUrl(src);
  if (!resolved) return;
  if (!resolved.startsWith("data:")) {
    window.open(resolved, "_blank", "noopener,noreferrer");
    return;
  }
  try {
    const blob = await fetch(resolved).then((r) => r.blob());
    const blobUrl = URL.createObjectURL(blob);
    window.open(blobUrl, "_blank", "noopener,noreferrer");
    setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
  } catch {
    window.open(resolved, "_blank", "noopener,noreferrer");
  }
}

function GcnScanPreviewModal({
  open,
  onClose,
  title = "Ảnh scan Giấy chứng nhận",
  imageSrc,
  loading = false,
  fileName = "anh_scan_gcn.png",
}) {
  const resolvedImageSrc = resolveFileUrl(imageSrc);
  return (
    <Modal
      open={open}
      onCancel={onClose}
      title={title}
      width={860}
      centered
      footer={
        <div className="flex flex-wrap justify-end gap-2">
          {resolvedImageSrc && (
            <>
              <button
                type="button"
                onClick={() => openImageInNewTab(resolvedImageSrc)}
                className="px-4 py-1.5 rounded bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium"
              >
                🔗 Mở tab mới
              </button>
              <button
                type="button"
                onClick={() => downloadProtectedFile(imageSrc, fileName)}
                className="px-4 py-1.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium inline-block"
              >
                ⬇️ Tải xuống
              </button>
            </>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded bg-gray-200 hover:bg-gray-300 text-gray-800 text-sm font-medium"
          >
            Đóng
          </button>
        </div>
      }
    >
      <Spin spinning={loading} tip="Đang tải ảnh scan...">
        <div className="min-h-[260px] flex items-center justify-center bg-gray-50 rounded border p-3">
          {resolvedImageSrc ? (
            <img
              src={resolvedImageSrc}
              alt={title}
              className="max-h-[70vh] max-w-full rounded shadow object-contain"
            />
          ) : (
            !loading && (
              <span className="text-gray-500 italic">Không có dữ liệu ảnh scan văn bằng.</span>
            )
          )}
        </div>
      </Spin>
    </Modal>
  );
}

export default GcnScanPreviewModal;
