import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Spin, Pagination, Tag, Select } from "antd";
import dayjs from "dayjs";
import callAPI from "../../utils/api";
import { showSuccess, showError, showInfo } from "../../components/commom/Notification";
import { exportToExcelDirect } from "../../components/ExportFile/ExportExcel";
import {
  getPendingExportCache,
  removePendingExportCache,
  notifyTraineeRequestsUpdated,
} from "../../utils/traineeRequestHelper";

const STATUS_META = {
  PENDING: { label: "Chờ Admin duyệt", color: "gold" },
  APPROVED: { label: "Đã duyệt — Sẵn sàng thực hiện", color: "blue" },
  EXECUTED: { label: "Đã hoàn tất", color: "green" },
  REJECTED: { label: "Bị từ chối", color: "red" },
  EXPIRED: { label: "Đã hết hạn", color: "default" },
};

function TraineeMyRequests() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [requests, setRequests] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [pageIndex, setPageIndex] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [totalItems, setTotalItems] = useState(0);
  const [downloadingId, setDownloadingId] = useState(null);

  const fetchMyRequests = useCallback(
    async (page = pageIndex, size = pageSize) => {
      setLoading(true);
      try {
        const res = await callAPI({
          method: "post",
          endpoint: "/trainee-requests/my-list",
          data: {
            status: statusFilter || undefined,
            pageIndex: page,
            pageSize: size,
          },
        });
        const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
        setRequests(list);
        setTotalItems(res?.pagination?.totalItems ?? res?.totalItems ?? list.length);
      } catch (error) {
        console.error("Lỗi khi tải danh sách yêu cầu của tôi:", error);
        setRequests([]);
      } finally {
        setLoading(false);
      }
    },
    [statusFilter, pageIndex, pageSize]
  );

  useEffect(() => {
    fetchMyRequests(1, pageSize);
    setPageIndex(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const handleDownloadApprovedExport = async (item) => {
    const cached = getPendingExportCache(item.id);
    if (!cached) {
      // Nếu không còn cache ở trình duyệt, hướng dẫn quay lại trang gốc để bấm xuất lại (sẽ tự dùng quyền đã duyệt)
      const targetPath = item.requestPayload?.path || item.moduleName;
      if (targetPath && String(targetPath).startsWith("/")) {
        showInfo(
          "Chuyển về trang xuất file",
          "Đang chuyển về màn hình gốc. Hãy bấm lại nút Xuất file để tải ngay (yêu cầu đã được duyệt)."
        );
        navigate(targetPath);
        return;
      }
      showError(
        "Không tìm thấy dữ liệu xuất tạm",
        "Vui lòng quay lại màn hình tương ứng và bấm lại nút Xuất file để tải ngay."
      );
      return;
    }

    setDownloadingId(item.id);
    try {
      await callAPI({
        method: "post",
        endpoint: "/trainee-requests/consume-export",
        data: { id: item.id },
      });
      exportToExcelDirect(cached.data, cached.columns, cached.fileName);
      removePendingExportCache(item.id);
      notifyTraineeRequestsUpdated();
      showSuccess("Xuất file thành công", `Đã tải xuống tệp ${cached.fileName}.xlsx`);
      fetchMyRequests(pageIndex, pageSize);
    } catch (error) {
      showError("Không thể xuất file", "Yêu cầu có thể đã hết hạn hoặc đã được sử dụng.", error);
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="p-4 bg-white rounded-xl shadow-md space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
        <div className="text-left">
          <h2 className="text-xl font-bold text-gray-800 uppercase m-0">
            📋 Yêu cầu Xóa / Xuất file của tôi
          </h2>
          <p className="text-xs text-gray-500 mt-1 mb-0">
            Theo dõi trạng thái phê duyệt từ Admin cho các thao tác Xóa dữ liệu hoặc Xuất file ngoài module Timesheet.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select
            className="w-48"
            value={statusFilter}
            onChange={(val) => setStatusFilter(val)}
            options={[
              { value: "", label: "Tất cả trạng thái" },
              { value: "PENDING", label: "Chờ Admin duyệt" },
              { value: "APPROVED", label: "Đã duyệt" },
              { value: "EXECUTED", label: "Đã hoàn tất" },
              { value: "REJECTED", label: "Bị từ chối" },
            ]}
          />
          <button
            type="button"
            onClick={() => fetchMyRequests(pageIndex, pageSize)}
            className="bg-[#009999] hover:bg-[#007a7a] text-white px-4 py-1.5 rounded-lg text-sm font-medium"
          >
            Làm mới
          </button>
        </div>
      </div>

      <Spin spinning={loading} tip="Đang tải...">
        <div className="overflow-x-auto border rounded-lg">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-gray-100 text-gray-700 text-xs uppercase">
                <th className="p-2.5 border-b text-center w-12">STT</th>
                <th className="p-2.5 border-b text-left">Thời gian gửi</th>
                <th className="p-2.5 border-b text-center">Loại</th>
                <th className="p-2.5 border-b text-left">Module / Đối tượng</th>
                <th className="p-2.5 border-b text-left">Lý do của tôi</th>
                <th className="p-2.5 border-b text-center">Trạng thái</th>
                <th className="p-2.5 border-b text-left">Phản hồi từ Admin</th>
                <th className="p-2.5 border-b text-center w-36">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {requests.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-6 text-center text-gray-400">
                    Bạn chưa gửi yêu cầu nào.
                  </td>
                </tr>
              ) : (
                requests.map((item, idx) => {
                  const stMeta = STATUS_META[item.status] || { label: item.status, color: "default" };
                  const canDownload =
                    item.actionType === "EXPORT" &&
                    item.status === "APPROVED" &&
                    (!item.expiresAt || new Date(item.expiresAt).getTime() > Date.now());

                  return (
                    <tr key={item.id} className="border-b hover:bg-gray-50 align-top">
                      <td className="p-2.5 text-center text-gray-500">
                        {(pageIndex - 1) * pageSize + idx + 1}
                      </td>
                      <td className="p-2.5 text-left whitespace-nowrap text-xs text-gray-600">
                        {item.createdAt ? dayjs(item.createdAt).format("DD/MM/YYYY HH:mm") : "—"}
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
                        <div className="text-xs text-gray-500 break-all">{item.moduleName}</div>
                      </td>
                      <td className="p-2.5 text-left max-w-[240px] whitespace-pre-wrap text-gray-700">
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
                      <td className="p-2.5 text-left max-w-[220px] text-xs text-gray-600">
                        {item.reviewNote || "—"}
                      </td>
                      <td className="p-2.5 text-center">
                        {canDownload ? (
                          <button
                            type="button"
                            disabled={downloadingId === item.id}
                            onClick={() => handleDownloadApprovedExport(item)}
                            className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs rounded font-medium disabled:opacity-50"
                          >
                            {downloadingId === item.id ? "Đang tải..." : "⬇️ Xuất file ngay"}
                          </button>
                        ) : (
                          <span className="text-xs text-gray-400">—</span>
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
              fetchMyRequests(page, size);
            }}
            showSizeChanger
            pageSizeOptions={["10", "15", "30"]}
          />
        </div>
      )}
    </div>
  );
}

export default TraineeMyRequests;
