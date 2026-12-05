import React from "react";
import dayjs from "dayjs";
import { DatePicker, Input, Checkbox, Radio } from "antd";
import Select from "react-select";
import "dayjs/locale/vi";
import { LOAI_BAN_NOP_OPTIONS } from "../../constants/gcnCamConstants";

const { TextArea } = Input;

const FormSuaDoiBang_KH = ({
  isEditOnly = false,
  ngayYeuCau,
  setNgayYeuCau,
  lanSuaDoi,
  setLanSuaDoi,
  suaDoiDaiDien,
  setSuaDoiDaiDien,
  ndSuaDoiDaiDien,
  setNdSuaDoiDaiDien,
  suaDoiTenChuBang,
  setSuaDoiTenChuBang,
  ndSuaDoiTenChuBang,
  setNdSuaDoiTenChuBang,
  suaDoiDiaChi,
  setSuaDoiDiaChi,
  ndSuaDoiDiaChi,
  setNdSuaDoiDiaChi,
  suaNhan,
  setSuaNhan,
  ndSuaNhan,
  setNdSuaNhan,
  suaNhomSPDV,
  setSuaNhomSPDV,
  ndSuaNhomSPDV,
  setNdSuaNhomSPDV,
  moTaSuaDoi,
  setMoTaSuaDoi,
  ngayGhiNhanSuaDoi,
  setNgayGhiNhanSuaDoi,
  soQuyetDinh,
  setSoQuyetDinh,
  ngayQuyetDinh,
  setNgayQuyetDinh,
  duocGhiNhanSuaDoi,
  setDuocGhiNhanSuaDoi,
  soDonSD,
  setSoDonSD,
  trangThaiDuyet = 0,
  setTrangThaiDuyet,
  daCongChungGUQ,
  setDaCongChungGUQ,
  trangThaiBanGocGUQ,
  setTrangThaiBanGocGUQ,
  trangThaiBanGocTaiLieu,
  setTrangThaiBanGocTaiLieu,
  hanNopBanGoc,
  setHanNopBanGoc,
  ngayNopBanGoc,
  setNgayNopBanGoc,
}) => {
  const renderSuaDoiItem = (label, checked, setChecked, value, setValue) => (
    <div className="border rounded-lg p-3 bg-gray-50 space-y-2">
      <div className="flex items-start gap-2">
        <Checkbox
          checked={checked || false}
          onChange={(e) => setChecked?.(e.target.checked)}
          className="!m-0"
          disabled={isEditOnly}
        />
        <span className="font-medium">{label}</span>
      </div>
      {checked && (
        <Input.TextArea
          rows={2}
          placeholder={`Nhập nội dung sửa đổi ${label.toLowerCase()}`}
          value={value || ""}
          onChange={(e) => setValue?.(e.target.value)}
          disabled={isEditOnly}
        />
      )}
    </div>
  );

  return (
    <div className="flex-1 space-y-4">
      <h3 className="text-lg font-semibold text-[#009999] mb-2 uppercase">
        📌 Thông tin đơn sửa đổi văn bằng (Campuchia)
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-gray-700 text-left">Số đơn sửa đổi</label>
          <Input
            value={soDonSD}
            onChange={(e) => setSoDonSD(e.target.value)}
            placeholder="Nhập số đơn sửa đổi"
            disabled={isEditOnly}
          />
        </div>

        <div>
          <label className="block text-gray-700 text-left">Ngày yêu cầu sửa đổi</label>
          <DatePicker
            value={ngayYeuCau ? dayjs(ngayYeuCau) : null}
            onChange={(date) => {
              const formatted = date ? date.format("YYYY-MM-DD") : null;
              setNgayYeuCau(formatted);
              if (formatted && typeof setHanNopBanGoc === "function" && !hanNopBanGoc) {
                setHanNopBanGoc(dayjs(formatted).add(1, "month").format("YYYY-MM-DD"));
              }
            }}
            format="DD/MM/YYYY"
            className="w-full"
            disabled={isEditOnly}
          />
        </div>

        <div>
          <label className="block text-gray-700 text-left">Lần sửa đổi</label>
          <Input
            type="number"
            min={1}
            value={lanSuaDoi || 1}
            onChange={(e) => setLanSuaDoi(e.target.value)}
            disabled={isEditOnly}
          />
        </div>
      </div>

      <div className="space-y-3">
        {renderSuaDoiItem("Đại diện", suaDoiDaiDien, setSuaDoiDaiDien, ndSuaDoiDaiDien, setNdSuaDoiDaiDien)}
        {renderSuaDoiItem("Tên chủ văn bằng", suaDoiTenChuBang, setSuaDoiTenChuBang, ndSuaDoiTenChuBang, setNdSuaDoiTenChuBang)}
        {renderSuaDoiItem("Địa chỉ chủ văn bằng", suaDoiDiaChi, setSuaDoiDiaChi, ndSuaDoiDiaChi, setNdSuaDoiDiaChi)}
        {renderSuaDoiItem("Mẫu nhãn", suaNhan, setSuaNhan, ndSuaNhan, setNdSuaNhan)}
        {renderSuaDoiItem("Danh mục nhóm SP/DV", suaNhomSPDV, setSuaNhomSPDV, ndSuaNhomSPDV, setNdSuaNhomSPDV)}
      </div>

      {/* Theo dõi nộp bản giấy gốc công chứng */}
      <div className="p-4 rounded-lg border border-teal-200 bg-teal-50/40 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold text-gray-800 text-sm">
            📄 Theo dõi nộp bản gốc công chứng (GUQ & Tài liệu chứng minh)
          </span>
          <label className="flex items-center gap-2 text-xs font-medium text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(daCongChungGUQ)}
              onChange={(e) => setDaCongChungGUQ?.(e.target.checked)}
              className="h-4 w-4 accent-[#009999]"
            />
            GUQ đã công chứng (không cần hợp pháp hóa lãnh sự)
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs text-gray-700 text-left mb-1">
              Trạng thái bản gốc GUQ
            </label>
            <Select
              options={LOAI_BAN_NOP_OPTIONS}
              value={
                LOAI_BAN_NOP_OPTIONS.find((o) => o.value === (trangThaiBanGocGUQ || "CHUA_NOP")) ||
                LOAI_BAN_NOP_OPTIONS[0]
              }
              onChange={(opt) => setTrangThaiBanGocGUQ?.(opt ? opt.value : "CHUA_NOP")}
              className="text-left text-xs"
            />
          </div>

          <div>
            <label className="block text-xs text-gray-700 text-left mb-1">
              Trạng thái tài liệu chứng minh
            </label>
            <Select
              options={LOAI_BAN_NOP_OPTIONS}
              value={
                LOAI_BAN_NOP_OPTIONS.find(
                  (o) => o.value === (trangThaiBanGocTaiLieu || "CHUA_NOP")
                ) || LOAI_BAN_NOP_OPTIONS[0]
              }
              onChange={(opt) => setTrangThaiBanGocTaiLieu?.(opt ? opt.value : "CHUA_NOP")}
              className="text-left text-xs"
            />
          </div>

          <div>
            <label className="block text-xs text-gray-700 text-left mb-1">
              Hạn nộp bản gốc (+1 tháng)
            </label>
            <DatePicker
              value={hanNopBanGoc ? dayjs(hanNopBanGoc) : null}
              onChange={(d) => setHanNopBanGoc?.(d ? d.format("YYYY-MM-DD") : null)}
              format="DD/MM/YYYY"
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-xs text-gray-700 text-left mb-1">
              Ngày nộp bản gốc thực tế
            </label>
            <DatePicker
              value={ngayNopBanGoc ? dayjs(ngayNopBanGoc) : null}
              onChange={(d) => setNgayNopBanGoc?.(d ? d.format("YYYY-MM-DD") : null)}
              format="DD/MM/YYYY"
              className="w-full"
            />
          </div>
        </div>
      </div>

      {/* Trạng thái xét duyệt */}
      <div className="p-4 rounded-lg border border-blue-200 bg-blue-50/40 space-y-3">
        <label className="block font-semibold text-gray-800 text-left">
          Trạng thái ghi nhận sửa đổi của Cục Campuchia
        </label>
        <Radio.Group
          value={
            typeof setTrangThaiDuyet === "function"
              ? Number(trangThaiDuyet ?? (duocGhiNhanSuaDoi ? 1 : 0))
              : duocGhiNhanSuaDoi
              ? 1
              : 0
          }
          onChange={(e) => {
            const val = Number(e.target.value);
            setTrangThaiDuyet?.(val);
            setDuocGhiNhanSuaDoi?.(val === 1);
          }}
          className="flex flex-wrap gap-4"
        >
          <Radio value={0}>⏳ Chưa chấp thuận</Radio>
          <Radio value={1}>✅ Đã ghi nhận sửa đổi</Radio>
          <Radio value={2}>❌ Từ chối</Radio>
        </Radio.Group>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
          <div>
            <label className="block text-gray-700 text-left text-xs">Ngày ghi nhận sửa đổi</label>
            <DatePicker
              value={ngayGhiNhanSuaDoi ? dayjs(ngayGhiNhanSuaDoi) : null}
              onChange={(date) => setNgayGhiNhanSuaDoi(date ? date.format("YYYY-MM-DD") : null)}
              format="DD/MM/YYYY"
              className="w-full mt-1"
            />
          </div>
          {typeof setSoQuyetDinh === "function" && (
            <div>
              <label className="block text-gray-700 text-left text-xs">Số quyết định</label>
              <Input
                value={soQuyetDinh || ""}
                onChange={(e) => setSoQuyetDinh(e.target.value)}
                placeholder="Số quyết định ghi nhận"
                className="mt-1"
              />
            </div>
          )}
          {typeof setNgayQuyetDinh === "function" && (
            <div>
              <label className="block text-gray-700 text-left text-xs">Ngày quyết định</label>
              <DatePicker
                value={ngayQuyetDinh ? dayjs(ngayQuyetDinh) : null}
                onChange={(date) => setNgayQuyetDinh(date ? date.format("YYYY-MM-DD") : null)}
                format="DD/MM/YYYY"
                className="w-full mt-1"
              />
            </div>
          )}
        </div>
      </div>

      <div>
        <label className="block text-gray-700 text-left">Ghi chú / mô tả</label>
        <TextArea
          rows={3}
          value={moTaSuaDoi || ""}
          onChange={(e) => setMoTaSuaDoi(e.target.value)}
          placeholder="Nhập ghi chú về đơn sửa đổi..."
        />
      </div>
    </div>
  );
};

export default FormSuaDoiBang_KH;
