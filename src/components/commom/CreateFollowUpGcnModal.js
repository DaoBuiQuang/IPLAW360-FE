import React, { useState } from "react";
import { Modal, Radio } from "antd";
import { useNavigate } from "react-router-dom";

const FLOW_LABELS = {
  SD: "Đơn sửa đổi Giấy chứng nhận",
  CQ: "Đơn chuyển nhượng Giấy chứng nhận",
  GH: "Đơn gia hạn Giấy chứng nhận",
  CL: "Đơn cấp lại Giấy chứng nhận",
};

/**
 * Modal chọn phương thức lập tờ khai sau cấp bằng (SĐ / CN / GH / CL)
 */
function CreateFollowUpGcnModal({ open, onClose, flowType = "SD" }) {
  const navigate = useNavigate();
  const [mode, setMode] = useState("existing");

  const flowLabel = FLOW_LABELS[flowType] || "Đơn dịch vụ Giấy chứng nhận";

  const handleConfirm = () => {
    onClose?.();
    if (mode === "create_new") {
      navigate("/gcn_nhadd", {
        state: { fromFlow: flowType },
      });
    } else {
      navigate("/gcn_nhlist", {
        state: { selectForFlow: flowType },
      });
    }
  };

  return (
    <Modal
      title={`Thêm mới ${flowLabel} (Việt Nam)`}
      open={open}
      onCancel={onClose}
      onOk={handleConfirm}
      okText="Tiếp tục"
      cancelText="Hủy"
      okButtonProps={{ style: { backgroundColor: "#009999", borderColor: "#009999" } }}
      width={620}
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
              Chọn từ danh sách Giấy chứng nhận đã có
            </Radio>
          </div>

          <div
            onClick={() => setMode("create_new")}
            className={`px-3.5 py-2.5 rounded-lg border cursor-pointer transition ${
              mode === "create_new"
                ? "border-teal-500 bg-teal-50/60"
                : "border-gray-200 hover:border-gray-300"
            }`}
          >
            <Radio value="create_new" className="font-medium text-gray-800 whitespace-normal">
              Tạo mới Giấy chứng nhận để lập {flowLabel}
            </Radio>
          </div>
        </Radio.Group>
      </div>
    </Modal>
  );
}

export default CreateFollowUpGcnModal;
