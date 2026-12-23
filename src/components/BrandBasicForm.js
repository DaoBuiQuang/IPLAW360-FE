import React from "react";
import Select from "react-select";
import { resolveFileUrl, uploadFileToCategory } from "../utils/fileUrlHelper";

function BrandBasicForm({
  maNhanHieuOld,
  setMaNhanHieuOld,
  tenNhanHieu,
  setTenNhanHieu,
  linkAnh,
  setLinkAnh,
  errors,
  setErrors,
  validateField,
  isEditOnly,
  isViewOnly,
  brands = [],
  laDonTiepNhan = false,
  originalBrandSnapshot = null,
}) {
  const [imageError, setImageError] = React.useState("");
  const [isReuseExisting, setIsReuseExisting] = React.useState(false);
  const [showSelectExisting, setShowSelectExisting] = React.useState(false);
  const fileInputRef = React.useRef(null);

  const [tenNhanHieuOld, setTenNhanHieuOld] = React.useState("");
  const [linkAnhOld, setLinkAnhOld] = React.useState("");

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const maxSize = 2 * 1024 * 1024;
    if (file.size > maxSize) {
      setImageError("Ảnh quá lớn. Vui lòng chọn ảnh nhỏ hơn 2MB.");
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
    if (!isEditOnly && maNhanHieuOld && typeof setMaNhanHieuOld === "function") {
      setMaNhanHieuOld("");
    }
  };

  const handleRestoreOriginalImage = () => {
    if (!originalBrandSnapshot?.linkAnh) return;
    setImageError("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    setLinkAnh(originalBrandSnapshot.linkAnh);
    const sameName =
      String(tenNhanHieu || "").trim() === String(originalBrandSnapshot.tenNhanHieu || "").trim();
    if (
      !isEditOnly &&
      sameName &&
      originalBrandSnapshot.maNhanHieu &&
      typeof setMaNhanHieuOld === "function"
    ) {
      setMaNhanHieuOld(originalBrandSnapshot.maNhanHieu);
    }
  };

  const formatOptions = (data, valueField, labelField) =>
    data.map(item => ({
      value: item[valueField],
      label: item[labelField]
    }));

  const handleToggleMode = () => {
    const newMode = !showSelectExisting;
    setShowSelectExisting(newMode);
    setIsReuseExisting(false);

    if (newMode) {
      setTenNhanHieu("");
      setLinkAnh("");
      setErrors(prev => {
        const updated = { ...prev };
        delete updated.maNhanHieu;
        delete updated.tenNhanHieu;
        return updated;
      });
    } else {
      setMaNhanHieuOld(null);
      setTenNhanHieuOld(null);
      setLinkAnhOld(null);
      setErrors(prev => {
        const updated = { ...prev };
        delete updated.maNhanHieuOld;
        return updated;
      });
    }
  };


  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
      {!isViewOnly && !isEditOnly && (
        <div className="col-span-2">
          <button
            type="button"
            onClick={handleToggleMode}
            className="text-blue-600 underline text-sm"
          >
            {showSelectExisting ? "← Tạo nhãn hiệu mới" : "→ Chọn nhãn hiệu có sẵn?"}
          </button>
        </div>
      )}
      {showSelectExisting && !isViewOnly && !isEditOnly && (
        <div className="">
          <label className="block text-gray-700 text-left mb-1">Chọn nhãn hiệu có sẵn {!laDonTiepNhan && <span className="text-red-500">*</span>}</label>
          <Select
            options={formatOptions(brands, "maNhanHieu", "tenNhanHieu")}
            value={
              maNhanHieuOld
                ? formatOptions(brands, "maNhanHieu", "tenNhanHieu").find(opt => opt.value === maNhanHieuOld)
                : null
            }
            onChange={(selectedOption) => {
              const value = selectedOption?.value || "";
              setMaNhanHieuOld(value);
              setIsReuseExisting(!!value);
              validateField("maNhanHieuOld", value);

              const found = brands.find(b => b.maNhanHieu === value);
              if (found) {
                setTenNhanHieuOld(found.tenNhanHieu);
                setLinkAnhOld(found.linkAnh || "");
              } else {
                setTenNhanHieuOld("");
                setLinkAnhOld("");
              }
            }}
            isClearable
            placeholder="Chọn nhãn hiệu"
            className=" mt-1 text-left"
          />
          {errors?.maNhanHieuOld && (
            <p className="text-red-500 text-xs mt-1 text-left">{errors.maNhanHieuOld}</p>
          )}

          {linkAnhOld && (
            <div className="mt-2">
              <img
                src={resolveFileUrl(linkAnhOld)}
                alt="Ảnh nhãn hiệu"
                className="h-32 object-contain rounded-lg border"
              />
            </div>
          )}
        </div>
      )}

      {/* Tên nhãn hiệu + Ảnh trên cùng 1 dòng */}
      {!showSelectExisting && (
        <div className="col-span-2">
          <div className="flex gap-4">
            <div className="w-1/2">
              <label className="block text-gray-700 text-left">
                Tên nhãn hiệu {!laDonTiepNhan && <span className="text-red-500">*</span>}
              </label>
              <input
                type="text"
                value={tenNhanHieu}
                onChange={(e) => {
                  if (!isEditOnly && maNhanHieuOld && typeof setMaNhanHieuOld === "function") {
                    setMaNhanHieuOld("");
                  }
                  setTenNhanHieu(e.target.value);
                  validateField("tenNhanHieu", e.target.value);
                }}
                placeholder="Nhập tên nhãn hiệu"
                disabled={isViewOnly}
                className={`w-full p-2 mt-1 border rounded-lg text-input ${isViewOnly ? 'bg-gray-200' : ''}`}
              />
              {errors?.tenNhanHieu && (
                <p className="text-red-500 text-xs mt-1 text-left">{errors.tenNhanHieu}</p>
              )}
            </div>
            <div className="w-1/2">
              {!isViewOnly && (
                <>
                  <label className="block text-gray-700 text-left">Mẫu ảnh nhãn hiệu</label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="w-full p-2 mt-1 border rounded-lg"
                  />
                </>
              )}
              {imageError && (
                <p className="text-red-500 text-xs mt-1 text-left">{imageError}</p>
              )}
              {linkAnh && (
                <div className="mt-2 inline-flex items-start gap-2">
                  <img
                    src={resolveFileUrl(linkAnh)}
                    alt="Ảnh xem trước"
                    className="h-32 object-contain rounded-lg border"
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
              {!isViewOnly && !isEditOnly && !linkAnh && originalBrandSnapshot?.linkAnh && (
                <p className="text-xs text-amber-700 mt-1 text-left">
                  Đã xóa ảnh từ đơn gốc.
                  <button
                    type="button"
                    onClick={handleRestoreOriginalImage}
                    className="text-teal-700 hover:text-teal-900 underline text-xs ml-2"
                  >
                    Khôi phục ảnh gốc
                  </button>
                </p>
              )}
            </div>
          </div>
          {!isEditOnly && !isViewOnly && maNhanHieuOld && (
            <p className="text-xs text-teal-700 mt-1 text-left">
              Đang dùng lại nhãn hiệu từ đơn nguồn (chỉnh sửa tên hoặc ảnh sẽ tạo nhãn mới).
            </p>
          )}
        </div>
      )}

    </div>
  );
}

export default BrandBasicForm;
