import React from "react";
import { Steps } from "antd";

const { Step } = Steps;

const KH_STEPS = [
  { key: "DA_NOP_DON", label: "Nộp đơn" },
  { key: "HOAN_THANH_TAI_LIEU", label: "Hoàn thành tài liệu (POA/DOS)" },
  { key: "DANG_THAM_DINH", label: "Thẩm định (HT + ND)" },
  { key: "DA_CAP_VAN_BANG_DIEN_TU", label: "Đã cấp văn bằng (GCNĐKNH)" },
];

const DonProgress_KH = ({
  trangThaiHoSoKH,
  trangThaiHieuLucKH,
  trangThaiDon,
  ngayHoanThanhHSTL,
}) => {
  const resolveIndex = () => {
    if (
      trangThaiHieuLucKH === "DA_CAP_CHO_CONG_BO" ||
      trangThaiHieuLucKH === "DA_CONG_BO_CHO_PHAN_DOI" ||
      trangThaiHieuLucKH === "DANG_GIAI_QUYET_PHAN_DOI" ||
      trangThaiHieuLucKH === "DANG_CO_HIEU_LUC_ON_DINH"
    ) {
      return 3;
    }

    if (trangThaiHoSoKH === "DA_CAP_VAN_BANG_DIEN_TU") return 3;
    if (
      trangThaiHoSoKH === "DANG_THAM_DINH" ||
      trangThaiHoSoKH === "THONG_BAO_TU_CHOI_TAM_THOI" ||
      trangThaiHoSoKH === "HET_HIEU_LUC_TU_BO"
    ) {
      return 2;
    }

    const normalized = String(trangThaiDon || "").trim().toLowerCase();
    if (
      normalized.includes("đã cấp") ||
      normalized.includes("cấp văn bằng") ||
      normalized.includes("hoàn tất nhận bằng") ||
      normalized.includes("gửi bằng") ||
      normalized.includes("chấp nhận cấp văn bằng")
    ) {
      return 3;
    }
    if (
      normalized.includes("thẩm định") ||
      normalized.includes("từ chối") ||
      normalized.includes("từ bỏ") ||
      normalized.includes("phản đối")
    ) {
      return 2;
    }
    if (normalized.includes("hoàn thành tài liệu") || normalized.includes("hoàn thành hồ sơ") || ngayHoanThanhHSTL) {
      return 1;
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
