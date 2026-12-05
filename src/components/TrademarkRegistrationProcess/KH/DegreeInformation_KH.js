import React, { useState } from "react";
import dayjs from "dayjs";
import { DatePicker, Upload, Button } from "antd";
import { UploadOutlined } from "@ant-design/icons";
import "dayjs/locale/vi";
import { calcHanPhanDoiSauCapBang } from "../../../constants/gcnCamConstants";
import ECertPreviewModal_KH from "../../commom/ECertPreviewModal_KH";
import { showSuccess, showError } from "../../commom/Notification";

const DegreeInformation_KH = ({
  soBang,
  setSoBang,
  quyetDinhSo,
  setQuyetDinhSo,
  ngayCapBang,
  setNgayCapBang,
  ngayHetHanBang,
  setNgayHetHanBang,
  ngayGuiBangChoKH,
  setNgayGuiBangChoKH,
  ngayCongBo,
  setNgayCongBo,
  soCongBao,
  setSoCongBao,
  hanPhanDoi,
  setHanPhanDoi,
  laVanBangDienTu = true,
  setLaVanBangDienTu,
  fileVanBangDienTu,
  setFileVanBangDienTu,
  maXacThucDienTu,
  setMaXacThucDienTu,
  thongTinChuKySo,
  setThongTinChuKySo,
  isViewOnly = false,
}) => {
  const [previewOpen, setPreviewOpen] = useState(false);

  const computedHanPhanDoi = hanPhanDoi || calcHanPhanDoiSauCapBang(ngayCongBo);

  const uploadProps = {
    name: "file",
    action: `${process.env.REACT_APP_API_URL}/upload`,
    method: "post",
    maxCount: 1,
    accept: ".pdf,.png,.jpg,.jpeg",
    showUploadList: false,
    onChange(info) {
      if (info.file.status === "done") {
        const res = info.file.response || {};
        const fileName = res.fileName || res.filename || res.url;
        if (fileName) {
          setFileVanBangDienTu?.(fileName);
          showSuccess("Thành công", "Đã tải lên tệp Văn bằng điện tử!");
        }
      } else if (info.file.status === "error") {
        showError("Lỗi", "Upload tệp Văn bằng điện tử thất bại!");
      }
    },
  };

  return (
    <div className="flex-1 mt-4 p-4 rounded-lg border border-gray-200 bg-gray-50/60">
      <h3 className="text-lg font-semibold text-[#009999] mb-3">
        📌 Cấp văn bằng điện tử & Công bố sau cấp bằng (Campuchia)
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-gray-700 text-left">Số văn bằng (Số đăng ký)</label>
          <input
            type="text"
            value={soBang || ""}
            onChange={(e) => setSoBang(e.target.value)}
            className={`w-full p-2 mt-1 border rounded-lg text-input h-10 ${
              isViewOnly ? "bg-gray-200" : "bg-white"
            }`}
            disabled={isViewOnly}
            placeholder="Nhập số văn bằng"
          />
        </div>

        <div>
          <label className="block text-gray-700 text-left">Quyết định số</label>
          <input
            type="text"
            value={quyetDinhSo || ""}
            onChange={(e) => setQuyetDinhSo(e.target.value)}
            className={`w-full p-2 mt-1 border rounded-lg text-input h-10 ${
              isViewOnly ? "bg-gray-200" : "bg-white"
            }`}
            disabled={isViewOnly}
            placeholder="Nhập số quyết định"
          />
        </div>

        <div>
          <label className="block text-gray-700 text-left">Ngày cấp văn bằng (Ngày đăng ký)</label>
          <DatePicker
            value={ngayCapBang ? dayjs(ngayCapBang) : null}
            onChange={(date) =>
              setNgayCapBang(date && date.isValid() ? date.format("YYYY-MM-DD") : null)
            }
            format="DD/MM/YYYY"
            placeholder="Chọn ngày cấp văn bằng"
            disabled={isViewOnly}
            className="mt-1 w-full"
          />
        </div>

        <div>
          <label className="block text-gray-700 text-left">
            Ngày hết hạn hiệu lực (Ngày nộp đơn + 10 năm)
          </label>
          <DatePicker
            value={ngayHetHanBang ? dayjs(ngayHetHanBang) : null}
            onChange={(date) =>
              setNgayHetHanBang(date && date.isValid() ? date.format("YYYY-MM-DD") : null)
            }
            format="DD/MM/YYYY"
            placeholder="Chọn ngày hết hạn bằng"
            disabled={isViewOnly}
            className="mt-1 w-full"
          />
        </div>

        <div>
          <label className="block text-gray-700 text-left">
            Ngày công bố trên Công báo Bộ Thương mại (Sau cấp bằng)
          </label>
          <DatePicker
            value={ngayCongBo ? dayjs(ngayCongBo) : null}
            onChange={(date) => {
              const formatted = date && date.isValid() ? date.format("YYYY-MM-DD") : null;
              setNgayCongBo?.(formatted);
              setHanPhanDoi?.(calcHanPhanDoiSauCapBang(formatted));
            }}
            format="DD/MM/YYYY"
            placeholder="Chọn ngày công bố sau cấp bằng"
            disabled={isViewOnly}
            className="mt-1 w-full"
          />
        </div>

        <div>
          <label className="block text-gray-700 text-left">
            Hạn phản đối bên thứ ba (Ngày công bố + 90 ngày)
          </label>
          <DatePicker
            value={computedHanPhanDoi ? dayjs(computedHanPhanDoi) : null}
            format="DD/MM/YYYY"
            placeholder="Tự tính = Ngày công bố + 90 ngày"
            disabled
            className="mt-1 w-full"
          />
        </div>

        <div>
          <label className="block text-gray-700 text-left">Số công báo</label>
          <input
            type="text"
            value={soCongBao || ""}
            onChange={(e) => setSoCongBao?.(e.target.value)}
            className={`w-full p-2 mt-1 border rounded-lg text-input h-10 ${
              isViewOnly ? "bg-gray-200" : "bg-white"
            }`}
            disabled={isViewOnly}
            placeholder="Nhập số công báo (nếu có)"
          />
        </div>

        <div>
          <label className="block text-gray-700 text-left">Ngày gửi văn bằng cho khách hàng</label>
          <DatePicker
            value={ngayGuiBangChoKH ? dayjs(ngayGuiBangChoKH) : null}
            onChange={(date) =>
              setNgayGuiBangChoKH(date && date.isValid() ? date.format("YYYY-MM-DD") : null)
            }
            format="DD/MM/YYYY"
            placeholder="Chọn ngày gửi văn bằng"
            disabled={isViewOnly}
            className="mt-1 w-full"
          />
        </div>
      </div>

      {/* Khu vực Văn bằng điện tử bắt buộc từ 30/09/2025 */}
      <div className="mt-4 p-3 rounded-lg border border-teal-200 bg-white space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="flex items-center gap-2 font-semibold text-gray-800 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(laVanBangDienTu)}
              onChange={(e) => setLaVanBangDienTu?.(e.target.checked)}
              disabled={isViewOnly}
              className="h-4 w-4 accent-[#009999]"
            />
            Văn bằng điện tử không giấy tờ (Áp dụng bắt buộc từ 30/09/2025)
          </label>
          {fileVanBangDienTu && (
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="text-sm text-[#009999] font-medium hover:underline"
            >
              📜 Xem tệp văn bằng điện tử
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-gray-700 text-left text-sm">
              Tệp văn bằng điện tử gốc (PDF / Ảnh)
            </label>
            <div className="mt-1 flex items-center gap-2">
              {!isViewOnly && (
                <Upload {...uploadProps}>
                  <Button icon={<UploadOutlined />}>Tải tệp PDF/Ảnh</Button>
                </Upload>
              )}
              <span className="text-xs text-gray-500 truncate">
                {fileVanBangDienTu || "Chưa có tệp"}
              </span>
            </div>
          </div>

          <div>
            <label className="block text-gray-700 text-left text-sm">Mã xác thực điện tử</label>
            <input
              type="text"
              value={maXacThucDienTu || ""}
              onChange={(e) => setMaXacThucDienTu?.(e.target.value)}
              disabled={isViewOnly}
              placeholder="Nhập mã xác thực / QR code"
              className="w-full p-2 mt-1 border rounded-lg text-input h-10"
            />
          </div>

          <div>
            <label className="block text-gray-700 text-left text-sm">Thông tin chữ ký số</label>
            <input
              type="text"
              value={thongTinChuKySo || ""}
              onChange={(e) => setThongTinChuKySo?.(e.target.value)}
              disabled={isViewOnly}
              placeholder="Nhập đơn vị ký số / serial chứng thư"
              className="w-full p-2 mt-1 border rounded-lg text-input h-10"
            />
          </div>
        </div>
      </div>

      <ECertPreviewModal_KH
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        fileSrc={fileVanBangDienTu}
        rawFileName={fileVanBangDienTu}
        laVanBangDienTu={laVanBangDienTu}
        maXacThucDienTu={maXacThucDienTu}
        thongTinChuKySo={thongTinChuKySo}
        fileName={`GCN_KH_${soBang || "eCert"}`}
      />
    </div>
  );
};

export default DegreeInformation_KH;
