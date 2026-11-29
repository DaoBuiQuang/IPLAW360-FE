import React, { useEffect, useState } from "react";
import { Modal, Input, Tag } from "antd";
import callAPI from "../../utils/api";
import { showSuccess, showError } from "./Notification";
import {
  savePendingExportCache,
  notifyTraineeRequestsUpdated,
} from "../../utils/traineeRequestHelper";

/**
 * Host toàn cục lắng nghe sự kiện `trainee:open-request` để mở Modal gửi yêu cầu
 * Xóa dữ liệu hoặc Xuất file lên Admin cho tài khoản Thực tập sinh (`trainee`).
 */
function TraineeRequestGlobalHost() {
  const [open, setOpen] = useState(false);
  const [reqDetail, setReqDetail] = useState(null);
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const handler = (event) => {
      const detail = event?.detail;
      if (!detail) return;
      setReqDetail(detail);
      setReason("");
      setOpen(true);
    };
    window.addEventListener("trainee:open-request", handler);
    return () => window.removeEventListener("trainee:open-request", handler);
  }, []);

  const handleClose = () => {
    if (submitting) return;
    setOpen(false);
    setReqDetail(null);
    setReason("");
  };

  const handleSubmit = async () => {
    if (!reqDetail) return;
    const trimmedReason = reason.trim();
    if (!trimmedReason) {
      showError("Thiếu thông tin", "Vui lòng nhập lý do gửi yêu cầu cho Admin.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await callAPI({
        method: "post",
        endpoint: "/trainee-requests/create",
        data: {
          actionType: reqDetail.actionType,
          moduleName: reqDetail.moduleName,
          targetId: reqDetail.targetId ?? null,
          targetLabel: reqDetail.targetLabel || reqDetail.moduleName,
          requestPayload: reqDetail.requestPayload || {},
          reason: trimmedReason,
        },
      });

      const createdId = res?.data?.id || res?.request?.id || res?.id;
      if (reqDetail.actionType === "EXPORT" && reqDetail.clientExportCache && createdId) {
        savePendingExportCache(createdId, reqDetail.clientExportCache);
      }

      notifyTraineeRequestsUpdated();
      showSuccess(
        "Đã gửi yêu cầu lên Admin",
        reqDetail.actionType === "DELETE"
          ? "Yêu cầu xóa dữ liệu đã được gửi. Vui lòng chờ Admin phê duyệt."
          : "Yêu cầu xuất file đã được gửi. Sau khi Admin duyệt, bạn có thể tải file tại mục 'Yêu cầu của tôi' hoặc bấm xuất lại."
      );
      reqDetail.onSubmitted?.(res);
      handleClose();
    } catch (error) {
      showError("Không thể gửi yêu cầu", "Đã xảy ra lỗi khi gửi yêu cầu phê duyệt.", error);
    } finally {
      setSubmitting(false);
    }
  };

  const isDelete = reqDetail?.actionType === "DELETE";

  return (
    <Modal
      title={
        <div className="flex items-center gap-2">
          <span>Gửi yêu cầu phê duyệt lên Admin</span>
          {reqDetail?.actionType && (
            <Tag color={isDelete ? "red" : "blue"}>
              {isDelete ? "XÓA DỮ LIỆU" : "XUẤT FILE"}
            </Tag>
          )}
        </div>
      }
      open={open}
      onCancel={handleClose}
      onOk={handleSubmit}
      confirmLoading={submitting}
      okText="Gửi yêu cầu"
      cancelText="Hủy"
      okButtonProps={{
        style: {
          backgroundColor: isDelete ? "#dc2626" : "#009999",
          borderColor: isDelete ? "#dc2626" : "#009999",
        },
      }}
      width={540}
    >
      {reqDetail && (
        <div className="space-y-3 py-1 text-left">
          <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-800">
            Tài khoản Thực tập sinh cần được cấp <b>Admin</b> phê duyệt trước khi thực hiện thao tác{" "}
            <b>{isDelete ? "xóa dữ liệu" : "xuất file"}</b> ngoài module Timesheet.
          </div>

          <div className="bg-gray-50 p-3 rounded-lg border text-sm space-y-1">
            <div>
              <span className="text-gray-500">Module / Chức năng: </span>
              <span className="font-semibold text-gray-800">{reqDetail.moduleName}</span>
            </div>
            <div>
              <span className="text-gray-500">Đối tượng / Tên file: </span>
              <span className="font-semibold text-indigo-700">
                {reqDetail.targetLabel || reqDetail.targetId || "—"}
              </span>
            </div>
            {reqDetail.targetId && (
              <div>
                <span className="text-gray-500">Mã định danh: </span>
                <span className="font-mono text-gray-700">{String(reqDetail.targetId)}</span>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Lý do đề nghị <span className="text-red-500">*</span>
            </label>
            <Input.TextArea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={
                isDelete
                  ? "Nhập rõ lý do cần xóa bản ghi này..."
                  : "Nhập rõ mục đích cần xuất file này..."
              }
              maxLength={1000}
              showCount
            />
          </div>
        </div>
      )}
    </Modal>
  );
}

export default TraineeRequestGlobalHost;
