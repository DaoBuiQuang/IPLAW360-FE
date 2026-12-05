import React, { useState, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import dayjs from "dayjs";
import { DatePicker, Input, Select, Upload, Button, Spin } from "antd";
import { UploadOutlined } from "@ant-design/icons";
import callAPI from "../../utils/api";
import { showSuccess, showError } from "../../components/commom/Notification";
import {
  KET_QUA_PHAN_DOI_KH_OPTIONS,
  calcHanNopPhanBien,
  calcHanPhanDoiSauCapBang,
} from "../../constants/gcnCamConstants";

function PhanDoiForm_KH({ mode = "add" }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { id, gcnId, itemId } = useParams();
  const isEdit = mode === "edit";
  const targetGcnId = gcnId || id;
  const stateItem = location?.state?.item || null;

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [gcnDetail, setGcnDetail] = useState(null);
  const [editingId, setEditingId] = useState(stateItem?.id || (isEdit && itemId ? Number(itemId) : null));

  const today = dayjs().format("YYYY-MM-DD");
  const [soVuViecPhanDoi, setSoVuViecPhanDoi] = useState("");
  const [benPhanDoi, setBenPhanDoi] = useState("");
  const [diaChiBenPhanDoi, setDiaChiBenPhanDoi] = useState("");
  const [ngayNopPhanDoi, setNgayNopPhanDoi] = useState(null);
  const [ngayNhanThongBaoPhanDoi, setNgayNhanThongBaoPhanDoi] = useState(isEdit ? null : today);
  const [hanNopPhanBien, setHanNopPhanBien] = useState(isEdit ? null : calcHanNopPhanBien(today));
  const [ngayNopPhanBien, setNgayNopPhanBien] = useState(null);
  const [tomTatLyDoPhanDoi, setTomTatLyDoPhanDoi] = useState("");
  const [tomTatPhanBien, setTomTatPhanBien] = useState("");
  const [ketQuaPhanDoi, setKetQuaPhanDoi] = useState("DANG_GIAI_QUYET");
  const [ngayQuyetDinh, setNgayQuyetDinh] = useState(null);
  const [soQuyetDinh, setSoQuyetDinh] = useState("");
  const [fileTaiLieu, setFileTaiLieu] = useState("");

  const applyItemToForm = (item) => {
    if (!item) return;
    setEditingId(item.id);
    setSoVuViecPhanDoi(item.soVuViecPhanDoi || "");
    setBenPhanDoi(item.benPhanDoi || "");
    setDiaChiBenPhanDoi(item.diaChiBenPhanDoi || "");
    setNgayNopPhanDoi(item.ngayNopPhanDoi || null);
    setNgayNhanThongBaoPhanDoi(item.ngayNhanThongBaoPhanDoi || null);
    setHanNopPhanBien(item.hanNopPhanBien || calcHanNopPhanBien(item.ngayNhanThongBaoPhanDoi));
    setNgayNopPhanBien(item.ngayNopPhanBien || null);
    setTomTatLyDoPhanDoi(item.tomTatLyDoPhanDoi || "");
    setTomTatPhanBien(item.tomTatPhanBien || "");
    setKetQuaPhanDoi(item.ketQuaPhanDoi || "DANG_GIAI_QUYET");
    setNgayQuyetDinh(item.ngayQuyetDinh || null);
    setSoQuyetDinh(item.soQuyetDoi || item.soQuyetDinh || "");
    setFileTaiLieu(item.fileTaiLieu || "");
  };

  useEffect(() => {
    if (isEdit && stateItem) {
      applyItemToForm(stateItem);
    }
  }, [isEdit, stateItem]);

  useEffect(() => {
    if (!targetGcnId) return;
    let active = true;
    const fetchGcn = async () => {
      setLoading(true);
      try {
        const res = await callAPI({
          method: "post",
          endpoint: "/gcn_nh_kh/detail",
          data: { id: targetGcnId },
        });
        if (!active || !res) return;
        setGcnDetail(res);
        if (isEdit && !stateItem && itemId && Array.isArray(res.phanDois)) {
          const found = res.phanDois.find((p) => String(p.id) === String(itemId));
          if (found) applyItemToForm(found);
        }
      } catch (err) {
        console.error("Lỗi tải chi tiết GCN Campuchia:", err);
        showError("Lỗi", "Không thể tải thông tin Giấy chứng nhận.");
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchGcn();
    return () => {
      active = false;
    };
  }, [targetGcnId, isEdit, itemId, stateItem]);

  const handleSave = async () => {
    if (!benPhanDoi.trim() || !ngayNhanThongBaoPhanDoi) {
      showError("Thiếu thông tin", "Vui lòng nhập Tên bên phản đối và Ngày nhận thông báo phản đối.");
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        id: editingId || undefined,
        idGCN_NH: targetGcnId ? Number(targetGcnId) : null,
        soVuViecPhanDoi,
        benPhanDoi: benPhanDoi.trim(),
        diaChiBenPhanDoi,
        ngayNopPhanDoi,
        ngayNhanThongBaoPhanDoi,
        hanNopPhanBien: hanNopPhanBien || calcHanNopPhanBien(ngayNhanThongBaoPhanDoi),
        ngayNopPhanBien,
        tomTatLyDoPhanDoi,
        tomTatPhanBien,
        ketQuaPhanDoi,
        ngayQuyetDinh,
        soQuyetDinh,
        fileTaiLieu,
      };
      if (isEdit && editingId) {
        await callAPI({ method: "put", endpoint: "/kh/phan-doi/update", data: payload });
      } else {
        await callAPI({ method: "post", endpoint: "/kh/phan-doi/add", data: payload });
      }
      await showSuccess("Thành công", "Đã lưu thông tin giải quyết phản đối sau cấp bằng!");
      navigate(`/gcn_nh_camdetail/${targetGcnId}`, { replace: true });
    } catch (err) {
      showError("Thất bại", "Không thể lưu vụ việc phản đối (vui lòng kiểm tra API BE).", err);
    } finally {
      setSubmitting(false);
    }
  };

  const uploadProps = {
    name: "file",
    action: `${process.env.REACT_APP_API_URL}/upload`,
    method: "post",
    maxCount: 1,
    showUploadList: false,
    onChange(info) {
      if (info.file.status === "done") {
        const res = info.file.response || {};
        setFileTaiLieu(res.fileName || res.filename || "");
        showSuccess("Thành công", "Upload tài liệu phản đối thành công!");
      } else if (info.file.status === "error") {
        showError("Lỗi", "Upload tài liệu thất bại!");
      }
    },
  };

  const effectiveHanPhanDoi =
    gcnDetail?.hanPhanDoi || calcHanPhanDoiSauCapBang(gcnDetail?.ngayCongBo);

  return (
    <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 flex justify-center min-h-screen">
      <div className="bg-white p-6 md:p-8 rounded-xl shadow-lg w-full max-w-4xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-4 mb-6">
          <h2 className="text-2xl font-bold text-gray-800 m-0">
            {isEdit
              ? "⚖️ Cập nhật vụ việc Phản đối sau cấp bằng"
              : "⚖️ Ghi nhận Phản đối từ bên thứ ba (Campuchia)"}
          </h2>
          <Button onClick={() => navigate(-1)}>← Quay lại</Button>
        </div>

        <Spin spinning={loading}>
          {gcnDetail && (
            <div className="mb-6 p-4 rounded-xl border border-amber-200 bg-amber-50/40 text-left">
              <div className="text-sm font-semibold text-amber-900 mb-2">
                Thông tin Giấy chứng nhận Campuchia
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs text-gray-700">
                <div>
                  <b>Số văn bằng:</b> {gcnDetail.soBang || "—"}
                </div>
                <div>
                  <b>Tên nhãn hiệu:</b> {gcnDetail.tenNhanHieu || "—"}
                </div>
                <div>
                  <b>Chủ sở hữu:</b> {gcnDetail.tenKhachHang || "—"}
                </div>
                <div>
                  <b>Ngày công bố:</b>{" "}
                  {gcnDetail.ngayCongBo ? dayjs(gcnDetail.ngayCongBo).format("DD/MM/YYYY") : "Chưa công bố"}
                </div>
                <div>
                  <b>Hạn phản đối:</b>{" "}
                  {effectiveHanPhanDoi ? dayjs(effectiveHanPhanDoi).format("DD/MM/YYYY") : "—"}
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Số vụ việc phản đối
              </label>
              <Input
                value={soVuViecPhanDoi}
                onChange={(e) => setSoVuViecPhanDoi(e.target.value)}
                placeholder="VD: OPP-KH-2026-01"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Bên phản đối <span className="text-red-500">*</span>
              </label>
              <Input
                value={benPhanDoi}
                onChange={(e) => setBenPhanDoi(e.target.value)}
                placeholder="Tên cá nhân / tổ chức phản đối"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Địa chỉ bên phản đối
              </label>
              <Input
                value={diaChiBenPhanDoi}
                onChange={(e) => setDiaChiBenPhanDoi(e.target.value)}
                placeholder="Địa chỉ liên hệ của bên phản đối"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Ngày nộp đơn phản đối
              </label>
              <DatePicker
                value={ngayNopPhanDoi ? dayjs(ngayNopPhanDoi) : null}
                onChange={(d) => setNgayNopPhanDoi(d ? d.format("YYYY-MM-DD") : null)}
                format="DD/MM/YYYY"
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Ngày nhận thông báo phản đối <span className="text-red-500">*</span>
              </label>
              <DatePicker
                value={ngayNhanThongBaoPhanDoi ? dayjs(ngayNhanThongBaoPhanDoi) : null}
                onChange={(d) => {
                  const v = d ? d.format("YYYY-MM-DD") : null;
                  setNgayNhanThongBaoPhanDoi(v);
                  setHanNopPhanBien(calcHanNopPhanBien(v));
                }}
                format="DD/MM/YYYY"
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Hạn nộp bản phản biện
              </label>
              <DatePicker
                value={hanNopPhanBien ? dayjs(hanNopPhanBien) : null}
                format="DD/MM/YYYY"
                disabled
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Ngày chủ văn bằng nộp phản biện
              </label>
              <DatePicker
                value={ngayNopPhanBien ? dayjs(ngayNopPhanBien) : null}
                onChange={(d) => setNgayNopPhanBien(d ? d.format("YYYY-MM-DD") : null)}
                format="DD/MM/YYYY"
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Kết quả giải quyết phản đối
              </label>
              <Select
                value={ketQuaPhanDoi}
                onChange={setKetQuaPhanDoi}
                options={KET_QUA_PHAN_DOI_KH_OPTIONS}
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Số quyết định cuối cùng
              </label>
              <Input
                value={soQuyetDinh}
                onChange={(e) => setSoQuyetDinh(e.target.value)}
                placeholder="Số quyết định của Cục"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Ngày quyết định
              </label>
              <DatePicker
                value={ngayQuyetDinh ? dayjs(ngayQuyetDinh) : null}
                onChange={(d) => setNgayQuyetDinh(d ? d.format("YYYY-MM-DD") : null)}
                format="DD/MM/YYYY"
                className="w-full"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Tóm tắt lý do phản đối
              </label>
              <Input.TextArea
                rows={2}
                value={tomTatLyDoPhanDoi}
                onChange={(e) => setTomTatLyDoPhanDoi(e.target.value)}
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Tóm tắt nội dung phản biện
              </label>
              <Input.TextArea
                rows={2}
                value={tomTatPhanBien}
                onChange={(e) => setTomTatPhanBien(e.target.value)}
              />
            </div>
            <div className="md:col-span-2 flex items-center gap-3">
              <Upload {...uploadProps}>
                <Button icon={<UploadOutlined />}>Upload hồ sơ phản đối / phản biện</Button>
              </Upload>
              <span className="text-xs text-gray-500">{fileTaiLieu || "Chưa có tệp đính kèm"}</span>
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
            <Button onClick={() => navigate(-1)}>← Quay lại</Button>
            <Button
              type="primary"
              loading={submitting}
              style={{ backgroundColor: "#009999", borderColor: "#009999" }}
              onClick={handleSave}
            >
              Lưu thông tin
            </Button>
          </div>
        </Spin>
      </div>
    </div>
  );
}

export default PhanDoiForm_KH;
