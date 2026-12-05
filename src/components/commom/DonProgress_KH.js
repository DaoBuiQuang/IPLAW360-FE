import React from "react";
import { Steps } from "antd";

const { Step } = Steps;

const KH_STEPS = [
  { key: "KHOI_TAO_TRA_CUU", label: "Khởi tạo / Tra cứu sơ bộ" },
  { key: "DA_NOP_DON", label: "Đã nộp đơn" },
  { key: "DANG_THAM_DINH", label: "Đang thẩm định (Hình thức & Nội dung)" },
  { key: "THONG_BAO_TU_CHOI_TAM_THOI", label: "Thông báo từ chối tạm thời" },
  { key: "DA_CAP_VAN_BANG_DIEN_TU", label: "Cấp văn bằng điện tử" },
  { key: "DA_CONG_BO_CHO_PHAN_DOI", label: "Đã công bố – Chờ phản đối (90 ngày)" },
  { key: "DANG_CO_HIEU_LUC_ON_DINH", label: "Đang có hiệu lực ổn định" },
];

const LEGACY_STATUS_TO_INDEX = {
  "Khởi tạo / Tra cứu sơ bộ": 0,
  "Nộp đơn": 1,
  "Đã nộp đơn": 1,
  "Hoàn thành hồ sơ tài liệu": 1,
  "Thẩm định": 2,
  "Thẩm định hình thức": 2,
  "Thẩm định nội dung": 2,
  "Đang thẩm định": 2,
  "Thông báo từ chối tạm thời": 3,
  "Hết hiệu lực / Từ bỏ đơn": 3,
  "Hoàn tất nhận bằng": 4,
  "Gửi bằng cho khách hàng": 4,
  "Đơn đăng ký hoàn tất": 4,
  "Cấp văn bằng điện tử": 4,
  "Đã công bố – Trong thời hạn phản đối": 5,
  "Đang giải quyết phản đối": 5,
  "Đang có hiệu lực ổn định": 6,
};

const DonProgress_KH = ({ trangThaiHoSoKH, trangThaiHieuLucKH, trangThaiDon }) => {
  const resolveIndex = () => {
    if (trangThaiHieuLucKH) {
      if (trangThaiHieuLucKH === "DANG_CO_HIEU_LUC_ON_DINH") return 6;
      if (
        trangThaiHieuLucKH === "DA_CONG_BO_CHO_PHAN_DOI" ||
        trangThaiHieuLucKH === "DANG_GIAI_QUYET_PHAN_DOI"
      ) {
        return 5;
      }
      if (trangThaiHieuLucKH === "DA_CAP_CHO_CONG_BO") return 4;
    }

    if (trangThaiHoSoKH) {
      const idx = KH_STEPS.findIndex((s) => s.key === trangThaiHoSoKH);
      if (idx !== -1) return idx;
      if (trangThaiHoSoKH === "HET_HIEU_LUC_TU_BO") return 3;
    }

    if (trangThaiDon && LEGACY_STATUS_TO_INDEX[trangThaiDon] !== undefined) {
      return LEGACY_STATUS_TO_INDEX[trangThaiDon];
    }
    return 0;
  };

  const currentIndex = resolveIndex();
  const isErrorState =
    trangThaiHoSoKH === "HET_HIEU_LUC_TU_BO" ||
    trangThaiHieuLucKH === "BI_HUY_BO" ||
    trangThaiHieuLucKH === "CHAM_DUT_HIEU_LUC";

  return (
    <div className="text-xs mt-0 mb-auto p-0 don-progress" style={{ marginTop: 16 }}>
      <Steps
        direction="vertical"
        size="small"
        current={currentIndex}
        status={isErrorState ? "error" : "process"}
      >
        {KH_STEPS.map((step) => (
          <Step
            key={step.key}
            title={
              <span className="text-xs break-words text-left leading-tight">
                {step.label}
              </span>
            }
          />
        ))}
      </Steps>
    </div>
  );
};

export default DonProgress_KH;
