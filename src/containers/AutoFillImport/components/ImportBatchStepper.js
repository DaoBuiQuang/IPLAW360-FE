import React from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Alert, Tag } from "antd";
import { isAdminRole, isTraineeRole } from "../../../features/accountRoles";
import { BATCH_STATUS_META, getBatchSteps, renderStatusTag } from "../autoFillConstants";

export function TraineeImportGuard({ children }) {
  const role = useSelector((state) => state.auth?.role || "");
  if (isTraineeRole(role)) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <Alert
          type="warning"
          showIcon
          message="Hạn chế quyền truy cập"
          description="Tài khoản thực tập sinh chưa được phân quyền sử dụng Quản lý nhập liệu."
        />
      </div>
    );
  }
  return children;
}

export function ImportPageHeader({
  title,
  batch = null,
  activeStep = 0, // 1..7 hoặc 1..5 cho quy trình tạo/xử lý lô, 0 với các màn danh sách
  activeStepKey = null,
  rightExtra = null,
  onBeforeStepChange = null,
  basePath = "/vn/import",
  pendingPath = null,
}) {
  const navigate = useNavigate();
  const auth = useSelector((state) => state.auth || {});
  const requireApproval = useSelector((state) =>
    Boolean(state.ui?.autoFillSettings?.requireApproval)
  );
  const steps = getBatchSteps(requireApproval);
  const matchedStep = activeStepKey ? steps.find((s) => s.key === activeStepKey) : null;
  const resolvedActiveStepId = matchedStep ? matchedStep.id : activeStep;
  const isApprover =
    isAdminRole(auth.role) || String(auth.role || "").trim().toLowerCase() === "manager";

  const handleStepClick = async (stepItem) => {
    if (!batch?.id) return;
    if (activeStepKey && stepItem.key === activeStepKey) return;
    if (typeof onBeforeStepChange === "function") {
      const canProceed = await onBeforeStepChange(stepItem);
      if (canProceed === false) return;
    }
    if (stepItem.key === "match") navigate(`${basePath}/batch/${batch.id}/match`);
    if (stepItem.key === "review") navigate(`${basePath}/batch/${batch.id}/review`);
    if (stepItem.key === "pending") navigate(pendingPath || `${basePath}/queue/pending`);
    if (stepItem.key === "approve") navigate(`${basePath}/batch/${batch.id}/approve`);
    if (stepItem.key === "result") navigate(`${basePath}/batch/${batch.id}/result`);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm px-5 py-4 mb-4 text-left">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-lg md:text-xl font-bold text-[#009999] m-0 text-left">{title}</h1>

        <div className="flex flex-wrap items-center gap-2">
          <Tag color={requireApproval && isApprover ? "green" : "blue"}>
            {requireApproval && isApprover ? "Người duyệt" : "Nhân sự nhập"} ({auth.maNhanSu || "NV"})
          </Tag>
          {rightExtra}
        </div>
      </div>

      {resolvedActiveStepId > 0 && (
        <div className="mt-3 pt-3 border-t border-slate-100 space-y-2">
          <div className="flex flex-wrap gap-1.5">
            {steps.map((st) => {
              const isCurrent = st.id === resolvedActiveStepId;
              const isDone = st.id < resolvedActiveStepId;
              const clickable = Boolean(batch?.id && st.id >= 3);
              return (
                <button
                  key={st.id}
                  type="button"
                  disabled={!clickable}
                  onClick={() => handleStepClick(st)}
                  className={`px-3 py-1 rounded border text-xs transition ${isCurrent
                    ? "bg-[#009999] text-white border-[#009999] font-semibold"
                    : isDone
                      ? "bg-teal-50 text-[#009999] border-teal-200 hover:bg-teal-100"
                      : "bg-slate-100 text-slate-500 border-slate-200"
                    } ${clickable ? "cursor-pointer" : "cursor-default"}`}
                >
                  {st.label}
                </button>
              );
            })}
          </div>

          {batch && (
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>
                Lô <b className="font-mono text-[#009999]">{batch.maBatch}</b>
              </span>
              <span>•</span>
              <span>Lần hiệu chỉnh {batch.revision || 1}</span>
              <span>•</span>
              {renderStatusTag(batch.trangThaiBatch, BATCH_STATUS_META)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
