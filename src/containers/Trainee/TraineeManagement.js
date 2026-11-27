import React, { useEffect, useState, useCallback } from "react";
import { useSelector } from "react-redux";
import { Modal, Input, Spin, Pagination, Tag, Checkbox, Select } from "antd";
import dayjs from "dayjs";
import callAPI from "../../utils/api";
import { isAdminRole } from "../../features/accountRoles";
import { showSuccess, showError } from "../../components/commom/Notification";
import { notifyTraineeRequestsUpdated } from "../../utils/traineeRequestHelper";

const STATUS_META = {
  PENDING: { label: "Chờ duyệt", color: "gold" },
  APPROVED: { label: "Đã duyệt", color: "blue" },
  EXECUTED: { label: "Đã thực thi", color: "green" },
  REJECTED: { label: "Từ chối", color: "red" },
  EXPIRED: { label: "Hết hạn", color: "default" },
};

function TraineeManagement() {
  const role = useSelector((state) => state.auth.role);
  const canManage = isAdminRole(role);

  const [loading, setLoading] = useState(false);
  const [requests, setRequests] = useState([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [totalItems, setTotalItems] = useState(0);
  const [pageIndex, setPageIndex] = useState(1);
  const [pageSize, setPageSize] = useState(15);

  // Filters
  const [statusFilter, setStatusFilter] = useState("PENDING");
  const [actionTypeFilter, setActionTypeFilter] = useState("");
  const [keyword, setKeyword] = useState("");

  // Approve modal
  const [approveTarget, setApproveTarget] = useState(null);
  const [approveNote, setApproveNote] = useState("");
  const [executeNow, setExecuteNow] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Reject modal
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectNote, setRejectNote] = useState("");

  const fetchRequests = useCallback(
    async (page = pageIndex, size = pageSize) => {
      if (!canManage) return;
      setLoading(true);
      try {
        const res = await callAPI({
          method: "post",
          endpoint: "/trainee-requests/list",
          data: {
            status: statusFilter || undefined,
            actionType: actionTypeFilter || undefined,
            keyword: keyword.trim() || undefined,
            pageIndex: page,
            pageSize: size,
          },
        });
        const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
        setRequests(list);
        setTotalItems(res?.pagination?.totalItems ?? res?.totalItems ?? list.length);
        setPendingCount(res?.pendingCount ?? 0);
      } catch (error) {
        console.error("Lỗi khi tải danh sách yêu cầu TTS:", error);
        setRequests([]);
      } finally {
        setLoading(false);
      }
    },
    [canManage, statusFilter, actionTypeFilter, keyword, pageIndex, pageSize]
  );

  useEffect(() => {
    fetchRequests(1, pageSize);
    setPageIndex(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, actionTypeFilter]);

  const openApproveModal = (item) => {
    setApproveTarget(item);
    setApproveNote("");
    setExecuteNow(true);
  };

  const handleConfirmApprove = async () => {
    if (!approveTarget) return;
    setSubmitting(true);
    try {
      await callAPI({
        method: "post",
        endpoint: "/trainee-requests/approve",
        data: {
          id: approveTarget.id,
          reviewNote: approveNote.trim() || null,
          executeNow: approveTarget.actionType === "DELETE" ? executeNow : false,
        },
      });
      showSuccess("Đã phê duyệt", "Phê duyệt yêu cầu của thực tập sinh thành công!");
      setApproveTarget(null);
      notifyTraineeRequestsUpdated();
      fetchRequests(pageIndex, pageSize);
    } catch (error) {
      showError("Thất bại", "Không thể phê duyệt yêu cầu.", error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmReject = async () => {
    if (!rejectTarget) return;
    if (!rejectNote.trim()) {
      showError("Thiếu thông tin", "Vui lòng nhập lý do từ chối.");
      return;
    }
    setSubmitting(true);
    try {
      await callAPI({
        method: "post",
        endpoint: "/trainee-requests/reject",
        data: {
          id: rejectTarget.id,
          reviewNote: rejectNote.trim(),
        },
      });
      showSuccess("Đã từ chối", "Đã từ chối yêu cầu của thực tập sinh.");
      setRejectTarget(null);
      notifyTraineeRequestsUpdated();
      fetchRequests(pageIndex, pageSize);
    } catch (error) {
      showError("Thất bại", "Không thể từ chối yêu cầu.", error);
    } finally {
      setSubmitting(false);
    }
  };

  if (!canManage) {
    return (
      <div className="p-6 bg-white rounded-lg shadow text-center text-red-600 font-medium">
        Chỉ tài khoản cấp Admin mới có quyền truy cập trang Quản lý Thực tập sinh.
      </div>
    );
  }

  return (
    <div className="p-4 bg-white rounded-xl shadow-md space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
        <div className="text-left">
          <h2 className="text-xl font-bold text-gray-800 uppercase m-0">
            🎓 Quản lý Thực tập sinh (Phê duyệt Xóa & Xuất file)
          </h2>
          <p className="text-xs text-gray-500 mt-1 mb-0">
            Theo dõi và phê duyệt các yêu cầu xóa dữ liệu hoặc xuất file ngoài module Timesheet do thực tập sinh gửi lên.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="px-3.5 py-2 rounded-lg bg-amber-50 border border-amber-200 text-sm">
            <span className="text-gray-600">Đang chờ duyệt: </span>
            <span className="font-bold text-amber-700 text-base">{pendingCount}</span>
          </div>
          <button
            type="button"
            onClick={() => fetchRequests(pageIndex, pageSize)}
            className="bg-[#009999] hover:bg-[#007a7a] text-white px-4 py-2 rounded-lg text-sm font-medium transition"
          >
            Làm mới
          </button>
        </div>
      </div>

      {/* Bộ lọc */}
      <div className="flex flex-wrap gap-3 items-end text-left">
        <div className="w-full sm:w-48">
          <label className="block text-xs font-medium text-gray-600 mb-1">Trạng thái</label>
          <Select
            className="w-full"
            value={statusFilter}
            onChange={(val) => setStatusFilter(val)}
            options={[
              { value: "", label: "Tất cả trạng thái" },
              { value: "PENDING", label: "Chờ duyệt" },
              { value: "APPROVED", label: "Đã duyệt" },
              { value: "EXECUTED", label: "Đã thực thi" },
              { value: "REJECTED", label: "Từ chối" },
              { value: "EXPIRED", label: "Hết hạn" },
            ]}
          />
        </div>
        <div className="w-full sm:w-48">
          <label className="block text-xs font-medium text-gray-600 mb-1">Loại thao tác</label>
          <Select
            className="w-full"
            value={actionTypeFilter}
            onChange={(val) => setActionTypeFilter(val)}
            options={[
              { value: "", label: "Tất cả thao tác" },
              { value: "DELETE", label: "Xóa dữ liệu" },
              { value: "EXPORT", label: "Xuất file" },
            ]}
          />
        </div>
        <div className="flex-1 min-w-[220px]">
          <label className="block text-xs font-medium text-gray-600 mb-1">Tìm kiếm</label>
          <Input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onPressEnter={() => {
              setPageIndex(1);
              fetchRequests(1, pageSize);
            }}
            placeholder="Tìm theo tên TTS, module, đối tượng, lý do..."
            allowClear
          />
        </div>
        <button
          type="button"
          onClick={() => {
            setPageIndex(1);
            fetchRequests(1, pageSize);
          }}
          className="bg-[#009999] hover:bg-[#007a7a] text-white px-4 py-1.5 rounded-lg text-sm font-medium h-8"
        >
          Tìm kiếm
        </button>
      </div>

      {/* Bảng yêu cầu */}
      <Spin spinning={loading} tip="Đang tải yêu cầu...">
        <div className="overflow-x-auto border rounded-lg">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-gray-100 text-gray-700 text-xs uppercase">
                <th className="p-2.5 border-b text-center w-12">STT</th>
                <th className="p-2.5 border-b text-left">Thời gian gửi</th>
                <th className="p-2.5 border-b text-left">Thực tập sinh</th>
                <th className="p-2.5 border-b text-center">Loại</th>
                <th className="p-2.5 border-b text-left">Module / Đối tượng</th>
                <th className="p-2.5 border-b text-left">Lý do TTS</th>
                <th className="p-2.5 border-b text-center">Trạng thái</th>
                <th className="p-2.5 border-b text-left">Phản hồi Admin</th>
                <th className="p-2.5 border-b text-center w-36">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {requests.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-6 text-center text-gray-400">
                    Không có yêu cầu nào phù hợp bộ lọc.
                  </td>
                </tr>
              ) : (
                requests.map((item, idx) => {
                  const stMeta = STATUS_META[item.status] || { label: item.status, color: "default" };
                  const isPending = item.status === "PENDING";
                  const requesterName =
                    item.requester?.hoTen || item.tenNhanSu || item.maNhanSu || "—";
                  const reviewerName =
                    item.reviewer?.hoTen || item.reviewedBy || "";

                  return (
                    <tr key={item.id} className="border-b hover:bg-gray-50 align-top">
                      <td className="p-2.5 text-center text-gray-500">
                        {(pageIndex - 1) * pageSize + idx + 1}
                      </td>
                      <td className="p-2.5 text-left whitespace-nowrap text-xs text-gray-600">
                        {item.createdAt ? dayjs(item.createdAt).format("DD/MM/YYYY HH:mm") : "—"}
                      </td>
                      <td className="p-2.5 text-left">
                        <div className="font-semibold text-gray-800">{requesterName}</div>
                        <div className="text-xs text-gray-500 font-mono">{item.maNhanSu}</div>
                      </td>
                      <td className="p-2.5 text-center">
                        <Tag color={item.actionType === "DELETE" ? "red" : "blue"}>
                          {item.actionType === "DELETE" ? "XÓA" : "XUẤT FILE"}
                        </Tag>
                      </td>
                      <td className="p-2.5 text-left max-w-[240px]">
                        <div className="font-medium text-indigo-700 break-words">
                          {item.targetLabel || "—"}
                        </div>
                        <div className="text-xs text-gray-500 break-all">
                          {item.moduleName}
                          {item.targetId ? ` • ID: ${item.targetId}` : ""}
                        </div>
                      </td>
                      <td className="p-2.5 text-left max-w-[240px] whitespace-pre-wrap break-words text-gray-700">
                        {item.reason || "—"}
                      </td>
                      <td className="p-2.5 text-center">
                        <Tag color={stMeta.color}>{stMeta.label}</Tag>
                        {item.status === "APPROVED" && item.expiresAt && (
                          <div className="text-[11px] text-gray-500 mt-1">
                            Hạn: {dayjs(item.expiresAt).format("DD/MM HH:mm")}
                          </div>
                        )}
                      </td>
                      <td className="p-2.5 text-left max-w-[200px] text-xs text-gray-600">
                        {reviewerName && <div className="font-medium text-gray-700">{reviewerName}</div>}
                        {item.reviewNote && <div className="whitespace-pre-wrap">{item.reviewNote}</div>}
                        {!reviewerName && !item.reviewNote && "—"}
                      </td>
                      <td className="p-2.5 text-center">
                        {isPending ? (
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openApproveModal(item)}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs rounded font-medium"
                            >
                              Duyệt
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setRejectTarget(item);
                                setRejectNote("");
                              }}
                              className="px-2.5 py-1 bg-red-500 hover:bg-red-600 text-white text-xs rounded font-medium"
                            >
                              Từ chối
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400">Đã xử lý</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Spin>

      {totalItems > 0 && (
        <div className="flex justify-center pt-2">
          <Pagination
            current={pageIndex}
            total={totalItems}
            pageSize={pageSize}
            onChange={(page, size) => {
              setPageIndex(page);
              setPageSize(size);
              fetchRequests(page, size);
            }}
            showSizeChanger
            pageSizeOptions={["10", "15", "30", "50"]}
          />
        </div>
      )}

      {/* Modal Duyệt */}
      <Modal
        title="Phê duyệt yêu cầu của Thực tập sinh"
        open={Boolean(approveTarget)}
        onCancel={() => setApproveTarget(null)}
        onOk={handleConfirmApprove}
        confirmLoading={submitting}
        okText="Xác nhận duyệt"
        cancelText="Hủy"
        okButtonProps={{ style: { backgroundColor: "#059669", borderColor: "#059669" } }}
      >
        {approveTarget && (
          <div className="space-y-3 text-left">
            <div className="p-3 bg-gray-50 rounded border text-sm space-y-1">
              <div>
                <span className="text-gray-500">Thực tập sinh: </span>
                <b>{approveTarget.requester?.hoTen || approveTarget.maNhanSu}</b>
              </div>
              <div>
                <span className="text-gray-500">Thao tác: </span>
                <Tag color={approveTarget.actionType === "DELETE" ? "red" : "blue"}>
                  {approveTarget.actionType === "DELETE" ? "XÓA DỮ LIỆU" : "XUẤT FILE"}
                </Tag>
              </div>
              <div>
                <span className="text-gray-500">Đối tượng: </span>
                <b className="text-indigo-700">{approveTarget.targetLabel || approveTarget.targetId}</b>
              </div>
              <div>
                <span className="text-gray-500">Lý do TTS: </span>
                <span>{approveTarget.reason}</span>
              </div>
            </div>

            {approveTarget.actionType === "DELETE" && (
              <Checkbox
                checked={executeNow}
                onChange={(e) => setExecuteNow(e.target.checked)}
              >
                <span className="text-sm font-medium text-red-700">
                  Thực thi xóa dữ liệu ngay sau khi duyệt
                </span>
              </Checkbox>
            )}

            {approveTarget.actionType === "EXPORT" && (
              <div className="p-2.5 bg-blue-50 border border-blue-200 rounded text-xs text-blue-800">
                Sau khi duyệt, thực tập sinh sẽ được cấp quyền xuất file 1 lần (hiệu lực 24 giờ).
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Ghi chú phê duyệt (tùy chọn)
              </label>
              <Input.TextArea
                rows={3}
                value={approveNote}
                onChange={(e) => setApproveNote(e.target.value)}
                placeholder="Nhập ghi chú gửi lại cho thực tập sinh..."
              />
            </div>
          </div>
        )}
      </Modal>

      {/* Modal Từ chối */}
      <Modal
        title="Từ chối yêu cầu của Thực tập sinh"
        open={Boolean(rejectTarget)}
        onCancel={() => setRejectTarget(null)}
        onOk={handleConfirmReject}
        confirmLoading={submitting}
        okText="Xác nhận từ chối"
        cancelText="Hủy"
        okButtonProps={{ danger: true }}
      >
        {rejectTarget && (
          <div className="space-y-3 text-left">
            <div className="text-sm text-gray-700">
              Từ chối yêu cầu <b>{rejectTarget.actionType === "DELETE" ? "XÓA" : "XUẤT FILE"}</b>{" "}
              đối với <b>{rejectTarget.targetLabel || rejectTarget.targetId}</b> của{" "}
              <b>{rejectTarget.requester?.hoTen || rejectTarget.maNhanSu}</b>.
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Lý do từ chối <span className="text-red-500">*</span>
              </label>
              <Input.TextArea
                rows={3}
                value={rejectNote}
                onChange={(e) => setRejectNote(e.target.value)}
                placeholder="Nhập lý do từ chối..."
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default TraineeManagement;
