import React from "react";
import { Modal, Spin } from "antd";
import callAPI from "../../utils/api";

export function resolveECertFileUrl(fileOrBase64) {
  if (!fileOrBase64 || typeof fileOrBase64 !== "string") return null;
  const trimmed = fileOrBase64.trim();
  if (!trimmed) return null;
  if (
    trimmed.startsWith("data:") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("/")
  ) {
    return trimmed;
  }
  const apiBase = (process.env.REACT_APP_API_URL || "/api").replace(/\/+$/, "");
  return `${apiBase}/files/view/${encodeURIComponent(trimmed)}`;
}

export function isPdfSource(src, rawName = "") {
  const s = String(src || "").toLowerCase();
  const n = String(rawName || "").toLowerCase();
  return (
    s.startsWith("data:application/pdf") ||
    s.endsWith(".pdf") ||
    n.endsWith(".pdf")
  );
}

export async function fetchGcnCamPreview({ id }) {
  if (!id) return { src: null, detail: null };
  try {
    const res = await callAPI({
      method: "post",
      endpoint: "/gcn_nh_kh/detail",
      data: { id },
    });
    const detail = res?.data || res;
    const rawFile = detail?.fileVanBangDienTu || detail?.anhBang || detail?.linkScan || null;
    return {
      src: resolveECertFileUrl(rawFile),
      rawName: detail?.fileVanBangDienTu || "",
      detail,
    };
  } catch {
    return { src: null, rawName: "", detail: null };
  }
}

export async function openECertInNewTab(src) {
  if (!src) return;
  if (!src.startsWith("data:")) {
    window.open(src, "_blank", "noopener,noreferrer");
    return;
  }
  try {
    const blob = await fetch(src).then((r) => r.blob());
    const blobUrl = URL.createObjectURL(blob);
    window.open(blobUrl, "_blank", "noopener,noreferrer");
    setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
  } catch {
    window.open(src, "_blank", "noopener,noreferrer");
  }
}

function ECertPreviewModal_KH({
  open,
  onClose,
  title = "Văn bằng điện tử / Bản scan GCN Campuchia",
  fileSrc,
  rawFileName = "",
  loading = false,
  fileName = "van_bang_dien_tu_kh",
  laVanBangDienTu = true,
  maXacThucDienTu = "",
  thongTinChuKySo = "",
}) {
  const resolvedSrc = resolveECertFileUrl(fileSrc);
  const isPdf = isPdfSource(resolvedSrc, rawFileName || fileName);
  const downloadName = isPdf && !fileName.endsWith(".pdf") ? `${fileName}.pdf` : fileName;

  return (
    <Modal
      open={open}
      onCancel={onClose}
      title={title}
      width={920}
      centered
      footer={
        <div className="flex flex-wrap justify-end gap-2">
          {resolvedSrc && (
            <>
              <button
                type="button"
                onClick={() => openECertInNewTab(resolvedSrc)}
                className="px-4 py-1.5 rounded bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium"
              >
                🔗 Mở tab mới
              </button>
              <a
                href={resolvedSrc}
                download={downloadName}
                className="px-4 py-1.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium inline-block"
              >
                ⬇️ Tải xuống
              </a>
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
      {(laVanBangDienTu || maXacThucDienTu || thongTinChuKySo) && (
        <div className="mb-3 p-3 rounded-lg border border-teal-200 bg-teal-50/70 text-xs text-gray-800 flex flex-wrap gap-4 items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-full bg-[#009999] text-white font-semibold">
              {laVanBangDienTu ? "📜 Văn bằng điện tử gốc (Từ 30/09/2025)" : "🖼️ Bản scan văn bằng"}
            </span>
          </div>
          <div className="flex flex-wrap gap-4">
            <span>
              <b>Mã xác thực:</b> {maXacThucDienTu || "—"}
            </span>
            <span>
              <b>Chữ ký số:</b> {thongTinChuKySo || "—"}
            </span>
          </div>
        </div>
      )}

      <Spin spinning={loading} tip="Đang tải tệp văn bằng...">
        <div className="min-h-[320px] flex items-center justify-center bg-gray-50 rounded border p-3">
          {resolvedSrc ? (
            isPdf ? (
              <iframe
                src={resolvedSrc}
                title={title}
                className="w-full h-[70vh] rounded border bg-white"
              />
            ) : (
              <img
                src={resolvedSrc}
                alt={title}
                className="max-h-[70vh] max-w-full rounded shadow object-contain"
              />
            )
          ) : (
            !loading && (
              <span className="text-gray-500 italic">
                Chưa có tệp văn bằng điện tử hoặc ảnh scan văn bằng.
              </span>
            )
          )}
        </div>
      </Spin>
    </Modal>
  );
}

export default ECertPreviewModal_KH;
