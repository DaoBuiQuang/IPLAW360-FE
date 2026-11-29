import React, { useState } from "react";
import { Modal, Radio } from "antd";
import { useNavigate } from "react-router-dom";

/**
 * Modal chọn luồng Thêm mới cho Đơn sửa đổi (SD) hoặc Đơn chuyển quyền sở hữu (CQ)
 * Gồm 3 lựa chọn:
 *  a. existing       : Chọn từ danh sách đơn đăng ký gốc do IPAC quản lý
 *  b. transfer_follow: Tạo đơn chuyển đại diện cho IPAC trước khi sửa đổi / CQSH và THEO ĐUỔI (trạng thái mặc định "1" - Đang giải quyết)
 *  c. assigned_only  : Tạo đơn SD / CQSH được chỉ định nghiệp vụ cho IPAC, KHÔNG THEO ĐUỔI (khóa checkbox "Đơn được chỉ định nghiệp vụ cho IPAC", trạng thái mặc định "6" - Không theo đuổi, duyệt chấp thuận không sinh đơn mới)
 */
function CreateFollowUpAppModal({ open, onClose, flowType = "SD", country = "VN" }) {
  const navigate = useNavigate();
  const [mode, setMode] = useState("existing");

  const isSD = flowType === "SD";
  const isKH = country === "KH";
  const flowLabel = isSD ? "đơn sửa đổi" : "đơn chuyển quyền sở hữu";
  const actionLabel = isSD ? "sửa đổi" : "chuyển quyền sở hữu";

  const optionBLabel = `Tạo đơn chuyển đại diện cho IPAC trước khi ${actionLabel} và THEO ĐUỔI`;
  const optionCLabel = `Tạo ${flowLabel} được chỉ định nghiệp vụ cho IPAC, KHÔNG THEO ĐUỔI`;

  const handleConfirm = () => {
    onClose?.();
    const addAppPath = isKH ? "/applicationadd_kh" : "/applicationadd";
    if (mode === "transfer_follow") {
      navigate(addAppPath, {
        state: {
          fromFlow: flowType,
          flowMode: "transfer_follow",
          country,
          autoTiepNhan: true,
          isChiDinhNghiepVu: false,
          defaultStatus: "1",
        },
      });
    } else if (mode === "assigned_only") {
      navigate(addAppPath, {
        state: {
          fromFlow: flowType,
          flowMode: "assigned_only",
          country,
          autoTiepNhan: true,
          isChiDinhNghiepVu: true,
          defaultStatus: "6",
        },
      });
    } else {
      navigate(isKH ? "/applicationlist_kh" : "/applicationlist");
    }
  };

  return (
    <Modal
      title={`Thêm mới ${flowLabel} (${isKH ? "Campuchia" : "Việt Nam"})`}
      open={open}
      onCancel={onClose}
      onOk={handleConfirm}
      okText="Tiếp tục"
      cancelText="Hủy"
      okButtonProps={{ style: { backgroundColor: "#009999", borderColor: "#009999" } }}
      width={650}
    >
      <div className="py-2 space-y-2.5">
        <p className="text-sm text-gray-600 m-0">
          Chọn phương thức lập {flowLabel}:
        </p>
        <Radio.Group
          value={mode}
          onChange={(e) => setMode(e.target.value)}
          className="flex flex-col gap-2.5 w-full"
        >
          <div
            onClick={() => setMode("existing")}
            className={`px-3.5 py-2.5 rounded-lg border cursor-pointer transition ${
              mode === "existing"
                ? "border-teal-500 bg-teal-50/60"
                : "border-gray-200 hover:border-gray-300"
            }`}
          >
            <Radio value="existing" className="font-medium text-gray-800 whitespace-normal">
              Chọn từ danh sách Đơn đăng ký gốc do IPAC quản lý
            </Radio>
          </div>

          <div
            onClick={() => setMode("transfer_follow")}
            className={`px-3.5 py-2.5 rounded-lg border cursor-pointer transition ${
              mode === "transfer_follow"
                ? "border-teal-500 bg-teal-50/60"
                : "border-gray-200 hover:border-gray-300"
            }`}
          >
            <Radio value="transfer_follow" className="font-medium text-gray-800 whitespace-normal">
              {optionBLabel}
            </Radio>
          </div>

          <div
            onClick={() => setMode("assigned_only")}
            className={`px-3.5 py-2.5 rounded-lg border cursor-pointer transition ${
              mode === "assigned_only"
                ? "border-teal-500 bg-teal-50/60"
                : "border-gray-200 hover:border-gray-300"
            }`}
          >
            <Radio value="assigned_only" className="font-medium text-gray-800 whitespace-normal">
              {optionCLabel}
            </Radio>
          </div>
        </Radio.Group>
      </div>
    </Modal>
  );
}

export default CreateFollowUpAppModal;
