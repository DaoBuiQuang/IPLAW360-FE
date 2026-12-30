import React, { useState } from "react";
import { useSelector } from "react-redux";
import Swal from "sweetalert2";
import { Button } from "antd";
import { Trash2 } from "lucide-react";
import callAPI from "../../../utils/api";
import { isAdminRole } from "../../../features/accountRoles";
import { showError, showSuccess } from "../../../components/commom/Notification";
import { canDeleteBatch, formatFriendlyImportError } from "../autoFillConstants";

/** Nút xóa lô nhập liệu — chỉ hiển thị với Admin và lô chưa ghi vào hệ thống. */
function DeleteBatchButton({ batch, onDeleted, size = "small", endpointPrefix = "/autofill/batches" }) {
  const role = useSelector((state) => state.auth?.role || "");
  const [deleting, setDeleting] = useState(false);

  if (!isAdminRole(role) || !canDeleteBatch(batch)) return null;

  const handleDelete = async () => {
    const confirm = await Swal.fire({
      icon: "warning",
      title: "Xóa lô nhập liệu?",
      text: `Lô ${batch.maBatch || `#${batch.id}`} sẽ bị xóa vĩnh viễn, không thể khôi phục.`,
      showCancelButton: true,
      confirmButtonText: "Xóa lô",
      cancelButtonText: "Hủy",
      confirmButtonColor: "#dc2626",
    });
    if (!confirm.isConfirmed) return;

    setDeleting(true);
    try {
      await callAPI({ method: "delete", endpoint: `${endpointPrefix}/${batch.id}` });
      showSuccess("Đã xóa lô nhập liệu", batch.maBatch || "");
      onDeleted?.(batch);
    } catch (err) {
      showError("Không xóa được lô", formatFriendlyImportError(err));
      if ([404, 409].includes(err?.response?.status)) onDeleted?.(batch, true);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Button size={size} danger loading={deleting} icon={<Trash2 size={13} />} onClick={handleDelete}>
      Xóa lô
    </Button>
  );
}

export default DeleteBatchButton;
