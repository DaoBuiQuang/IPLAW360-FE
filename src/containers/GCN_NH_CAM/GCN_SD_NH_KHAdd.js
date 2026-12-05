import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Spin, Button } from "antd";
import callAPI from "../../utils/api";
import FormSuaDoiBang_KH from "../../components/commom/FormSuaDoiBang_KH";
import { showSuccess, showError } from "../../components/commom/Notification";

function GCN_SD_NH_KHAdd() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [gcnDetail, setGcnDetail] = useState(null);

  const [idGCN_NH, setIdGCN_NH] = useState(id ? Number(id) : null);
  const [soDonSD, setSoDonSD] = useState("");
  const [ngayYeuCau, setNgayYeuCau] = useState(null);
  const [lanSuaDoi, setLanSuaDoi] = useState(1);
  const [ngayGhiNhanSuaDoi, setNgayGhiNhanSuaDoi] = useState(null);
  const [duocGhiNhanSuaDoi, setDuocGhiNhanSuaDoi] = useState(false);
  const [moTaSuaDoi, setMoTaSuaDoi] = useState("");
  const [suaDoiDaiDien, setSuaDoiDaiDien] = useState(false);
  const [ndSuaDoiDaiDien, setNdSuaDoiDaiDien] = useState("");
  const [suaDoiTenChuBang, setSuaDoiTenChuBang] = useState(false);
  const [ndSuaDoiTenChuBang, setNdSuaDoiTenChuBang] = useState("");
  const [suaDoiDiaChi, setSuaDoiDiaChi] = useState(false);
  const [ndSuaDoiDiaChi, setNdSuaDoiDiaChi] = useState("");
  const [suaNhan, setSuaNhan] = useState(false);
  const [ndSuaNhan, setNdSuaNhan] = useState("");
  const [suaNhomSPDV, setSuaNhomSPDV] = useState(false);
  const [ndSuaNhomSPDV, setNdSuaNhomSPDV] = useState("");
  const [soQuyetDinhSD, setSoQuyetDinhSD] = useState("");
  const [ngayQuyetDinhSD, setNgayQuyetDinhSD] = useState(null);
  const [trangThaiDuyetSD, setTrangThaiDuyetSD] = useState(0);
  const [daCongChungGUQ, setDaCongChungGUQ] = useState(false);
  const [trangThaiBanGocGUQ, setTrangThaiBanGocGUQ] = useState("CHUA_NOP");
  const [trangThaiBanGocTaiLieu, setTrangThaiBanGocTaiLieu] = useState("CHUA_NOP");
  const [hanNopBanGoc, setHanNopBanGoc] = useState(null);
  const [ngayNopBanGoc, setNgayNopBanGoc] = useState(null);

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
        setLanSuaDoi((res.donSuaDois?.length || 0) + 1);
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

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      await callAPI({
        method: "post",
        endpoint: "/application_sd_gcn_nh_kh/add",
        data: {
          maHoSo: gcnDetail?.maHoSo,
          idGCN_NH_Cu: id,
          idGCN_NH_Goc: id,
          soDonSD,
          ngayYeuCau,
          lanSuaDoi,
          ngayGhiNhanSuaDoi,
          duocGhiNhanSuaDoi,
          moTaSuaDoi,
          suaDoiDaiDien,
          ndSuaDoiDaiDien,
          suaDoiTenChuBang,
          ndSuaDoiTenChuBang,
          suaDoiDiaChi,
          ndSuaDoiDiaChi,
          suaNhan,
          ndSuaNhan,
          suaNhomSPDV,
          ndSuaNhomSPDV,
          soQuyetDinh: soQuyetDinhSD,
          ngayQuyetDinh: ngayQuyetDinhSD,
          trangThaiDuyet: trangThaiDuyetSD,
          daCongChungGUQ,
          trangThaiBanGocGUQ,
          trangThaiBanGocTaiLieu,
          hanNopBanGoc,
          ngayNopBanGoc,
        },
      });
      await showSuccess("Thành công!", "Thêm đơn sửa đổi giấy chứng nhận nhãn hiệu thành công!");
      navigate(`/gcn_nh_camdetail/${id}`, { replace: true });
    } catch (error) {
      showError("Thất bại!", "Đã xảy ra lỗi.", error);
      console.error("Lỗi khi Thêm đơn sửa đổi giấy chứng nhận nhãn hiệu!", error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 flex justify-center min-h-screen">
      <div className="bg-white p-6 md:p-8 rounded-xl shadow-lg w-full max-w-5xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-4 mb-6">
          <h2 className="text-2xl font-bold text-gray-800 m-0">
            ✏️ Thêm mới Đơn Sửa Đổi Văn Bằng Campuchia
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
                  <b>Mã hồ sơ:</b> {gcnDetail.maHoSo || "—"}
                </div>
                <div>
                  <b>Tên nhãn hiệu:</b> {gcnDetail.tenNhanHieu || "—"}
                </div>
                <div>
                  <b>Chủ sở hữu:</b> {gcnDetail.tenKhachHang || "—"}
                </div>
                <div>
                  <b>Đại diện SHTT:</b> {gcnDetail.daiDienSHTT || gcnDetail.tenDoiTac || "—"}
                </div>
              </div>
            </div>
          )}

          <FormSuaDoiBang_KH
            idGCN_NH={idGCN_NH}
            soDonSD={soDonSD}
            setSoDonSD={setSoDonSD}
            lanSuaDoi={lanSuaDoi}
            setLanSuaDoi={setLanSuaDoi}
            ngayYeuCau={ngayYeuCau}
            setNgayYeuCau={setNgayYeuCau}
            ngayGhiNhanSuaDoi={ngayGhiNhanSuaDoi}
            setNgayGhiNhanSuaDoi={setNgayGhiNhanSuaDoi}
            duocGhiNhanSuaDoi={duocGhiNhanSuaDoi}
            setDuocGhiNhanSuaDoi={setDuocGhiNhanSuaDoi}
            moTaSuaDoi={moTaSuaDoi}
            setMoTaSuaDoi={setMoTaSuaDoi}
            suaDoiDaiDien={suaDoiDaiDien}
            setSuaDoiDaiDien={setSuaDoiDaiDien}
            ndSuaDoiDaiDien={ndSuaDoiDaiDien}
            setNdSuaDoiDaiDien={setNdSuaDoiDaiDien}
            suaDoiTenChuBang={suaDoiTenChuBang}
            setSuaDoiTenChuBang={setSuaDoiTenChuBang}
            ndSuaDoiTenChuBang={ndSuaDoiTenChuBang}
            setNdSuaDoiTenChuBang={setNdSuaDoiTenChuBang}
            suaDoiDiaChi={suaDoiDiaChi}
            setSuaDoiDiaChi={setSuaDoiDiaChi}
            ndSuaDoiDiaChi={ndSuaDoiDiaChi}
            setNdSuaDoiDiaChi={setNdSuaDoiDiaChi}
            suaNhan={suaNhan}
            setSuaNhan={setSuaNhan}
            ndSuaNhan={ndSuaNhan}
            setNdSuaNhan={setNdSuaNhan}
            suaNhomSPDV={suaNhomSPDV}
            setSuaNhomSPDV={setSuaNhomSPDV}
            ndSuaNhomSPDV={ndSuaNhomSPDV}
            setNdSuaNhomSPDV={setNdSuaNhomSPDV}
            soQuyetDinh={soQuyetDinhSD}
            setSoQuyetDinh={setSoQuyetDinhSD}
            ngayQuyetDinh={ngayQuyetDinhSD}
            setNgayQuyetDinh={setNgayQuyetDinhSD}
            trangThaiDuyet={trangThaiDuyetSD}
            setTrangThaiDuyet={setTrangThaiDuyetSD}
            daCongChungGUQ={daCongChungGUQ}
            setDaCongChungGUQ={setDaCongChungGUQ}
            trangThaiBanGocGUQ={trangThaiBanGocGUQ}
            setTrangThaiBanGocGUQ={setTrangThaiBanGocGUQ}
            trangThaiBanGocTaiLieu={trangThaiBanGocTaiLieu}
            setTrangThaiBanGocTaiLieu={setTrangThaiBanGocTaiLieu}
            hanNopBanGoc={hanNopBanGoc}
            setHanNopBanGoc={setHanNopBanGoc}
            ngayNopBanGoc={ngayNopBanGoc}
            setNgayNopBanGoc={setNgayNopBanGoc}
          />

          <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
            <Button onClick={() => navigate(-1)}>← Quay lại</Button>
            <Button
              type="primary"
              loading={submitting}
              style={{ backgroundColor: "#009999", borderColor: "#009999" }}
              onClick={handleSubmit}
            >
              Lưu Đơn sửa đổi
            </Button>
          </div>
        </Spin>
      </div>
    </div>
  );
}

export default GCN_SD_NH_KHAdd;
