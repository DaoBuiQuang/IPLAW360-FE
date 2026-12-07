import React, { useState, useEffect } from "react";
import { Modal, Radio } from "antd";
import { useNavigate } from "react-router-dom";

export const KH_GCN_FLOW_LABELS = {
  GH: "Đơn gia hạn Giấy chứng nhận",
  SD: "Đơn sửa đổi Giấy chứng nhận",
  AFF: "Đơn nộp tuyên thệ sử dụng (Affidavit)",
  CQ: "Đơn chuyển nhượng Văn bằng",
  LX: "Hợp đồng chuyển quyền sử dụng (Li-xăng)",
};

/**
 * Modal chọn phương thức lập tờ khai dịch vụ sau cấp bằng tại Campuchia (GH / SD / AFF / CQ / LX)
 */
function CreateFollowUpGcnModal_KH({ open, onClose, flowType = "GH" }) {
  const navigate = useNavigate();
  const [mode, setMode] = useState("existing");

  useEffect(() => {
    if (open) {
      setMode("existing");
    }
  }, [open]);

  const flowLabel = KH_GCN_FLOW_LABELS[flowType] || "Đơn dịch vụ Giấy chứng nhận";

  const handleConfirm = () => {
    onClose?.();
    if (mode === "create_new") {
      navigate("/gcn_nh_camadd", {
        state: { fromFlow: flowType },
      });
    } else {
      navigate("/gcn_nh_camlist");
    }
  };

  return (
    <Modal
      title={`Thêm mới ${flowLabel} (Campuchia)`}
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

export default CreateFollowUpGcnModal_KH;
