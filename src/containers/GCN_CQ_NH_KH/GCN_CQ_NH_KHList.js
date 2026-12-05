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
import { getLoaiBanNopLabel } from "../../constants/gcnCamConstants";

const STATUS_OPTIONS = [
  { value: 0, label: "⏳ Chờ xét duyệt" },
  { value: 1, label: "✅ Đã chấp thuận" },
  { value: 2, label: "❌ Từ chối" },
];

const renderApprovalBadge = (st) => {
  const n = Number(st);
  if (n === 1) {
    return (
      <span className="inline-block px-2 py-0.5 text-xs font-semibold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
        ✅ Chấp thuận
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
      ⏳ Chờ duyệt
    </span>
  );
};

function GCN_CQ_NH_KHList() {
  const navigate = useNavigate();
  const role = useSelector((state) => state.auth.role);

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [trangThaiDuyet, setTrangThaiDuyet] = useState(null);
  const [pageIndex, setPageIndex] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalItems, setTotalItems] = useState(0);

  const [approveModalOpen, setApproveModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [approveStatus, setApproveStatus] = useState(1);
  const [approveDate, setApproveDate] = useState(dayjs().format("YYYY-MM-DD"));
  const [soQuyetDinh, setSoQuyetDinh] = useState("");
  const [rejectDate, setRejectDate] = useState(dayjs().format("YYYY-MM-DD"));
  const [rejectReason, setRejectReason] = useState("");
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
      if (r.gcnGoc?.soBang && !seen.has(r.gcnGoc.soBang)) {
        seen.add(r.gcnGoc.soBang);
        list.push({ value: r.gcnGoc.soBang, label: `Số bằng: ${r.gcnGoc.soBang}` });
      }
    });
    return list;
  }, [rows]);

  const fetchList = useCallback(
    async (kw = searchText, st = trangThaiDuyet, page = pageIndex, size = pageSize) => {
      setLoading(true);
      try {
        const res = await callAPI({
          method: "post",
          endpoint: "/kh/gcn-cqsh/list",
          data: {
            searchText: kw || undefined,
            trangThaiDuyet: st !== null && st !== undefined ? st : undefined,
            pageIndex: page,
            pageSize: size,
          },
        });
        setRows(res?.data || []);
        setTotalItems(res?.pagination?.totalItems || 0);
        setPageIndex(res?.pagination?.pageIndex || page);
        setPageSize(res?.pagination?.pageSize || size);
      } catch (err) {
        console.error("Lỗi lấy danh sách chuyển nhượng GCN KH:", err);
      } finally {
        setLoading(false);
      }
    },
    [searchText, trangThaiDuyet, pageIndex, pageSize]
  );

  useEffect(() => {
    fetchList("", null, 1, 10);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openApproveModal = (item) => {
    setSelectedItem(item);
    setApproveStatus(Number(item.trangThaiDuyet) === 2 ? 2 : 1);
    setApproveDate(item.ngayChapThuan || dayjs().format("YYYY-MM-DD"));
    setSoQuyetDinh(item.soQuyetDinh || "");
    setRejectDate(item.ngayTuChoi || dayjs().format("YYYY-MM-DD"));
    setRejectReason(item.lyDoTuChoi || "");
    setApproveModalOpen(true);
  };

  const handleConfirmApprove = async () => {
    if (!selectedItem?.id) return;
    setSaving(true);
    try {
      await callAPI({
        method: "put",
        endpoint: "/kh/gcn-cqsh/update",
        data: {
          id: selectedItem.id,
          trangThaiDuyet: approveStatus,
          ngayChapThuan: approveStatus === 1 ? approveDate : null,
          soQuyetDinh: approveStatus === 1 ? soQuyetDinh : null,
          ngayTuChoi: approveStatus === 2 ? rejectDate : null,
          lyDoTuChoi: approveStatus === 2 ? rejectReason : null,
        },
      });
      await showSuccess("Thành công", "Đã cập nhật kết quả xét duyệt chuyển nhượng văn bằng!");
      setApproveModalOpen(false);
      fetchList();
    } catch (err) {
      showError("Thất bại", err?.message || "Không thể cập nhật xét duyệt.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-2 bg-gray-100 min-h-screen">
      <div className="bg-white p-4 rounded-lg shadow-md">
        <h2 className="text-2xl font-semibold text-gray-700 mb-4">
          📌 Danh sách Chuyển nhượng Văn bằng Campuchia
        </h2>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-4">
          <div className="flex flex-wrap items-end gap-3 flex-1">
            <div className="w-full md:w-72">
              <label className="block text-sm font-medium text-gray-700 mb-1 text-left">Tìm kiếm</label>
              <SearchCreatableSelect
                value={searchText}
                onChange={setSearchText}
                onSearch={(kw) => fetchList(kw !== undefined ? kw : searchText, trangThaiDuyet, 1, pageSize)}
                options={searchOptions}
                placeholder="Số đơn, số bằng, số HĐ, bên nhận..."
              />
            </div>
            <div className="w-full md:w-56">
              <label className="block text-sm font-medium text-gray-700 mb-1 text-left">Trạng thái duyệt</label>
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
              onClick={() => fetchList(searchText, trangThaiDuyet, 1, pageSize)}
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
                fetchList("", null, 1, pageSize);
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
                  <th className="p-2 text-table">Số đơn CQ</th>
                  <th className="p-2 text-table">Số bằng gốc</th>
                  <th className="p-2 text-table">Nhãn hiệu</th>
                  <th className="p-2 text-table">Bên nhận chuyển nhượng</th>
                  <th className="p-2 text-table">Số HĐ &amp; Công chứng</th>
                  <th className="p-2 text-table">Bản gốc HĐ / GUQ</th>
                  <th className="p-2 text-table">Hạn nộp gốc</th>
                  <th className="p-2 text-table">Trạng thái duyệt</th>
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
                        onClick={() => navigate(`/gcn_cq_nh_kh_detail/${item.id}`)}
                      >
                        {item.soDon || `#${item.id}`}
                      </td>
                      <td
                        className="p-2 text-[#009999] cursor-pointer hover:underline"
                        onClick={() => item.idGCN_NH_Goc && navigate(`/gcn_nh_camdetail/${item.idGCN_NH_Goc}`)}
                      >
                        {item.gcnGoc?.soBang || "—"}
                      </td>
                      <td className="p-2">{item.gcnGoc?.NhanHieu?.tenNhanHieu || "—"}</td>
                      <td className="p-2">{item.tenBenNhanChuyenNhuong || item.khachHangMoi?.tenKhachHang || "—"}</td>
                      <td className="p-2 text-xs">
                        <div>{item.soHopDong || "—"}</div>
                        {item.daCongChungHopDong && (
                          <span className="px-1.5 py-0.5 rounded bg-teal-50 text-[#009999] border border-teal-200">
                            Đã công chứng
                          </span>
                        )}
                      </td>
                      <td className="p-2 text-xs">
                        <div>HĐ: {getLoaiBanNopLabel(item.trangThaiBanGocHopDong)}</div>
                        <div>GUQ: {getLoaiBanNopLabel(item.trangThaiBanGocGUQ)}</div>
                      </td>
                      <td className="p-2 text-xs">
                        {item.hanNopBanGoc ? new Date(item.hanNopBanGoc).toLocaleDateString("vi-VN") : "—"}
                      </td>
                      <td className="p-2">{renderApprovalBadge(item.trangThaiDuyet)}</td>
                      <td className="p-2">
                        <div className="flex justify-center gap-2 text-xs">
                          <button
                            onClick={() => navigate(`/gcn_cq_nh_kh_detail/${item.id}`)}
                            className="px-2 py-1 rounded bg-sky-100 text-sky-700 hover:bg-sky-200"
                          >
                            Xem
                          </button>
                          {(role === "admin" || role === "staff") && (
                            <>
                              <button
                                onClick={() => navigate(`/gcn_cq_nh_kh_edit/${item.id}`)}
                                className="px-2 py-1 rounded bg-gray-200 hover:bg-gray-300"
                              >
                                Sửa
                              </button>
                              <button
                                onClick={() => openApproveModal(item)}
                                className="px-2 py-1 rounded bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                              >
                                Duyệt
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
                      Chưa có hồ sơ chuyển nhượng văn bằng Campuchia.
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
            onChange={(p, s) => fetchList(searchText, trangThaiDuyet, p, s)}
            showSizeChanger
          />
        </div>
      </div>

      <Modal
        title="⚖️ Xét duyệt Chuyển nhượng Văn bằng Campuchia"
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
            <Radio value={1}>✅ Chấp thuận (Tạo bản ghi GCN mới cho chủ mới)</Radio>
            <Radio value={2}>❌ Từ chối</Radio>
          </Radio.Group>
          {approveStatus === 1 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-700 mb-1">Ngày chấp thuận</label>
                <DatePicker
                  value={approveDate ? dayjs(approveDate) : null}
                  onChange={(d) => setApproveDate(d ? d.format("YYYY-MM-DD") : null)}
                  format="DD/MM/YYYY"
                  className="w-full"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-700 mb-1">Số quyết định</label>
                <Input value={soQuyetDinh} onChange={(e) => setSoQuyetDinh(e.target.value)} />
              </div>
            </div>
          )}
          {approveStatus === 2 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-700 mb-1">Ngày từ chối</label>
                <DatePicker
                  value={rejectDate ? dayjs(rejectDate) : null}
                  onChange={(d) => setRejectDate(d ? d.format("YYYY-MM-DD") : null)}
                  format="DD/MM/YYYY"
                  className="w-full"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-700 mb-1">Lý do từ chối</label>
                <Input value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} />
              </div>
            </div>
          )}
        </div>
      </Modal>

      <CreateFollowUpGcnModal_KH
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        flowType="CQ"
      />
    </div>
  );
}

export default GCN_CQ_NH_KHList;
