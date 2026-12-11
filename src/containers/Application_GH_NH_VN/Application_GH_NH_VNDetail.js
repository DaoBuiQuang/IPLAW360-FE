import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import dayjs from "dayjs";
import { Spin, Modal, Radio, DatePicker, Input } from "antd";
import callAPI from "../../utils/api";
import { resolveFileUrl } from "../../utils/fileUrlHelper";
import { showSuccess, showError } from "../../components/commom/Notification";
import GcnFeedbackRoundsSection, {
  DeadlineBadge,
  fmtDate,
} from "../../components/commom/GcnFeedbackRoundsSection";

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

const downloadFile = (url, name) => {
  if (!url) return;
  const link = document.createElement("a");
  link.href = url;
  link.download = name || "tai_lieu";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

function Application_GH_NH_VNDetail() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [loading, setLoading] = useState(false);
  const [rec, setRec] = useState(null);

  const [approvalOpen, setApprovalOpen] = useState(false);
  const [approvalStatus, setApprovalStatus] = useState(0);
  const [approvalSoDon, setApprovalSoDon] = useState("");
  const [approvalDate, setApprovalDate] = useState(dayjs().format("YYYY-MM-DD"));
  const [approvalSoQuyetDinh, setApprovalSoQuyetDinh] = useState("");
  const [approvalNgayQuyetDinh, setApprovalNgayQuyetDinh] = useState(null);
  const [approvalNgayDangBa, setApprovalNgayDangBa] = useState(null);
  const [approvalNgayHetHanMoi, setApprovalNgayHetHanMoi] = useState(null);
  const [rejectDate, setRejectDate] = useState(dayjs().format("YYYY-MM-DD"));
  const [rejectReason, setRejectReason] = useState("");
  const [saving, setSaving] = useState(false);

  const loadDetail = useCallback(async () => {
    setLoading(true);
    try {
      const res = await callAPI({
        method: "post",
        endpoint: "/application_gh_nh_vn/detail",
        data: { id: Number(id), maDonGiaHan: id },
      });
      setRec(res?.data || res);
    } catch (e) {
      console.error("Lỗi tải chi tiết đơn gia hạn GCN:", e);
      showError("Thất bại", "Không tải được thông tin tờ khai gia hạn GCN.", e);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) loadDetail();
  }, [id, loadDetail]);

  if (!rec) {
    return (
      <div className="p-4 bg-gray-100 min-h-screen flex items-start justify-center">
        <Spin spinning={loading} tip="Đang tải thông tin đơn gia hạn..." size="large">
          <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-5xl min-h-[240px] flex flex-col items-center justify-center gap-4">
            <p className="text-gray-500">
              {loading ? "Đang tải dữ liệu..." : "Không tìm thấy thông tin tờ khai gia hạn GCN."}
            </p>
            {!loading && (
              <button
                onClick={() => navigate("/application_gh_nh_vn_list")}
                className="bg-gray-300 hover:bg-gray-400 px-4 py-2 rounded-lg text-sm"
              >
                Quay lại danh sách
              </button>
            )}
          </div>
        </Spin>
      </div>
    );
  }

  const st = Number(rec.trangThaiDuyet ?? (rec.ngayQuyetDinhGiaHan || rec.ngayDangBa ? 1 : 0));
  const gcn = rec.gcn || {};
  const rounds = Array.isArray(rec.lichSuPhanHoi)
    ? rec.lichSuPhanHoi
    : Array.isArray(rec.phanHoiList)
    ? rec.phanHoiList
    : [];
  const openRound = [...rounds].reverse().find((r) => !r.ngayTraLoi);
  const hanTraLoi = st === 0 ? rec.hanTraLoi || openRound?.hanTraLoi : null;
  const dangChoTraLoiCuc = st === 0 && (rec.dangChoTraLoiCuc ?? !!openRound);
  const taiLieus = rec.taiLieus || rec.TaiLieuGH_NH_VN || [];
  const lichSuGiaHan = Array.isArray(rec.lichSuGiaHan) ? rec.lichSuGiaHan : [];

  const kh = gcn.KhachHangCuoi || {};
  const doiTac = gcn.DoiTac || {};
  const nhanHieu = gcn.NhanHieu || {};
  const guq = rec.giayUyQuyen || gcn.GiayUyQuyen || {};

  const openApproval = () => {
    setApprovalStatus(st);
    setApprovalSoDon(rec.soDon || "");
    setApprovalDate(
      rec.ngayQuyetDinhGiaHan || rec.ngayChapThuan
        ? dayjs(rec.ngayQuyetDinhGiaHan || rec.ngayChapThuan).format("YYYY-MM-DD")
        : dayjs().format("YYYY-MM-DD")
    );
    setApprovalSoQuyetDinh(rec.soQuyetDinh || "");
    setApprovalNgayQuyetDinh(
      rec.ngayQuyetDinh ? dayjs(rec.ngayQuyetDinh).format("YYYY-MM-DD") : null
    );
    setApprovalNgayDangBa(
      rec.ngayDangBa ? dayjs(rec.ngayDangBa).format("YYYY-MM-DD") : null
    );
    const defaultNextExp =
      rec.ngayHetHanMoi ||
      (gcn.ngayHetHanBang && dayjs(gcn.ngayHetHanBang).isValid()
        ? dayjs(gcn.ngayHetHanBang).add(10, "year").format("YYYY-MM-DD")
        : null);
    setApprovalNgayHetHanMoi(defaultNextExp);
    setRejectDate(
      rec.ngayTuChoi ? dayjs(rec.ngayTuChoi).format("YYYY-MM-DD") : dayjs().format("YYYY-MM-DD")
    );
    setRejectReason(rec.lyDoTuChoi || "");
    setApprovalOpen(true);
  };

  const handleSaveApproval = async () => {
    setSaving(true);
    try {
      const targetState = Number(approvalStatus);
      const cleanSoDon = targetState === 2 ? null : (approvalSoDon.trim() || null);
      await callAPI({
        method: "put",
        endpoint: "/application_gh_nh_vn/update",
        data: {
          id: rec.id,
          idGCN_NH: rec.idGCN_NH || gcn.id,
          trangThaiDuyet: targetState,
          soDon: cleanSoDon,
          ngayChapThuan: targetState === 1 ? approvalDate : null,
          ngayQuyetDinhGiaHan: targetState === 1 ? approvalDate : null,
          ngayDangBa: targetState === 1 ? approvalNgayDangBa : null,
          ngayHetHanMoi: targetState === 1 ? approvalNgayHetHanMoi : null,
          hanGiaHanMoi:
            targetState === 1 && approvalNgayHetHanMoi
              ? dayjs(approvalNgayHetHanMoi).subtract(6, "month").format("YYYY-MM-DD")
              : null,
          ngayTuChoi: targetState === 2 ? rejectDate : null,
          lyDoTuChoi: targetState === 2 ? rejectReason : null,
          soQuyetDinh: targetState === 0 ? null : (approvalSoQuyetDinh.trim() || null),
          ngayQuyetDinh: targetState === 0 ? null : (approvalNgayQuyetDinh || null),
        },
      });
      await showSuccess("Thành công", "Đã cập nhật trạng thái xét duyệt đơn gia hạn!");
      setApprovalOpen(false);
      loadDetail();
    } catch (e) {
      showError("Thất bại", "Không thể cập nhật trạng thái xét duyệt.", e);
    } finally {
      setSaving(false);
    }
  };

  const renderStatusBanner = () => {
    if (st === 1) {
      return (
        <div className="p-4 rounded-lg border border-emerald-300 bg-emerald-50 text-emerald-900 text-left">
          <div className="font-semibold text-base">✅ Được chấp thuận gia hạn</div>
          <div className="text-sm mt-1">
            Ngày ghi nhận / QĐ gia hạn: <b>{fmtDate(rec.ngayQuyetDinhGiaHan || rec.ngayChapThuan)}</b>
            {rec.soQuyetDinh && (
              <>
                {" "}| Số quyết định: <b>{rec.soQuyetDinh}</b>
              </>
            )}
            {rec.ngayQuyetDinh && (
              <>
                {" "}| Ngày quyết định: <b>{fmtDate(rec.ngayQuyetDinh)}</b>
              </>
            )}
            {rec.ngayDangBa && (
              <>
                {" "}| Ngày đăng bạ: <b>{fmtDate(rec.ngayDangBa)}</b>
              </>
            )}
            {(rec.ngayHetHanMoi || gcn.ngayHetHanBang) && (
              <>
                {" "}| Thời hạn bảo hộ mới: <b>{fmtDate(rec.ngayHetHanMoi || gcn.ngayHetHanBang)}</b>
              </>
            )}
          </div>
        </div>
      );
    }
    if (st === 2) {
      return (
        <div className="p-4 rounded-lg border border-red-300 bg-red-50 text-red-800 text-left">
          <div className="font-semibold text-base flex items-center flex-wrap gap-2">
            <span>❌ Từ chối cuối cùng</span>
            {rec.tuDongTuChoi && (
              <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-red-200 text-red-900 border border-red-300">
                Quá hạn trả lời
              </span>
            )}
          </div>
          <div className="text-sm mt-1">
            Ngày từ chối cuối cùng: <b>{fmtDate(rec.ngayTuChoi || rec.ngayQuyetDinhTuChoiGiaHan)}</b>
            {rec.soQuyetDinh && (
              <>
                {" "}| Số quyết định: <b>{rec.soQuyetDinh}</b>
              </>
            )}
            {rec.ngayQuyetDinh && (
              <>
                {" "}| Ngày quyết định: <b>{fmtDate(rec.ngayQuyetDinh)}</b>
              </>
            )}
            {rec.lyDoTuChoi && (
              <>
                {" "}| Lý do: <b>{rec.lyDoTuChoi}</b>
              </>
            )}
          </div>
        </div>
      );
    }
    return (
      <div className="p-4 rounded-lg border border-amber-300 bg-amber-50 text-amber-900 text-left">
        <div className="font-semibold text-base flex flex-wrap items-center gap-2">
          <span>⏳ Chưa chấp thuận (Đang chờ Cục SHTT xử lý)</span>
          {dangChoTraLoiCuc && (
            <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-orange-100 text-orange-800 border border-orange-300">
              Đang chờ công ty trả lời thông báo Cục
            </span>
          )}
        </div>
        {hanTraLoi && (
          <div className="text-sm mt-1">
            Hạn trả lời Cục hiện hành: <b>{fmtDate(hanTraLoi)}</b>
            <DeadlineBadge date={hanTraLoi} />
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="p-3 bg-gray-100 min-h-screen flex justify-center">
      <div className="bg-white p-6 md:p-8 rounded-xl shadow-md w-full max-w-5xl">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-800 uppercase text-left">
            📌 Chi tiết Đơn gia hạn Giấy chứng nhận
          </h2>
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/2/21/Flag_of_Vietnam.svg"
            alt="Cờ Việt Nam"
            className="w-16 h-11 rounded shadow-sm object-cover"
          />
        </div>

        <Spin spinning={loading} tip="Đang tải..." size="large">
          {renderStatusBanner()}

          {/* Mục I */}
          <Section title="(I) Thông tin Văn bằng & Yêu cầu gia hạn">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2.5">
              <Field label="Số đơn gia hạn">
                <b>{rec.soDon || "—"}</b>
              </Field>
              <Field label="Lần gia hạn">
                <b>Lần {rec.lanGiaHan || 1}</b>
              </Field>
              <Field label="Ngày nộp yêu cầu gia hạn">{fmtDate(rec.ngayNopYCGiaHan)}</Field>
              <Field label="Phạm vi gia hạn">
                {rec.phamViGiaHan === "MOT_PHAN"
                  ? "Gia hạn một phần danh mục hàng hóa, dịch vụ"
                  : "Gia hạn toàn bộ danh mục hàng hóa, dịch vụ"}
              </Field>
              {rec.phamViGiaHan === "MOT_PHAN" && (
                <div className="md:col-span-2">
                  <Field label="Danh mục gia hạn một phần">
                    <span className="font-medium text-blue-900">{rec.noiDungGiaHanMotPhan || "—"}</span>
                  </Field>
                </div>
              )}
              <Field label="Số Giấy chứng nhận">
                {gcn.id ? (
                  <span
                    className="text-indigo-600 font-semibold underline cursor-pointer"
                    onClick={() => navigate(`/gcn_nhdetail/${gcn.id}`)}
                  >
                    {gcn.soBang || `#${gcn.id}`}
                  </span>
                ) : (
                  gcn.soBang || "—"
                )}
              </Field>
              <Field label="Số đơn đăng ký gốc">{gcn.soDon || "—"}</Field>
              <Field label="Mã hồ sơ">{gcn.maHoSo || "—"}</Field>
              <Field label="Tên nhãn hiệu">{gcn.tenNhanHieu || nhanHieu.tenNhanHieu || "—"}</Field>
              <Field label="Nhóm SP/DV">{gcn.dsNhomSPDV || "—"}</Field>
              <Field label="Ngày cấp bằng">{fmtDate(gcn.ngayCapBang)}</Field>
              <Field label="Ngày hết hạn trước gia hạn">
                {fmtDate(rec.ngayHetHanCu || gcn.ngayHetHanBang)}
              </Field>
              <Field label="Ngày hết hạn sau gia hạn">
                <b className="text-emerald-700">{fmtDate(rec.ngayHetHanMoi || gcn.ngayHetHanBang)}</b>
              </Field>
              {(gcn.linkAnh || nhanHieu.linkAnh) && (
                <div className="md:col-span-2 flex items-center gap-3 mt-1">
                  <span className="text-sm font-medium text-gray-600">Mẫu nhãn:</span>
                  <img
                    src={resolveFileUrl(gcn.linkAnh || nhanHieu.linkAnh)}
                    alt="Mẫu nhãn"
                    className="h-16 max-w-[120px] object-contain border rounded bg-white p-0.5"
                  />
                </div>
              )}
            </div>

            {lichSuGiaHan.length > 0 && (
              <div className="mt-4 p-3 rounded-lg bg-slate-50 border text-left">
                <div className="text-xs font-semibold text-gray-600 uppercase mb-2">
                  Lịch sử các lần gia hạn của Văn bằng
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {lichSuGiaHan.map((item, idx) => {
                    const cst = Number(item.trangThaiDuyet ?? 0);
                    const icon = cst === 1 ? "✅" : cst === 2 ? "❌" : "⏳";
                    const isCurr = Number(item.id) === Number(rec.id);
                    return (
                      <React.Fragment key={item.id || idx}>
                        {idx > 0 && <span className="text-gray-400 font-bold">➔</span>}
                        <button
                          type="button"
                          onClick={() => !isCurr && navigate(`/application_gh_nh_vn_detail/${item.id}`)}
                          className={`px-2.5 py-1 rounded border transition ${
                            isCurr
                              ? "border-[#009999] bg-teal-50 text-teal-900 font-bold shadow-sm cursor-default"
                              : "bg-white hover:bg-blue-50 text-gray-700 cursor-pointer"
                          }`}
                        >
                          {icon} Gia hạn lần {item.lanGiaHan ?? idx + 1}
                          {item.soDon ? ` (${item.soDon})` : ""}
                          {isCurr ? " • Đang xem" : ""}
                        </button>
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>
            )}
          </Section>

          {/* Mục II */}
          <Section title="(II) Chủ văn bằng & Đại diện / Giấy ủy quyền">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2">
              <Field label="Tên chủ văn bằng">
                {gcn.tenKhachHang || kh.tenKhachHang || "—"}
              </Field>
              <Field label="Mã khách hàng">{kh.maKhachHang || "—"}</Field>
              <Field label="Địa chỉ">{gcn.diaChiKhachHang || kh.diaChi || "—"}</Field>
              <Field label="Đại diện SHCN">{gcn.tenDoiTac || doiTac.tenDoiTac || "—"}</Field>
              <Field label="Giấy ủy quyền">
                {rec.giayUyQuyenGoc === false
                  ? `Bản sao (bản gốc nộp theo đơn số: ${rec.maUyQuyen || "—"})`
                  : rec.giayUyQuyenGoc === true
                  ? "Bản gốc nộp kèm đơn"
                  : "—"}
              </Field>
              <Field label="Số giấy ủy quyền">{guq.soGUQ || "—"}</Field>
            </div>
          </Section>

          {/* Mục III: Vòng phản hồi Cục SHTT */}
          <GcnFeedbackRoundsSection
            rounds={rounds}
            recordId={rec.id}
            idFieldName="idDonGiaHan"
            saveEndpoint="/application_gh_nh_vn/phan-hoi/save"
            deleteEndpoint="/application_gh_nh_vn/phan-hoi/delete"
            trangThaiDuyet={st}
            tuDongTuChoi={Boolean(rec.tuDongTuChoi)}
            editPath={`/application_gh_nh_vn_edit/${rec.id}`}
            traineeModuleName="GH_GCN_NH_VN_PHAN_HOI"
            onChanged={loadDetail}
            onNavigateEdit={(p) => navigate(p)}
          />

          {/* Mục IV: Tài liệu */}
          <Section title="(IV) Danh mục tài liệu kèm theo">
            <table className="w-full text-sm border border-gray-200 rounded-md overflow-hidden">
              <thead className="bg-[#009999] text-white text-left">
                <tr>
                  <th className="px-3 py-2 border-b">Tên tài liệu</th>
                  <th className="px-3 py-2 border-b">Trạng thái</th>
                  <th className="px-3 py-2 border-b">Tệp đính kèm</th>
                </tr>
              </thead>
              <tbody>
                {taiLieus.length > 0 ? (
                  taiLieus.map((tl, idx) => (
                    <tr key={tl.maTaiLieu || idx} className="hover:bg-gray-50 text-left">
                      <td className="px-3 py-2 border-b">{tl.tenTaiLieu}</td>
                      <td className="px-3 py-2 border-b">{tl.trangThai || "—"}</td>
                      <td className="px-3 py-2 border-b">
                        {tl.linkTaiLieu ? (
                          <button
                            type="button"
                            className="text-blue-600 underline"
                            onClick={() => downloadFile(tl.linkTaiLieu, tl.tenTaiLieu)}
                          >
                            Xem / Tải tài liệu
                          </button>
                        ) : (
                          <span className="italic text-gray-400">Chưa có</span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={3} className="text-center text-gray-500 italic py-4">
                      Không có tài liệu đính kèm
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </Section>

          {/* Mục V: Ghi chú */}
          <Section title="(V) Ghi chú & Thông tin cập nhật">
            <div className="p-3 rounded bg-gray-50 border text-left text-sm whitespace-pre-line text-gray-700 italic">
              {rec.ghiChu || "Chưa có ghi chú"}
            </div>
            <div className="text-left text-xs text-gray-500 mt-2">
              Nhân sự cập nhật:{" "}
              <b>{rec.tenNhanSuCapNhap || rec.nhanSuCapNhap?.hoTen || rec.maNhanSuCapNhap || "—"}</b>
              {" "}| Ngày tạo: <b>{fmtDate(rec.createdAt)}</b>
              {" "}| Cập nhật gần nhất: <b>{fmtDate(rec.updatedAt)}</b>
            </div>
          </Section>
        </Spin>

        {/* Thanh hành động */}
        <div className="flex flex-wrap justify-center gap-3 mt-6 pt-4 border-t">
          <button
            type="button"
            onClick={() => navigate("/application_gh_nh_vn_list")}
            className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-lg text-sm font-medium"
          >
            Quay lại
          </button>
          {st !== 1 && (
            <button
              type="button"
              onClick={() => navigate(`/application_gh_nh_vn_edit/${rec.id}`)}
              className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
            >
              📝 Chỉnh sửa tờ khai
            </button>
          )}
          <button
            type="button"
            onClick={openApproval}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
          >
            ⚖️ Cập nhật trạng thái xét duyệt
          </button>
          {(gcn.id || rec.idGCN_NH) && (
            <button
              type="button"
              onClick={() => navigate(`/gcn_nhdetail/${gcn.id || rec.idGCN_NH}`)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
            >
              🔗 Mở Giấy chứng nhận
            </button>
          )}
        </div>
      </div>

      {/* Modal cập nhật trạng thái xét duyệt */}
      <Modal
        title="⚖️ Cập nhật kết quả xét duyệt Đơn gia hạn GCN"
        open={approvalOpen}
        onOk={handleSaveApproval}
        onCancel={() => setApprovalOpen(false)}
        confirmLoading={saving}
        okText="Lưu kết quả"
        cancelText="Hủy"
        width={650}
      >
        <div className="space-y-4">
          <div className="bg-gray-50 p-3 rounded border text-sm">
            Số bằng: <b>{gcn.soBang || "—"}</b> | Nhãn hiệu:{" "}
            <b>{gcn.tenNhanHieu || nhanHieu.tenNhanHieu || "—"}</b>
          </div>

          <Radio.Group
            value={Number(approvalStatus)}
            onChange={(e) => {
              const v = Number(e.target.value);
              setApprovalStatus(v);
              if (v === 2) setApprovalSoDon("");
            }}
            className="flex flex-col gap-2"
          >
            <Radio value={0}>⏳ Chưa chấp thuận</Radio>
            <Radio value={1}>✅ Được chấp thuận</Radio>
            <Radio value={2}>❌ Từ chối cuối cùng</Radio>
          </Radio.Group>

          {Number(approvalStatus) !== 2 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Số đơn gia hạn</label>
              <Input
                value={approvalSoDon}
                onChange={(e) => setApprovalSoDon(e.target.value)}
                placeholder="Nhập số đơn gia hạn"
              />
            </div>
          )}

          {Number(approvalStatus) === 1 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ngày ghi nhận / QĐ gia hạn
                </label>
                <DatePicker
                  className="w-full"
                  format="DD/MM/YYYY"
                  value={approvalDate ? dayjs(approvalDate) : null}
                  onChange={(d) => setApprovalDate(d ? d.format("YYYY-MM-DD") : null)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ngày đăng bạ</label>
                <DatePicker
                  className="w-full"
                  format="DD/MM/YYYY"
                  value={approvalNgayDangBa ? dayjs(approvalNgayDangBa) : null}
                  onChange={(d) => setApprovalNgayDangBa(d ? d.format("YYYY-MM-DD") : null)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Số quyết định</label>
                <Input
                  value={approvalSoQuyetDinh}
                  onChange={(e) => setApprovalSoQuyetDinh(e.target.value)}
                  placeholder="Nhập số quyết định"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ngày quyết định</label>
                <DatePicker
                  className="w-full"
                  format="DD/MM/YYYY"
                  value={approvalNgayQuyetDinh ? dayjs(approvalNgayQuyetDinh) : null}
                  onChange={(d) => setApprovalNgayQuyetDinh(d ? d.format("YYYY-MM-DD") : null)}
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ngày hết hạn mới sau gia hạn
                </label>
                <DatePicker
                  className="w-full"
                  format="DD/MM/YYYY"
                  value={approvalNgayHetHanMoi ? dayjs(approvalNgayHetHanMoi) : null}
                  onChange={(d) => setApprovalNgayHetHanMoi(d ? d.format("YYYY-MM-DD") : null)}
                />
              </div>
            </div>
          )}

          {Number(approvalStatus) === 2 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Số quyết định</label>
                <Input
                  value={approvalSoQuyetDinh}
                  onChange={(e) => setApprovalSoQuyetDinh(e.target.value)}
                  placeholder="Nhập số quyết định"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ngày quyết định</label>
                <DatePicker
                  className="w-full"
                  format="DD/MM/YYYY"
                  value={approvalNgayQuyetDinh ? dayjs(approvalNgayQuyetDinh) : null}
                  onChange={(d) => setApprovalNgayQuyetDinh(d ? d.format("YYYY-MM-DD") : null)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ngày từ chối cuối cùng
                </label>
                <DatePicker
                  className="w-full"
                  format="DD/MM/YYYY"
                  value={rejectDate ? dayjs(rejectDate) : null}
                  onChange={(d) => setRejectDate(d ? d.format("YYYY-MM-DD") : null)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Lý do từ chối cuối cùng
                </label>
                <Input
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="Nhập lý do từ chối"
                />
              </div>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}

export default Application_GH_NH_VNDetail;
