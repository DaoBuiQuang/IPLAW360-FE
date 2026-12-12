import React, { useState, useEffect, useCallback } from "react";
import { useSelector } from "react-redux";
import {
  Modal,
  Input,
  Button,
  Tag,
  Switch,
  Alert,
  Pagination,
  Spin,
} from "antd";
import { Plus, Pencil, Trash2, Search, ShieldAlert } from "lucide-react";
import Swal from "sweetalert2";
import callAPI from "../../utils/api";
import { isAdminRole, isTraineeRole } from "../../features/accountRoles";
import { showSuccess, showError, showWarning } from "../../components/commom/Notification";

const EMPTY_FORM = {
  id: null,
  maSoDaiDien: "",
  tenDaiDien: "",
  maQuocGia: "VN",
  diaChi: "",
  sdt: "",
  email: "",
  laMacDinh: false,
  ghiChu: "",
};

function DaiDienSHTTList() {
  const role = useSelector((state) => state.auth?.role || "");
  const isAdmin = isAdminRole(role);
  const isTrainee = isTraineeRole(role);

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [maQuocGiaFilter, setMaQuocGiaFilter] = useState("");
  const [pageIndex, setPageIndex] = useState(1);
  const [pageSize] = useState(15);
  const [totalItems, setTotalItems] = useState(0);

  const [incompleteSummary, setIncompleteSummary] = useState({
    totalIncomplete: 0,
    items: [],
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const res = await callAPI({
        method: "post",
        endpoint: "/dai-dien-shtt/list",
        data: {
          searchText: searchText.trim() || undefined,
          maQuocGia: maQuocGiaFilter.trim() || undefined,
          pageIndex,
          pageSize,
        },
      });
      setRows(Array.isArray(res?.data) ? res.data : []);
      setTotalItems(res?.pagination?.totalItems || 0);
    } catch (err) {
      showError("Không thể tải danh sách đại diện SHCN", err?.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  }, [searchText, maQuocGiaFilter, pageIndex, pageSize]);

  const fetchIncompleteSummary = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const res = await callAPI({
        method: "get",
        endpoint: "/dai-dien-shtt/incomplete-summary",
      });
      setIncompleteSummary({
        totalIncomplete: res?.totalIncomplete || 0,
        items: Array.isArray(res?.items) ? res.items : [],
      });
    } catch {
      // Bỏ qua nếu chưa có quyền hoặc endpoint
    }
  }, [isAdmin]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  useEffect(() => {
    fetchIncompleteSummary();
  }, [fetchIncompleteSummary]);

  const openAddModal = () => {
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (record) => {
    setForm({
      id: record.id,
      maSoDaiDien: record.maSoDaiDien || "",
      tenDaiDien: record.tenDaiDien || "",
      maQuocGia: record.maQuocGia || "VN",
      diaChi: record.diaChi || "",
      sdt: record.sdt || "",
      email: record.email || "",
      laMacDinh: Boolean(record.laMacDinh),
      ghiChu: record.ghiChu || "",
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.tenDaiDien.trim()) {
      showWarning("Thiếu thông tin", "Vui lòng nhập tên tổ chức đại diện SHCN.");
      return;
    }
    setSaving(true);
    try {
      if (form.id) {
        await callAPI({
          method: "put",
          endpoint: "/dai-dien-shtt/update",
          data: form,
        });
        showSuccess("Cập nhật tổ chức đại diện SHCN thành công");
      } else {
        await callAPI({
          method: "post",
          endpoint: "/dai-dien-shtt/add",
          data: form,
        });
        showSuccess("Thêm mới tổ chức đại diện SHCN thành công");
      }
      setModalOpen(false);
      await fetchList();
      await fetchIncompleteSummary();
    } catch (err) {
      showError("Lưu thất bại", err?.response?.data?.message || err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (record) => {
    const confirmRes = await Swal.fire({
      icon: "warning",
      title: "Xác nhận xóa tổ chức đại diện SHCN",
      text: `Bạn có chắc muốn xóa "${record.tenDaiDien}"? Hệ thống không cho xóa nếu là đơn vị mặc định hoặc đang gắn vào đơn/văn bằng.`,
      showCancelButton: true,
      confirmButtonText: "Xóa",
      cancelButtonText: "Hủy",
      confirmButtonColor: "#dc2626",
    });
    if (!confirmRes.isConfirmed) return;
    try {
      await callAPI({
        method: "delete",
        endpoint: `/dai-dien-shtt/delete/${record.id}`,
      });
      showSuccess("Đã xóa tổ chức đại diện SHCN");
      await fetchList();
      await fetchIncompleteSummary();
    } catch (err) {
      showError("Không thể xóa", err?.response?.data?.message || err.message || err);
    }
  };

  return (
    <div className="p-4 md:p-6 bg-slate-50 min-h-screen">
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 mb-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg md:text-xl font-bold text-[#009999] m-0">
              Danh mục Tổ chức Đại diện SHCN
            </h1>
            <p className="text-xs text-slate-500 mt-1 mb-0">
              Quản lý mã đại diện Cục cấp, địa chỉ, thông tin liên hệ và tổ chức mặc định (VD: IPAC).
            </p>
          </div>
          {!isTrainee && (
            <Button
              type="primary"
              icon={<Plus size={15} />}
              style={{ backgroundColor: "#009999" }}
              onClick={openAddModal}
            >
              Thêm đại diện SHCN
            </Button>
          )}
        </div>

        <div className="flex flex-wrap gap-2 mt-4">
          <Input
            prefix={<Search size={14} className="text-slate-400" />}
            placeholder="Tìm theo tên hoặc mã số đại diện..."
            value={searchText}
            onChange={(e) => {
              setPageIndex(1);
              setSearchText(e.target.value);
            }}
            style={{ maxWidth: 320 }}
            allowClear
          />
          <Input
            placeholder="Lọc mã quốc gia (VN, KH, LA...)"
            value={maQuocGiaFilter}
            onChange={(e) => {
              setPageIndex(1);
              setMaQuocGiaFilter(e.target.value.toUpperCase());
            }}
            style={{ maxWidth: 200 }}
            allowClear
          />
        </div>
      </div>

      {isAdmin && incompleteSummary.totalIncomplete > 0 && (
        <Alert
          className="mb-4 rounded-xl"
          type="warning"
          showIcon
          icon={<ShieldAlert size={18} />}
          message={`Có ${incompleteSummary.totalIncomplete} tổ chức đại diện SHCN thiếu Mã số đại diện hoặc Địa chỉ`}
          description={
            <div className="flex flex-wrap gap-2 mt-2">
              {incompleteSummary.items.slice(0, 6).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openEditModal(item)}
                  className="px-2.5 py-1 rounded bg-white border border-amber-300 hover:border-amber-500 text-xs text-amber-900 font-medium"
                >
                  Bổ sung: {item.tenDaiDien}
                </button>
              ))}
            </div>
          }
        />
      )}

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
        <Spin spinning={loading}>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b text-slate-700">
                  <th className="p-2.5 text-left">Mã ĐD</th>
                  <th className="p-2.5 text-left">Tên tổ chức đại diện SHCN</th>
                  <th className="p-2.5 text-center">Quốc gia</th>
                  <th className="p-2.5 text-left">Địa chỉ</th>
                  <th className="p-2.5 text-left">SĐT / Email</th>
                  <th className="p-2.5 text-center">Trạng thái</th>
                  <th className="p-2.5 text-center">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-6 text-center text-slate-400">
                      Không có dữ liệu tổ chức đại diện SHCN.
                    </td>
                  </tr>
                ) : (
                  rows.map((r) => {
                    const missingInfo = !r.maSoDaiDien || !r.diaChi;
                    return (
                      <tr key={r.id} className="border-b hover:bg-slate-50">
                        <td className="p-2.5 font-mono font-semibold text-[#009999]">
                          {r.maSoDaiDien || <span className="text-amber-600 italic">Thiếu mã</span>}
                        </td>
                        <td className="p-2.5 font-medium">
                          {r.tenDaiDien}
                          {r.laMacDinh && (
                            <Tag color="teal" className="ml-2">
                              Mặc định
                            </Tag>
                          )}
                        </td>
                        <td className="p-2.5 text-center">{r.maQuocGia || "VN"}</td>
                        <td className="p-2.5 text-slate-600">
                          {r.diaChi || <span className="text-amber-600 italic">Chưa có địa chỉ</span>}
                        </td>
                        <td className="p-2.5 text-slate-600">
                          <div>{r.sdt || "—"}</div>
                          <div className="text-[11px] text-slate-500">{r.email || ""}</div>
                        </td>
                        <td className="p-2.5 text-center">
                          {missingInfo ? (
                            <Tag color="warning">Cần bổ sung</Tag>
                          ) : (
                            <Tag color="success">Đầy đủ</Tag>
                          )}
                        </td>
                        <td className="p-2.5 text-center">
                          {!isTrainee && (
                            <div className="flex justify-center gap-1.5">
                              <Button
                                size="small"
                                icon={<Pencil size={13} />}
                                onClick={() => openEditModal(r)}
                              />
                              {!r.laMacDinh && (
                                <Button
                                  size="small"
                                  danger
                                  icon={<Trash2 size={13} />}
                                  onClick={() => handleDelete(r)}
                                />
                              )}
                            </div>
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

        <div className="mt-4 flex justify-end">
          <Pagination
            current={pageIndex}
            pageSize={pageSize}
            total={totalItems}
            onChange={(p) => setPageIndex(p)}
            showSizeChanger={false}
          />
        </div>
      </div>

      <Modal
        open={modalOpen}
        title={form.id ? "Cập nhật Đại diện SHCN" : "Thêm mới Đại diện SHCN"}
        onCancel={() => setModalOpen(false)}
        onOk={handleSave}
        confirmLoading={saving}
        okText="Lưu thông tin"
        cancelText="Đóng"
      >
        <div className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold mb-1">Mã số đại diện Cục cấp</label>
              <Input
                value={form.maSoDaiDien}
                onChange={(e) => setForm((p) => ({ ...p, maSoDaiDien: e.target.value }))}
                placeholder="VD: 261"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Mã quốc gia</label>
              <Input
                value={form.maQuocGia}
                onChange={(e) => setForm((p) => ({ ...p, maQuocGia: e.target.value.toUpperCase() }))}
                placeholder="VN"
              />
            </div>
          </div>
          <div>
            <label className="block font-semibold mb-1">
              Tên tổ chức đại diện SHCN <span className="text-red-500">*</span>
            </label>
            <Input
              value={form.tenDaiDien}
              onChange={(e) => setForm((p) => ({ ...p, tenDaiDien: e.target.value }))}
              placeholder="Công ty Luật TNHH ..."
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Địa chỉ</label>
            <Input
              value={form.diaChi}
              onChange={(e) => setForm((p) => ({ ...p, diaChi: e.target.value }))}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold mb-1">Số điện thoại</label>
              <Input
                value={form.sdt}
                onChange={(e) => setForm((p) => ({ ...p, sdt: e.target.value }))}
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Email</label>
              <Input
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              />
            </div>
          </div>
          <div>
            <label className="block font-semibold mb-1">Ghi chú</label>
            <Input.TextArea
              rows={2}
              value={form.ghiChu}
              onChange={(e) => setForm((p) => ({ ...p, ghiChu: e.target.value }))}
            />
          </div>
          <div className="flex items-center gap-2 pt-1">
            <Switch
              checked={form.laMacDinh}
              onChange={(v) => setForm((p) => ({ ...p, laMacDinh: v }))}
            />
            <span>Đặt làm đại diện mặc định cho quốc gia này</span>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default DaiDienSHTTList;
