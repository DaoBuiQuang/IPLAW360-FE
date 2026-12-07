import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { Pagination, Modal, Radio, DatePicker, Input, Spin } from "antd";
import Select from "react-select";
import dayjs from "dayjs";
import callAPI from "../../utils/api";
import SearchCreatableSelect from "../../components/commom/SearchCreatableSelect";
import CreateFollowUpGcnModal_KH from "../../components/commom/CreateFollowUpGcnModal_KH";
import { showSuccess, showError } from "../../components/commom/Notification";
import {
  PHAM_VI_LI_XANG_OPTIONS,
  getLoaiBanNopLabel,
} from "../../constants/gcnCamConstants";

const STATUS_OPTIONS = [
  { value: 0, label: "⏳ Chờ ghi nhận" },
  { value: 1, label: "✅ Đã ghi nhận" },
  { value: 2, label: "❌ Từ chối" },
];

const renderApprovalBadge = (st) => {
  const n = Number(st);
  if (n === 1) {
    return (
      <span className="inline-block px-2 py-0.5 text-xs font-semibold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
        ✅ Đã ghi nhận
      </span>
    );
  }
  if (n === 2) {
    return (
      <span className="inline-block px-2 py-0.5 text-xs font-semibold rounded-full bg-rose-50 text-rose-700 border border-rose-200">
        ❌ Từ chối
      </span>
    );
  }
  return (
    <span className="inline-block px-2 py-0.5 text-xs font-semibold rounded-full bg-amber-50 text-amber-800 border border-amber-300">
      ⏳ Chờ ghi nhận
    </span>
  );
};

function GCN_LX_NH_KHList() {
  const navigate = useNavigate();
  const role = useSelector((state) => state.auth.role);

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [trangThaiDuyet, setTrangThaiDuyet] = useState(null);
  const [phamViLiXang, setPhamViLiXang] = useState(null);
  const [pageIndex, setPageIndex] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalItems, setTotalItems] = useState(0);

  const [approveModalOpen, setApproveModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [approveStatus, setApproveStatus] = useState(1);
  const [soQuyetDinhGhiNhan, setSoQuyetDinhGhiNhan] = useState("");
  const [ngayGhiNhan, setNgayGhiNhan] = useState(dayjs().format("YYYY-MM-DD"));
  const [saving, setSaving] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const searchOptions = React.useMemo(() => {
    const seen = new Set();
    const list = [];
    (rows || []).forEach((r) => {
      if (r.soDon && !seen.has(r.soDon)) {
        seen.add(r.soDon);
        list.push({ value: r.soDon, label: `Số đơn: ${r.soDon}` });
      }
      if (r.gcn?.soBang && !seen.has(r.gcn.soBang)) {
        seen.add(r.gcn.soBang);
        list.push({ value: r.gcn.soBang, label: `Số bằng: ${r.gcn.soBang}` });
      }
    });
    return list;
  }, [rows]);

  const fetchList = useCallback(
    async (kw = searchText, st = trangThaiDuyet, pv = phamViLiXang, page = pageIndex, size = pageSize) => {
      setLoading(true);
      try {
        const res = await callAPI({
          method: "post",
          endpoint: "/kh/gcn-lixang/list",
          data: {
            searchText: kw || undefined,
            trangThaiDuyet: st !== null && st !== undefined ? st : undefined,
            phamViLiXang: pv || undefined,
            pageIndex: page,
            pageSize: size,
          },
        });
        setRows(res?.data || []);
        setTotalItems(res?.pagination?.totalItems || 0);
        setPageIndex(res?.pagination?.pageIndex || page);
        setPageSize(res?.pagination?.pageSize || size);
      } catch (err) {
        console.error("Lỗi lấy danh sách hợp đồng li-xăng KH:", err);
      } finally {
        setLoading(false);
      }
    },
    [searchText, trangThaiDuyet, phamViLiXang, pageIndex, pageSize]
  );

  useEffect(() => {
    fetchList("", null, null, 1, 10);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openApproveModal = (item) => {
    setSelectedItem(item);
    setApproveStatus(Number(item.trangThaiDuyet) === 2 ? 2 : 1);
    setSoQuyetDinhGhiNhan(item.soQuyetDinhGhiNhan || "");
    setNgayGhiNhan(item.ngayGhiNhan || dayjs().format("YYYY-MM-DD"));
    setApproveModalOpen(true);
  };

  const handleConfirmApprove = async () => {
    if (!selectedItem?.id) return;
    setSaving(true);
    try {
      await callAPI({
        method: "put",
        endpoint: "/kh/gcn-lixang/update",
        data: {
          id: selectedItem.id,
          trangThaiDuyet: approveStatus,
          soQuyetDinhGhiNhan: approveStatus === 1 ? soQuyetDinhGhiNhan : null,
          ngayGhiNhan: approveStatus === 1 ? ngayGhiNhan : null,
        },
      });
      await showSuccess("Thành công", "Đã cập nhật trạng thái ghi nhận hợp đồng Li-xăng!");
      setApproveModalOpen(false);
      fetchList();
    } catch (err) {
      showError("Thất bại", err?.message || "Không thể cập nhật.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-2 bg-gray-100 min-h-screen">
      <div className="bg-white p-4 rounded-lg shadow-md">
        <h2 className="text-2xl font-semibold text-gray-700 mb-4">
          📌 Danh sách Hợp đồng Chuyển quyền sử dụng (Li-xăng) Campuchia
        </h2>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-4">
          <div className="flex flex-wrap items-end gap-3 flex-1">
            <div className="w-full md:w-64">
              <label className="block text-sm font-medium text-gray-700 mb-1 text-left">Tìm kiếm</label>
              <SearchCreatableSelect
                value={searchText}
                onChange={setSearchText}
                onSearch={(kw) => fetchList(kw !== undefined ? kw : searchText, trangThaiDuyet, phamViLiXang, 1, pageSize)}
                options={searchOptions}
                placeholder="Số đơn, số bằng, bên nhận, QĐ..."
              />
            </div>
            <div className="w-full md:w-52">
              <label className="block text-sm font-medium text-gray-700 mb-1 text-left">Phạm vi Li-xăng</label>
              <Select
                options={PHAM_VI_LI_XANG_OPTIONS}
                value={PHAM_VI_LI_XANG_OPTIONS.find((o) => o.value === phamViLiXang) || null}
                onChange={(opt) => setPhamViLiXang(opt ? opt.value : null)}
                placeholder="Tất cả phạm vi"
                isClearable
                className="text-left"
              />
            </div>
            <div className="w-full md:w-52">
              <label className="block text-sm font-medium text-gray-700 mb-1 text-left">Trạng thái ghi nhận</label>
              <Select
                options={STATUS_OPTIONS}
                value={STATUS_OPTIONS.find((o) => o.value === trangThaiDuyet) || null}
                onChange={(opt) => setTrangThaiDuyet(opt ? opt.value : null)}
                placeholder="Tất cả trạng thái"
                isClearable
                className="text-left"
              />
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => fetchList(searchText, trangThaiDuyet, phamViLiXang, 1, pageSize)}
              className="bg-[#009999] hover:bg-[#007a7a] text-white px-4 py-2.5 rounded-lg shadow-sm"
            >
              Tìm kiếm
            </button>
            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-[#009999] hover:bg-[#007a7a] text-white px-4 py-2.5 rounded-lg shadow-sm"
            >
              + Thêm mới
            </button>
            <button
              onClick={() => {
                setSearchText("");
                setTrangThaiDuyet(null);
                setPhamViLiXang(null);
                fetchList("", null, null, 1, pageSize);
              }}
              className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2.5 rounded-lg"
            >
              Xóa lọc
            </button>
          </div>
        </div>

        <Spin spinning={loading}>
          <div className="w-full overflow-x-auto">
            <table className="w-full border-collapse bg-white text-sm rounded-lg border shadow">
              <thead>
                <tr className="bg-gray-50 text-[#667085] text-center font-medium">
                  <th className="p-2 text-table">STT</th>
                  <th className="p-2 text-table">Số đơn LX</th>
                  <th className="p-2 text-table">Số bằng</th>
                  <th className="p-2 text-table">Nhãn hiệu</th>
                  <th className="p-2 text-table">Bên nhận Li-xăng</th>
                  <th className="p-2 text-table">Phạm vi</th>
                  <th className="p-2 text-table">Thời hạn hiệu lực</th>
                  <th className="p-2 text-table">Bản gốc HĐ / GUQ</th>
                  <th className="p-2 text-table">Trạng thái ghi nhận</th>
                  <th className="p-2 text-table">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {rows.length > 0 ? (
                  rows.map((item, idx) => (
                    <tr key={item.id} className="hover:bg-gray-50 text-center border-b">
                      <td className="p-2">{(pageIndex - 1) * pageSize + idx + 1}</td>
                      <td
                        className="p-2 text-blue-600 font-medium cursor-pointer hover:underline"
                        onClick={() => navigate(`/gcn_lx_nh_kh_detail/${item.id}`)}
                      >
                        {item.soDon || `#${item.id}`}
                      </td>
                      <td
                        className="p-2 text-[#009999] cursor-pointer hover:underline"
                        onClick={() => item.idGCN_NH && navigate(`/gcn_nh_camdetail/${item.idGCN_NH}`)}
                      >
                        {item.gcn?.soBang || "—"}
                      </td>
                      <td className="p-2">{item.gcn?.NhanHieu?.tenNhanHieu || "—"}</td>
                      <td className="p-2">{item.benNhanLiXang}</td>
                      <td className="p-2 text-xs">
                        {item.phamViLiXang === "DOC_QUYEN" ? "Độc quyền" : "Không độc quyền"}
                      </td>
                      <td className="p-2 text-xs">
                        {item.tuNgay ? dayjs(item.tuNgay).format("DD/MM/YYYY") : "—"} →{" "}
                        {item.denNgay ? dayjs(item.denNgay).format("DD/MM/YYYY") : "—"}
                      </td>
                      <td className="p-2 text-xs">
                        <div>HĐ: {getLoaiBanNopLabel(item.trangThaiBanGocHopDong)}</div>
                        <div>GUQ: {getLoaiBanNopLabel(item.trangThaiBanGocGUQ)}</div>
                      </td>
                      <td className="p-2">{renderApprovalBadge(item.trangThaiDuyet)}</td>
                      <td className="p-2">
                        <div className="flex justify-center gap-2 text-xs">
                          <button
                            onClick={() => navigate(`/gcn_lx_nh_kh_detail/${item.id}`)}
                            className="px-2 py-1 rounded bg-sky-100 text-sky-700 hover:bg-sky-200"
                          >
                            Xem
                          </button>
                          {(role === "admin" || role === "staff") && (
                            <>
                              <button
                                onClick={() => navigate(`/gcn_lx_nh_kh_edit/${item.id}`)}
                                className="px-2 py-1 rounded bg-gray-200 hover:bg-gray-300"
                              >
                                Sửa
                              </button>
                              <button
                                onClick={() => openApproveModal(item)}
                                className="px-2 py-1 rounded bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                              >
                                Ghi nhận
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={10} className="p-6 text-center text-gray-500 italic">
                      Chưa có hợp đồng li-xăng nào cho văn bằng Campuchia.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Spin>

        <div className="mt-4 flex justify-center">
          <Pagination
            current={pageIndex}
            total={totalItems}
            pageSize={pageSize}
            onChange={(p, s) => fetchList(searchText, trangThaiDuyet, phamViLiXang, p, s)}
            showSizeChanger
          />
        </div>
      </div>

      <Modal
        title="⚖️ Ghi nhận Hợp đồng Li-xăng tại Cục SHTT Campuchia"
        open={approveModalOpen}
        onOk={handleConfirmApprove}
        onCancel={() => setApproveModalOpen(false)}
        confirmLoading={saving}
        okText="Lưu kết quả"
        cancelText="Hủy"
      >
        <div className="space-y-3">
          <Radio.Group
            value={approveStatus}
            onChange={(e) => setApproveStatus(e.target.value)}
            className="flex flex-col gap-2"
          >
            <Radio value={1}>✅ Đã ghi nhận</Radio>
            <Radio value={2}>❌ Từ chối</Radio>
          </Radio.Group>
          {approveStatus === 1 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-700 mb-1">Số quyết định ghi nhận</label>
                <Input value={soQuyetDinhGhiNhan} onChange={(e) => setSoQuyetDinhGhiNhan(e.target.value)} />
              </div>
              <div>
                <label className="block text-xs text-gray-700 mb-1">Ngày ghi nhận</label>
                <DatePicker
                  value={ngayGhiNhan ? dayjs(ngayGhiNhan) : null}
                  onChange={(d) => setNgayGhiNhan(d ? d.format("YYYY-MM-DD") : null)}
                  format="DD/MM/YYYY"
                  className="w-full"
                />
              </div>
            </div>
          )}
        </div>
      </Modal>

      <CreateFollowUpGcnModal_KH
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        flowType="LX"
      />
    </div>
  );
}

export default GCN_LX_NH_KHList;
