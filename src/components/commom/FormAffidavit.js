import React, { useState } from "react";
import dayjs from "dayjs";
import { DatePicker, Input, Upload, Button } from "antd";
import { UploadOutlined } from "@ant-design/icons";
import Select from "react-select";
import 'dayjs/locale/vi';
import callAPI from "../../utils/api";
import { showSuccess, showError } from "./Notification";
import {
  AFFIDAVIT_TYPE_OPTIONS,
  AFFIDAVIT_STATUS_OPTIONS,
} from "../../constants/gcnCamConstants";

const FormAffidavit = ({
  idGCN_NH,
  setIdGCN_NH,
  lanNop,
  setLanNop,
  chuKyGiaHan,
  setChuKyGiaHan,
  ngayNop,
  setNgayNop,
  ngayGhiNhan,
  setNgayGhiNhan,
  loaiTuyenThe,
  setLoaiTuyenThe,
  trangThaiAffidavit,
  setTrangThaiAffidavit,
  lyDoKhongSuDungChinhDang,
  setLyDoKhongSuDungChinhDang,
  soThongBaoGhiNhan,
  setSoThongBaoGhiNhan,
  fileThongBaoGhiNhan,
  setFileThongBaoGhiNhan,
  ghiChu,
  setGhiChu,
  soAffidavit,
  setSoAffidavit,
  isAutoImport,
  setIsAutoImport,
}) => {
  const [uploadingFile, setUploadingFile] = useState(false);

  const handleUploadNotice = async (file) => {
    setUploadingFile(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await callAPI({
        method: "post",
        endpoint: "/upload",
        data: formData,
      });
      const uploadedPath = res?.filePath || res?.filename || res?.url || res?.data?.filePath;
      if (uploadedPath && typeof setFileThongBaoGhiNhan === "function") {
        setFileThongBaoGhiNhan(uploadedPath);
        showSuccess("Thành công", "Đã tải lên thông báo ghi nhận Affidavit.");
      }
    } catch (err) {
      showError("Lỗi tải tệp", err?.message || "Không thể tải tệp lên.");
    } finally {
      setUploadingFile(false);
    }
    return false;
  };

  return (
    <div className="flex-1">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-gray-700 text-left">Số Affidavit</label>
          <input
            value={soAffidavit || ""}
            onChange={(e) => setSoAffidavit(e.target.value)}
            placeholder="Nhập số Affidavit"
            className="w-full p-2 mt-1 border rounded-lg text-input h-10"
          />
        </div>
        <div>
          <label className="block text-gray-700 text-left">Mã ID giấy chứng nhận nhãn hiệu</label>
          <input
            value={idGCN_NH || ""}
            onChange={(e) => setIdGCN_NH?.(e.target.value)}
            placeholder="ID GCN_NH"
            className="w-full p-2 mt-1 border rounded-lg text-input h-10 bg-gray-100"
            disabled
          />
        </div>

        <div>
          <label className="block text-gray-700 text-left">Lần nộp</label>
          <input
            type="number"
            min={1}
            value={lanNop || 1}
            onChange={(e) => setLanNop(e.target.value)}
            className="w-full p-2 mt-1 border rounded-lg text-input h-10"
            placeholder="Nhập số lần nộp"
          />
        </div>

        {typeof setChuKyGiaHan === "function" && (
          <div>
            <label className="block text-gray-700 text-left">Chu kỳ gia hạn (0: cấp mới, 1+: chu kỳ GH)</label>
            <input
              type="number"
              min={0}
              value={chuKyGiaHan ?? 0}
              onChange={(e) => setChuKyGiaHan(Number(e.target.value) || 0)}
              className="w-full p-2 mt-1 border rounded-lg text-input h-10"
              placeholder="0"
            />
          </div>
        )}

        <div>
          <label className="block text-gray-700 text-left">Ngày nộp</label>
          <DatePicker
            value={ngayNop ? dayjs(ngayNop) : null}
            onChange={(date) =>
              setNgayNop(date && date.isValid() ? date.format("YYYY-MM-DD") : null)
            }
            format="DD/MM/YYYY"
            placeholder="Chọn ngày nộp"
            className="mt-1 w-full"
            disabledDate={(current) => current && current > dayjs().endOf("day")}
          />
        </div>

        <div>
          <label className="block text-gray-700 text-left">Ngày ghi nhận (Cục DIP)</label>
          <DatePicker
            value={ngayGhiNhan ? dayjs(ngayGhiNhan) : null}
            onChange={(date) => {
              const val = date && date.isValid() ? date.format("YYYY-MM-DD") : null;
              setNgayGhiNhan(val);
              if (val && typeof setTrangThaiAffidavit === "function") {
                setTrangThaiAffidavit("DA_GHI_NHAN");
              }
            }}
            format="DD/MM/YYYY"
            placeholder="Chọn ngày ghi nhận"
            className="mt-1 w-full"
            disabledDate={(current) => current && current > dayjs().endOf("day")}
          />
        </div>

        {typeof setLoaiTuyenThe === "function" && (
          <div>
            <label className="block text-gray-700 text-left">Loại tuyên thệ</label>
            <Select
              options={AFFIDAVIT_TYPE_OPTIONS}
              value={AFFIDAVIT_TYPE_OPTIONS.find((opt) => opt.value === loaiTuyenThe) || null}
              onChange={(option) => setLoaiTuyenThe(option ? option.value : null)}
              placeholder="Chọn loại tuyên thệ"
              isClearable
              className="mt-1 w-full text-left"
            />
          </div>
        )}

        {typeof setTrangThaiAffidavit === "function" && (
          <div>
            <label className="block text-gray-700 text-left">Trạng thái Affidavit</label>
            <Select
              options={AFFIDAVIT_STATUS_OPTIONS}
              value={AFFIDAVIT_STATUS_OPTIONS.find((opt) => opt.value === trangThaiAffidavit) || null}
              onChange={(option) => setTrangThaiAffidavit(option ? option.value : "CHUA_DEN_HAN")}
              placeholder="Chọn trạng thái Affidavit"
              isClearable
              className="mt-1 w-full text-left"
            />
          </div>
        )}

        {loaiTuyenThe === "KHONG_SU_DUNG" && typeof setLyDoKhongSuDungChinhDang === "function" && (
          <div className="md:col-span-2">
            <label className="block text-gray-700 text-left">
              Lý do không sử dụng chính đáng (Force majeure / Bất khả kháng / Pháp lý)
            </label>
            <Input.TextArea
              rows={2}
              value={lyDoKhongSuDungChinhDang || ""}
              onChange={(e) => setLyDoKhongSuDungChinhDang(e.target.value)}
              placeholder="Nêu rõ lý do chính đáng dẫn đến việc không sử dụng tại Campuchia..."
              className="mt-1 w-full"
            />
          </div>
        )}

        {typeof setSoThongBaoGhiNhan === "function" && (
          <div>
            <label className="block text-gray-700 text-left">Số thông báo ghi nhận từ Cục</label>
            <input
              value={soThongBaoGhiNhan || ""}
              onChange={(e) => setSoThongBaoGhiNhan(e.target.value)}
              placeholder="Số thông báo ghi nhận"
              className="w-full p-2 mt-1 border rounded-lg text-input h-10"
            />
          </div>
        )}

        {typeof setFileThongBaoGhiNhan === "function" && (
          <div>
            <label className="block text-gray-700 text-left">Tệp thông báo ghi nhận (PDF / Ảnh)</label>
            <div className="mt-1 flex items-center gap-2">
              <Upload
                beforeUpload={handleUploadNotice}
                maxCount={1}
                accept=".pdf,.jpg,.jpeg,.png"
                showUploadList={false}
              >
                <Button icon={<UploadOutlined />} loading={uploadingFile}>
                  Tải lên thông báo
                </Button>
              </Upload>
              {fileThongBaoGhiNhan && (
                <span className="text-xs text-emerald-700 truncate max-w-[200px]">
                  ✔️ {fileThongBaoGhiNhan}
                </span>
              )}
            </div>
          </div>
        )}

        <div className="md:col-span-2">
          <label className="block text-gray-700 text-left">Ghi chú</label>
          <Input.TextArea
            rows={3}
            value={ghiChu || ""}
            onChange={(e) => setGhiChu(e.target.value)}
            placeholder="Nhập ghi chú nếu có"
            className="mt-1 w-full"
          />
        </div>
      </div>
    </div>
  );
};

export default FormAffidavit;
