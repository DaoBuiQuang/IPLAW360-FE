import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import dayjs from "dayjs";
import { Spin, message, Select, Radio, DatePicker, Input, Checkbox, Upload, Button } from "antd";
import { UploadOutlined } from "@ant-design/icons";
import "dayjs/locale/vi";
import callAPI from "../../utils/api.js";
import { resolveFileUrl } from "../../utils/fileUrlHelper";
import { showSuccess, showError } from "../../components/commom/Notification.js";
import DocumentSection from "../../components/UpdateDocument/DocumentSection.js";
import { compressImageFileToDataUrl } from "../../utils/imageCompressHelper.js";
import { LOAI_CAP_LAI_OPTIONS, LY_DO_CAP_LAI_OPTIONS } from "../../constants/gcnVnConstants.js";
import {
  isTraineeRestrictedHere,
  openTraineeRequestModal,
} from "../../utils/traineeRequestHelper.js";

const SUGGESTED_CL_DOCS = [
  "Tờ khai cấp lại / cấp phó bản VBBH",
  "Bản gốc văn bằng bảo hộ bị hỏng/rách (nếu có)",
  "Văn bản ủy quyền",
  "Bản dịch tiếng Việt văn bản ủy quyền",
  "Chứng từ nộp phí, lệ phí",
  "Tài liệu khác",
];

function GCN_CL_NH_VNFormCore({ mode = "add" }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = mode === "edit";

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [gcnDetail, setGcnDetail] = useState(null);
  const [editRecord, setEditRecord] = useState(null);

  // Nội dung Đơn cấp lại GCN VN
  const [loaiCapLai, setLoaiCapLai] = useState("CAP_LAI");
  const [lyDoCapLai, setLyDoCapLai] = useState("MAT");
  const [chiTietLyDo, setChiTietLyDo] = useState("");
  const [soDon, setSoDon] = useState("");
  const [maHoSoTTHC, setMaHoSoTTHC] = useState("");
  const [ngayNopYeuCau, setNgayNopYeuCau] = useState(dayjs().format("YYYY-MM-DD"));
  const [lanCapLai, setLanCapLai] = useState("");
  const [ghiChu, setGhiChu] = useState("");

  // Xét duyệt của Cục SHTT
  const [trangThaiDuyet, setTrangThaiDuyet] = useState(0);
  const [ngayChapThuan, setNgayChapThuan] = useState(null);
  const [ngayCapLai, setNgayCapLai] = useState(null);
  const [soQuyetDinh, setSoQuyetDinh] = useState("");
  const [ngayQuyetDinh, setNgayQuyetDinh] = useState(null);
  const [ngayTuChoi, setNgayTuChoi] = useState(null);
  const [lyDoTuChoi, setLyDoTuChoi] = useState("");

  // Ảnh scan bản cấp lại
  const [anhBangFile, setAnhBangFile] = useState(null);
  const [anhBangCapLai, setAnhBangCapLai] = useState(null);
  const [capNhatAnhBangGoc, setCapNhatAnhBangGoc] = useState(false);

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
    if (!id) return;
    setLoading(true);
    try {
      if (isEdit) {
        const res = await callAPI({
          method: "post",
          endpoint: "/application_cl_gcn_nh_vn/detail",
          data: { id },
        });
        const rec = res?.data || res;
        if (rec) {
          setEditRecord(rec);
          const gcn = rec.gcn || {};
          setGcnDetail({
            ...gcn,
            tenKhachHang: gcn.KhachHangCuoi?.tenKhachHang || gcn.tenKhachHang,
            tenDoiTac: gcn.DoiTac?.tenDoiTac || gcn.tenDoiTac,
            tenNhanHieu: gcn.NhanHieu?.tenNhanHieu || gcn.tenNhanHieu,
          });
          setLoaiCapLai(rec.loaiCapLai || "CAP_LAI");
          setLyDoCapLai(rec.lyDoCapLai || null);
          setChiTietLyDo(rec.chiTietLyDo || "");
          setSoDon(rec.soDon || "");
          setMaHoSoTTHC(rec.maHoSoTTHC || "");
          setNgayNopYeuCau(rec.ngayNopYeuCau ? dayjs(rec.ngayNopYeuCau).format("YYYY-MM-DD") : null);
          setLanCapLai(rec.lanCapLai || "");
          setGhiChu(rec.ghiChu || "");
          setTrangThaiDuyet(Number(rec.trangThaiDuyet ?? 0));
          setNgayChapThuan(rec.ngayChapThuan ? dayjs(rec.ngayChapThuan).format("YYYY-MM-DD") : null);
          setNgayCapLai(rec.ngayCapLai ? dayjs(rec.ngayCapLai).format("YYYY-MM-DD") : null);
          setSoQuyetDinh(rec.soQuyetDinh || "");
          setNgayQuyetDinh(rec.ngayQuyetDinh ? dayjs(rec.ngayQuyetDinh).format("YYYY-MM-DD") : null);
          setNgayTuChoi(rec.ngayTuChoi ? dayjs(rec.ngayTuChoi).format("YYYY-MM-DD") : null);
          setLyDoTuChoi(rec.lyDoTuChoi || "");
          setAnhBangCapLai(rec.anhBangCapLai || null);
          setGiayUyQuyenGoc(rec.giayUyQuyenGoc ?? true);
          setMaUyQuyen(rec.maUyQuyen || null);
          setIdGUQ(rec.idGUQ || null);
          setTaiLieuList(Array.isArray(rec.taiLieus) ? rec.taiLieus : []);
        }
      } else {
        const res = await callAPI({
          method: "post",
          endpoint: "/gcn_nh/detail",
          data: { id },
        });
        if (res) {
          setGcnDetail(res);
          if (res.idGUQ) setIdGUQ(res.idGUQ);
        }
      }
    } catch (error) {
      console.error("Lỗi khi tải dữ liệu đơn cấp lại GCN:", error);
      message.error("Không thể tải thông tin cần thiết.");
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = async (file) => {
    try {
      const { dataUrl, compressed } = await compressImageFileToDataUrl(file);
      setAnhBangFile(file);
      setAnhBangCapLai(dataUrl);
      if (compressed) {
        message.info("Đã tự động tối ưu dung lượng ảnh scan để phù hợp giới hạn lưu trữ.");
      }
    } catch (err) {
      message.error(err?.message || "Không thể xử lý ảnh scan.");
    }
    return false;
  };

  const addSuggestedDoc = (tenTaiLieu) => {
    setTaiLieuList((prev) => [
      ...prev,
      { tenTaiLieu, trangThai: "Chưa nộp", linkTaiLieu: "" },
    ]);
  };

  const handleSubmit = async () => {
    const st = Number(trangThaiDuyet);
    const cleanSoDon = st === 2 ? null : (soDon?.trim() || null);
    const fmt = (d) => (d ? (typeof d === "string" ? d : dayjs(d).format("YYYY-MM-DD")) : null);

    const payload = {
      ...(isEdit ? { id: Number(id) } : { idGCN_NH: Number(id) }),
      soDon: cleanSoDon,
      maHoSoTTHC: maHoSoTTHC?.trim() || null,
      lanCapLai: lanCapLai ? Number(lanCapLai) : undefined,
      loaiCapLai,
      lyDoCapLai: lyDoCapLai || null,
      chiTietLyDo: chiTietLyDo?.trim() || null,
      ngayNopYeuCau: fmt(ngayNopYeuCau),
      trangThaiDuyet: st,
      ngayChapThuan: st === 1 ? fmt(ngayChapThuan || dayjs()) : null,
      ngayCapLai: st === 1 ? fmt(ngayCapLai || ngayChapThuan || dayjs()) : null,
      soQuyetDinh: st === 0 ? null : (soQuyetDinh?.trim() || null),
      ngayQuyetDinh: st === 0 ? null : fmt(ngayQuyetDinh),
      ngayTuChoi: st === 2 ? fmt(ngayTuChoi || dayjs()) : null,
      lyDoTuChoi: st === 2 ? (lyDoTuChoi?.trim() || null) : null,
      giayUyQuyenGoc,
      maUyQuyen,
      idGUQ,
      anhBangCapLai: anhBangCapLai || null,
      capNhatAnhBangGoc: st === 1 && Boolean(anhBangCapLai) ? Boolean(capNhatAnhBangGoc) : false,
      taiLieus: taiLieuList,
      ghiChu: ghiChu?.trim() || null,
    };

    if (isEdit && isTraineeRestrictedHere()) {
      openTraineeRequestModal({
        actionType: "edit",
        moduleName: "DonCapLaiGCN_NH_VN",
        targetId: Number(id),
        targetLabel: `Đơn cấp lại GCN ${soDon || gcnDetail?.soBang || id}`,
        requestPayload: payload,
      });
      return;
    }

    setSubmitting(true);
    try {
      await callAPI({
        method: isEdit ? "put" : "post",
        endpoint: isEdit ? "/application_cl_gcn_nh_vn/update" : "/application_cl_gcn_nh_vn/add",
        data: payload,
      });

      await showSuccess(
        "Thành công!",
        isEdit
          ? "Cập nhật đơn cấp lại giấy chứng nhận thành công!"
          : "Thêm đơn cấp lại giấy chứng nhận thành công!"
      );
      navigate(isEdit ? `/gcn_cl_nh_vn_detail/${id}` : "/application_cl_gcn_nh_vnlist");
    } catch (error) {
      console.error("Lỗi khi lưu đơn cấp lại GCN:", error);
      showError("Thất bại!", "Đã xảy ra lỗi khi lưu đơn cấp lại giấy chứng nhận.", error);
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
              ? "📝 Cập nhật Đơn cấp lại Giấy chứng nhận"
              : "📌 Thêm mới Đơn cấp lại Giấy chứng nhận"}
          </h2>
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/2/21/Flag_of_Vietnam.svg"
            alt="Cờ Việt Nam"
            className="w-16 h-11 rounded shadow-sm object-cover"
          />
        </div>

        <Spin spinning={loading}>
          {/* Tóm tắt GCN */}
          <div className="bg-gray-50 p-5 rounded-lg border border-gray-200 mb-6 text-left">
            <h3 className="text-base font-semibold text-[#009999] uppercase mb-3 border-b pb-1.5">
              Thông tin Giấy chứng nhận yêu cầu cấp lại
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
                <span className="text-gray-500 font-medium">Chủ bằng: </span>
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
            </div>
          </div>

          {/* Nội dung Đơn cấp lại */}
          <div className="bg-white p-6 rounded-lg border border-gray-200 mb-6 space-y-5 text-left">
            <h3 className="text-base font-semibold text-[#009999] uppercase border-b pb-1.5">
              Thông tin Đơn cấp lại Giấy chứng nhận
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 font-medium mb-1.5">
                  Loại yêu cầu <span className="text-red-500">*</span>
                </label>
                <Radio.Group
                  value={loaiCapLai}
                  onChange={(e) => setLoaiCapLai(e.target.value)}
                  className="flex flex-wrap gap-4"
                >
                  {LOAI_CAP_LAI_OPTIONS.map((o) => (
                    <Radio key={o.value} value={o.value}>
                      {o.label}
                    </Radio>
                  ))}
                </Radio.Group>
              </div>
              <div>
                <label className="block text-gray-700 font-medium mb-1">Lý do cấp lại</label>
                <Select
                  value={lyDoCapLai}
                  onChange={(val) => setLyDoCapLai(val || null)}
                  options={LY_DO_CAP_LAI_OPTIONS}
                  placeholder="Chọn lý do cấp lại"
                  allowClear
                  className="w-full"
                />
              </div>
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-1">Chi tiết lý do cấp lại</label>
              <Input.TextArea
                rows={2}
                value={chiTietLyDo}
                onChange={(e) => setChiTietLyDo(e.target.value)}
                placeholder="Mô tả cụ thể tình trạng văn bằng hoặc yêu cầu cấp phó bản..."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-gray-700 font-medium mb-1">Số đơn cấp lại</label>
                <Input
                  value={soDon}
                  disabled={Number(trangThaiDuyet) === 2}
                  onChange={(e) => setSoDon(e.target.value)}
                  placeholder="Nhập số đơn (nếu có)"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-medium mb-1">Ngày nộp yêu cầu</label>
                <DatePicker
                  value={ngayNopYeuCau ? dayjs(ngayNopYeuCau) : null}
                  onChange={(d) => setNgayNopYeuCau(d ? d.format("YYYY-MM-DD") : null)}
                  format="DD/MM/YYYY"
                  className="w-full"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-medium mb-1">Lần cấp lại</label>
                <Input
                  type="number"
                  min={1}
                  value={lanCapLai}
                  onChange={(e) => setLanCapLai(e.target.value)}
                  placeholder="Tự động nếu để trống"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-medium mb-1">Mã hồ sơ TTHC</label>
                <Input
                  value={maHoSoTTHC}
                  onChange={(e) => setMaHoSoTTHC(e.target.value)}
                  placeholder="Nhập mã hồ sơ TTHC"
                />
              </div>
            </div>

            {/* Trạng thái xét duyệt */}
            <div className="p-4 rounded-lg border border-blue-200 bg-blue-50/40 space-y-3">
              <label className="block font-semibold text-gray-800">
                Trạng thái xét duyệt của Cục SHTT
              </label>
              <Radio.Group
                value={Number(trangThaiDuyet)}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setTrangThaiDuyet(val);
                  if (val === 2) setSoDon("");
                }}
                className="flex flex-wrap gap-4"
              >
                <Radio value={0}>⏳ Chưa chấp thuận</Radio>
                <Radio value={1}>✅ Được chấp thuận</Radio>
                <Radio value={2}>❌ Từ chối cuối cùng</Radio>
              </Radio.Group>

              {Number(trangThaiDuyet) === 1 && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-2">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Ngày chấp thuận
                    </label>
                    <DatePicker
                      value={ngayChapThuan ? dayjs(ngayChapThuan) : null}
                      onChange={(d) => setNgayChapThuan(d ? d.format("YYYY-MM-DD") : null)}
                      format="DD/MM/YYYY"
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Ngày cấp lại bằng
                    </label>
                    <DatePicker
                      value={ngayCapLai ? dayjs(ngayCapLai) : null}
                      onChange={(d) => setNgayCapLai(d ? d.format("YYYY-MM-DD") : null)}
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
                </div>
              )}

              {Number(trangThaiDuyet) === 2 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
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
                      placeholder="Nhập lý do Cục từ chối"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Ảnh scan bản cấp lại */}
            <div>
              <label className="block text-gray-700 font-medium mb-1">
                Ảnh scan Giấy chứng nhận cấp lại / phó bản
              </label>
              <div className="flex flex-wrap items-center gap-4">
                <Upload
                  beforeUpload={handleFileChange}
                  maxCount={1}
                  accept=".jpg,.jpeg,.png"
                  showUploadList={false}
                >
                  <Button icon={<UploadOutlined />}>Chọn ảnh scan</Button>
                </Upload>
                {Number(trangThaiDuyet) === 1 && anhBangCapLai && (
                  <Checkbox
                    checked={capNhatAnhBangGoc}
                    onChange={(e) => setCapNhatAnhBangGoc(e.target.checked)}
                  >
                    Đồng bộ ảnh scan này làm ảnh bằng hiện hành trên Giấy chứng nhận
                  </Checkbox>
                )}
              </div>
              {(anhBangFile || anhBangCapLai) && (
                <div className="mt-3">
                  {anhBangFile && (
                    <p className="text-green-600 text-xs mb-1">✔️ Đã chọn: {anhBangFile.name}</p>
                  )}
                  {anhBangCapLai && (
                    <img
                      src={resolveFileUrl(anhBangCapLai)}
                      alt="Ảnh scan cấp lại"
                      className="rounded-lg border max-w-xs h-auto"
                    />
                  )}
                </div>
              )}
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-1">Ghi chú</label>
              <Input.TextArea
                rows={3}
                value={ghiChu}
                onChange={(e) => setGhiChu(e.target.value)}
                placeholder="Nhập ghi chú về việc cấp lại giấy chứng nhận..."
              />
            </div>
          </div>

          {/* GUQ & Tài liệu */}
          <div className="bg-white p-6 rounded-lg border border-gray-200 mb-6 text-left">
            <h3 className="text-base font-semibold text-[#009999] uppercase mb-3 border-b pb-1.5">
              Giấy ủy quyền & Tài liệu đính kèm
            </h3>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="text-xs text-gray-500">Thêm nhanh tài liệu gợi ý:</span>
              {SUGGESTED_CL_DOCS.map((doc) => (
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
              idKhachHang={gcnDetail?.idKhachHang}
            />
          </div>
        </Spin>

        {/* Hàng nút */}
        <div className="flex flex-wrap justify-center gap-4 mt-6">
          {isEdit && (
            <button
              type="button"
              onClick={() => navigate(`/gcn_cl_nh_vn_detail/${id}`)}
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
              : "Lưu Đơn Cấp Lại"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default GCN_CL_NH_VNFormCore;
