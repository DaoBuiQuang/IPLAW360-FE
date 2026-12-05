import React from "react";
import Select from "react-select";
import { DatePicker } from "antd";
import dayjs from "dayjs";
import "dayjs/locale/vi";
import { LOAI_BAN_NOP_OPTIONS } from "../../../constants/gcnCamConstants";

const CompleteDocumentation_KH = ({
  ngayHoanThanhHSTL_DuKien,
  ngayHoanThanhHSTL,
  setNgayHoanThanhHSTL,
  trangThaiBanGocGUQ,
  setTrangThaiBanGocGUQ,
  hanNopBanGocGUQ,
  ngayNopBanGocGUQ,
  setNgayNopBanGocGUQ,
  coQuyenUuTien,
  hanNopBanGocUuTien,
  daNopBanGocUuTien,
  setDaNopBanGocUuTien,
  isViewOnly = false,
}) => {
  return (
    <div className="flex-1 mt-4 p-4 rounded-lg border border-gray-200 bg-gray-50/70">
      <h3 className="text-lg font-semibold text-[#009999] mb-3">
        📌 Theo dõi bổ sung bản gốc & Hoàn thành tài liệu (Campuchia)
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-gray-700 text-left text-sm font-medium">
            Hạn hoàn thành tài liệu bắt buộc dự kiến (Ngày nộp đơn + 2 tháng)
          </label>
          <DatePicker
            value={ngayHoanThanhHSTL_DuKien ? dayjs(ngayHoanThanhHSTL_DuKien) : null}
            format="DD/MM/YYYY"
            placeholder="Tự tính = Ngày nộp đơn + 2 tháng"
            className="mt-1 w-full"
            disabled
          />
        </div>

        <div>
          <label className="block text-gray-700 text-left text-sm font-medium">
            Ngày hoàn thành hồ sơ tài liệu
          </label>
          <DatePicker
            value={ngayHoanThanhHSTL ? dayjs(ngayHoanThanhHSTL) : null}
            onChange={(date) => {
              setNgayHoanThanhHSTL(
                dayjs.isDayjs(date) && date.isValid() ? date.format("YYYY-MM-DD") : null
              );
            }}
            format="DD/MM/YYYY"
            placeholder="Chọn ngày hoàn thành tài liệu"
            className="mt-1 w-full"
            disabled={isViewOnly}
          />
        </div>

        <div>
          <label className="block text-gray-700 text-left text-sm font-medium">
            Hạn bổ sung bản gốc GUQ (Ngày nộp đơn + 1 tháng)
          </label>
          <DatePicker
            value={hanNopBanGocGUQ ? dayjs(hanNopBanGocGUQ) : null}
            format="DD/MM/YYYY"
            placeholder="Tự tính = Ngày nộp đơn + 1 tháng"
            className="mt-1 w-full"
            disabled
          />
        </div>

        <div>
          <label className="block text-gray-700 text-left text-sm font-medium">
            Trạng thái nộp Giấy ủy quyền (Công chứng)
          </label>
          <Select
            options={LOAI_BAN_NOP_OPTIONS}
            value={
              LOAI_BAN_NOP_OPTIONS.find((o) => o.value === trangThaiBanGocGUQ) ||
              LOAI_BAN_NOP_OPTIONS[0]
            }
            onChange={(opt) => setTrangThaiBanGocGUQ?.(opt ? opt.value : "CHUA_NOP")}
            isDisabled={isViewOnly}
            className="mt-1 text-left"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-gray-700 text-left text-sm font-medium">
            Ngày nộp bản gốc GUQ thực tế
          </label>
          <DatePicker
            value={ngayNopBanGocGUQ ? dayjs(ngayNopBanGocGUQ) : null}
            onChange={(date) => {
              setNgayNopBanGocGUQ?.(
                dayjs.isDayjs(date) && date.isValid() ? date.format("YYYY-MM-DD") : null
              );
            }}
            format="DD/MM/YYYY"
            placeholder="Chọn ngày nộp bản gốc GUQ"
            className="mt-1 w-full"
            disabled={isViewOnly}
          />
        </div>

        {coQuyenUuTien && (
          <>
            <div>
              <label className="block text-gray-700 text-left text-sm font-medium">
                Hạn nộp bản gốc tài liệu ưu tiên (Ngày nộp đơn + 1 tháng)
              </label>
              <DatePicker
                value={hanNopBanGocUuTien ? dayjs(hanNopBanGocUuTien) : null}
                format="DD/MM/YYYY"
                placeholder="Tự tính = Ngày nộp đơn + 1 tháng"
                className="mt-1 w-full"
                disabled
              />
            </div>

            <div className="flex items-center gap-2 pt-6">
              <input
                id="daNopBanGocUuTienKH"
                type="checkbox"
                checked={Boolean(daNopBanGocUuTien)}
                onChange={(e) => setDaNopBanGocUuTien?.(e.target.checked)}
                disabled={isViewOnly}
                className="h-4 w-4 accent-[#009999]"
              />
              <label
                htmlFor="daNopBanGocUuTienKH"
                className="text-sm font-medium text-gray-700 cursor-pointer"
              >
                Đã nộp bổ sung bản gốc tài liệu ưu tiên (bản sao chứng thực & bản dịch)
              </label>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default CompleteDocumentation_KH;
