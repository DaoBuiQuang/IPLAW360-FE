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
  PHAM_VI_LI_XANG_OPTIONS,
  calcHanNopBanGocGUQ,
} from "../../constants/gcnCamConstants";
import { resolveECertFileUrl } from "../../components/commom/ECertPreviewModal_KH";

const { TextArea } = Input;

function GCN_LX_NH_KHForm({ mode = "add" }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = mode === "edit";

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);

  const [gcnOptions, setGcnOptions] = useState([]);
  const [gcnDetail, setGcnDetail] = useState(null);

  const [idGCN_NH, setIdGCN_NH] = useState(!isEdit && id ? Number(id) : null);
  const [soDon, setSoDon] = useState("");
  const [benNhanLiXang, setBenNhanLiXang] = useState("");
  const [diaChiBenNhanLiXang, setDiaChiBenNhanLiXang] = useState("");
  const [phamViLiXang, setPhamViLiXang] = useState("KHONG_DOC_QUYEN");
  const [tuNgay, setTuNgay] = useState(null);
  const [denNgay, setDenNgay] = useState(null);
  const [ngayNopDangKy, setNgayNopDangKy] = useState(dayjs().format("YYYY-MM-DD"));
  const [daCongChungHopDong, setDaCongChungHopDong] = useState(false);
  const [trangThaiBanGocHopDong, setTrangThaiBanGocHopDong] = useState("CHUA_NOP");
  const [trangThaiBanGocGUQ, setTrangThaiBanGocGUQ] = useState("CHUA_NOP");
  const [hanNopBanGoc, setHanNopBanGoc] = useState(calcHanNopBanGocGUQ(dayjs().format("YYYY-MM-DD")));
  const [ngayNopBanGoc, setNgayNopBanGoc] = useState(null);
  const [trangThaiDuyet, setTrangThaiDuyet] = useState(0);
  const [soQuyetDinhGhiNhan, setSoQuyetDinhGhiNhan] = useState("");
  const [ngayGhiNhan, setNgayGhiNhan] = useState(null);
  const [fileHopDong, setFileHopDong] = useState("");
  const [ghiChu, setGhiChu] = useState("");

  useEffect(() => {
    const loadInit = async () => {
      setLoading(true);
      try {
        if (!isEdit && !id) {
          const gcnListRes = await callAPI({
            method: "post",
            endpoint: "/gcn_nh_kh/list",
            data: { pageSize: 200, pageIndex: 1 },
          }).catch(() => ({ data: [] }));
          if (gcnListRes?.data) {
            setGcnOptions(
              gcnListRes.data.map((g) => ({
                value: g.id,
                label: `${g.soBang} - ${g.tenNhanHieu || g.soDon || g.maHoSo || ""}`,
                raw: g,
              }))
            );
          }
        }

        if (isEdit && id) {
          const res = await callAPI({
            method: "post",
            endpoint: "/kh/gcn-lixang/detail",
            data: { id: Number(id) },
          });
          const rec = res?.data || res;
          if (rec) {
            setIdGCN_NH(rec.idGCN_NH);
            setGcnDetail(rec.gcn || null);
            setSoDon(rec.soDon || "");
            setBenNhanLiXang(rec.benNhanLiXang || "");
            setDiaChiBenNhanLiXang(rec.diaChiBenNhanLiXang || "");
            setPhamViLiXang(rec.phamViLiXang || "KHONG_DOC_QUYEN");
            setTuNgay(rec.tuNgay || null);
            setDenNgay(rec.denNgay || null);
            setNgayNopDangKy(rec.ngayNopDangKy || null);
            setDaCongChungHopDong(Boolean(rec.daCongChungHopDong));
            setTrangThaiBanGocHopDong(rec.trangThaiBanGocHopDong || "CHUA_NOP");
            setTrangThaiBanGocGUQ(rec.trangThaiBanGocGUQ || "CHUA_NOP");
            setHanNopBanGoc(rec.hanNopBanGoc || null);
            setNgayNopBanGoc(rec.ngayNopBanGoc || null);
            setTrangThaiDuyet(Number(rec.trangThaiDuyet ?? 0));
            setSoQuyetDinhGhiNhan(rec.soQuyetDinhGhiNhan || "");
            setNgayGhiNhan(rec.ngayGhiNhan || null);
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
            setIdGCN_NH(gcnRes.id);
          }
        }
      } catch (err) {
        console.error("Lỗi tải dữ liệu li-xăng GCN KH:", err);
        showError("Thất bại", "Không thể tải dữ liệu hợp đồng li-xăng.");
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
        showSuccess("Thành công", "Đã tải lên tệp hợp đồng li-xăng.");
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
    if (!idGCN_NH) {
      showError("Thiếu thông tin", "Vui lòng chọn Văn bằng gắn li-xăng.");
      return;
    }
    if (!benNhanLiXang.trim()) {
      showError("Thiếu thông tin", "Vui lòng nhập Tên bên nhận li-xăng.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...(isEdit ? { id: Number(id) } : {}),
        idGCN_NH,
        soDon: soDon?.trim() || null,
        benNhanLiXang: benNhanLiXang.trim(),
        diaChiBenNhanLiXang: diaChiBenNhanLiXang?.trim() || null,
        phamViLiXang,
        tuNgay: tuNgay || null,
        denNgay: denNgay || null,
        ngayNopDangKy: ngayNopDangKy || null,
        daCongChungHopDong,
        trangThaiBanGocHopDong,
        trangThaiBanGocGUQ,
        hanNopBanGoc: hanNopBanGoc || null,
        ngayNopBanGoc: ngayNopBanGoc || null,
        trangThaiDuyet: Number(trangThaiDuyet),
        soQuyetDinhGhiNhan: Number(trangThaiDuyet) === 1 ? soQuyetDinhGhiNhan : null,
        ngayGhiNhan: Number(trangThaiDuyet) === 1 ? ngayGhiNhan : null,
        fileHopDong: fileHopDong || null,
        ghiChu: ghiChu || null,
      };

      const res = await callAPI({
        method: isEdit ? "put" : "post",
        endpoint: isEdit ? "/kh/gcn-lixang/update" : "/kh/gcn-lixang/add",
        data: payload,
      });

      await showSuccess(
        "Thành công!",
        isEdit
          ? "Cập nhật hợp đồng chuyển quyền sử dụng (Li-xăng) thành công!"
          : "Tạo hồ sơ đăng ký hợp đồng Li-xăng Campuchia thành công!"
      );
      const recordId = res?.data?.id || res?.id || id;
      if (isEdit) navigate(`/gcn_lx_nh_kh_detail/${id}`);
      else if (recordId) navigate(`/gcn_lx_nh_kh_detail/${recordId}`);
      else navigate("/gcn_lx_nh_kh_list");
    } catch (err) {
      showError("Thất bại!", err?.message || "Không thể lưu hợp đồng li-xăng.");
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
              ? "Cập nhật Hợp đồng Li-xăng Văn bằng Campuchia"
              : "Đăng ký Hợp đồng Chuyển quyền sử dụng (Li-xăng) Campuchia"}
          </h2>
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/8/83/Flag_of_Cambodia.svg"
            alt="Cờ Campuchia"
            className="w-14 h-10 object-cover rounded border"
          />
        </div>

        <Spin spinning={loading} tip="Đang tải...">
          <form onSubmit={handleSubmit} className="space-y-5 text-left">
            <div className="p-4 rounded-lg border border-teal-200 bg-teal-50/40">
              <div className="text-sm font-bold text-[#009999] uppercase mb-2">
                Văn bằng cấp quyền sử dụng (Li-xăng)
              </div>
              {!isEdit && !id ? (
                <Select
                  options={gcnOptions}
                  value={gcnOptions.find((o) => o.value === idGCN_NH) || null}
                  onChange={(opt) => {
                    setIdGCN_NH(opt?.value || null);
                    setGcnDetail(opt?.raw || null);
                  }}
                  placeholder="Chọn số bằng Campuchia..."
                  isClearable
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm text-gray-800">
                  <div><b>Số bằng:</b> {gcnDetail?.soBang || "—"}</div>
                  <div><b>Nhãn hiệu:</b> {gcnDetail?.tenNhanHieu || gcnDetail?.NhanHieu?.tenNhanHieu || "—"}</div>
                  <div><b>Bên giao (Chủ bằng):</b> {gcnDetail?.tenKhachHang || gcnDetail?.KhachHangCuoi?.tenKhachHang || "—"}</div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Số đơn đăng ký Li-xăng</label>
                <Input value={soDon} onChange={(e) => setSoDon(e.target.value)} placeholder="VD: KH-LX-2026-01" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ngày nộp đăng ký với Cục</label>
                <DatePicker
                  value={ngayNopDangKy ? dayjs(ngayNopDangKy) : null}
                  onChange={(d) => {
                    const val = d && d.isValid() ? d.format("YYYY-MM-DD") : null;
                    setNgayNopDangKy(val);
                    if (val && !hanNopBanGoc) setHanNopBanGoc(calcHanNopBanGocGUQ(val));
                  }}
                  format="DD/MM/YYYY"
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Bên nhận Li-xăng <span className="text-red-500">*</span>
                </label>
                <Input
                  value={benNhanLiXang}
                  onChange={(e) => setBenNhanLiXang(e.target.value)}
                  placeholder="Tên tổ chức / cá nhân nhận li-xăng"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phạm vi Li-xăng</label>
                <Select
                  options={PHAM_VI_LI_XANG_OPTIONS}
                  value={PHAM_VI_LI_XANG_OPTIONS.find((o) => o.value === phamViLiXang) || null}
                  onChange={(opt) => setPhamViLiXang(opt?.value || "KHONG_DOC_QUYEN")}
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Địa chỉ bên nhận Li-xăng</label>
                <Input
                  value={diaChiBenNhanLiXang}
                  onChange={(e) => setDiaChiBenNhanLiXang(e.target.value)}
                  placeholder="Địa chỉ đầy đủ bên nhận li-xăng"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Thời hạn Li-xăng từ ngày</label>
                <DatePicker
                  value={tuNgay ? dayjs(tuNgay) : null}
                  onChange={(d) => setTuNgay(d && d.isValid() ? d.format("YYYY-MM-DD") : null)}
                  format="DD/MM/YYYY"
                  className="w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Đến ngày</label>
                <DatePicker
                  value={denNgay ? dayjs(denNgay) : null}
                  onChange={(d) => setDenNgay(d && d.isValid() ? d.format("YYYY-MM-DD") : null)}
                  format="DD/MM/YYYY"
                  className="w-full"
                />
              </div>
            </div>

            {/* Bản gốc & Công chứng */}
            <div className="p-4 rounded-lg border border-amber-200 bg-amber-50/40 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-amber-900">
                  Theo dõi bản gốc công chứng (Bắt buộc đăng ký DIP để có hiệu lực với bên thứ ba)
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
                <label className="block text-xs text-gray-700 mb-1">Tệp đính kèm Hợp đồng Li-xăng</label>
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
              <div className="text-sm font-semibold text-gray-800">Kết quả ghi nhận tại Cục SHTT Campuchia</div>
              <Radio.Group
                value={Number(trangThaiDuyet)}
                onChange={(e) => setTrangThaiDuyet(Number(e.target.value))}
                className="flex flex-wrap gap-4"
              >
                <Radio value={0}>⏳ Chờ ghi nhận</Radio>
                <Radio value={1}>✅ Đã ghi nhận</Radio>
                <Radio value={2}>❌ Từ chối</Radio>
              </Radio.Group>
              {Number(trangThaiDuyet) === 1 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-gray-700 mb-1">Số quyết định ghi nhận</label>
                    <Input value={soQuyetDinhGhiNhan} onChange={(e) => setSoQuyetDinhGhiNhan(e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-700 mb-1">Ngày ghi nhận</label>
                    <DatePicker
                      value={ngayGhiNhan ? dayjs(ngayGhiNhan) : null}
                      onChange={(d) => setNgayGhiNhan(d && d.isValid() ? d.format("YYYY-MM-DD") : null)}
                      format="DD/MM/YYYY"
                      className="w-full"
                    />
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
                {submitting ? "Đang lưu..." : isEdit ? "Lưu cập nhật" : "Đăng ký Li-xăng"}
              </button>
            </div>
          </form>
        </Spin>
      </div>
    </div>
  );
}

export default GCN_LX_NH_KHForm;
