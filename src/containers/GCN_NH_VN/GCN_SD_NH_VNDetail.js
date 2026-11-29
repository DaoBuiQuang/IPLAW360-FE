import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import dayjs from "dayjs";
import { Spin, Modal, Radio, DatePicker, Input, Switch } from "antd";
import callAPI from "../../utils/api";
import { showSuccess, showError } from "../../components/commom/Notification";
import GcnFeedbackRoundsSection, {
  DeadlineBadge,
  fmtDate,
} from "../../components/commom/GcnFeedbackRoundsSection";
import {
  isTraineeRestrictedHere,
  openTraineeRequestModal,
} from "../../utils/traineeRequestHelper";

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

function GCN_SD_NH_VNDetail() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [loading, setLoading] = useState(false);
  const [rec, setRec] = useState(null);
  const [onlyChanged, setOnlyChanged] = useState(false);

  const [approvalOpen, setApprovalOpen] = useState(false);
  const [approvalStatus, setApprovalStatus] = useState(0);
  const [approvalSoDon, setApprovalSoDon] = useState("");
  const [approvalDate, setApprovalDate] = useState(dayjs().format("YYYY-MM-DD"));
  const [approvalSoQuyetDinh, setApprovalSoQuyetDinh] = useState("");
  const [approvalNgayQuyetDinh, setApprovalNgayQuyetDinh] = useState(null);
  const [rejectDate, setRejectDate] = useState(dayjs().format("YYYY-MM-DD"));
  const [rejectReason, setRejectReason] = useState("");
  const [saving, setSaving] = useState(false);

  const loadDetail = useCallback(async () => {
    setLoading(true);
    try {
      const res = await callAPI({
        method: "post",
        endpoint: "/application_sd_gcn_nh_vn/detail",
        data: { id: Number(id) },
      });
      setRec(res?.data || res);
    } catch (e) {
      console.error("Lỗi tải chi tiết đơn sửa đổi GCN:", e);
      showError("Thất bại", "Không tải được thông tin tờ khai sửa đổi GCN.", e);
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
        <Spin spinning={loading} tip="Đang tải thông tin đơn sửa đổi..." size="large">
          <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-5xl min-h-[240px] flex flex-col items-center justify-center gap-4">
            <p className="text-gray-500">
              {loading ? "Đang tải dữ liệu..." : "Không tìm thấy thông tin tờ khai sửa đổi GCN."}
            </p>
            {!loading && (
              <button
                onClick={() => navigate("/application_sd_gcn_nh_vnlist")}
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

  const st = Number(rec.trangThaiDuyet ?? (rec.duocGhiNhanSuaDoi ? 1 : 0));
  const gcnGoc = rec.gcnGoc || rec.gcn || {};
  const gcnMoi = rec.gcnMoi || null;
  const khGoc = gcnGoc.KhachHangCuoi || {};
  const khMoi = gcnMoi?.KhachHangCuoi || {};
  const dtGoc = gcnGoc.DoiTac || {};
  const dtMoi = gcnMoi?.DoiTac || {};
  const nhGoc = gcnGoc.NhanHieu || {};
  const nhMoi = gcnMoi?.NhanHieu || {};
  const guq = rec.giayUyQuyen || gcnGoc.GiayUyQuyen || {};

  const rounds = Array.isArray(rec.lichSuPhanHoi)
    ? rec.lichSuPhanHoi
    : Array.isArray(rec.phanHoiList)
    ? rec.phanHoiList
    : [];
  const openRound = [...rounds].reverse().find((r) => !r.ngayTraLoi);
  const hanTraLoi = st === 0 ? rec.hanTraLoi || openRound?.hanTraLoi : null;
  const dangChoTraLoiCuc = st === 0 && (rec.dangChoTraLoiCuc ?? !!openRound);

  const taiLieus =
    rec.taiLieus ||
    rec.TaiLieuSD_GCN ||
    rec.duLieuThayDoi?.taiLieuSuaDoi ||
    [];
  const chuoiSuaDoi = Array.isArray(rec.chuoiSuaDoi) ? rec.chuoiSuaDoi : [];

  const openApproval = () => {
    setApprovalStatus(st);
    setApprovalSoDon(rec.soDon || rec.soDonSD || "");
    setApprovalDate(
      rec.ngayGhiNhanSuaDoi || rec.ngayChapThuan
        ? dayjs(rec.ngayGhiNhanSuaDoi || rec.ngayChapThuan).format("YYYY-MM-DD")
        : dayjs().format("YYYY-MM-DD")
    );
    setApprovalSoQuyetDinh(rec.soQuyetDinh || "");
    setApprovalNgayQuyetDinh(
      rec.ngayQuyetDinh ? dayjs(rec.ngayQuyetDinh).format("YYYY-MM-DD") : null
    );
    setRejectDate(
      rec.ngayTuChoi ? dayjs(rec.ngayTuChoi).format("YYYY-MM-DD") : dayjs().format("YYYY-MM-DD")
    );
    setRejectReason(rec.lyDoTuChoi || "");
    setApprovalOpen(true);
  };

  const handleSaveApproval = async () => {
    const targetState = Number(approvalStatus);
    const cleanSoDon = targetState === 2 ? null : (approvalSoDon.trim() || null);
    const payload = {
      id: rec.id,
      idGCN_NH_Goc: rec.idGCN_NH_Goc || gcnGoc.id,
      trangThaiDuyet: targetState,
      duocGhiNhanSuaDoi: targetState === 1,
      soDon: cleanSoDon,
      soDonSD: cleanSoDon,
      ngayChapThuan: targetState === 1 ? approvalDate : null,
      ngayGhiNhanSuaDoi: targetState === 1 ? approvalDate : null,
      ngayTuChoi: targetState === 2 ? rejectDate : null,
      lyDoTuChoi: targetState === 2 ? rejectReason : null,
      soQuyetDinh: targetState === 0 ? null : (approvalSoQuyetDinh.trim() || null),
      ngayQuyetDinh: targetState === 0 ? null : (approvalNgayQuyetDinh || null),
    };

    if (isTraineeRestrictedHere()) {
      openTraineeRequestModal({
        actionType: "edit",
        moduleName: "DonSuaDoiGCN_NH_VN",
        targetId: rec.id,
        targetLabel: `Xét duyệt đơn sửa đổi GCN ${rec.soDon || rec.id}`,
        requestPayload: payload,
      });
      return;
    }

    setSaving(true);
    try {
      await callAPI({
        method: "put",
        endpoint: "/application_sd_gcn_nh_vn/update",
        data: payload,
      });
      await showSuccess("Thành công", "Đã cập nhật trạng thái xét duyệt đơn sửa đổi GCN!");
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
          <div className="font-semibold text-base">✅ Được chấp thuận sửa đổi văn bằng</div>
          <div className="text-sm mt-1">
            Ngày ghi nhận sửa đổi: <b>{fmtDate(rec.ngayGhiNhanSuaDoi || rec.ngayChapThuan)}</b>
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
            {gcnMoi?.id && (
              <>
                {" "}| Văn bằng kế thừa:{" "}
                <button
                  type="button"
                  onClick={() => navigate(`/gcn_nhdetail/${gcnMoi.id}`)}
                  className="text-teal-700 underline font-semibold"
                >
                  {gcnMoi.soBang || `GCN #${gcnMoi.id}`}
                </button>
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
            Ngày từ chối cuối cùng: <b>{fmtDate(rec.ngayTuChoi)}</b>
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

  const comparisonRows = [
    {
      key: "daiDien",
      label: "Đại diện SHCN",
      changed: Boolean(rec.suaDoiDaiDien),
      before: dtGoc.tenDoiTac || gcnGoc.tenDoiTac || gcnGoc.daiDienSHTT || "—",
      proposed: rec.suaDoiDaiDien ? rec.ndSuaDoiDaiDien || "Có yêu cầu thay đổi" : "Không đổi",
      after: st === 1 && gcnMoi ? (dtMoi.tenDoiTac || gcnMoi.daiDienSHTT || "—") : "—",
    },
    {
      key: "tenChuBang",
      label: "Tên chủ bằng",
      changed: Boolean(rec.suaDoiTenChuBang),
      before: khGoc.tenKhachHang || gcnGoc.tenKhachHang || "—",
      proposed: rec.suaDoiTenChuBang ? rec.ndSuaDoiTenChuBang || "Có yêu cầu thay đổi" : "Không đổi",
      after: st === 1 && gcnMoi ? (khMoi.tenKhachHang || "—") : "—",
    },
    {
      key: "diaChi",
      label: "Địa chỉ chủ bằng",
      changed: Boolean(rec.suaDoiDiaChi),
      before: khGoc.diaChi || "—",
      proposed: rec.suaDoiDiaChi ? rec.ndSuaDoiDiaChi || "Có yêu cầu thay đổi" : "Không đổi",
      after: st === 1 && gcnMoi ? (khMoi.diaChi || "—") : "—",
    },
    {
      key: "nhanHieu",
      label: "Nhãn hiệu",
      changed: Boolean(rec.suaNhan),
      before: nhGoc.tenNhanHieu || gcnGoc.tenNhanHieu || "—",
      proposed: rec.suaNhan ? rec.ndSuaNhan || "Có yêu cầu thay đổi" : "Không đổi",
      after: st === 1 && gcnMoi ? (nhMoi.tenNhanHieu || "—") : "—",
    },
    {
      key: "nhomSPDV",
      label: "Nhóm SP/DV",
      changed: Boolean(rec.suaNhomSPDV),
      before: gcnGoc.dsNhomSPDV || "—",
      proposed: rec.suaNhomSPDV ? rec.ndSuaNhomSPDV || "Có yêu cầu thay đổi" : "Không đổi",
      after: st === 1 && gcnMoi ? (gcnMoi.dsNhomSPDV || "—") : "—",
    },
    {
      key: "quyChe",
      label: "Quy chế NH tập thể / CN",
      changed: Boolean(rec.suaQuyCheNhanHieu),
      before: "—",
      proposed: rec.suaQuyCheNhanHieu ? rec.ndSuaQuyCheNhanHieu || "Có yêu cầu thay đổi" : "Không đổi",
      after: st === 1 ? (rec.suaQuyCheNhanHieu ? rec.ndSuaQuyCheNhanHieu || "Đã ghi nhận" : "—") : "—",
    },
    {
      key: "noiDungKhac",
      label: "Nội dung khác",
      changed: Boolean(rec.suaDoiNoiDungKhac),
      before: "—",
      proposed: rec.suaDoiNoiDungKhac ? rec.ndSuaDoiNoiDungKhac || "Có yêu cầu thay đổi" : "Không đổi",
      after: st === 1 ? (rec.suaDoiNoiDungKhac ? rec.ndSuaDoiNoiDungKhac || "Đã ghi nhận" : "—") : "—",
    },
  ];

  const visibleRows = onlyChanged
    ? comparisonRows.filter((r) => r.changed)
    : comparisonRows;

  return (
    <div className="p-3 bg-gray-100 min-h-screen flex justify-center">
      <div className="bg-white p-6 md:p-8 rounded-xl shadow-md w-full max-w-5xl">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-800 uppercase text-left">
            📌 Chi tiết Đơn sửa đổi Giấy chứng nhận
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
          <Section title="(I) Thông tin Văn bằng & Yêu cầu sửa đổi">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2.5">
              <Field label="Số đơn sửa đổi">
                <b>{rec.soDon || rec.soDonSD || "—"}</b>
              </Field>
              <Field label="Lần sửa đổi">
                <b>Lần {rec.lanSuaDoi || 1}</b>
              </Field>
              <Field label="Ngày nộp sửa đổi">{fmtDate(rec.ngayYeuCau)}</Field>
              <Field label="Số bằng gốc">
                {gcnGoc.id ? (
                  <button
                    type="button"
                    onClick={() => navigate(`/gcn_nhdetail/${gcnGoc.id}`)}
                    className="text-indigo-600 underline font-semibold"
                  >
                    {rec.soBangGoc || gcnGoc.soBang || `GCN #${gcnGoc.id}`}
                  </button>
                ) : (
                  rec.soBangGoc || "—"
                )}
              </Field>
              <Field label="Số đơn gốc">{gcnGoc.soDon || "—"}</Field>
              <Field label="Mã hồ sơ">{gcnGoc.maHoSo || "—"}</Field>
              <Field label="Chủ bằng">{khGoc.tenKhachHang || gcnGoc.tenKhachHang || "—"}</Field>
              <Field label="Đại diện SHCN">{dtGoc.tenDoiTac || gcnGoc.tenDoiTac || "—"}</Field>
              <Field label="Tên nhãn hiệu">{nhGoc.tenNhanHieu || gcnGoc.tenNhanHieu || "—"}</Field>
              <Field label="Ngày cấp bằng gốc">{fmtDate(rec.ngayCapBangGoc || gcnGoc.ngayCapBang)}</Field>
              <Field label="Giấy ủy quyền">
                {guq.soGUQ ? `${guq.soGUQ}${rec.maUyQuyen ? ` (${rec.maUyQuyen})` : ""}` : rec.maUyQuyen || (rec.giayUyQuyenGoc ? "GUQ gốc" : "—")}
              </Field>
            </div>
          </Section>

          {/* Mục II: Chuỗi sửa đổi trên văn bằng */}
          {chuoiSuaDoi.length > 0 && (
            <Section title="(II) Chuỗi lịch sử sửa đổi văn bằng">
              <div className="overflow-x-auto">
                <table className="w-full text-sm border border-gray-200 rounded">
                  <thead className="bg-[#009999] text-white">
                    <tr>
                      <th className="p-2 border-b text-left">Lần</th>
                      <th className="p-2 border-b text-left">Số đơn sửa đổi</th>
                      <th className="p-2 border-b text-left">Ngày yêu cầu</th>
                      <th className="p-2 border-b text-left">Trạng thái</th>
                      <th className="p-2 border-b text-left">Văn bằng kế thừa</th>
                    </tr>
                  </thead>
                  <tbody>
                    {chuoiSuaDoi.map((item) => {
                      const ist = Number(item.trangThaiDuyet ?? (item.duocGhiNhanSuaDoi ? 1 : 0));
                      const isCurr = Number(item.id) === Number(rec.id);
                      return (
                        <tr
                          key={item.id}
                          className={`border-b last:border-b-0 ${isCurr ? "bg-teal-50/70" : "hover:bg-gray-50"}`}
                        >
                          <td className="p-2 font-medium">
                            Lần {item.lanSuaDoi || 1}{" "}
                            {isCurr && (
                              <span className="ml-1 px-1.5 py-0.5 text-[11px] bg-teal-600 text-white rounded">
                                Đang xem
                              </span>
                            )}
                          </td>
                          <td className="p-2">
                            {isCurr ? (
                              <b>{item.soDon || "—"}</b>
                            ) : (
                              <button
                                type="button"
                                onClick={() => navigate(`/gcn_sd_nh_vn_detail/${item.id}`)}
                                className="text-blue-600 underline font-medium"
                              >
                                {item.soDon || `Tờ khai #${item.id}`}
                              </button>
                            )}
                          </td>
                          <td className="p-2">{fmtDate(item.ngayYeuCau)}</td>
                          <td className="p-2">
                            {ist === 1 ? "✅ Chấp thuận" : ist === 2 ? "❌ Từ chối" : "⏳ Chờ duyệt"}
                          </td>
                          <td className="p-2">
                            {item.idGCN_NH ? (
                              <button
                                type="button"
                                onClick={() => navigate(`/gcn_nhdetail/${item.idGCN_NH}`)}
                                className="text-indigo-600 underline"
                              >
                                GCN #{item.idGCN_NH}
                              </button>
                            ) : (
                              "—"
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Section>
          )}

          {/* Mục III: Bảng so sánh 5 cột */}
          <Section
            title="(III) Nội dung sửa đổi & So sánh dữ liệu"
            extra={
              <div className="flex items-center gap-2 text-xs text-gray-600">
                <span>Chỉ hiện mục thay đổi</span>
                <Switch size="small" checked={onlyChanged} onChange={setOnlyChanged} />
              </div>
            }
          >
            <div className="overflow-x-auto">
              <table className="w-full text-sm border border-gray-200 rounded text-left">
                <thead className="bg-[#009999] text-white">
                  <tr>
                    <th className="p-2.5 border-b w-44">Hạng mục</th>
                    <th className="p-2.5 border-b w-32">Trạng thái</th>
                    <th className="p-2.5 border-b">Trước sửa đổi (Văn bằng gốc)</th>
                    <th className="p-2.5 border-b">Nội dung đề nghị sửa đổi</th>
                    <th className="p-2.5 border-b">Sau khi chấp thuận (Văn bằng mới)</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleRows.length > 0 ? (
                    visibleRows.map((row) => (
                      <tr
                        key={row.key}
                        className={`border-b last:border-b-0 ${row.changed ? "bg-amber-50/40" : ""}`}
                      >
                        <td className="p-2.5 font-medium text-gray-800">{row.label}</td>
                        <td className="p-2.5">
                          {row.changed ? (
                            <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-300">
                              Có sửa đổi
                            </span>
                          ) : (
                            <span className="text-xs text-gray-400">Giữ nguyên</span>
                          )}
                        </td>
                        <td className="p-2.5 text-gray-700 whitespace-pre-wrap">{row.before}</td>
                        <td className="p-2.5 text-gray-900 font-medium whitespace-pre-wrap">
                          {row.proposed}
                        </td>
                        <td className="p-2.5 text-teal-800 whitespace-pre-wrap">{row.after}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="p-4 text-center text-gray-500">
                        Không có hạng mục thay đổi nào được chọn.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Section>

          {/* Mục IV: Tài liệu đính kèm */}
          <Section title="(IV) Tài liệu đính kèm">
            {taiLieus.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm border border-gray-200 rounded text-left">
                  <thead className="bg-[#009999] text-white">
                    <tr>
                      <th className="p-2 border-b w-12 text-center">#</th>
                      <th className="p-2 border-b">Tên tài liệu</th>
                      <th className="p-2 border-b w-36">Trạng thái</th>
                      <th className="p-2 border-b w-36 text-center">Tải xuống</th>
                    </tr>
                  </thead>
                  <tbody>
                    {taiLieus.map((doc, idx) => (
                      <tr key={doc.id || doc.maTaiLieu || idx} className="border-b last:border-b-0">
                        <td className="p-2 text-center">{idx + 1}</td>
                        <td className="p-2">{doc.tenTaiLieu || "Tài liệu"}</td>
                        <td className="p-2">{doc.trangThai || "—"}</td>
                        <td className="p-2 text-center">
                          {doc.linkTaiLieu ? (
                            <button
                              type="button"
                              onClick={() => downloadFile(doc.linkTaiLieu, `${doc.tenTaiLieu || "tai_lieu"}.pdf`)}
                              className="text-blue-600 underline hover:text-blue-800"
                            >
                              Tải xuống
                            </button>
                          ) : (
                            <span className="text-gray-400 italic">Chưa có tệp</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-sm text-gray-500 italic text-left">Chưa có tài liệu đính kèm.</p>
            )}
          </Section>

          {/* Mục V: Lịch sử phản hồi Cục SHTT */}
          <GcnFeedbackRoundsSection
            rounds={rounds}
            recordId={rec.id}
            idFieldName="idDonSuaDoiGCN"
            saveEndpoint="/application_sd_gcn_nh_vn/phan-hoi/save"
            deleteEndpoint="/application_sd_gcn_nh_vn/phan-hoi/delete"
            trangThaiDuyet={st}
            tuDongTuChoi={rec.tuDongTuChoi}
            editPath={`/gcn_sd_nh_vn_edit/${rec.id}`}
            traineeModuleName="DonSuaDoiGCN_NH_VN"
            onChanged={loadDetail}
            onNavigateEdit={() => navigate(`/gcn_sd_nh_vn_edit/${rec.id}`)}
          />

          {/* Mục VI: Ghi chú & Hệ thống */}
          <Section title="(VI) Ghi chú & Thông tin hệ thống">
            <div className="space-y-2 text-left text-sm">
              <Field label="Ghi chú / Mô tả">{rec.moTa || rec.moTaSuaDoi || "—"}</Field>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-gray-500 pt-1">
                <div>Người cập nhật: {rec.maNhanSuCapNhap || "—"}</div>
                <div>Cập nhật lần cuối: {fmtDate(rec.updatedAt)}</div>
              </div>
            </div>
          </Section>
        </Spin>

        {/* Thanh nút hành động */}
        <div className="flex flex-wrap justify-center gap-3 mt-8 pt-4 border-t">
          <button
            type="button"
            onClick={() => navigate("/application_sd_gcn_nh_vnlist")}
            className="bg-gray-400 hover:bg-gray-500 text-white px-5 py-2 rounded-lg text-sm font-medium transition"
          >
            ← Quay lại danh sách
          </button>
          <button
            type="button"
            onClick={() => navigate(`/gcn_sd_nh_vn_edit/${rec.id}`)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg text-sm font-medium transition"
          >
            📝 Sửa tờ khai
          </button>
          <button
            type="button"
            onClick={openApproval}
            className="bg-[#009999] hover:bg-[#007a7a] text-white px-5 py-2 rounded-lg text-sm font-medium transition"
          >
            ⚖️ Cập nhật kết quả duyệt
          </button>
        </div>

        {/* Modal cập nhật kết quả duyệt */}
        <Modal
          title="⚖️ Cập nhật kết quả xét duyệt Đơn sửa đổi GCN"
          open={approvalOpen}
          onOk={handleSaveApproval}
          onCancel={() => setApprovalOpen(false)}
          confirmLoading={saving}
          okText="Lưu kết quả"
          cancelText="Hủy"
          width={620}
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Số đơn sửa đổi
              </label>
              <Input
                value={approvalSoDon}
                onChange={(e) => setApprovalSoDon(e.target.value)}
                disabled={Number(approvalStatus) === 2}
                placeholder="Nhập số đơn sửa đổi"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Trạng thái xét duyệt của Cục SHTT:
              </label>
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
                <Radio value={1}>✅ Được chấp thuận (sinh văn bằng kế thừa & đóng băng bằng gốc)</Radio>
                <Radio value={2}>❌ Từ chối cuối cùng</Radio>
              </Radio.Group>
            </div>

            {Number(approvalStatus) === 1 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ngày ghi nhận sửa đổi
                  </label>
                  <DatePicker
                    value={approvalDate ? dayjs(approvalDate) : null}
                    onChange={(d) => setApprovalDate(d ? d.format("YYYY-MM-DD") : null)}
                    format="DD/MM/YYYY"
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Số quyết định
                  </label>
                  <Input
                    value={approvalSoQuyetDinh}
                    onChange={(e) => setApprovalSoQuyetDinh(e.target.value)}
                    placeholder="Số QĐ"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ngày quyết định
                  </label>
                  <DatePicker
                    value={approvalNgayQuyetDinh ? dayjs(approvalNgayQuyetDinh) : null}
                    onChange={(d) => setApprovalNgayQuyetDinh(d ? d.format("YYYY-MM-DD") : null)}
                    format="DD/MM/YYYY"
                    className="w-full"
                  />
                </div>
              </div>
            )}

            {Number(approvalStatus) === 2 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ngày từ chối cuối cùng
                  </label>
                  <DatePicker
                    value={rejectDate ? dayjs(rejectDate) : null}
                    onChange={(d) => setRejectDate(d ? d.format("YYYY-MM-DD") : null)}
                    format="DD/MM/YYYY"
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Số quyết định (nếu có)
                  </label>
                  <Input
                    value={approvalSoQuyetDinh}
                    onChange={(e) => setApprovalSoQuyetDinh(e.target.value)}
                    placeholder="Số QĐ từ chối"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ngày quyết định
                  </label>
                  <DatePicker
                    value={approvalNgayQuyetDinh ? dayjs(approvalNgayQuyetDinh) : null}
                    onChange={(d) => setApprovalNgayQuyetDinh(d ? d.format("YYYY-MM-DD") : null)}
                    format="DD/MM/YYYY"
                    className="w-full"
                  />
                </div>
                <div className="md:col-span-3">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Lý do từ chối
                  </label>
                  <Input
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    placeholder="Nhập lý do Cục từ chối"
                  />
                </div>
              </div>
            )}
          </div>
        </Modal>
      </div>
    </div>
  );
}

export default GCN_SD_NH_VNDetail;
