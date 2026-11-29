import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import dayjs from "dayjs";
import { Spin, message, Select, Radio, DatePicker, Input, Collapse } from "antd";
import "dayjs/locale/vi";
import callAPI from "../../utils/api.js";
import { showSuccess, showError } from "../../components/commom/Notification.js";
import DocumentSection from "../../components/UpdateDocument/DocumentSection.js";
import {
  isTraineeRestrictedHere,
  openTraineeRequestModal,
} from "../../utils/traineeRequestHelper.js";

const SUGGESTED_CQ_DOCS = [
  "Tờ khai chuyển nhượng VBBH (Mẫu 02)",
  "Hợp đồng chuyển nhượng / Văn bản thừa kế",
  "Bản gốc văn bằng bảo hộ",
  "Văn bản ủy quyền",
  "Bản dịch tiếng Việt văn bản ủy quyền",
  "Chứng từ nộp phí, lệ phí",
  "Tài liệu khác",
];

function GCN_CQ_NH_VNFormCore({ mode = "add" }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = mode === "edit";

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [gcnDetail, setGcnDetail] = useState(null);
  const [editRecord, setEditRecord] = useState(null);
  const [origStatus, setOrigStatus] = useState(0);
  const [khachHangList, setKhachHangList] = useState([]);

  // Trường cốt lõi Chuyển nhượng GCN VN
  const [maKhachHangMoi, setMaKhachHangMoi] = useState(null);
  const [loaiThayDoi, setLoaiThayDoi] = useState("CHUYEN_NHUONG");
  const [phamViChuyenNhuong, setPhamViChuyenNhuong] = useState("TOAN_BO");
  const [noiDungChuyenNhuongMotPhan, setNoiDungChuyenNhuongMotPhan] = useState("");
  const [soDonChuyenQuyen, setSoDonChuyenQuyen] = useState("");
  const [ngayYeuCau, setNgayYeuCau] = useState(dayjs().format("YYYY-MM-DD"));
  const [lanChuyenQuyen, setLanChuyenQuyen] = useState("");
  const [moTa, setMoTa] = useState("");

  // Xét duyệt của Cục SHTT
  const [trangThaiDuyet, setTrangThaiDuyet] = useState(0);
  const [ngayGhiNhanCQ, setNgayGhiNhanCQ] = useState(null);
  const [soQuyetDinh, setSoQuyetDinh] = useState("");
  const [ngayQuyetDinh, setNgayQuyetDinh] = useState(null);
  const [ngayTuChoi, setNgayTuChoi] = useState(null);
  const [lyDoTuChoi, setLyDoTuChoi] = useState("");

  // Thông tin bổ sung tùy chọn
  const [soHopDong, setSoHopDong] = useState("");
  const [ngayKyHopDong, setNgayKyHopDong] = useState(null);
  const [ghiChuBoSung, setGhiChuBoSung] = useState("");

  // GUQ & Tài liệu
  const [taiLieuList, setTaiLieuList] = useState([]);
  const [giayUyQuyenGoc, setGiayUyQuyenGoc] = useState(true);
  const [maUyQuyen, setMaUyQuyen] = useState(null);
  const [idGUQ, setIdGUQ] = useState(null);

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, mode]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const khReq = callAPI({ method: "post", endpoint: "/customers/by-name", data: {} });
      const detailReq = isEdit
        ? callAPI({ method: "post", endpoint: "/gcn_cq_nh_vn/detail", data: { id } })
        : callAPI({ method: "post", endpoint: "/gcn_nh/detail", data: { id } });

      const [detailRes, khRes] = await Promise.all([detailReq, khReq]);

      const rawKh = Array.isArray(khRes) ? khRes : khRes?.data || [];
      setKhachHangList(rawKh);

      if (isEdit && detailRes) {
        const rec = detailRes?.data || detailRes;
        setEditRecord(rec);
        const gcnGoc = rec.gcnGoc || rec.gcn || {};
        setGcnDetail({
          ...gcnGoc,
          tenKhachHang: gcnGoc.KhachHangCuoi?.tenKhachHang || gcnGoc.tenKhachHang,
          diaChiKhachHang: gcnGoc.KhachHangCuoi?.diaChi || gcnGoc.diaChiKhachHang,
          tenDoiTac: gcnGoc.DoiTac?.tenDoiTac || gcnGoc.tenDoiTac,
          tenNhanHieu: gcnGoc.NhanHieu?.tenNhanHieu || gcnGoc.tenNhanHieu,
        });

        const st = Number(rec.trangThaiDuyet ?? 0);
        setOrigStatus(st);
        setTrangThaiDuyet(st);
        setMaKhachHangMoi(rec.idKhachHang || rec.khachHangMoi?.id || null);
        setLoaiThayDoi(rec.loaiThayDoi || "CHUYEN_NHUONG");
        setPhamViChuyenNhuong(rec.phamViChuyenNhuong || "TOAN_BO");
        setNoiDungChuyenNhuongMotPhan(rec.noiDungChuyenNhuongMotPhan || "");
        setSoDonChuyenQuyen(rec.soDon || rec.soDonCQ || "");
        setNgayYeuCau(rec.ngayYeuCau ? dayjs(rec.ngayYeuCau).format("YYYY-MM-DD") : null);
        setLanChuyenQuyen(rec.lanChuyenQuyen || "");
        setMoTa(rec.moTa || rec.noiDung || "");
        setNgayGhiNhanCQ(
          rec.ngayGhiNhanCQ || rec.ngayChapThuan
            ? dayjs(rec.ngayGhiNhanCQ || rec.ngayChapThuan).format("YYYY-MM-DD")
            : null
        );
        setSoQuyetDinh(rec.soQuyetDinh || "");
        setNgayQuyetDinh(rec.ngayQuyetDinh ? dayjs(rec.ngayQuyetDinh).format("YYYY-MM-DD") : null);
        setNgayTuChoi(rec.ngayTuChoi ? dayjs(rec.ngayTuChoi).format("YYYY-MM-DD") : null);
        setLyDoTuChoi(rec.lyDoTuChoi || "");

        const hopDong = rec.duLieuThayDoi?.hopDong || {};
        setSoHopDong(hopDong.soHopDong || "");
        setNgayKyHopDong(
          hopDong.ngayKyHopDong ? dayjs(hopDong.ngayKyHopDong).format("YYYY-MM-DD") : null
        );
        setGhiChuBoSung(hopDong.ghiChuBoSung || "");

        setGiayUyQuyenGoc(rec.giayUyQuyenGoc ?? true);
        setMaUyQuyen(rec.maUyQuyen || null);
        setIdGUQ(rec.idGUQ || null);

        const docs = rec.taiLieuCQ || rec.duLieuThayDoi?.taiLieuCQ || [];
        setTaiLieuList(Array.isArray(docs) ? docs : []);
      } else if (detailRes) {
        setGcnDetail(detailRes);
        if (detailRes.idGUQ) setIdGUQ(detailRes.idGUQ);
      }
    } catch (error) {
      console.error("Lỗi khi tải dữ liệu chuyển nhượng GCN:", error);
      message.error("Không thể tải thông tin cần thiết.");
    } finally {
      setLoading(false);
    }
  };

  const addSuggestedDoc = (tenTaiLieu) => {
    setTaiLieuList((prev) => [
      ...prev,
      { tenTaiLieu, trangThai: "Chưa nộp", linkTaiLieu: "" },
    ]);
  };

  const selectedCustomer = khachHangList.find((k) => Number(k.id) === Number(maKhachHangMoi));
  const coreLocked = isEdit && origStatus === 1;

  const handleSubmit = async () => {
    if (!maKhachHangMoi) {
      message.error("Vui lòng chọn Khách hàng nhận chuyển nhượng.");
      return;
    }
    if (phamViChuyenNhuong === "MOT_PHAN" && !noiDungChuyenNhuongMotPhan.trim()) {
      message.error("Vui lòng nhập danh mục hàng hóa/dịch vụ chuyển nhượng một phần.");
      return;
    }

    const st = Number(trangThaiDuyet);
    const cleanSoDon = st === 2 ? null : (soDonChuyenQuyen?.trim() || null);
    const fmt = (d) => (d ? (typeof d === "string" ? d : dayjs(d).format("YYYY-MM-DD")) : null);

    const payload = {
      ...(isEdit ? { id: Number(id) } : { idGCN_NH_Cu: id }),
      idGCN_NH_Goc: isEdit ? editRecord?.idGCN_NH_Goc || gcnDetail?.id : Number(id),
      maHoSo: gcnDetail?.maHoSo || "",
      maKhachHangMoi,
      idKhachHang: maKhachHangMoi,
      loaiThayDoi,
      phamViChuyenNhuong,
      noiDungChuyenNhuongMotPhan:
        phamViChuyenNhuong === "MOT_PHAN" ? noiDungChuyenNhuongMotPhan.trim() : null,
      soDonChuyenQuyen: cleanSoDon,
      soDon: cleanSoDon,
      ngayYeuCau: fmt(ngayYeuCau),
      ngayYeuCauChuyenQuyen: fmt(ngayYeuCau),
      lanChuyenQuyen: lanChuyenQuyen ? Number(lanChuyenQuyen) : undefined,
      trangThaiDuyet: st,
      ngayGhiNhanCQ: st === 1 ? fmt(ngayGhiNhanCQ || dayjs()) : null,
      ngayGhiNhanChuyenQuyen: st === 1 ? fmt(ngayGhiNhanCQ || dayjs()) : null,
      soQuyetDinh: st === 0 ? null : (soQuyetDinh?.trim() || null),
      ngayQuyetDinh: st === 0 ? null : fmt(ngayQuyetDinh),
      ngayTuChoi: st === 2 ? fmt(ngayTuChoi || dayjs()) : null,
      lyDoTuChoi: st === 2 ? (lyDoTuChoi?.trim() || null) : null,
      noiDung: moTa?.trim() || null,
      moTa: moTa?.trim() || null,
      giayUyQuyenGoc,
      maUyQuyen,
      idGUQ,
      taiLieuCQ: taiLieuList,
      taiLieuList,
      duLieuThayDoi: {
        ...(editRecord?.duLieuThayDoi || {}),
        hopDong:
          soHopDong || ngayKyHopDong || ghiChuBoSung
            ? {
                soHopDong: soHopDong?.trim() || null,
                ngayKyHopDong: fmt(ngayKyHopDong),
                ghiChuBoSung: ghiChuBoSung?.trim() || null,
              }
            : undefined,
        taiLieuCQ: taiLieuList,
      },
    };

    if (isEdit && isTraineeRestrictedHere()) {
      openTraineeRequestModal({
        actionType: "edit",
        moduleName: "DonCQSH_GCN_VN",
        targetId: Number(id),
        targetLabel: `Đơn chuyển nhượng GCN ${soDonChuyenQuyen || gcnDetail?.soBang || id}`,
        requestPayload: payload,
      });
      return;
    }

    setSubmitting(true);
    try {
      await callAPI({
        method: isEdit ? "put" : "post",
        endpoint: isEdit ? "/gcn_cq_nh_vn/update" : "/gcn_cq_nh_vn/add",
        data: payload,
      });

      await showSuccess(
        "Thành công!",
        isEdit
          ? "Cập nhật tờ khai chuyển nhượng giấy chứng nhận thành công!"
          : "Thêm tờ khai chuyển nhượng giấy chứng nhận thành công!"
      );
      navigate(isEdit ? `/gcn_cq_nh_vn_detail/${id}` : "/gcn_cq_nh_vnlist");
    } catch (error) {
      console.error("Lỗi khi lưu đơn chuyển nhượng GCN:", error);
      showError("Thất bại!", "Đã xảy ra lỗi khi lưu đơn chuyển nhượng giấy chứng nhận.", error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-4 bg-gradient-to-br from-gray-50 to-gray-100 flex justify-center min-h-screen">
      <div className="bg-white p-6 md:p-8 rounded-xl shadow-lg w-full max-w-5xl">
        <div className="flex justify-between items-center mb-5 border-b pb-4">
          <h2 className="text-2xl font-bold text-gray-800 uppercase">
            {isEdit
              ? "📝 Cập nhật Đơn chuyển nhượng Giấy chứng nhận"
              : "📌 Thêm mới Đơn chuyển nhượng Giấy chứng nhận"}
          </h2>
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/2/21/Flag_of_Vietnam.svg"
            alt="Cờ Việt Nam"
            className="w-16 h-11 rounded shadow-sm object-cover"
          />
        </div>

        <Spin spinning={loading}>
          {coreLocked && (
            <div className="mb-4 p-3 rounded-lg border border-emerald-300 bg-emerald-50 text-emerald-900 text-sm text-left">
              <b>✅ Tờ khai đã được Cục SHTT chấp thuận:</b> Bên nhận chuyển nhượng, phạm vi và trạng thái duyệt được khóa để bảo toàn văn bằng kế thừa. Bạn vẫn có thể cập nhật số quyết định, ghi chú hoặc bổ sung tài liệu.
            </div>
          )}

          {/* Tóm tắt GCN hiện tại */}
          <div className="bg-gray-50 p-5 rounded-lg border border-gray-200 mb-6 text-left">
            <h3 className="text-base font-semibold text-[#009999] uppercase mb-3 border-b pb-1.5">
              Thông tin Văn bằng bảo hộ hiện tại (Bên chuyển nhượng)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2 text-sm">
              <div>
                <span className="text-gray-500 font-medium">Số bằng: </span>
                <span className="font-semibold text-gray-900">{gcnDetail?.soBang || "—"}</span>
              </div>
              <div>
                <span className="text-gray-500 font-medium">Số đơn gốc: </span>
                <span className="font-semibold text-gray-900">{gcnDetail?.soDon || "—"}</span>
              </div>
              <div>
                <span className="text-gray-500 font-medium">Mã hồ sơ: </span>
                <span className="font-semibold text-gray-900">{gcnDetail?.maHoSo || "—"}</span>
              </div>
              <div>
                <span className="text-gray-500 font-medium">Chủ bằng hiện tại: </span>
                <span className="font-semibold text-gray-900">{gcnDetail?.tenKhachHang || "—"}</span>
              </div>
              <div>
                <span className="text-gray-500 font-medium">Đại diện SHCN: </span>
                <span className="font-semibold text-gray-900">{gcnDetail?.tenDoiTac || "—"}</span>
              </div>
              <div>
                <span className="text-gray-500 font-medium">Tên nhãn hiệu: </span>
                <span className="font-semibold text-gray-900">{gcnDetail?.tenNhanHieu || "—"}</span>
              </div>
              <div>
                <span className="text-gray-500 font-medium">Ngày cấp bằng: </span>
                <span className="font-semibold text-gray-900">
                  {gcnDetail?.ngayCapBang ? dayjs(gcnDetail.ngayCapBang).format("DD/MM/YYYY") : "—"}
                </span>
              </div>
              <div>
                <span className="text-gray-500 font-medium">Ngày hết hạn bằng: </span>
                <span className="font-semibold text-gray-900">
                  {gcnDetail?.ngayHetHanBang ? dayjs(gcnDetail.ngayHetHanBang).format("DD/MM/YYYY") : "—"}
                </span>
              </div>
            </div>
          </div>

          {/* Thông tin nhận chuyển nhượng */}
          <div className="bg-white p-6 rounded-lg border border-gray-200 space-y-5 text-left mb-6">
            <h3 className="text-base font-semibold text-[#009999] uppercase border-b pb-1.5">
              Thông tin Đơn chuyển nhượng Văn bằng
            </h3>

            <div>
              <label className="block text-gray-700 font-medium mb-1">
                Khách hàng nhận chuyển nhượng <span className="text-red-500">*</span>
              </label>
              <Select
                showSearch
                placeholder="Chọn khách hàng nhận chuyển nhượng"
                value={maKhachHangMoi}
                disabled={coreLocked}
                onChange={(val) => setMaKhachHangMoi(val)}
                filterOption={(input, option) =>
                  (option?.label ?? "").toLowerCase().includes(input.toLowerCase())
                }
                options={khachHangList.map((k) => ({
                  value: k.id,
                  label: `${k.maKhachHang ? `${k.maKhachHang} - ` : ""}${k.tenKhachHang}`,
                }))}
                className="w-full"
                size="large"
              />
              {selectedCustomer && (
                <div className="mt-2 p-2.5 rounded bg-teal-50/70 border border-teal-200 text-xs text-gray-700 space-y-0.5">
                  <div>
                    <b>Mã KH:</b> {selectedCustomer.maKhachHang || "—"} | <b>Tên:</b>{" "}
                    {selectedCustomer.tenKhachHang}
                  </div>
                  {selectedCustomer.diaChi && (
                    <div>
                      <b>Địa chỉ:</b> {selectedCustomer.diaChi}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 font-medium mb-1">Loại thay đổi</label>
                <Radio.Group
                  value={loaiThayDoi}
                  onChange={(e) => setLoaiThayDoi(e.target.value)}
                  disabled={coreLocked}
                  className="flex flex-col gap-1.5"
                >
                  <Radio value="CHUYEN_NHUONG">Chuyển nhượng theo hợp đồng</Radio>
                  <Radio value="THUA_KE_KE_THUA">Thừa kế / Kế thừa / Sáp nhập doanh nghiệp</Radio>
                </Radio.Group>
              </div>
              <div>
                <label className="block text-gray-700 font-medium mb-1">Phạm vi chuyển nhượng</label>
                <Radio.Group
                  value={phamViChuyenNhuong}
                  onChange={(e) => setPhamViChuyenNhuong(e.target.value)}
                  disabled={coreLocked}
                  className="flex flex-col gap-1.5"
                >
                  <Radio value="TOAN_BO">Chuyển nhượng toàn bộ văn bằng</Radio>
                  <Radio value="MOT_PHAN">Chuyển nhượng một phần danh mục hàng hóa/dịch vụ</Radio>
                </Radio.Group>
              </div>
            </div>

            {phamViChuyenNhuong === "MOT_PHAN" && (
              <div>
                <label className="block text-gray-700 font-medium mb-1">
                  Nội dung hàng hóa / dịch vụ chuyển nhượng một phần{" "}
                  <span className="text-red-500">*</span>
                </label>
                <Input.TextArea
                  rows={2}
                  value={noiDungChuyenNhuongMotPhan}
                  disabled={coreLocked}
                  onChange={(e) => setNoiDungChuyenNhuongMotPhan(e.target.value)}
                  placeholder="Nhập nhóm hoặc hàng hóa, dịch vụ chuyển nhượng một phần..."
                />
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-gray-700 font-medium mb-1">
                  Số đơn chuyển nhượng
                </label>
                <Input
                  value={soDonChuyenQuyen}
                  disabled={Number(trangThaiDuyet) === 2}
                  onChange={(e) => setSoDonChuyenQuyen(e.target.value)}
                  placeholder="Nhập số đơn chuyển nhượng (nếu có)"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-medium mb-1">
                  Ngày yêu cầu chuyển nhượng
                </label>
                <DatePicker
                  value={ngayYeuCau ? dayjs(ngayYeuCau) : null}
                  onChange={(d) => setNgayYeuCau(d ? d.format("YYYY-MM-DD") : null)}
                  format="DD/MM/YYYY"
                  className="w-full"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-medium mb-1">Lần chuyển nhượng</label>
                <Input
                  type="number"
                  min={1}
                  disabled={coreLocked}
                  value={lanChuyenQuyen}
                  onChange={(e) => setLanChuyenQuyen(e.target.value)}
                  placeholder="Tự động nếu để trống"
                />
              </div>
            </div>

            {/* Trạng thái xét duyệt của Cục SHTT */}
            <div className="p-4 rounded-lg border border-blue-200 bg-blue-50/40 space-y-3">
              <label className="block font-semibold text-gray-800">
                Trạng thái xét duyệt tờ khai chuyển nhượng văn bằng của Cục SHTT
              </label>
              <Radio.Group
                value={Number(trangThaiDuyet)}
                disabled={coreLocked}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setTrangThaiDuyet(val);
                  if (val === 2) setSoDonChuyenQuyen("");
                }}
                className="flex flex-wrap gap-4"
              >
                <Radio value={0}>⏳ Chưa chấp thuận</Radio>
                <Radio value={1}>✅ Được chấp thuận</Radio>
                <Radio value={2}>❌ Từ chối</Radio>
              </Radio.Group>

              {Number(trangThaiDuyet) === 1 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Ngày ghi nhận chuyển nhượng
                    </label>
                    <DatePicker
                      value={ngayGhiNhanCQ ? dayjs(ngayGhiNhanCQ) : null}
                      onChange={(d) => setNgayGhiNhanCQ(d ? d.format("YYYY-MM-DD") : null)}
                      format="DD/MM/YYYY"
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Số quyết định
                    </label>
                    <Input
                      value={soQuyetDinh}
                      onChange={(e) => setSoQuyetDinh(e.target.value)}
                      placeholder="Nhập số QĐ (nếu có)"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Ngày quyết định
                    </label>
                    <DatePicker
                      value={ngayQuyetDinh ? dayjs(ngayQuyetDinh) : null}
                      onChange={(d) => setNgayQuyetDinh(d ? d.format("YYYY-MM-DD") : null)}
                      format="DD/MM/YYYY"
                      className="w-full"
                    />
                  </div>
                </div>
              )}

              {Number(trangThaiDuyet) === 2 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Ngày Cục từ chối
                    </label>
                    <DatePicker
                      value={ngayTuChoi ? dayjs(ngayTuChoi) : null}
                      onChange={(d) => setNgayTuChoi(d ? d.format("YYYY-MM-DD") : null)}
                      format="DD/MM/YYYY"
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Số quyết định (nếu có)
                    </label>
                    <Input
                      value={soQuyetDinh}
                      onChange={(e) => setSoQuyetDinh(e.target.value)}
                      placeholder="Nhập số QĐ"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Ngày quyết định
                    </label>
                    <DatePicker
                      value={ngayQuyetDinh ? dayjs(ngayQuyetDinh) : null}
                      onChange={(d) => setNgayQuyetDinh(d ? d.format("YYYY-MM-DD") : null)}
                      format="DD/MM/YYYY"
                      className="w-full"
                    />
                  </div>
                  <div className="md:col-span-3">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Lý do từ chối
                    </label>
                    <Input
                      value={lyDoTuChoi}
                      onChange={(e) => setLyDoTuChoi(e.target.value)}
                      placeholder="Nhập lý do Cục từ chối chuyển nhượng GCN"
                    />
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-1">Ghi chú / Mô tả</label>
              <Input.TextArea
                rows={3}
                value={moTa}
                onChange={(e) => setMoTa(e.target.value)}
                placeholder="Nhập ghi chú về việc chuyển nhượng văn bằng..."
              />
            </div>
          </div>

          {/* GUQ & Tài liệu */}
          <div className="bg-white p-6 rounded-lg border border-gray-200 mb-6 text-left">
            <h3 className="text-base font-semibold text-[#009999] uppercase mb-3 border-b pb-1.5">
              Giấy ủy quyền & Tài liệu đính kèm (Mẫu 02)
            </h3>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="text-xs text-gray-500">Thêm nhanh tài liệu gợi ý:</span>
              {SUGGESTED_CQ_DOCS.map((doc) => (
                <button
                  key={doc}
                  type="button"
                  onClick={() => addSuggestedDoc(doc)}
                  className="text-xs px-2.5 py-1 rounded border border-teal-300 bg-teal-50 text-teal-800 hover:bg-teal-100 transition"
                >
                  + {doc}
                </button>
              ))}
            </div>
            <DocumentSection
              initialTaiLieus={taiLieuList}
              onTaiLieuChange={setTaiLieuList}
              isAddOnly={!isEdit}
              giayUyQuyenGoc={giayUyQuyenGoc}
              setGiayUyQuyenGoc={setGiayUyQuyenGoc}
              maUyQuyen={maUyQuyen}
              setMaUyQuyen={setMaUyQuyen}
              idGUQ={idGUQ}
              setIdGUQ={setIdGUQ}
              idKhachHang={maKhachHangMoi || gcnDetail?.idKhachHang}
            />
          </div>

          {/* Thông tin hợp đồng & theo dõi văn bằng (tùy chọn) */}
          <Collapse
            className="mb-6 text-left"
            items={[
              {
                key: "optional",
                label: "⚙️ Thông tin hợp đồng chuyển nhượng & ghi chú bổ sung (tùy chọn)",
                children: (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm text-gray-700 mb-1">
                          Số hợp đồng chuyển nhượng
                        </label>
                        <Input
                          value={soHopDong}
                          onChange={(e) => setSoHopDong(e.target.value)}
                          placeholder="Nhập số hợp đồng (nếu có)"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-gray-700 mb-1">
                          Ngày ký hợp đồng
                        </label>
                        <DatePicker
                          value={ngayKyHopDong ? dayjs(ngayKyHopDong) : null}
                          onChange={(d) => setNgayKyHopDong(d ? d.format("YYYY-MM-DD") : null)}
                          format="DD/MM/YYYY"
                          className="w-full"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm text-gray-700 mb-1">
                        Ghi chú đồng chủ bằng / bổ sung
                      </label>
                      <Input
                        value={ghiChuBoSung}
                        onChange={(e) => setGhiChuBoSung(e.target.value)}
                        placeholder="Thông tin đồng chủ sở hữu hoặc ghi chú thêm..."
                      />
                    </div>
                  </div>
                ),
              },
            ]}
          />
        </Spin>

        {/* Hàng nút */}
        <div className="flex flex-wrap justify-center gap-4 mt-6">
          {isEdit && (
            <button
              type="button"
              onClick={() => navigate(`/gcn_cq_nh_vn_detail/${id}`)}
              className="bg-blue-500 hover:bg-blue-600 text-white font-medium px-5 py-2.5 rounded-lg shadow transition"
            >
              👁️ Xem chi tiết & Phản hồi Cục
            </button>
          )}
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="bg-gray-400 hover:bg-gray-500 text-white font-medium px-6 py-2.5 rounded-lg shadow transition"
          >
            Quay lại
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={handleSubmit}
            className="bg-[#009999] hover:bg-[#007a7a] text-white font-medium px-6 py-2.5 rounded-lg shadow transition disabled:opacity-50"
          >
            {submitting
              ? "Đang lưu..."
              : isEdit
              ? "Lưu thay đổi"
              : "Lưu Đơn Chuyển Nhượng"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default GCN_CQ_NH_VNFormCore;
