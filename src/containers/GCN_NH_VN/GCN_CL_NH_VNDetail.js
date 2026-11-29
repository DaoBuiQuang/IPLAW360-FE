import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import { Spin, Modal, Radio, DatePicker, Input } from "antd";
import callAPI from "../../utils/api";
import { showSuccess, showError } from "../../components/commom/Notification";
import GcnFeedbackRoundsSection, {
  fmtDate,
  DeadlineBadge,
} from "../../components/commom/GcnFeedbackRoundsSection";
import GcnScanPreviewModal from "../../components/commom/GcnScanPreviewModal";
import {
  getLoaiCapLaiLabel,
  getLyDoCapLaiLabel,
} from "../../constants/gcnVnConstants";
import {
  isTraineeRestrictedHere,
  openTraineeRequestModal,
} from "../../utils/traineeRequestHelper";

const Section = ({ title, children }) => (
  <div className="mt-6">
    <h3 className="text-base font-semibold text-[#009999] uppercase border-b-2 border-[#009999] pb-1.5 mb-3 text-left">
      {title}
    </h3>
    {children}
  </div>
);

const Field = ({ label, children }) => (
  <div className="flex flex-col sm:flex-row text-left text-sm py-1">
    <span className="font-medium text-gray-600 sm:w-44 shrink-0">{label}:</span>
    <span className="text-gray-900 break-words flex-1">{children ?? "—"}</span>
  </div>
);

function GCN_CL_NH_VNDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [rec, setRec] = useState(null);

  const [approvalOpen, setApprovalOpen] = useState(false);
  const [approvalStatus, setApprovalStatus] = useState(0);
  const [approvalSoDon, setApprovalSoDon] = useState("");
  const [approvalDate, setApprovalDate] = useState(dayjs().format("YYYY-MM-DD"));
  const [approvalNgayCapLai, setApprovalNgayCapLai] = useState(dayjs().format("YYYY-MM-DD"));
  const [approvalSoQuyetDinh, setApprovalSoQuyetDinh] = useState("");
  const [approvalNgayQuyetDinh, setApprovalNgayQuyetDinh] = useState(null);
  const [rejectDate, setRejectDate] = useState(dayjs().format("YYYY-MM-DD"));
  const [rejectReason, setRejectReason] = useState("");
  const [saving, setSaving] = useState(false);

  const [scanOpen, setScanOpen] = useState(false);

  const loadDetail = async () => {
    setLoading(true);
    try {
      const res = await callAPI({
        method: "post",
        endpoint: "/application_cl_gcn_nh_vn/detail",
        data: { id },
      });
      setRec(res?.data || res);
    } catch (error) {
      console.error("Lỗi khi tải chi tiết đơn cấp lại GCN:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) loadDetail();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (loading && !rec) {
    return (
      <div className="p-8 text-center">
        <Spin size="large" tip="Đang tải dữ liệu..." />
      </div>
    );
  }
  if (!rec) {
    return (
      <div className="p-8 text-center text-gray-500">
        Không tìm thấy thông tin Đơn cấp lại Giấy chứng nhận.
      </div>
    );
  }

  const gcn = rec.gcn || {};
  const kh = gcn.KhachHangCuoi || {};
  const dt = gcn.DoiTac || {};
  const nh = gcn.NhanHieu || {};
  const guq = rec.giayUyQuyen || gcn.GiayUyQuyen || {};

  const st = Number(rec.trangThaiDuyet ?? 0);
  const docs = Array.isArray(rec.taiLieus) ? rec.taiLieus : [];
  const rounds = (rec.lichSuPhanHoi || []).map((r) => ({
    ...r,
    ngayNhanThongBao: r.ngayNhanThongBao || r.ngayThongBao,
  }));
  const historyList = Array.isArray(rec.lichSuCapLai) ? rec.lichSuCapLai : [];
  const dangChoTraLoiCuc = Boolean(rec.dangChoTraLoiCuc || rounds.some((r) => !r.ngayTraLoi));

  const openApproval = () => {
    setApprovalStatus(st);
    setApprovalSoDon(rec.soDon || "");
    setApprovalDate(
      rec.ngayChapThuan ? dayjs(rec.ngayChapThuan).format("YYYY-MM-DD") : dayjs().format("YYYY-MM-DD")
    );
    setApprovalNgayCapLai(
      rec.ngayCapLai ? dayjs(rec.ngayCapLai).format("YYYY-MM-DD") : dayjs().format("YYYY-MM-DD")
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
      trangThaiDuyet: targetState,
      soDon: cleanSoDon,
      ngayChapThuan: targetState === 1 ? approvalDate : null,
      ngayCapLai: targetState === 1 ? (approvalNgayCapLai || approvalDate) : null,
      ngayTuChoi: targetState === 2 ? rejectDate : null,
      lyDoTuChoi: targetState === 2 ? rejectReason : null,
      soQuyetDinh: targetState === 0 ? null : (approvalSoQuyetDinh.trim() || null),
      ngayQuyetDinh: targetState === 0 ? null : (approvalNgayQuyetDinh || null),
    };

    if (isTraineeRestrictedHere()) {
      openTraineeRequestModal({
        actionType: "edit",
        moduleName: "DonCapLaiGCN_NH_VN",
        targetId: rec.id,
        targetLabel: `Xét duyệt đơn cấp lại GCN ${rec.soDon || rec.id}`,
        requestPayload: payload,
      });
      setApprovalOpen(false);
      return;
    }

    setSaving(true);
    try {
      await callAPI({
        method: "put",
        endpoint: "/application_cl_gcn_nh_vn/update",
        data: payload,
      });
      await showSuccess("Thành công", "Đã cập nhật trạng thái xét duyệt đơn cấp lại!");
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
          <div className="font-semibold text-base">✅ Được chấp thuận cấp lại Giấy chứng nhận</div>
          <div className="text-sm mt-1">
            Ngày chấp thuận: <b>{fmtDate(rec.ngayChapThuan)}</b>
            {rec.ngayCapLai && (
              <>
                {" "}| Ngày cấp lại: <b>{fmtDate(rec.ngayCapLai)}</b>
              </>
            )}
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
        {rec.hanTraLoi && (
          <div className="text-sm mt-1">
            Hạn trả lời Cục hiện hành: <b>{fmtDate(rec.hanTraLoi)}</b>
            <DeadlineBadge date={rec.hanTraLoi} />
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
            📌 Chi tiết Đơn cấp lại Giấy chứng nhận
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
          <Section title="(I) Thông tin Giấy chứng nhận & Yêu cầu cấp lại">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2.5">
              <Field label="Số đơn cấp lại">
                <b>{rec.soDon || "—"}</b>
              </Field>
              <Field label="Lần cấp lại">
                <b>Lần {rec.lanCapLai || 1}</b>
              </Field>
              <Field label="Loại yêu cầu">{getLoaiCapLaiLabel(rec.loaiCapLai)}</Field>
              <Field label="Lý do cấp lại">{getLyDoCapLaiLabel(rec.lyDoCapLai)}</Field>
              {rec.chiTietLyDo && (
                <div className="md:col-span-2">
                  <Field label="Chi tiết lý do">{rec.chiTietLyDo}</Field>
                </div>
              )}
              <Field label="Ngày nộp yêu cầu">{fmtDate(rec.ngayNopYeuCau)}</Field>
              <Field label="Mã hồ sơ TTHC">{rec.maHoSoTTHC || "—"}</Field>
              <Field label="Số bằng">
                {gcn.id ? (
                  <button
                    type="button"
                    onClick={() => navigate(`/gcn_nhdetail/${gcn.id}`)}
                    className="text-indigo-600 underline font-semibold"
                  >
                    {gcn.soBang || `GCN #${gcn.id}`}
                  </button>
                ) : (
                  "—"
                )}
              </Field>
              <Field label="Số đơn gốc">{gcn.soDon || "—"}</Field>
              <Field label="Mã hồ sơ">{gcn.maHoSo || "—"}</Field>
              <Field label="Chủ bằng">{kh.tenKhachHang || "—"}</Field>
              <Field label="Đại diện SHCN">{dt.tenDoiTac || "—"}</Field>
              <Field label="Tên nhãn hiệu">{nh.tenNhanHieu || "—"}</Field>
              <Field label="Giấy ủy quyền">
                {guq.soGUQ
                  ? `${guq.soGUQ}${rec.maUyQuyen ? ` (${rec.maUyQuyen})` : ""}`
                  : rec.maUyQuyen || (rec.giayUyQuyenGoc ? "GUQ gốc" : "—")}
              </Field>
              {rec.anhBangCapLai && (
                <div className="md:col-span-2">
                  <Field label="Ảnh scan cấp lại">
                    <button
                      type="button"
                      onClick={() => setScanOpen(true)}
                      className="text-teal-700 underline font-medium"
                    >
                      👁️ Xem ảnh scan bản cấp lại
                    </button>
                  </Field>
                </div>
              )}
            </div>
          </Section>

          {/* Mục II: Tài liệu */}
          <Section title="(II) Tài liệu đính kèm">
            {docs.length === 0 ? (
              <div className="text-sm italic text-gray-500 text-left">
                Chưa có tài liệu đính kèm.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm border border-gray-200 rounded">
                  <thead className="bg-[#009999] text-white">
                    <tr>
                      <th className="p-2 border-b text-left">STT</th>
                      <th className="p-2 border-b text-left">Tên tài liệu</th>
                      <th className="p-2 border-b text-left">Trạng thái</th>
                      <th className="p-2 border-b text-left">Tệp đính kèm</th>
                    </tr>
                  </thead>
                  <tbody>
                    {docs.map((d, i) => (
                      <tr key={i} className="border-t">
                        <td className="p-2">{i + 1}</td>
                        <td className="p-2">{d.tenTaiLieu || d.ten || "—"}</td>
                        <td className="p-2">{d.trangThai || "Chưa nộp"}</td>
                        <td className="p-2">
                          {d.linkTaiLieu ? (
                            <a
                              href={d.linkTaiLieu}
                              target="_blank"
                              rel="noreferrer"
                              className="text-blue-600 underline"
                            >
                              Tải về
                            </a>
                          ) : (
                            "—"
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Section>

          {/* Mục III: Quá trình thẩm định & Phản hồi Cục SHTT */}
          <GcnFeedbackRoundsSection
            rounds={rounds}
            recordId={rec.id}
            idFieldName="idDonCapLaiGCN"
            saveEndpoint="/application_cl_gcn_nh_vn/phan-hoi/save"
            deleteEndpoint="/application_cl_gcn_nh_vn/phan-hoi/delete"
            trangThaiDuyet={st}
            tuDongTuChoi={rec.tuDongTuChoi}
            editPath={`/gcn_cl_nh_vn_edit/${rec.id}`}
            traineeModuleName="DonCapLaiGCN_NH_VN_PhanHoi"
            onChanged={loadDetail}
            onNavigateEdit={(path) => navigate(path)}
          />

          {/* Mục IV: Lịch sử các lần cấp lại */}
          {historyList.length > 0 && (
            <Section title="(III) Lịch sử các lần cấp lại của Giấy chứng nhận">
              <div className="overflow-x-auto">
                <table className="w-full text-sm border border-gray-200 rounded">
                  <thead className="bg-[#009999] text-white">
                    <tr>
                      <th className="p-2 border-b text-left">Lần</th>
                      <th className="p-2 border-b text-left">Số đơn CL</th>
                      <th className="p-2 border-b text-left">Loại</th>
                      <th className="p-2 border-b text-left">Ngày nộp</th>
                      <th className="p-2 border-b text-left">Trạng thái</th>
                      <th className="p-2 border-b text-left">Ngày cấp lại</th>
                    </tr>
                  </thead>
                  <tbody>
                    {historyList.map((item) => {
                      const itemSt = Number(item.trangThaiDuyet ?? 0);
                      return (
                        <tr
                          key={item.id}
                          className={`border-t ${item.isCurrent ? "bg-teal-50/70 font-medium" : ""}`}
                        >
                          <td className="p-2">Lần {item.lanCapLai || 1}</td>
                          <td className="p-2">
                            {item.isCurrent ? (
                              <span>{item.soDon || `(Hiện tại #${item.id})`}</span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => navigate(`/gcn_cl_nh_vn_detail/${item.id}`)}
                                className="text-blue-600 underline"
                              >
                                {item.soDon || `#${item.id}`}
                              </button>
                            )}
                          </td>
                          <td className="p-2">{getLoaiCapLaiLabel(item.loaiCapLai)}</td>
                          <td className="p-2">{fmtDate(item.ngayNopYeuCau)}</td>
                          <td className="p-2">
                            {itemSt === 1
                              ? "✅ Chấp thuận"
                              : itemSt === 2
                              ? "❌ Từ chối"
                              : "⏳ Chờ duyệt"}
                          </td>
                          <td className="p-2">{fmtDate(item.ngayCapLai)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Section>
          )}

          {/* Ghi chú */}
          <Section title="(IV) Ghi chú & Thông tin hệ thống">
            <div className="space-y-2 text-left text-sm">
              <Field label="Ghi chú">{rec.ghiChu || "—"}</Field>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-gray-500 pt-1">
                <div>
                  Người cập nhật: {rec.tenNhanSuCapNhap || rec.maNhanSuCapNhap || "—"}
                </div>
                <div>Cập nhật lần cuối: {fmtDate(rec.updatedAt)}</div>
              </div>
            </div>
          </Section>
        </Spin>

        {/* Thanh nút hành động */}
        <div className="flex flex-wrap justify-center gap-3 mt-8 pt-4 border-t">
          <button
            type="button"
            onClick={() => navigate("/application_cl_gcn_nh_vnlist")}
            className="bg-gray-400 hover:bg-gray-500 text-white px-5 py-2 rounded-lg text-sm font-medium transition"
          >
            ← Quay lại danh sách
          </button>
          <button
            type="button"
            onClick={() => navigate(`/gcn_cl_nh_vn_edit/${rec.id}`)}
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

        {/* Modal xét duyệt nhanh */}
        <Modal
          title="⚖️ Cập nhật kết quả xét duyệt Đơn cấp lại Giấy chứng nhận"
          open={approvalOpen}
          onOk={handleSaveApproval}
          onCancel={() => setApprovalOpen(false)}
          confirmLoading={saving}
          okText="Lưu kết quả"
          cancelText="Hủy"
          width={640}
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Số đơn cấp lại
              </label>
              <Input
                value={approvalSoDon}
                onChange={(e) => setApprovalSoDon(e.target.value)}
                disabled={Number(approvalStatus) === 2}
                placeholder="Nhập số đơn cấp lại"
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
                <Radio value={1}>✅ Được chấp thuận</Radio>
                <Radio value={2}>❌ Từ chối cuối cùng</Radio>
              </Radio.Group>
            </div>

            {Number(approvalStatus) === 1 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ngày chấp thuận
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
                    Ngày cấp lại
                  </label>
                  <DatePicker
                    value={approvalNgayCapLai ? dayjs(approvalNgayCapLai) : null}
                    onChange={(d) => setApprovalNgayCapLai(d ? d.format("YYYY-MM-DD") : null)}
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

        <GcnScanPreviewModal
          open={scanOpen}
          onClose={() => setScanOpen(false)}
          title={`Ảnh scan cấp lại - ${gcn.soBang || rec.soDon || `#${rec.id}`}`}
          imageSrc={rec.anhBangCapLai}
          fileName={`anh_scan_cap_lai_${gcn.soBang || rec.id}.jpg`}
        />
      </div>
    </div>
  );
}

export default GCN_CL_NH_VNDetail;
