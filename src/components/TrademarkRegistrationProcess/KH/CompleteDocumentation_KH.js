import React from "react";
import { DatePicker } from "antd";
import dayjs from "dayjs";
import "dayjs/locale/vi";

const CompleteDocumentation_KH = ({
  ngayHoanThanhHSTL_DuKien,
  ngayHoanThanhHSTL,
  setNgayHoanThanhHSTL,
  isViewOnly = false,
}) => {
  return (
    <div className="flex-1 mt-4 p-4 rounded-lg border border-gray-200 bg-gray-50/70">
      <h3 className="text-lg font-semibold text-[#009999] mb-3">
        📌 Hoàn thành tài liệu (POA/DOS)
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-gray-700 text-left text-sm font-medium">
            Hạn hoàn thành tài liệu bắt buộc (Ngày nộp đơn + 2 tháng)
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
      </div>
    </div>
  );
};

export default CompleteDocumentation_KH;
