import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import dayjs from "dayjs";
import { Spin, Modal, Radio, DatePicker, Input } from "antd";
import callAPI from "../../utils/api";
import { showSuccess, showError } from "../../components/commom/Notification";
import { getLoaiBanNopLabel } from "../../constants/gcnCamConstants";
import { resolveECertFileUrl } from "../../components/commom/ECertPreviewModal_KH";

const Section = ({ title, children, extra }) => (
  <div className="mt-6">
    <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#009999] pb-1.5 mb-3">
      <h3 className="text-base font-semibold text-[#009999] uppercase text-left m-0">
        {title}
      </h3>
      {extra}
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

function GCN_CQ_NH_KHDetail() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [loading, setLoading] = useState(false);
  const [rec, setRec] = useState(null);
  const [approvalOpen, setApprovalOpen] = useState(false);
  const [approvalStatus, setApprovalStatus] = useState(1);
  const [approvalDate, setApprovalDate] = useState(dayjs().format("YYYY-MM-DD"));
  const [soQuyetDinh, setSoQuyetDinh] = useState("");
  const [rejectDate, setRejectDate] = useState(dayjs().format("YYYY-MM-DD"));
  const [rejectReason, setRejectReason] = useState("");
  const [saving, setSaving] = useState(false);

  const loadDetail = useCallback(async () => {
    setLoading(true);
    try {
      const res = await callAPI({
        method: "post",
        endpoint: "/kh/gcn-cqsh/detail",
        data: { id: Number(id) },
      });
      setRec(res?.data || res);
    } catch (e) {
      showError("Thất bại", "Không tải được chi tiết đơn chuyển nhượng văn bằng.", e);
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
        endpoint: "/kh/gcn-cqsh/update",
        data: {
          id: Number(id),
          trangThaiDuyet: approvalStatus,
          ngayChapThuan: approvalStatus === 1 ? approvalDate : null,
          soQuyetDinh: approvalStatus === 1 ? soQuyetDinh : null,
          ngayTuChoi: approvalStatus === 2 ? rejectDate : null,
          lyDoTuChoi: approvalStatus === 2 ? rejectReason : null,
        },
      });
      await showSuccess("Thành công", "Đã cập nhật xét duyệt chuyển nhượng văn bằng!");
      setApprovalOpen(false);
      loadDetail();
    } catch (err) {
      showError("Thất bại", err?.message || "Không thể cập nhật xét duyệt.");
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
            Chi tiết Chuyển nhượng Văn bằng Campuchia
          </h2>
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/8/83/Flag_of_Cambodia.svg"
            alt="Cờ Campuchia"
            className="w-14 h-10 object-cover rounded border"
          />
        </div>

        <Section title="Thông tin Văn bằng gốc &amp; Văn bằng sau chuyển nhượng">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Field label="Số bằng gốc">
              <button
                type="button"
                className="text-[#009999] font-semibold underline bg-transparent border-0 p-0 cursor-pointer"
                onClick={() => rec.idGCN_NH_Goc && navigate(`/gcn_nh_camdetail/${rec.idGCN_NH_Goc}`)}
              >
                {rec.gcnGoc?.soBang || `#${rec.idGCN_NH_Goc}`}
              </button>
            </Field>
            <Field label="Nhãn hiệu">{rec.gcnGoc?.NhanHieu?.tenNhanHieu || "—"}</Field>
            <Field label="Chủ văn bằng cũ">{rec.gcnGoc?.KhachHangCuoi?.tenKhachHang || "—"}</Field>
            <Field label="Văn bằng mới (sau duyệt)">
              {rec.idGCN_NH ? (
                <button
                  type="button"
                  className="text-blue-600 font-semibold underline bg-transparent border-0 p-0 cursor-pointer"
                  onClick={() => navigate(`/gcn_nh_camdetail/${rec.idGCN_NH}`)}
                >
                  Xem GCN mới #{rec.idGCN_NH}
                </button>
              ) : (
                "Chưa cấp bản ghi mới"
              )}
            </Field>
          </div>
        </Section>

        <Section title="Thông tin Bên nhận &amp; Hợp đồng chuyển nhượng">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Field label="Số đơn chuyển nhượng">{rec.soDon || "—"}</Field>
            <Field label="Ngày yêu cầu">{fmtVN(rec.ngayYeuCau)}</Field>
            <Field label="Bên nhận chuyển nhượng">
              {rec.tenBenNhanChuyenNhuong || rec.khachHangMoi?.tenKhachHang || "—"}
            </Field>
            <Field label="Địa chỉ bên nhận">{rec.diaChiBenNhan || rec.khachHangMoi?.diaChi || "—"}</Field>
            <Field label="Số hợp đồng">{rec.soHopDong || "—"}</Field>
            <Field label="Ngày ký hợp đồng">{fmtVN(rec.ngayKyHopDong)}</Field>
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

        <Section title="Theo dõi Bản gốc &amp; Kết quả Cục SHTT">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Field label="Bản gốc Hợp đồng">{getLoaiBanNopLabel(rec.trangThaiBanGocHopDong)}</Field>
            <Field label="Bản gốc GUQ">{getLoaiBanNopLabel(rec.trangThaiBanGocGUQ)}</Field>
            <Field label="Hạn nộp bản gốc">{fmtVN(rec.hanNopBanGoc)}</Field>
            <Field label="Ngày nộp đủ bản gốc">{fmtVN(rec.ngayNopBanGoc)}</Field>
            <Field label="Trạng thái xét duyệt">
              {Number(rec.trangThaiDuyet) === 1
                ? "✅ Chấp thuận"
                : Number(rec.trangThaiDuyet) === 2
                ? "❌ Từ chối"
                : "⏳ Chờ xét duyệt"}
            </Field>
            <Field label="Số quyết định">{rec.soQuyetDinh || "—"}</Field>
            {Number(rec.trangThaiDuyet) === 1 && <Field label="Ngày chấp thuận">{fmtVN(rec.ngayChapThuan)}</Field>}
            {Number(rec.trangThaiDuyet) === 2 && (
              <>
                <Field label="Ngày từ chối">{fmtVN(rec.ngayTuChoi)}</Field>
                <Field label="Lý do từ chối">{rec.lyDoTuChoi || "—"}</Field>
              </>
            )}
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
            onClick={() => navigate(`/gcn_cq_nh_kh_edit/${id}`)}
            className="bg-[#009999] hover:bg-[#007a7a] text-white px-5 py-2.5 rounded-lg"
          >
            Sửa thông tin
          </button>
          <button
            onClick={() => setApprovalOpen(true)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-lg"
          >
            ⚖️ Xét duyệt Cục SHTT
          </button>
        </div>
      </div>

      <Modal
        title="⚖️ Xét duyệt Chuyển nhượng Văn bằng Campuchia"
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
            <Radio value={1}>✅ Chấp thuận (Tạo bản ghi GCN mới cho chủ mới)</Radio>
            <Radio value={2}>❌ Từ chối</Radio>
          </Radio.Group>
          {approvalStatus === 1 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-700 mb-1">Ngày chấp thuận</label>
                <DatePicker
                  value={approvalDate ? dayjs(approvalDate) : null}
                  onChange={(d) => setApprovalDate(d ? d.format("YYYY-MM-DD") : null)}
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
          {approvalStatus === 2 && (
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
    </div>
  );
}

export default GCN_CQ_NH_KHDetail;
