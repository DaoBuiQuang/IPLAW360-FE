import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import dayjs from "dayjs";
import "dayjs/locale/vi";
import { Spin, DatePicker, Input, Checkbox, Radio, Upload, Button } from "antd";
import { UploadOutlined } from "@ant-design/icons";
import Select from "react-select";
import callAPI from "../../utils/api";
import { showSuccess, showError } from "../../components/commom/Notification";
import {
  LOAI_BAN_NOP_OPTIONS,
  calcHanNopBanGocGUQ,
} from "../../constants/gcnCamConstants";
import { resolveECertFileUrl } from "../../components/commom/ECertPreviewModal_KH";

const { TextArea } = Input;

function GCN_CQ_NH_KHForm({ mode = "add" }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = mode === "edit";

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);

  const [gcnOptions, setGcnOptions] = useState([]);
  const [khachHangOptions, setKhachHangOptions] = useState([]);
  const [gcnDetail, setGcnDetail] = useState(null);

  const [idGCN_NH_Goc, setIdGCN_NH_Goc] = useState(!isEdit && id ? Number(id) : null);
  const [maHoSo, setMaHoSo] = useState("");
  const [soDon, setSoDon] = useState("");
  const [idKhachHangMoi, setIdKhachHangMoi] = useState(null);
  const [tenBenNhanChuyenNhuong, setTenBenNhanChuyenNhuong] = useState("");
  const [diaChiBenNhan, setDiaChiBenNhan] = useState("");
  const [ngayYeuCau, setNgayYeuCau] = useState(dayjs().format("YYYY-MM-DD"));
  const [soHopDong, setSoHopDong] = useState("");
  const [ngayKyHopDong, setNgayKyHopDong] = useState(null);
  const [daCongChungHopDong, setDaCongChungHopDong] = useState(false);
  const [trangThaiBanGocHopDong, setTrangThaiBanGocHopDong] = useState("CHUA_NOP");
  const [trangThaiBanGocGUQ, setTrangThaiBanGocGUQ] = useState("CHUA_NOP");
  const [hanNopBanGoc, setHanNopBanGoc] = useState(calcHanNopBanGocGUQ(dayjs().format("YYYY-MM-DD")));
  const [ngayNopBanGoc, setNgayNopBanGoc] = useState(null);
  const [lanChuyenQuyen, setLanChuyenQuyen] = useState(1);

  const [trangThaiDuyet, setTrangThaiDuyet] = useState(0);
  const [ngayChapThuan, setNgayChapThuan] = useState(null);
  const [soQuyetDinh, setSoQuyetDinh] = useState("");
  const [ngayQuyetDinh, setNgayQuyetDinh] = useState(null);
  const [ngayTuChoi, setNgayTuChoi] = useState(null);
  const [lyDoTuChoi, setLyDoTuChoi] = useState("");
  const [fileHopDong, setFileHopDong] = useState("");
  const [ghiChu, setGhiChu] = useState("");

  useEffect(() => {
    const loadInit = async () => {
      setLoading(true);
      try {
        const [khRes, gcnListRes] = await Promise.all([
          callAPI({ method: "post", endpoint: "/customers/by-name", data: {} }).catch(() => []),
          !isEdit && !id
            ? callAPI({ method: "post", endpoint: "/gcn_nh_kh/list", data: { pageSize: 200, pageIndex: 1 } }).catch(() => ({ data: [] }))
            : Promise.resolve(null),
        ]);

        const rawKh = Array.isArray(khRes) ? khRes : khRes?.data || [];
        setKhachHangOptions(
          rawKh.map((k) => ({
            value: k.id,
            label: `${k.tenKhachHang}${k.maKhachHang ? ` (${k.maKhachHang})` : ""}`,
            tenKhachHang: k.tenKhachHang,
            diaChi: k.diaChi || "",
          }))
        );

        if (gcnListRes?.data) {
          setGcnOptions(
            gcnListRes.data.map((g) => ({
              value: g.id,
              label: `${g.soBang} - ${g.tenNhanHieu || g.soDon || g.maHoSo || ""}`,
              raw: g,
            }))
          );
        }

        if (isEdit && id) {
          const res = await callAPI({
            method: "post",
            endpoint: "/kh/gcn-cqsh/detail",
            data: { id: Number(id) },
          });
          const rec = res?.data || res;
          if (rec) {
            setIdGCN_NH_Goc(rec.idGCN_NH_Goc);
            setGcnDetail(rec.gcnGoc || null);
            setMaHoSo(rec.maHoSo || rec.gcnGoc?.maHoSo || "");
            setSoDon(rec.soDon || "");
            setIdKhachHangMoi(rec.idKhachHangMoi || null);
            setTenBenNhanChuyenNhuong(rec.tenBenNhanChuyenNhuong || "");
            setDiaChiBenNhan(rec.diaChiBenNhan || "");
            setNgayYeuCau(rec.ngayYeuCau || null);
            setSoHopDong(rec.soHopDong || "");
            setNgayKyHopDong(rec.ngayKyHopDong || null);
            setDaCongChungHopDong(Boolean(rec.daCongChungHopDong));
            setTrangThaiBanGocHopDong(rec.trangThaiBanGocHopDong || "CHUA_NOP");
            setTrangThaiBanGocGUQ(rec.trangThaiBanGocGUQ || "CHUA_NOP");
            setHanNopBanGoc(rec.hanNopBanGoc || null);
            setNgayNopBanGoc(rec.ngayNopBanGoc || null);
            setLanChuyenQuyen(rec.lanChuyenQuyen || 1);
            setTrangThaiDuyet(Number(rec.trangThaiDuyet ?? 0));
            setNgayChapThuan(rec.ngayChapThuan || null);
            setSoQuyetDinh(rec.soQuyetDinh || "");
            setNgayQuyetDinh(rec.ngayQuyetDinh || null);
            setNgayTuChoi(rec.ngayTuChoi || null);
            setLyDoTuChoi(rec.lyDoTuChoi || "");
            setFileHopDong(rec.fileHopDong || "");
            setGhiChu(rec.ghiChu || "");
          }
        } else if (!isEdit && id) {
          const gcnRes = await callAPI({
            method: "post",
            endpoint: "/gcn_nh_kh/detail",
            data: { id: Number(id) },
          });
          if (gcnRes) {
            setGcnDetail(gcnRes);
            setIdGCN_NH_Goc(gcnRes.id);
            setMaHoSo(gcnRes.maHoSo || "");
            setLanChuyenQuyen((gcnRes.donChuyenNhuongs?.length || 0) + 1);
          }
        }
      } catch (err) {
        console.error("Lỗi tải dữ liệu chuyển nhượng GCN KH:", err);
        showError("Thất bại", "Không thể tải dữ liệu biểu mẫu.");
      } finally {
        setLoading(false);
      }
    };
    loadInit();
  }, [id, isEdit]);

  const handleUploadContract = async (file) => {
    setUploadingFile(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await callAPI({ method: "post", endpoint: "/upload", data: formData });
      const path = res?.filePath || res?.filename || res?.url || res?.data?.filePath;
      if (path) {
        setFileHopDong(path);
        showSuccess("Thành công", "Đã tải lên tệp hợp đồng chuyển nhượng.");
      }
    } catch (err) {
      showError("Lỗi tải tệp", err?.message || "Không thể tải tệp lên.");
    } finally {
      setUploadingFile(false);
    }
    return false;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!idGCN_NH_Goc) {
      showError("Thiếu thông tin", "Vui lòng chọn Văn bằng gốc cần chuyển nhượng.");
      return;
    }
    if (!idKhachHangMoi && !tenBenNhanChuyenNhuong.trim()) {
      showError("Thiếu thông tin", "Vui lòng chọn hoặc nhập Bên nhận chuyển nhượng.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...(isEdit ? { id: Number(id) } : {}),
        idGCN_NH_Goc,
        maHoSo: maHoSo?.trim() || null,
        soDon: soDon?.trim() || null,
        idKhachHangMoi: idKhachHangMoi || null,
        tenBenNhanChuyenNhuong: tenBenNhanChuyenNhuong?.trim() || null,
        diaChiBenNhan: diaChiBenNhan?.trim() || null,
        ngayYeuCau: ngayYeuCau || null,
        soHopDong: soHopDong?.trim() || null,
        ngayKyHopDong: ngayKyHopDong || null,
        daCongChungHopDong,
        trangThaiBanGocHopDong,
        trangThaiBanGocGUQ,
        hanNopBanGoc: hanNopBanGoc || null,
        ngayNopBanGoc: ngayNopBanGoc || null,
        lanChuyenQuyen: Number(lanChuyenQuyen) || 1,
        trangThaiDuyet: Number(trangThaiDuyet),
        ngayChapThuan: Number(trangThaiDuyet) === 1 ? ngayChapThuan : null,
        soQuyetDinh: Number(trangThaiDuyet) === 1 ? soQuyetDinh : null,
        ngayQuyetDinh: Number(trangThaiDuyet) === 1 ? ngayQuyetDinh : null,
        ngayTuChoi: Number(trangThaiDuyet) === 2 ? ngayTuChoi : null,
        lyDoTuChoi: Number(trangThaiDuyet) === 2 ? lyDoTuChoi : null,
        fileHopDong: fileHopDong || null,
        ghiChu: ghiChu || null,
      };

      const res = await callAPI({
        method: isEdit ? "put" : "post",
        endpoint: isEdit ? "/kh/gcn-cqsh/update" : "/kh/gcn-cqsh/add",
        data: payload,
      });

      await showSuccess(
        "Thành công!",
        isEdit
          ? "Cập nhật hồ sơ chuyển nhượng văn bằng thành công!"
          : "Tạo đơn chuyển nhượng văn bằng Campuchia thành công!"
      );
      const recordId = res?.data?.id || res?.id || id;
      if (isEdit) navigate(`/gcn_cq_nh_kh_detail/${id}`);
      else if (recordId) navigate(`/gcn_cq_nh_kh_detail/${recordId}`);
      else navigate("/gcn_cq_nh_kh_list");
    } catch (err) {
      showError("Thất bại!", err?.message || "Không thể lưu hồ sơ chuyển nhượng.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-4 bg-gray-100 min-h-screen flex justify-center">
      <div className="bg-white p-6 rounded-xl shadow-md w-full max-w-4xl">
        <div className="flex justify-between items-center mb-4 border-b pb-3">
          <h2 className="text-2xl font-semibold text-gray-800 uppercase">
            {isEdit
              ? "Cập nhật Chuyển nhượng Văn bằng Campuchia"
              : "Tạo Đơn Chuyển nhượng Văn bằng Campuchia"}
          </h2>
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/8/83/Flag_of_Cambodia.svg"
            alt="Cờ Campuchia"
            className="w-14 h-10 object-cover rounded border"
          />
        </div>

        <Spin spinning={loading} tip="Đang tải...">
          <form onSubmit={handleSubmit} className="space-y-5 text-left">
            {/* Chọn hoặc hiển thị Văn bằng gốc */}
            <div className="p-4 rounded-lg border border-teal-200 bg-teal-50/40">
              <div className="text-sm font-bold text-[#009999] uppercase mb-2">
                Thông tin Văn bằng chuyển nhượng
              </div>
              {!isEdit && !id ? (
                <Select
                  options={gcnOptions}
                  value={gcnOptions.find((o) => o.value === idGCN_NH_Goc) || null}
                  onChange={(opt) => {
                    setIdGCN_NH_Goc(opt?.value || null);
                    setGcnDetail(opt?.raw || null);
                    setMaHoSo(opt?.raw?.maHoSo || "");
                  }}
                  placeholder="Chọn số bằng Campuchia..."
                  isClearable
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm text-gray-800">
                  <div><b>Số bằng:</b> {gcnDetail?.soBang || "—"}</div>
                  <div><b>Số đơn:</b> {gcnDetail?.soDon || "—"}</div>
                  <div><b>Nhãn hiệu:</b> {gcnDetail?.tenNhanHieu || gcnDetail?.NhanHieu?.tenNhanHieu || "—"}</div>
                  <div><b>Chủ sở hữu hiện tại:</b> {gcnDetail?.tenKhachHang || gcnDetail?.KhachHangCuoi?.tenKhachHang || "—"}</div>
                  <div><b>Mã hồ sơ:</b> {maHoSo || gcnDetail?.maHoSo || "—"}</div>
                </div>
              )}
            </div>

            {/* Thông tin hợp đồng & Bên nhận */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Số đơn chuyển nhượng</label>
                <Input value={soDon} onChange={(e) => setSoDon(e.target.value)} placeholder="VD: KH-CQ-2026-01" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ngày yêu cầu đăng ký với Cục</label>
                <DatePicker
                  value={ngayYeuCau ? dayjs(ngayYeuCau) : null}
                  onChange={(d) => {
                    const val = d && d.isValid() ? d.format("YYYY-MM-DD") : null;
                    setNgayYeuCau(val);
                    if (val && !hanNopBanGoc) {
                      setHanNopBanGoc(calcHanNopBanGocGUQ(val));
                    }
                  }}
                  format="DD/MM/YYYY"
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Chọn Khách hàng nhận chuyển nhượng (trong hệ thống)
                </label>
                <Select
                  options={khachHangOptions}
                  value={khachHangOptions.find((o) => o.value === idKhachHangMoi) || null}
                  onChange={(opt) => {
                    setIdKhachHangMoi(opt?.value || null);
                    if (opt) {
                      setTenBenNhanChuyenNhuong(opt.tenKhachHang || "");
                      setDiaChiBenNhan(opt.diaChi || "");
                    }
                  }}
                  placeholder="Chọn chủ sở hữu mới..."
                  isClearable
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tên bên nhận chuyển nhượng <span className="text-red-500">*</span>
                </label>
                <Input
                  value={tenBenNhanChuyenNhuong}
                  onChange={(e) => setTenBenNhanChuyenNhuong(e.target.value)}
                  placeholder="Nhập tên bên nhận"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Địa chỉ bên nhận chuyển nhượng</label>
                <Input
                  value={diaChiBenNhan}
                  onChange={(e) => setDiaChiBenNhan(e.target.value)}
                  placeholder="Địa chỉ đầy đủ bên nhận"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Số hợp đồng chuyển nhượng</label>
                <Input value={soHopDong} onChange={(e) => setSoHopDong(e.target.value)} placeholder="Số hợp đồng" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ngày ký hợp đồng</label>
                <DatePicker
                  value={ngayKyHopDong ? dayjs(ngayKyHopDong) : null}
                  onChange={(d) => setNgayKyHopDong(d && d.isValid() ? d.format("YYYY-MM-DD") : null)}
                  format="DD/MM/YYYY"
                  className="w-full"
                />
              </div>
            </div>

            {/* Theo dõi công chứng & bản gốc Campuchia */}
            <div className="p-4 rounded-lg border border-amber-200 bg-amber-50/40 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-amber-900">
                  Theo dõi bản gốc công chứng (Hợp đồng &amp; Giấy ủy quyền — bắt buộc đăng ký DIP mới có hiệu lực)
                </span>
                <Checkbox
                  checked={daCongChungHopDong}
                  onChange={(e) => setDaCongChungHopDong(e.target.checked)}
                >
                  Hợp đồng đã công chứng
                </Checkbox>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-gray-700 mb-1">Trạng thái bản gốc Hợp đồng</label>
                  <Select
                    options={LOAI_BAN_NOP_OPTIONS}
                    value={LOAI_BAN_NOP_OPTIONS.find((o) => o.value === trangThaiBanGocHopDong) || null}
                    onChange={(opt) => setTrangThaiBanGocHopDong(opt?.value || "CHUA_NOP")}
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-700 mb-1">Trạng thái bản gốc Giấy ủy quyền</label>
                  <Select
                    options={LOAI_BAN_NOP_OPTIONS}
                    value={LOAI_BAN_NOP_OPTIONS.find((o) => o.value === trangThaiBanGocGUQ) || null}
                    onChange={(opt) => setTrangThaiBanGocGUQ(opt?.value || "CHUA_NOP")}
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-700 mb-1">Hạn nộp bản gốc</label>
                  <DatePicker
                    value={hanNopBanGoc ? dayjs(hanNopBanGoc) : null}
                    onChange={(d) => setHanNopBanGoc(d && d.isValid() ? d.format("YYYY-MM-DD") : null)}
                    format="DD/MM/YYYY"
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-700 mb-1">Ngày nộp đủ bản gốc</label>
                  <DatePicker
                    value={ngayNopBanGoc ? dayjs(ngayNopBanGoc) : null}
                    onChange={(d) => setNgayNopBanGoc(d && d.isValid() ? d.format("YYYY-MM-DD") : null)}
                    format="DD/MM/YYYY"
                    className="w-full"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-gray-700 mb-1">Tệp đính kèm Hợp đồng chuyển nhượng</label>
                <div className="flex items-center gap-3 flex-wrap">
                  <Upload beforeUpload={handleUploadContract} maxCount={1} showUploadList={false}>
                    <Button icon={<UploadOutlined />} loading={uploadingFile}>
                      Tải tệp hợp đồng
                    </Button>
                  </Upload>
                  {fileHopDong && (
                    <a
                      href={resolveECertFileUrl(fileHopDong)}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-[#009999] underline break-all"
                    >
                      {fileHopDong}
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Xét duyệt Cục */}
            <div className="p-4 rounded-lg border border-gray-200 bg-gray-50 space-y-3">
              <div className="text-sm font-semibold text-gray-800">Kết quả xét duyệt của Cục SHTT Campuchia</div>
              <Radio.Group
                value={Number(trangThaiDuyet)}
                onChange={(e) => setTrangThaiDuyet(Number(e.target.value))}
                className="flex flex-wrap gap-4"
              >
                <Radio value={0}>⏳ Chờ xét duyệt</Radio>
                <Radio value={1}>✅ Chấp thuận (Tự động cấp bản ghi GCN mới cho chủ mới)</Radio>
                <Radio value={2}>❌ Từ chối</Radio>
              </Radio.Group>

              {Number(trangThaiDuyet) === 1 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs text-gray-700 mb-1">Ngày chấp thuận</label>
                    <DatePicker
                      value={ngayChapThuan ? dayjs(ngayChapThuan) : null}
                      onChange={(d) => setNgayChapThuan(d && d.isValid() ? d.format("YYYY-MM-DD") : null)}
                      format="DD/MM/YYYY"
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-700 mb-1">Số quyết định</label>
                    <Input value={soQuyetDinh} onChange={(e) => setSoQuyetDinh(e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-700 mb-1">Ngày quyết định</label>
                    <DatePicker
                      value={ngayQuyetDinh ? dayjs(ngayQuyetDinh) : null}
                      onChange={(d) => setNgayQuyetDinh(d && d.isValid() ? d.format("YYYY-MM-DD") : null)}
                      format="DD/MM/YYYY"
                      className="w-full"
                    />
                  </div>
                </div>
              )}

              {Number(trangThaiDuyet) === 2 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-gray-700 mb-1">Ngày từ chối</label>
                    <DatePicker
                      value={ngayTuChoi ? dayjs(ngayTuChoi) : null}
                      onChange={(d) => setNgayTuChoi(d && d.isValid() ? d.format("YYYY-MM-DD") : null)}
                      format="DD/MM/YYYY"
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-700 mb-1">Lý do từ chối</label>
                    <Input value={lyDoTuChoi} onChange={(e) => setLyDoTuChoi(e.target.value)} />
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Ghi chú</label>
              <TextArea rows={2} value={ghiChu} onChange={(e) => setGhiChu(e.target.value)} />
            </div>

            <div className="flex justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="bg-gray-300 hover:bg-gray-400 px-5 py-2.5 rounded-lg"
              >
                Quay lại
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="bg-[#009999] hover:bg-[#007a7a] text-white px-6 py-2.5 rounded-lg font-medium"
              >
                {submitting ? "Đang lưu..." : isEdit ? "Lưu cập nhật" : "Tạo đơn chuyển nhượng"}
              </button>
            </div>
          </form>
        </Spin>
      </div>
    </div>
  );
}

export default GCN_CQ_NH_KHForm;
