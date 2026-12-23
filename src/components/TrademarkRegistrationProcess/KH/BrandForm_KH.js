import React from "react";
import Select from "react-select";
import { LOAI_DAU_HIEU_KH_OPTIONS } from "../../../constants/gcnCamConstants";
import { resolveFileUrl, uploadFileToCategory } from "../../../utils/fileUrlHelper";

function BrandForm_KH({
  maNhanHieuOld,
  setMaNhanHieuOld,
  tenNhanHieu,
  setTenNhanHieu,
  linkAnh,
  setLinkAnh,
  loaiDauHieu,
  setLoaiDauHieu,
  mauSacYeuCauBaoHo,
  setMauSacYeuCauBaoHo,
  maPhanLoaiVienna,
  setMaPhanLoaiVienna,
  phienAm,
  setPhienAm,
  dichNghia,
  setDichNghia,
  tuyenBoLoaiTruBaoHo,
  setTuyenBoLoaiTruBaoHo,
  errors,
  setErrors,
  validateField,
  isEditOnly = false,
  isViewOnly = false,
  brands = [],
  laDonTiepNhan = false,
}) {
  const [imageError, setImageError] = React.useState("");
  const [showSelectExisting, setShowSelectExisting] = React.useState(false);
  const [linkAnhOld, setLinkAnhOld] = React.useState("");
  const fileInputRef = React.useRef(null);

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      setImageError("Ảnh quá lớn. Vui lòng chọn ảnh độ phân giải cao nhỏ hơn 5MB.");
      e.target.value = "";
      return;
    }

    setImageError("");
    if (!isEditOnly && maNhanHieuOld && typeof setMaNhanHieuOld === "function") {
      setMaNhanHieuOld("");
    }
    try {
      const uploaded = await uploadFileToCategory(file, "brands");
      if (uploaded?.fileName) {
        setLinkAnh(uploaded.fileName);
        return;
      }
    } catch {
      // Fallback sang Base64 nếu upload file tạm gặp lỗi
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setLinkAnh(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setImageError("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    setLinkAnh("");
    // Chỉ xóa maNhanHieuOld khi !isEditOnly (ApplicationEdit_KH truyền maNhanHieu kèm isEditOnly)
    if (!isEditOnly && maNhanHieuOld && typeof setMaNhanHieuOld === "function") {
      setMaNhanHieuOld("");
    }
  };

  const formatOptions = (data, valueField, labelField) =>
    (data || []).map((item) => ({
      value: item[valueField],
      label: item[labelField],
    }));

  const handleToggleMode = () => {
    const newMode = !showSelectExisting;
    setShowSelectExisting(newMode);

    if (newMode) {
      setTenNhanHieu("");
      setLinkAnh("");
      setErrors((prev) => {
        const updated = { ...prev };
        delete updated.maNhanHieu;
        delete updated.tenNhanHieu;
        return updated;
      });
    } else {
      setMaNhanHieuOld(null);
      setLinkAnhOld("");
      setErrors((prev) => {
        const updated = { ...prev };
        delete updated.maNhanHieuOld;
        return updated;
      });
    }
  };

  return (
    <div className="p-4 rounded-lg border border-gray-200 bg-gray-50/50 space-y-4 mb-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-2">
        <h3 className="text-base font-semibold text-[#009999]">
          🏷️ Thông tin Nhãn hiệu & Dấu hiệu bảo hộ (Campuchia)
        </h3>
        {!isViewOnly && !isEditOnly && (
          <button
            type="button"
            onClick={handleToggleMode}
            className="text-blue-600 underline text-sm"
          >
            {showSelectExisting ? "← Tạo nhãn hiệu mới" : "→ Chọn nhãn hiệu có sẵn?"}
          </button>
        )}
      </div>

      {showSelectExisting && !isViewOnly && !isEditOnly ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-gray-700 text-left mb-1">
              Chọn nhãn hiệu có sẵn {!laDonTiepNhan && <span className="text-red-500">*</span>}
            </label>
            <Select
              options={formatOptions(brands, "maNhanHieu", "tenNhanHieu")}
              value={
                maNhanHieuOld
                  ? formatOptions(brands, "maNhanHieu", "tenNhanHieu").find(
                      (opt) => opt.value === maNhanHieuOld
                    ) || null
                  : null
              }
              onChange={(selectedOption) => {
                const value = selectedOption?.value || "";
                setMaNhanHieuOld(value);
                validateField?.("maNhanHieuOld", value);
                const found = brands.find((b) => b.maNhanHieu === value);
                setLinkAnhOld(found?.linkAnh || "");
              }}
              isClearable
              placeholder="Chọn nhãn hiệu"
              className="mt-1 text-left"
            />
            {errors?.maNhanHieuOld && (
              <p className="text-red-500 text-xs mt-1 text-left">{errors.maNhanHieuOld}</p>
            )}
          </div>
          {linkAnhOld && (
            <div className="flex items-end">
              <img
                src={resolveFileUrl(linkAnhOld)}
                alt="Ảnh nhãn hiệu"
                className="h-28 object-contain rounded-lg border bg-white p-1"
              />
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-gray-700 text-left">
              Tên nhãn hiệu {!laDonTiepNhan && <span className="text-red-500">*</span>}
            </label>
            <input
              type="text"
              value={tenNhanHieu || ""}
              onChange={(e) => {
                if (!isEditOnly && maNhanHieuOld && typeof setMaNhanHieuOld === "function") {
                  setMaNhanHieuOld("");
                }
                setTenNhanHieu(e.target.value);
                validateField?.("tenNhanHieu", e.target.value);
              }}
              placeholder="Nhập tên nhãn hiệu"
              disabled={isViewOnly}
              className={`w-full p-2 mt-1 border rounded-lg text-input h-10 ${
                isViewOnly ? "bg-gray-200" : "bg-white"
              }`}
            />
            {errors?.tenNhanHieu && (
              <p className="text-red-500 text-xs mt-1 text-left">{errors.tenNhanHieu}</p>
            )}
          </div>

          <div>
            {!isViewOnly && (
              <>
                <label className="block text-gray-700 text-left">
                  Mẫu nhãn hiệu (Ảnh độ phân giải cao ≤ 5MB)
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="w-full p-1.5 mt-1 border rounded-lg bg-white"
                />
              </>
            )}
            {imageError && <p className="text-red-500 text-xs mt-1 text-left">{imageError}</p>}
            {linkAnh && (
              <div className="mt-2 inline-flex items-start gap-2">
                <img
                  src={resolveFileUrl(linkAnh)}
                  alt="Ảnh xem trước"
                  className="h-28 object-contain rounded-lg border bg-white p-1"
                />
                {!isViewOnly && (
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    title="Xóa mẫu ảnh nhãn hiệu"
                    className="px-2.5 py-1 text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 rounded-md"
                  >
                    Xóa ảnh
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Các trường đặc thù Campuchia */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-gray-200">
        <div>
          <label className="block text-gray-700 text-left">
            Loại dấu hiệu (Chỉ chấp nhận dấu hiệu nhìn thấy được){" "}
            {!laDonTiepNhan && <span className="text-red-500">*</span>}
          </label>
          <Select
            options={LOAI_DAU_HIEU_KH_OPTIONS}
            value={LOAI_DAU_HIEU_KH_OPTIONS.find((o) => o.value === loaiDauHieu) || null}
            onChange={(opt) => {
              const val = opt?.value || null;
              setLoaiDauHieu?.(val);
              validateField?.("loaiDauHieu", val);
            }}
            isClearable
            isDisabled={isViewOnly}
            placeholder="Chọn loại dấu hiệu..."
            className="mt-1 text-left"
          />
          <p className="text-[11px] text-amber-700 mt-1 text-left">
            Lưu ý: Campuchia không bảo hộ dấu hiệu không nhìn thấy (âm thanh, mùi vị, chuyển động, cử chỉ) và màu sắc đơn lẻ.
          </p>
          {errors?.loaiDauHieu && (
            <p className="text-red-500 text-xs mt-1 text-left">{errors.loaiDauHieu}</p>
          )}
        </div>

        <div>
          <label className="block text-gray-700 text-left">Màu sắc yêu cầu bảo hộ</label>
          <input
            type="text"
            value={mauSacYeuCauBaoHo || ""}
            onChange={(e) => setMauSacYeuCauBaoHo?.(e.target.value)}
            disabled={isViewOnly}
            placeholder="VD: Đỏ, trắng, xanh dương (hoặc Đen - Trắng)"
            className={`w-full p-2 mt-1 border rounded-lg text-input h-10 ${
              isViewOnly ? "bg-gray-200" : "bg-white"
            }`}
          />
        </div>

        <div>
          <label className="block text-gray-700 text-left">Mã phân loại hình Vienna</label>
          <input
            type="text"
            value={maPhanLoaiVienna || ""}
            onChange={(e) => setMaPhanLoaiVienna?.(e.target.value)}
            disabled={isViewOnly}
            placeholder="VD: 26.01.03, 27.05.01"
            className={`w-full p-2 mt-1 border rounded-lg text-input h-10 ${
              isViewOnly ? "bg-gray-200" : "bg-white"
            }`}
          />
        </div>

        <div>
          <label className="block text-gray-700 text-left">
            Phiên âm (nếu chứa ký tự ngoài tiếng Khmer/Anh)
          </label>
          <input
            type="text"
            value={phienAm || ""}
            onChange={(e) => setPhienAm?.(e.target.value)}
            disabled={isViewOnly}
            placeholder="Nhập phiên âm Latin..."
            className={`w-full p-2 mt-1 border rounded-lg text-input h-10 ${
              isViewOnly ? "bg-gray-200" : "bg-white"
            }`}
          />
        </div>

        <div>
          <label className="block text-gray-700 text-left">
            Dịch nghĩa (nếu chứa ký tự ngoài tiếng Khmer/Anh)
          </label>
          <input
            type="text"
            value={dichNghia || ""}
            onChange={(e) => setDichNghia?.(e.target.value)}
            disabled={isViewOnly}
            placeholder="Nhập dịch nghĩa tiếng Anh/Khmer..."
            className={`w-full p-2 mt-1 border rounded-lg text-input h-10 ${
              isViewOnly ? "bg-gray-200" : "bg-white"
            }`}
          />
        </div>

        <div>
          <label className="block text-gray-700 text-left">
            Tuyên bố loại trừ phạm vi bảo hộ (Disclaimer)
          </label>
          <input
            type="text"
            value={tuyenBoLoaiTruBaoHo || ""}
            onChange={(e) => setTuyenBoLoaiTruBaoHo?.(e.target.value)}
            disabled={isViewOnly}
            placeholder="Thành phần mô tả / địa danh / họ tên / yếu tố chung không bảo hộ riêng..."
            className={`w-full p-2 mt-1 border rounded-lg text-input h-10 ${
              isViewOnly ? "bg-gray-200" : "bg-white"
            }`}
          />
        </div>
      </div>
    </div>
  );
}

export default BrandForm_KH;
