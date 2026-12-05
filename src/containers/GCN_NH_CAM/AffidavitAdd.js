import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Spin, Button, message } from "antd";
import dayjs from "dayjs";
import callAPI from "../../utils/api";
import FormAffidavit from "../../components/commom/FormAffidavit";
import DocumentSection_KH from "../../components/TrademarkRegistrationProcess/KH/DocumentSection_KH";
import { showSuccess, showError, showWarning } from "../../components/commom/Notification";
import {
  getAffidavitStatusLabel,
  getAffidavitStatusBadgeClass,
} from "../../constants/gcnCamConstants";

function AffidavitAdd() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [gcnDetail, setGcnDetail] = useState(null);

  const [soAffidavit, setSoAffidavit] = useState(null);
  const [idGCN_NH, setIdGCN_NH] = useState(id ? Number(id) : null);
  const [lanNop, setLanNop] = useState(1);
  const [chuKyGiaHan, setChuKyGiaHan] = useState(0);
  const [ngayNop, setNgayNop] = useState(null);
  const [ngayGhiNhan, setNgayGhiNhan] = useState(null);
  const [loaiTuyenThe, setLoaiTuyenThe] = useState("SU_DUNG");
  const [trangThaiAffidavit, setTrangThaiAffidavit] = useState("DA_NOP");
  const [lyDoKhongSuDungChinhDang, setLyDoKhongSuDungChinhDang] = useState("");
  const [soThongBaoGhiNhan, setSoThongBaoGhiNhan] = useState("");
  const [fileThongBaoGhiNhan, setFileThongBaoGhiNhan] = useState("");
  const [ghiChu, setGhiChu] = useState("");
  const [isAutoImport, setIsAutoImport] = useState(false);
  const [taiLieuList, setTaiLieuList] = useState([]);

  useEffect(() => {
    if (!id) return;
    let active = true;
    const fetchGcn = async () => {
      setLoading(true);
      try {
        const res = await callAPI({
          method: "post",
          endpoint: "/gcn_nh_kh/detail",
          data: { id },
        });
        if (!active || !res) return;
        setGcnDetail(res);
        setIdGCN_NH(res.id);
        setChuKyGiaHan(Number(res.chuKyHienTai) || 0);
        setLanNop((res.affidavits?.length || 0) + 1);
        if (res.tinhTrangAffidavit === "QUA_HAN") {
          const han = res.hanChotNopTuyenThe || res.hanNopTuyenThe;
          showWarning(
            "Cảnh báo quá hạn Affidavit!",
            `Hạn chót nộp Affidavit (${han ? dayjs(han).format("DD/MM/YYYY") : "—"}) đã quá hạn!`
          );
        }
      } catch (error) {
        console.error("Lỗi khi lấy thông tin GCN Campuchia:", error);
        showError("Lỗi", "Không thể tải thông tin Giấy chứng nhận.");
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchGcn();
    return () => {
      active = false;
    };
  }, [id]);

  const handleTaiLieuChange = (list) => {
    setTaiLieuList(list);
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    const payload = {
      taiLieuList,
      taiLieus: taiLieuList,
      soAffidavit,
      idGCN_NH,
      lanNop,
      chuKyGiaHan,
      ngayNop,
      ngayGhiNhan,
      loaiTuyenThe,
      trangThaiAffidavit,
      lyDoKhongSuDungChinhDang: loaiTuyenThe === "KHONG_SU_DUNG" ? lyDoKhongSuDungChinhDang : null,
      soThongBaoGhiNhan,
      fileThongBaoGhiNhan,
      ghiChu,
      isAutoImport,
    };
    try {
      await callAPI({
        method: "post",
        endpoint: "/affidavit/add",
        data: payload,
      });
      await showSuccess("Thành công!", "Thêm Affidavit thành công!");
      navigate(`/gcn_nh_camdetail/${id}`, { replace: true });
    } catch (error) {
      showError("Thất bại!", "Đã xảy ra lỗi.", error);
      console.error("Lỗi khi thêm affidavit:", error);
      message.error("Không thể thêm affidavit!");
    } finally {
      setSubmitting(false);
    }
  };

  const hanChotAff = gcnDetail?.hanChotNopTuyenThe || gcnDetail?.hanNopTuyenThe;

  return (
    <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 flex justify-center min-h-screen">
      <div className="bg-white p-6 md:p-8 rounded-xl shadow-lg w-full max-w-5xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-4 mb-6">
          <h2 className="text-2xl font-bold text-gray-800 m-0">
            📝 Thêm mới Bản tuyên thệ sử dụng / không sử dụng (Affidavit)
          </h2>
          <Button onClick={() => navigate(-1)}>← Quay lại</Button>
        </div>

        <Spin spinning={loading}>
          {gcnDetail && (
            <div className="mb-6 p-4 rounded-xl border border-teal-200 bg-teal-50/40 text-left">
              <div className="text-sm font-semibold text-[#007a7a] mb-2">
                Thông tin Giấy chứng nhận Campuchia
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs text-gray-700">
                <div>
                  <b>Số văn bằng:</b> {gcnDetail.soBang || "—"}
                </div>
                <div>
                  <b>Số đơn:</b> {gcnDetail.soDon || "—"}
                </div>
                <div>
                  <b>Tên nhãn hiệu:</b> {gcnDetail.tenNhanHieu || "—"}
                </div>
                <div>
                  <b>Chủ sở hữu:</b> {gcnDetail.tenKhachHang || "—"}
                </div>
                <div>
                  <b>Chu kỳ hiện tại:</b> Chu kỳ #{gcnDetail.chuKyHienTai ?? 0}
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <b>Hạn chót nộp:</b>{" "}
                  <span>{hanChotAff ? dayjs(hanChotAff).format("DD/MM/YYYY") : "—"}</span>
                  <span
                    className={`px-2 py-0.5 text-[11px] font-semibold rounded-full border ${getAffidavitStatusBadgeClass(
                      gcnDetail.tinhTrangAffidavit
                    )}`}
                  >
                    {getAffidavitStatusLabel(gcnDetail.tinhTrangAffidavit)}
                  </span>
                </div>
              </div>
            </div>
          )}

          {gcnDetail?.tinhTrangAffidavit === "QUA_HAN" && (
            <div className="mb-4 p-3 rounded-lg border border-amber-300 bg-amber-50 text-amber-900 text-xs text-left">
              ⚠️ Hồ sơ Affidavit của văn bằng này đang ở trạng thái <b>Quá hạn</b>. Vui lòng ghi nhận lý do hoặc tài liệu chứng minh nếu có.
            </div>
          )}

          <div className="mb-4">
            <DocumentSection_KH
              onTaiLieuChange={handleTaiLieuChange}
              initialTaiLieus={taiLieuList}
            />
          </div>

          <FormAffidavit
            soAffidavit={soAffidavit}
            setSoAffidavit={setSoAffidavit}
            idGCN_NH={idGCN_NH}
            setIdGCN_NH={setIdGCN_NH}
            lanNop={lanNop}
            setLanNop={setLanNop}
            chuKyGiaHan={chuKyGiaHan}
            setChuKyGiaHan={setChuKyGiaHan}
            ngayNop={ngayNop}
            setNgayNop={setNgayNop}
            ngayGhiNhan={ngayGhiNhan}
            setNgayGhiNhan={setNgayGhiNhan}
            loaiTuyenThe={loaiTuyenThe}
            setLoaiTuyenThe={setLoaiTuyenThe}
            trangThaiAffidavit={trangThaiAffidavit}
            setTrangThaiAffidavit={setTrangThaiAffidavit}
            lyDoKhongSuDungChinhDang={lyDoKhongSuDungChinhDang}
            setLyDoKhongSuDungChinhDang={setLyDoKhongSuDungChinhDang}
            soThongBaoGhiNhan={soThongBaoGhiNhan}
            setSoThongBaoGhiNhan={setSoThongBaoGhiNhan}
            fileThongBaoGhiNhan={fileThongBaoGhiNhan}
            setFileThongBaoGhiNhan={setFileThongBaoGhiNhan}
            ghiChu={ghiChu}
            setGhiChu={setGhiChu}
            isAutoImport={isAutoImport}
            setIsAutoImport={setIsAutoImport}
          />

          <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
            <Button onClick={() => navigate(-1)}>← Quay lại</Button>
            <Button
              type="primary"
              loading={submitting}
              style={{ backgroundColor: "#009999", borderColor: "#009999" }}
              onClick={handleSubmit}
            >
              Lưu Affidavit
            </Button>
          </div>
        </Spin>
      </div>
    </div>
  );
}

export default AffidavitAdd;
