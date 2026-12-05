import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Spin, Button, message } from "antd";
import dayjs from "dayjs";
import callAPI from "../../utils/api";
import FormGiaHan_KH from "../../components/commom/FormGiaHan_KH";
import DocumentSection_KH from "../../components/TrademarkRegistrationProcess/KH/DocumentSection_KH";
import { showSuccess, showError } from "../../components/commom/Notification";
import {
  getAffidavitStatusLabel,
  getAffidavitStatusBadgeClass,
} from "../../constants/gcnCamConstants";

function GCN_GH_NH_KHAdd() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [gcnDetail, setGcnDetail] = useState(null);

  const [idGCN_NH, setIdGCN_NH] = useState(id ? Number(id) : null);
  const [soDon, setSoDon] = useState(null);
  const [lanGiaHan, setLanGiaHan] = useState(1);
  const [ngayNopYCGiaHan, setNgayNopYCGiaHan] = useState(null);
  const [ngayHetHanCu, setNgayHetHanCu] = useState(null);
  const [ngayHetHanMoi, setNgayHetHanMoi] = useState(null);
  const [laGiaHanMuon, setLaGiaHanMuon] = useState(false);
  const [coPhuPhiGiaHanMuon, setCoPhuPhiGiaHanMuon] = useState(false);
  const [nopBuAffidavitKemTheo, setNopBuAffidavitKemTheo] = useState(false);
  const [soAffidavitBu, setSoAffidavitBu] = useState("");
  const [loaiTuyenTheBu, setLoaiTuyenTheBu] = useState("SU_DUNG");
  const [ngayNopAffidavitBu, setNgayNopAffidavitBu] = useState(null);
  const [trangThaiDuyetGH, setTrangThaiDuyetGH] = useState(0);
  const [soQuyetDinhGH, setSoQuyetDinhGH] = useState("");
  const [ngayQuyetDinhGiaHan, setNgayQuyetDinhGiaHan] = useState(null);
  const [ngayDangBa, setNgayDangBa] = useState(null);
  const [ghiChuGH, setGhiChuGH] = useState("");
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
        setLanGiaHan((res.donGiaHans?.length || 0) + 1);
        setNgayHetHanCu(res.ngayHetHanBang || null);
        if (res.ngayHetHanBang) {
          setNgayHetHanMoi(dayjs(res.ngayHetHanBang).add(10, "year").format("YYYY-MM-DD"));
        }
        const recorded =
          res.tinhTrangAffidavit === "DA_GHI_NHAN" ||
          (Array.isArray(res.affidavits) &&
            res.affidavits.some(
              (a) =>
                Number(a.chuKyGiaHan || 0) === Number(res.chuKyHienTai || 0) &&
                (a.trangThaiAffidavit === "DA_GHI_NHAN" || Boolean(a.ngayGhiNhan))
            ));
        if (!recorded) {
          setNopBuAffidavitKemTheo(true);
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

  const hasRecordedAffidavitForCurrentCycle =
    gcnDetail?.tinhTrangAffidavit === "DA_GHI_NHAN" ||
    (Array.isArray(gcnDetail?.affidavits) &&
      gcnDetail.affidavits.some(
        (a) =>
          Number(a.chuKyGiaHan || 0) === Number(gcnDetail?.chuKyHienTai || 0) &&
          (a.trangThaiAffidavit === "DA_GHI_NHAN" || Boolean(a.ngayGhiNhan))
      ));

  const isBeforeRenewalWindow =
    Boolean(gcnDetail?.ngayMoGiaHan) &&
    dayjs().isBefore(dayjs(gcnDetail.ngayMoGiaHan), "day");

  const handleTaiLieuChange = (list) => {
    setTaiLieuList(list);
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    const payload = {
      idGCN_NH,
      soDon,
      lanGiaHan,
      ngayNopYCGiaHan,
      ngayHetHanCu,
      ngayHetHanMoi,
      laGiaHanMuon,
      coPhuPhiGiaHanMuon,
      nopBuAffidavitKemTheo,
      soAffidavitBu: nopBuAffidavitKemTheo ? soAffidavitBu : null,
      loaiTuyenTheBu: nopBuAffidavitKemTheo ? loaiTuyenTheBu : null,
      ngayNopAffidavitBu: nopBuAffidavitKemTheo ? ngayNopAffidavitBu : null,
      trangThaiDuyet: trangThaiDuyetGH,
      soQuyetDinh: soQuyetDinhGH,
      ngayQuyetDinhGiaHan,
      ngayDangBa,
      ghiChu: ghiChuGH,
      taiLieuList,
      taiLieus: taiLieuList,
    };

    try {
      await callAPI({
        method: "post",
        endpoint: "/application_gh_nh_kh/add",
        data: payload,
      });
      await showSuccess("Thành công!", "Thêm đơn gia hạn thành công!");
      navigate(`/gcn_nh_camdetail/${id}`, { replace: true });
    } catch (error) {
      showError("Thất bại!", "Không thể thêm đơn gia hạn.", error);
      console.error("Lỗi khi thêm đơn gia hạn:", error);
      message.error("Đã xảy ra lỗi khi thêm đơn gia hạn!");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 flex justify-center min-h-screen">
      <div className="bg-white p-6 md:p-8 rounded-xl shadow-lg w-full max-w-5xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-4 mb-6">
          <h2 className="text-2xl font-bold text-gray-800 m-0">
            🔄 Thêm mới Đơn Gia Hạn Văn Bằng Campuchia
          </h2>
          <Button onClick={() => navigate(-1)}>← Quay lại</Button>
        </div>

        <Spin spinning={loading}>
          {gcnDetail && (
            <div className="mb-4 p-4 rounded-xl border border-teal-200 bg-teal-50/40 text-left">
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
                  <b>Ngày hết hạn hiện tại:</b>{" "}
                  {gcnDetail.ngayHetHanBang ? dayjs(gcnDetail.ngayHetHanBang).format("DD/MM/YYYY") : "—"}
                </div>
                <div className="flex items-center gap-2">
                  <b>Affidavit:</b>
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

          {gcnDetail && !hasRecordedAffidavitForCurrentCycle && (
            <div className="mb-4 p-3 rounded-lg border border-amber-300 bg-amber-50 text-amber-900 text-xs text-left flex flex-wrap items-center justify-between gap-2">
              <div>
                ⚠️ Văn bằng chưa có xác nhận ghi nhận <b>Bản tuyên thệ (Affidavit)</b> trong chu kỳ hiệu lực hiện tại. Theo quy định Campuchia, có thể nộp Affidavit riêng trước hoặc bật tùy chọn <b>Nộp bù Affidavit kèm theo đơn gia hạn</b> bên dưới.
              </div>
              <Button size="small" onClick={() => navigate(`/affidavit_add/${id}`)}>
                Nộp Affidavit trước
              </Button>
            </div>
          )}

          {isBeforeRenewalWindow && (
            <div className="mb-4 p-3 rounded-lg border border-sky-200 bg-sky-50 text-sky-900 text-xs text-left">
              ℹ️ Lưu ý: Cửa sổ gia hạn đúng hạn mở từ{" "}
              <b>{dayjs(gcnDetail.ngayMoGiaHan).format("DD/MM/YYYY")}</b>.
            </div>
          )}

          <div className="mb-4">
            <DocumentSection_KH
              onTaiLieuChange={handleTaiLieuChange}
              initialTaiLieus={taiLieuList}
            />
          </div>

          <FormGiaHan_KH
            gcnData={gcnDetail}
            soDon={soDon}
            setSoDon={setSoDon}
            lanGiaHan={lanGiaHan}
            setLanGiaHan={setLanGiaHan}
            ngayNopYCGiaHan={ngayNopYCGiaHan}
            setNgayNopYCGiaHan={setNgayNopYCGiaHan}
            ngayHetHanCu={ngayHetHanCu}
            setNgayHetHanCu={setNgayHetHanCu}
            ngayHetHanMoi={ngayHetHanMoi}
            setNgayHetHanMoi={setNgayHetHanMoi}
            laGiaHanMuon={laGiaHanMuon}
            setLaGiaHanMuon={setLaGiaHanMuon}
            coPhuPhiGiaHanMuon={coPhuPhiGiaHanMuon}
            setCoPhuPhiGiaHanMuon={setCoPhuPhiGiaHanMuon}
            nopBuAffidavitKemTheo={nopBuAffidavitKemTheo}
            setNopBuAffidavitKemTheo={setNopBuAffidavitKemTheo}
            soAffidavitBu={soAffidavitBu}
            setSoAffidavitBu={setSoAffidavitBu}
            loaiTuyenTheBu={loaiTuyenTheBu}
            setLoaiTuyenTheBu={setLoaiTuyenTheBu}
            ngayNopAffidavitBu={ngayNopAffidavitBu}
            setNgayNopAffidavitBu={setNgayNopAffidavitBu}
            trangThaiDuyet={trangThaiDuyetGH}
            setTrangThaiDuyet={setTrangThaiDuyetGH}
            soQuyetDinh={soQuyetDinhGH}
            setSoQuyetDinh={setSoQuyetDinhGH}
            ngayQuyetDinhGiaHan={ngayQuyetDinhGiaHan}
            setNgayQuyetDinhGiaHan={setNgayQuyetDinhGiaHan}
            ngayDangBa={ngayDangBa}
            setNgayDangBa={setNgayDangBa}
            ghiChu={ghiChuGH}
            setGhiChu={setGhiChuGH}
          />

          <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
            <Button onClick={() => navigate(-1)}>← Quay lại</Button>
            <Button
              type="primary"
              loading={submitting}
              style={{ backgroundColor: "#009999", borderColor: "#009999" }}
              onClick={handleSubmit}
            >
              Lưu Đơn Gia Hạn
            </Button>
          </div>
        </Spin>
      </div>
    </div>
  );
}

export default GCN_GH_NH_KHAdd;
