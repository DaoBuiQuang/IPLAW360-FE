import React, { useState } from "react";
import dayjs from "dayjs";
import { DatePicker, Upload, Button, Radio } from "antd";
import { UploadOutlined } from "@ant-design/icons";
import "dayjs/locale/vi";
import { calcAffidavitWindow } from "../../../constants/gcnCamConstants";
import ECertPreviewModal_KH from "../../commom/ECertPreviewModal_KH";
import { showSuccess, showError } from "../../commom/Notification";

const DegreeInformation_KH = ({
  soBang,
  setSoBang,
  ngayCapBang,
  setNgayCapBang,
  ngayHetHanBang,
  setNgayHetHanBang,
  ngayGuiBangChoKH,
  setNgayGuiBangChoKH,
  laVanBangDienTu = false,
  setLaVanBangDienTu,
  onUserChangeVanBangType,
  fileVanBangDienTu,
  setFileVanBangDienTu,
  maXacThucDienTu,
  setMaXacThucDienTu,
  thongTinChuKySo,
  setThongTinChuKySo,
  ngayMoNopTuyenThe,
  setNgayMoNopTuyenThe,
  hanChotNopTuyenThe,
  setHanChotNopTuyenThe,
  ngayGiaHanGanNhat,
  isViewOnly = false,
}) => {
  const [previewOpen, setPreviewOpen] = useState(false);

  const affidavitWin = calcAffidavitWindow({ ngayCapBang, ngayGiaHanGanNhat });
  const computedNgayMoAffidavit = ngayMoNopTuyenThe || affidavitWin.ngayMoNopTuyenThe;
  const computedHanChotAffidavit = hanChotNopTuyenThe || affidavitWin.hanChotNopTuyenThe;
  const isECert = Boolean(laVanBangDienTu);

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
          showSuccess(
            "Thành công",
            isECert ? "Đã tải lên tệp văn bằng điện tử!" : "Đã tải lên bản scan văn bằng!"
          );
        }
      } else if (info.file.status === "error") {
        showError("Lỗi", "Tải tệp văn bằng thất bại!");
      }
    },
  };

  return (
    <div className="flex-1 mt-4 p-4 rounded-lg border border-gray-200 bg-gray-50/60">
      <h3 className="text-lg font-semibold text-[#009999] mb-3">
        📌 Thông tin văn bằng (GCNĐKNH)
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
            placeholder="VD: KH/96963/24"
          />
        </div>

        <div>
          <label className="block text-gray-700 text-left">Ngày cấp văn bằng (Ngày đăng ký)</label>
          <DatePicker
            value={ngayCapBang ? dayjs(ngayCapBang) : null}
            onChange={(date) => {
              const formatted = date && date.isValid() ? date.format("YYYY-MM-DD") : null;
              setNgayCapBang(formatted);
              if (!ngayGiaHanGanNhat) {
                const win = calcAffidavitWindow({ ngayCapBang: formatted });
                setNgayMoNopTuyenThe?.(win.ngayMoNopTuyenThe);
                setHanChotNopTuyenThe?.(win.hanChotNopTuyenThe);
              }
            }}
            format="DD/MM/YYYY"
            placeholder="Chọn ngày cấp văn bằng"
            disabled={isViewOnly}
            className="mt-1 w-full"
          />
          {ngayCapBang && !soBang && !isViewOnly && (
            <p className="text-xs text-amber-700 mt-1 text-left">
              Nhập Số văn bằng để lưu thông tin văn bằng và hạn Affidavit.
            </p>
          )}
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

        <div>
          <label className="block text-gray-700 text-left">Mở nộp Affidavit (+5 năm)</label>
          <DatePicker
            value={computedNgayMoAffidavit ? dayjs(computedNgayMoAffidavit) : null}
            format="DD/MM/YYYY"
            placeholder="Tự tính từ ngày cấp bằng"
            disabled
            className="mt-1 w-full"
          />
        </div>

        <div>
          <label className="block text-gray-700 text-left">Hạn nộp Affidavit (+6 năm)</label>
          <DatePicker
            value={computedHanChotAffidavit ? dayjs(computedHanChotAffidavit) : null}
            onChange={(date) =>
              setHanChotNopTuyenThe?.(
                date && date.isValid() ? date.format("YYYY-MM-DD") : null
              )
            }
            format="DD/MM/YYYY"
            placeholder="Tự tính hoặc chỉnh tay"
            disabled={isViewOnly}
            className="mt-1 w-full"
          />
        </div>
      </div>

      {/* Hình thức văn bằng: Giấy / Điện tử */}
      <div className="mt-4 p-3 rounded-lg border border-teal-200 bg-white space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-semibold text-gray-800 text-sm">Hình thức văn bằng:</span>
            <Radio.Group
              value={isECert}
              onChange={(e) => {
                const val = Boolean(e.target.value);
                (onUserChangeVanBangType || setLaVanBangDienTu)?.(val);
              }}
              disabled={isViewOnly}
            >
              <Radio value={false}>Văn bằng giấy</Radio>
              <Radio value={true}>Văn bằng điện tử</Radio>
            </Radio.Group>
          </div>
          {fileVanBangDienTu && (
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="text-sm text-[#009999] font-medium hover:underline"
            >
              {isECert ? "📜 Xem tệp văn bằng điện tử" : "📄 Xem bản scan văn bằng"}
            </button>
          )}
        </div>

        <div className={`grid grid-cols-1 ${isECert ? "md:grid-cols-3" : "md:grid-cols-1"} gap-4`}>
          <div>
            <label className="block text-gray-700 text-left text-sm">
              {isECert ? "Tệp văn bằng điện tử" : "Bản scan văn bằng"}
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

          {isECert && (
            <>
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
            </>
          )}
        </div>
      </div>

      <ECertPreviewModal_KH
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        fileSrc={fileVanBangDienTu}
        rawFileName={fileVanBangDienTu}
        laVanBangDienTu={isECert}
        maXacThucDienTu={maXacThucDienTu}
        thongTinChuKySo={thongTinChuKySo}
        fileName={`GCN_KH_${soBang || "cert"}`}
      />
    </div>
  );
};

export default DegreeInformation_KH;
