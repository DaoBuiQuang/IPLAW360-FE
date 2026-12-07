import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import dayjs from "dayjs";
import { Spin, Modal, Radio, DatePicker, Input } from "antd";
import callAPI from "../../utils/api";
import { showSuccess, showError } from "../../components/commom/Notification";
import { getLoaiBanNopLabel } from "../../constants/gcnCamConstants";
import { resolveECertFileUrl } from "../../components/commom/ECertPreviewModal_KH";

const Section = ({ title, children }) => (
  <div className="mt-6">
    <div className="border-b-2 border-[#009999] pb-1.5 mb-3">
      <h3 className="text-base font-semibold text-[#009999] uppercase text-left m-0">
        {title}
      </h3>
    </div>
    {children}
  </div>
);

const Field = ({ label, children }) => (
  <div className="text-left text-sm text-gray-800">
    <span className="font-medium text-gray-600">{label}:</span>{" "}
    <span className="text-gray-900">{children ?? "—"}</span>
  </div>
);

const fmtVN = (d) => (d ? dayjs(d).format("DD/MM/YYYY") : "—");

function GCN_LX_NH_KHDetail() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [loading, setLoading] = useState(false);
  const [rec, setRec] = useState(null);
  const [approvalOpen, setApprovalOpen] = useState(false);
  const [approvalStatus, setApprovalStatus] = useState(1);
  const [soQuyetDinhGhiNhan, setSoQuyetDinhGhiNhan] = useState("");
  const [ngayGhiNhan, setNgayGhiNhan] = useState(dayjs().format("YYYY-MM-DD"));
  const [saving, setSaving] = useState(false);

  const loadDetail = useCallback(async () => {
    setLoading(true);
    try {
      const res = await callAPI({
        method: "post",
        endpoint: "/kh/gcn-lixang/detail",
        data: { id: Number(id) },
      });
      const detail = res?.data || res;
      setRec(detail);
      if (detail) {
        setSoQuyetDinhGhiNhan(detail.soQuyetDinhGhiNhan || "");
        setNgayGhiNhan(detail.ngayGhiNhan || dayjs().format("YYYY-MM-DD"));
      }
    } catch (e) {
      showError("Thất bại", "Không tải được chi tiết hợp đồng li-xăng.", e);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) loadDetail();
  }, [id, loadDetail]);

  const handleConfirmApproval = async () => {
    setSaving(true);
    try {
      await callAPI({
        method: "put",
        endpoint: "/kh/gcn-lixang/update",
        data: {
          id: Number(id),
          trangThaiDuyet: approvalStatus,
          soQuyetDinhGhiNhan: approvalStatus === 1 ? soQuyetDinhGhiNhan : null,
          ngayGhiNhan: approvalStatus === 1 ? ngayGhiNhan : null,
        },
      });
      await showSuccess("Thành công", "Đã cập nhật trạng thái ghi nhận hợp đồng Li-xăng!");
      setApprovalOpen(false);
      loadDetail();
    } catch (err) {
      showError("Thất bại", err?.message || "Không thể cập nhật.");
    } finally {
      setSaving(false);
    }
  };

  if (!rec) {
    return (
      <div className="p-4 bg-gray-100 min-h-screen flex justify-center">
        <Spin spinning={loading} tip="Đang tải...">
          <div className="bg-white p-8 rounded-lg shadow w-full max-w-4xl text-center">
            <p className="text-gray-500">{loading ? "Đang tải..." : "Không tìm thấy hồ sơ."}</p>
          </div>
        </Spin>
      </div>
    );
  }

  return (
    <div className="p-4 bg-gray-100 min-h-screen flex justify-center">
      <div className="bg-white p-6 rounded-xl shadow-md w-full max-w-4xl">
        <div className="flex justify-between items-center border-b pb-3">
          <h2 className="text-2xl font-bold text-gray-800 uppercase">
            Chi tiết Hợp đồng Li-xăng Campuchia
          </h2>
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/8/83/Flag_of_Cambodia.svg"
            alt="Cờ Campuchia"
            className="w-14 h-10 object-cover rounded border"
          />
        </div>

        <Section title="Thông tin Văn bằng gắn Li-xăng">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Field label="Số bằng">
              <button
                type="button"
                className="text-[#009999] font-semibold underline bg-transparent border-0 p-0 cursor-pointer"
                onClick={() => rec.idGCN_NH && navigate(`/gcn_nh_camdetail/${rec.idGCN_NH}`)}
              >
                {rec.gcn?.soBang || `#${rec.idGCN_NH}`}
              </button>
            </Field>
            <Field label="Nhãn hiệu">{rec.gcn?.NhanHieu?.tenNhanHieu || "—"}</Field>
            <Field label="Chủ bằng (Bên giao)">{rec.gcn?.KhachHangCuoi?.tenKhachHang || "—"}</Field>
          </div>
        </Section>

        <Section title="Thông tin Hợp đồng Chuyển quyền sử dụng (Li-xăng)">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Field label="Số đơn đăng ký">{rec.soDon || "—"}</Field>
            <Field label="Ngày nộp đăng ký">{fmtVN(rec.ngayNopDangKy)}</Field>
            <Field label="Bên nhận Li-xăng">{rec.benNhanLiXang}</Field>
            <Field label="Phạm vi">
              {rec.phamViLiXang === "DOC_QUYEN" ? "Độc quyền (Exclusive)" : "Không độc quyền (Non-exclusive)"}
            </Field>
            <div className="md:col-span-2">
              <Field label="Địa chỉ bên nhận">{rec.diaChiBenNhanLiXang || "—"}</Field>
            </div>
            <Field label="Thời hạn hiệu lực">
              {fmtVN(rec.tuNgay)} → {fmtVN(rec.denNgay)}
            </Field>
            <Field label="Hợp đồng đã công chứng">{rec.daCongChungHopDong ? "✅ Đã công chứng" : "Chưa"}</Field>
            <Field label="Tệp hợp đồng">
              {rec.fileHopDong ? (
                <a
                  href={resolveECertFileUrl(rec.fileHopDong)}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#009999] underline"
                >
                  Xem / Tải tệp hợp đồng
                </a>
              ) : (
                "Chưa đính kèm"
              )}
            </Field>
          </div>
        </Section>

        <Section title="Theo dõi Bản gốc &amp; Ghi nhận tại Cục SHTT">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Field label="Bản gốc Hợp đồng">{getLoaiBanNopLabel(rec.trangThaiBanGocHopDong)}</Field>
            <Field label="Bản gốc GUQ">{getLoaiBanNopLabel(rec.trangThaiBanGocGUQ)}</Field>
            <Field label="Hạn nộp bản gốc">{fmtVN(rec.hanNopBanGoc)}</Field>
            <Field label="Ngày nộp đủ bản gốc">{fmtVN(rec.ngayNopBanGoc)}</Field>
            <Field label="Trạng thái ghi nhận">
              {Number(rec.trangThaiDuyet) === 1
                ? "✅ Đã ghi nhận"
                : Number(rec.trangThaiDuyet) === 2
                ? "❌ Từ chối"
                : "⏳ Chờ ghi nhận"}
            </Field>
            <Field label="Số QĐ ghi nhận">{rec.soQuyetDinhGhiNhan || "—"}</Field>
            <Field label="Ngày ghi nhận">{fmtVN(rec.ngayGhiNhan)}</Field>
            <div className="md:col-span-2">
              <Field label="Ghi chú">{rec.ghiChu || "—"}</Field>
            </div>
          </div>
        </Section>

        <div className="flex justify-center gap-3 mt-8 flex-wrap">
          <button
            onClick={() => navigate(-1)}
            className="bg-gray-300 hover:bg-gray-400 px-5 py-2.5 rounded-lg"
          >
            Quay lại
          </button>
          <button
            onClick={() => navigate(`/gcn_lx_nh_kh_edit/${id}`)}
            className="bg-[#009999] hover:bg-[#007a7a] text-white px-5 py-2.5 rounded-lg"
          >
            Sửa thông tin
          </button>
          <button
            onClick={() => setApprovalOpen(true)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-lg"
          >
            ⚖️ Ghi nhận Cục SHTT
          </button>
        </div>
      </div>

      <Modal
        title="⚖️ Ghi nhận Hợp đồng Li-xăng"
        open={approvalOpen}
        onOk={handleConfirmApproval}
        onCancel={() => setApprovalOpen(false)}
        confirmLoading={saving}
        okText="Lưu kết quả"
        cancelText="Hủy"
      >
        <div className="space-y-3">
          <Radio.Group
            value={approvalStatus}
            onChange={(e) => setApprovalStatus(e.target.value)}
            className="flex flex-col gap-2"
          >
            <Radio value={1}>✅ Đã ghi nhận</Radio>
            <Radio value={2}>❌ Từ chối</Radio>
          </Radio.Group>
          {approvalStatus === 1 && (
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
    </div>
  );
}

export default GCN_LX_NH_KHDetail;
