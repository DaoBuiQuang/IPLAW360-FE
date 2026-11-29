import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { Modal, Pagination, Spin } from "antd";
import { toast } from "react-toastify";
import callAPI from "../../utils/api";
import { TIMESHEET_STAFF_ROLE, TRAINEE_ROLE } from "../../features/accountRoles";

import SearchCreatableSelect from "../../components/commom/SearchCreatableSelect";

const FILTER_STORAGE_KEY = "dsCongViecListFilters";

function DsCongViecList() {
  const navigate = useNavigate();
  const role = useSelector((state) => state.auth.role);
  const staffRoles = ["admin", "staff", "manager", "ceo", TRAINEE_ROLE, TIMESHEET_STAFF_ROLE];
  const currentEmployeeCode = localStorage.getItem("maNhanSu") || "";

  const canModifyItem = (item) => {
    if (role === "admin" || role === "ceo") return true;
    const isSys =
      item.isSystem === true ||
      item.loaiCongViec === "HE_THONG" ||
      (!item.maNhanSu && item.isSystem !== false);
    if (isSys) return false;
    return item.maNhanSu === currentEmployeeCode;
  };

  const [rows, setRows] = useState([]);
  const [keyword, setKeyword] = useState(() => {
    try {
      const saved = localStorage.getItem(FILTER_STORAGE_KEY);
      return saved ? JSON.parse(saved).keyword || "" : "";
    } catch {
      return "";
    }
  });
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    pageIndex: 1,
    pageSize: 50,
    totalItems: 0,
    totalPages: 0,
  });
  const [deleting, setDeleting] = useState(null);

  // Lưu filter vào localStorage
  useEffect(() => {
    try {
      localStorage.setItem(FILTER_STORAGE_KEY, JSON.stringify({ keyword }));
    } catch {}
  }, [keyword]);

  // Options gợi ý từ danh sách công việc
  const searchOptions = React.useMemo(() => {
    const list = [];
    const seen = new Set();
    (rows || []).forEach((item) => {
      if (item.maVietTat && !seen.has(item.maVietTat)) {
        seen.add(item.maVietTat);
        list.push({
          value: item.maVietTat,
          label: `${item.maVietTat}${item.moTaCongViec ? ` - ${item.moTaCongViec}` : ""}`,
        });
      }
      if (item.moTaCongViec && !seen.has(item.moTaCongViec)) {
        seen.add(item.moTaCongViec);
        list.push({
          value: item.moTaCongViec,
          label: item.moTaCongViec,
        });
      }
    });
    return list;
  }, [rows]);

  // -----------------------------------------------------------------------
  const fetchList = useCallback(async (page = 1, size = 50, kw = keyword) => {
    setLoading(true);
    try {
      const res = await callAPI({
        method: "post",
        endpoint: "/ds-cong-viec/list",
        data: { keyword: kw, pageIndex: page, pageSize: size },
      });
      setRows(res.data || []);
      setPagination(
        res.pagination || {
          pageIndex: page,
          pageSize: size,
          totalItems: 0,
          totalPages: 0,
        }
      );
    } catch {
      // loi da toast boi callAPI
    } finally {
      setLoading(false);
    }
  }, [keyword]);

  useEffect(() => {
    fetchList(1, 50, keyword);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleClearFilters = () => {
    setKeyword("");
    try {
      localStorage.removeItem(FILTER_STORAGE_KEY);
    } catch {}
    fetchList(1, pagination.pageSize, "");
  };

  // -----------------------------------------------------------------------
  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await callAPI({
        method: "delete",
        endpoint: "/ds-cong-viec/delete",
        data: { id: deleting.id },
      });
      toast.success("Xóa công việc thành công!", {
        position: "top-right",
        autoClose: 3000,
      });
      setDeleting(null);
      fetchList(pagination.pageIndex, pagination.pageSize, keyword);
    } catch {
      setDeleting(null);
    }
  };

  // -----------------------------------------------------------------------
  return (
    <div className="p-1 bg-gray-100 min-h-screen">
      <div className="bg-white p-4 rounded-lg shadow-md">
        <h2 className="text-2xl font-semibold text-gray-700 mb-4">
          Danh sách công việc thường nhật
        </h2>
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-4">
          <div className="w-full md:w-1/3">
            <SearchCreatableSelect
              value={keyword}
              onChange={(val) => setKeyword(val)}
              onSearch={(kw) => {
                const target = kw !== undefined ? kw : keyword;
                fetchList(1, pagination.pageSize, target);
              }}
              options={searchOptions}
              placeholder="🔍 Tìm theo mã viết tắt hoặc mô tả..."
            />
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => fetchList(1, pagination.pageSize, keyword)}
              className="bg-[#009999] hover:bg-[#007a7a] text-white px-5 py-2.5 rounded-lg shadow-md transition font-medium cursor-pointer text-sm"
            >
              Tìm kiếm
            </button>
            <button
              onClick={handleClearFilters}
              className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2.5 rounded-lg shadow-md transition font-medium cursor-pointer text-sm"
            >
              Xóa lọc
            </button>
            {staffRoles.includes(role) && (
              <button
                onClick={() => navigate("/dscongviec_add")}
                className="bg-[#009999] hover:bg-[#007a7a] text-white px-5 py-2.5 rounded-lg shadow-md transition font-medium cursor-pointer text-sm"
              >
                + Thêm mới
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="overflow-x-auto mt-4 rounded-lg border shadow">
        <Spin spinning={loading}>
          <table className="w-full border-collapse bg-white text-sm">
            <thead>
              <tr className="text-center font-normal bg-[#009999] text-white">
                <th className="p-3 text-table">STT</th>
                <th className="p-3 text-table text-left">Mã viết tắt</th>
                <th className="p-3 text-table text-left">Mô tả công việc</th>
                <th className="p-3 text-table">Phân loại</th>
                <th className="p-3 text-table">Người tạo</th>
                <th className="p-3 text-table"></th>
              </tr>
            </thead>
            <tbody>
              {rows.length > 0 ? (
                rows.map((item, index) => (
                  <tr
                    key={item.id}
                    className="group hover:bg-gray-100 text-center border-b relative"
                  >
                    <td className="p-2 text-table">
                      {(pagination.pageIndex - 1) * pagination.pageSize +
                        index +
                        1}
                    </td>
                    <td
                      className="p-2 text-table text-left text-blue-500 cursor-pointer hover:underline font-mono font-semibold"
                      onClick={() =>
                        navigate(`/dscongviec_detail/${item.id}`)
                      }
                    >
                      {item.maVietTat}
                    </td>
                    <td className="p-2 text-table text-left">{item.moTa}</td>
                    <td className="p-2 text-table">
                      {item.isSystem || !item.maNhanSu ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                          Hệ thống
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">
                          Cá nhân
                        </span>
                      )}
                    </td>
                    <td className="p-2 text-table">
                      {item.nhanSu?.hoTen || item.maNhanSu || "Hệ thống"}
                    </td>
                    <td className="p-2 relative">
                      {canModifyItem(item) && (
                        <div className="hidden group-hover:flex gap-2 absolute right-2 top-1/2 -translate-y-1/2 bg-white p-1 rounded shadow-md z-10">
                          <button
                            className="px-3 py-1 bg-gray-200 rounded-md hover:bg-gray-300 text-sm"
                            onClick={() =>
                              navigate(`/dscongviec_edit/${item.id}`)
                            }
                          >
                            Sửa
                          </button>
                          <button
                            className="px-3 py-1 bg-red-200 text-red-600 rounded-md hover:bg-red-300 text-sm"
                            onClick={() =>
                              setDeleting({
                                id: item.id,
                                maVietTat: item.maVietTat,
                              })
                            }
                          >
                            Xóa
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="6"
                    className="p-8 text-center text-gray-400"
                  >
                    {loading ? "Đang tải..." : "Không có dữ liệu"}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </Spin>
      </div>

      <div className="mt-4 flex justify-center">
        <Pagination
          current={pagination.pageIndex}
          total={pagination.totalItems}
          pageSize={pagination.pageSize}
          showSizeChanger
          pageSizeOptions={["20", "50", "100"]}
          showTotal={(total) => `Tổng ${total} bản ghi`}
          onChange={(page, size) =>
            fetchList(page, Math.min(size, 200), keyword)
          }
        />
      </div>

      <Modal
        title="Xác nhận xóa"
        open={Boolean(deleting)}
        onOk={handleDelete}
        onCancel={() => setDeleting(null)}
        okText="Xóa"
        cancelText="Hủy"
        okButtonProps={{
          className: "bg-red-500 hover:bg-red-600 text-white",
        }}
      >
        <p>
          Bạn có chắc muốn xóa công việc{" "}
          <strong>"{deleting?.maVietTat}"</strong> không?
        </p>
        <p className="text-gray-500 text-sm mt-1">
          Bản ghi sẽ bị xóa và có thể khôi phục sau.
        </p>
      </Modal>
    </div>
  );
}

export default DsCongViecList;
