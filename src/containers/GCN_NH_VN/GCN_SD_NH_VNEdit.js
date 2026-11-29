import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import dayjs from "dayjs";
import { Spin, message } from "antd";
import "dayjs/locale/vi";
import callAPI from "../../utils/api.js";
import { showSuccess, showError } from "../../components/commom/Notification.js";
import FormSuaDoiBang from "../../components/commom/FormSuaDoiBang.js";
import DocumentSection from "../../components/UpdateDocument/DocumentSection.js";
import {
  isTraineeRestrictedHere,
  openTraineeRequestModal,
} from "../../utils/traineeRequestHelper.js";

const SUGGESTED_SD_DOCS = [
  "Tờ khai sửa đổi VBBH (Mẫu 02)",
  "Văn bản ủy quyền",
  "Bản dịch tiếng Việt văn bản ủy quyền",
  "Tài liệu pháp lý chứng minh thay đổi",
  "Mẫu nhãn hiệu sửa đổi (nếu sửa mẫu nhãn)",
  "Chứng từ nộp phí, lệ phí",
  "Tài liệu khác",
];

function GCN_SD_NH_VNEdit() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [record, setRecord] = useState(null);
  const [origStatus, setOrigStatus] = useState(0);

  // Form Sửa đổi bằng
  const [soDonSD, setSoDonSD] = useState("");
  const [ngayYeuCau, setNgayYeuCau] = useState(null);
  const [lanSuaDoi, setLanSuaDoi] = useState(1);
  const [ngayGhiNhanSuaDoi, setNgayGhiNhanSuaDoi] = useState(null);
  const [soQuyetDinh, setSoQuyetDinh] = useState("");
  const [ngayQuyetDinh, setNgayQuyetDinh] = useState(null);
  const [duocGhiNhanSuaDoi, setDuocGhiNhanSuaDoi] = useState(false);
  const [trangThaiDuyet, setTrangThaiDuyet] = useState(0);
  const [ngayTuChoi, setNgayTuChoi] = useState(null);
  const [lyDoTuChoi, setLyDoTuChoi] = useState("");
  const [moTaSuaDoi, setMoTaSuaDoi] = useState("");

  // 7 hạng mục sửa đổi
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
  const [suaQuyCheNhanHieu, setSuaQuyCheNhanHieu] = useState(false);
  const [ndSuaQuyCheNhanHieu, setNdSuaQuyCheNhanHieu] = useState("");
  const [suaDoiNoiDungKhac, setSuaDoiNoiDungKhac] = useState(false);
  const [ndSuaDoiNoiDungKhac, setNdSuaDoiNoiDungKhac] = useState("");

  // GUQ & Tài liệu
  const [taiLieuList, setTaiLieuList] = useState([]);
  const [giayUyQuyenGoc, setGiayUyQuyenGoc] = useState(true);
  const [maUyQuyen, setMaUyQuyen] = useState(null);
  const [idGUQ, setIdGUQ] = useState(null);

  useEffect(() => {
    if (id) {
      fetchDetail();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchDetail = async () => {
    setLoading(true);
    try {
      const res = await callAPI({
        method: "post",
        endpoint: "/application_sd_gcn_nh_vn/detail",
        data: { id },
      });
      const data = res?.data || res;
      if (!data) return;
      setRecord(data);

      const st = Number(data.trangThaiDuyet ?? (data.duocGhiNhanSuaDoi ? 1 : 0));
      setOrigStatus(st);
      setTrangThaiDuyet(st);
      setDuocGhiNhanSuaDoi(st === 1);

      setSoDonSD(data.soDon || data.soDonSD || "");
      setNgayYeuCau(data.ngayYeuCau ? dayjs(data.ngayYeuCau).format("YYYY-MM-DD") : null);
      setLanSuaDoi(data.lanSuaDoi || 1);
      setNgayGhiNhanSuaDoi(
        data.ngayGhiNhanSuaDoi || data.ngayChapThuan
          ? dayjs(data.ngayGhiNhanSuaDoi || data.ngayChapThuan).format("YYYY-MM-DD")
          : null
      );
      setSoQuyetDinh(data.soQuyetDinh || "");
      setNgayQuyetDinh(data.ngayQuyetDinh ? dayjs(data.ngayQuyetDinh).format("YYYY-MM-DD") : null);
      setNgayTuChoi(data.ngayTuChoi ? dayjs(data.ngayTuChoi).format("YYYY-MM-DD") : null);
      setLyDoTuChoi(data.lyDoTuChoi || "");
      setMoTaSuaDoi(data.moTa || data.moTaSuaDoi || "");

      setSuaDoiDaiDien(Boolean(data.suaDoiDaiDien));
      setNdSuaDoiDaiDien(data.ndSuaDoiDaiDien || "");
      setSuaDoiTenChuBang(Boolean(data.suaDoiTenChuBang));
      setNdSuaDoiTenChuBang(data.ndSuaDoiTenChuBang || "");
      setSuaDoiDiaChi(Boolean(data.suaDoiDiaChi));
      setNdSuaDoiDiaChi(data.ndSuaDoiDiaChi || "");
      setSuaNhan(Boolean(data.suaNhan));
      setNdSuaNhan(data.ndSuaNhan || "");
      setSuaNhomSPDV(Boolean(data.suaNhomSPDV));
      setNdSuaNhomSPDV(data.ndSuaNhomSPDV || "");
      setSuaQuyCheNhanHieu(Boolean(data.suaQuyCheNhanHieu));
      setNdSuaQuyCheNhanHieu(data.ndSuaQuyCheNhanHieu || "");
      setSuaDoiNoiDungKhac(Boolean(data.suaDoiNoiDungKhac));
      setNdSuaDoiNoiDungKhac(data.ndSuaDoiNoiDungKhac || "");

      setGiayUyQuyenGoc(data.giayUyQuyenGoc ?? true);
      setMaUyQuyen(data.maUyQuyen || null);
      setIdGUQ(data.idGUQ || null);

      const docs =
        data.taiLieus ||
        data.TaiLieuSD_GCN ||
        data.duLieuThayDoi?.taiLieuSuaDoi ||
        [];
      setTaiLieuList(Array.isArray(docs) ? docs : []);
    } catch (error) {
      console.error("Lỗi khi tải chi tiết đơn sửa đổi GCN:", error);
      message.error("Không thể tải thông tin tờ khai sửa đổi.");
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

  const handleSubmit = async () => {
    const hasAnyAmendment =
      suaDoiDaiDien ||
      suaDoiTenChuBang ||
      suaDoiDiaChi ||
      suaNhan ||
      suaNhomSPDV ||
      suaQuyCheNhanHieu ||
      suaDoiNoiDungKhac;

    if (!hasAnyAmendment) {
      message.error("Vui lòng chọn ít nhất 1 nội dung sửa đổi văn bằng.");
      return;
    }

    const st = Number(trangThaiDuyet);
    const cleanSoDon = st === 2 ? null : (soDonSD?.trim() || null);
    const fmt = (d) => (d ? (typeof d === "string" ? d : dayjs(d).format("YYYY-MM-DD")) : null);

    const payload = {
      id: Number(id),
      idGCN_NH_Goc: record?.idGCN_NH_Goc || record?.gcnGoc?.id,
      soDonSD: cleanSoDon,
      soDon: cleanSoDon,
      ngayYeuCau: fmt(ngayYeuCau),
      lanSuaDoi: lanSuaDoi ? Number(lanSuaDoi) : 1,
      ngayGhiNhanSuaDoi: st === 1 ? fmt(ngayGhiNhanSuaDoi) : null,
      ngayChapThuan: st === 1 ? fmt(ngayGhiNhanSuaDoi) : null,
      soQuyetDinh: st === 0 ? null : (soQuyetDinh?.trim() || null),
      ngayQuyetDinh: st === 0 ? null : fmt(ngayQuyetDinh),
      duocGhiNhanSuaDoi: st === 1,
      trangThaiDuyet: st,
      ngayTuChoi: st === 2 ? fmt(ngayTuChoi || dayjs()) : null,
      lyDoTuChoi: st === 2 ? (lyDoTuChoi?.trim() || null) : null,
      moTaSuaDoi: moTaSuaDoi?.trim() || null,
      moTa: moTaSuaDoi?.trim() || null,
      suaDoiDaiDien,
      ndSuaDoiDaiDien: suaDoiDaiDien ? ndSuaDoiDaiDien : null,
      suaDoiTenChuBang,
      ndSuaDoiTenChuBang: suaDoiTenChuBang ? ndSuaDoiTenChuBang : null,
      suaDoiDiaChi,
      ndSuaDoiDiaChi: suaDoiDiaChi ? ndSuaDoiDiaChi : null,
      suaNhan,
      ndSuaNhan: suaNhan ? ndSuaNhan : null,
      suaNhomSPDV,
      ndSuaNhomSPDV: suaNhomSPDV ? ndSuaNhomSPDV : null,
      suaQuyCheNhanHieu,
      ndSuaQuyCheNhanHieu: suaQuyCheNhanHieu ? ndSuaQuyCheNhanHieu : null,
      suaDoiNoiDungKhac,
      ndSuaDoiNoiDungKhac: suaDoiNoiDungKhac ? ndSuaDoiNoiDungKhac : null,
      giayUyQuyenGoc,
      maUyQuyen,
      idGUQ,
      taiLieus: taiLieuList,
      taiLieuList,
      duLieuThayDoi: {
        ...(record?.duLieuThayDoi || {}),
        taiLieuSuaDoi: taiLieuList,
      },
    };

    if (isTraineeRestrictedHere()) {
      openTraineeRequestModal({
        actionType: "edit",
        moduleName: "DonSuaDoiGCN_NH_VN",
        targetId: Number(id),
        targetLabel: `Đơn sửa đổi GCN ${soDonSD || record?.gcnGoc?.soBang || id}`,
        requestPayload: payload,
      });
      return;
    }

    setSubmitting(true);
    try {
      await callAPI({
        method: "put",
        endpoint: "/application_sd_gcn_nh_vn/update",
        data: payload,
      });

      await showSuccess("Thành công!", "Cập nhật tờ khai sửa đổi giấy chứng nhận thành công!");
      navigate(`/gcn_sd_nh_vn_detail/${id}`);
    } catch (error) {
      console.error("Lỗi khi cập nhật đơn sửa đổi GCN:", error);
      showError("Thất bại!", "Đã xảy ra lỗi khi cập nhật tờ khai sửa đổi giấy chứng nhận.", error);
    } finally {
      setSubmitting(false);
    }
  };

  const gcn = record?.gcnGoc || record?.gcn || {};

  return (
    <div className="p-4 bg-gradient-to-br from-gray-50 to-gray-100 flex justify-center min-h-screen">
      <div className="bg-white p-6 md:p-8 rounded-xl shadow-lg w-full max-w-5xl">
        <div className="flex justify-between items-center mb-5 border-b pb-4">
          <h2 className="text-2xl font-bold text-gray-800 uppercase">
            📝 Cập nhật Đơn sửa đổi Giấy chứng nhận
          </h2>
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/2/21/Flag_of_Vietnam.svg"
            alt="Cờ Việt Nam"
            className="w-16 h-11 rounded shadow-sm object-cover"
          />
        </div>

        <Spin spinning={loading}>
          {origStatus === 1 && (
            <div className="mb-4 p-3 rounded-lg border border-emerald-300 bg-emerald-50 text-emerald-900 text-sm text-left">
              <b>✅ Tờ khai đã được Cục SHTT chấp thuận:</b> Các nội dung sửa đổi cốt lõi và trạng thái xét duyệt được khóa để bảo toàn văn bằng kế thừa. Bạn vẫn có thể cập nhật số quyết định, ghi chú hoặc bổ sung tài liệu.
            </div>
          )}

          {/* Tóm tắt GCN gốc */}
          <div className="bg-gray-50 p-5 rounded-lg border border-gray-200 mb-6 text-left">
            <h3 className="text-base font-semibold text-[#009999] uppercase mb-3 border-b pb-1.5">
              Thông tin Văn bằng bảo hộ gốc
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2 text-sm">
              <div>
                <span className="text-gray-500 font-medium">Số bằng gốc: </span>
                <span className="font-semibold text-gray-900">{record?.soBangGoc || gcn.soBang || "—"}</span>
              </div>
              <div>
                <span className="text-gray-500 font-medium">Số đơn gốc: </span>
                <span className="font-semibold text-gray-900">{gcn.soDon || "—"}</span>
              </div>
              <div>
                <span className="text-gray-500 font-medium">Mã hồ sơ: </span>
                <span className="font-semibold text-gray-900">{gcn.maHoSo || "—"}</span>
              </div>
              <div>
                <span className="text-gray-500 font-medium">Chủ bằng: </span>
                <span className="font-semibold text-gray-900">
                  {gcn.KhachHangCuoi?.tenKhachHang || gcn.tenKhachHang || "—"}
                </span>
              </div>
              <div>
                <span className="text-gray-500 font-medium">Đại diện SHCN: </span>
                <span className="font-semibold text-gray-900">
                  {gcn.DoiTac?.tenDoiTac || gcn.tenDoiTac || "—"}
                </span>
              </div>
              <div>
                <span className="text-gray-500 font-medium">Tên nhãn hiệu: </span>
                <span className="font-semibold text-gray-900">
                  {gcn.NhanHieu?.tenNhanHieu || gcn.tenNhanHieu || "—"}
                </span>
              </div>
            </div>
          </div>

          {/* Form sửa đổi */}
          <div className="bg-white p-6 rounded-lg border border-gray-200 mb-6">
            <FormSuaDoiBang
              lockCore={origStatus === 1}
              clearSoDonOnReject={true}
              soDonSD={soDonSD}
              setSoDonSD={setSoDonSD}
              lanSuaDoi={lanSuaDoi}
              setLanSuaDoi={setLanSuaDoi}
              ngayYeuCau={ngayYeuCau}
              setNgayYeuCau={setNgayYeuCau}
              ngayGhiNhanSuaDoi={ngayGhiNhanSuaDoi}
              setNgayGhiNhanSuaDoi={setNgayGhiNhanSuaDoi}
              soQuyetDinh={soQuyetDinh}
              setSoQuyetDinh={setSoQuyetDinh}
              ngayQuyetDinh={ngayQuyetDinh}
              setNgayQuyetDinh={setNgayQuyetDinh}
              duocGhiNhanSuaDoi={duocGhiNhanSuaDoi}
              setDuocGhiNhanSuaDoi={setDuocGhiNhanSuaDoi}
              trangThaiDuyet={trangThaiDuyet}
              setTrangThaiDuyet={setTrangThaiDuyet}
              ngayTuChoi={ngayTuChoi}
              setNgayTuChoi={setNgayTuChoi}
              lyDoTuChoi={lyDoTuChoi}
              setLyDoTuChoi={setLyDoTuChoi}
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
              suaQuyCheNhanHieu={suaQuyCheNhanHieu}
              setSuaQuyCheNhanHieu={setSuaQuyCheNhanHieu}
              ndSuaQuyCheNhanHieu={ndSuaQuyCheNhanHieu}
              setNdSuaQuyCheNhanHieu={setNdSuaQuyCheNhanHieu}
              suaDoiNoiDungKhac={suaDoiNoiDungKhac}
              setSuaDoiNoiDungKhac={setSuaDoiNoiDungKhac}
              ndSuaDoiNoiDungKhac={ndSuaDoiNoiDungKhac}
              setNdSuaDoiNoiDungKhac={setNdSuaDoiNoiDungKhac}
            />
          </div>

          {/* GUQ & Tài liệu */}
          <div className="bg-white p-6 rounded-lg border border-gray-200 mb-6 text-left">
            <h3 className="text-base font-semibold text-[#009999] uppercase mb-3 border-b pb-1.5">
              Giấy ủy quyền & Tài liệu đính kèm
            </h3>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="text-xs text-gray-500">Thêm nhanh tài liệu gợi ý:</span>
              {SUGGESTED_SD_DOCS.map((doc) => (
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
              isAddOnly={false}
              giayUyQuyenGoc={giayUyQuyenGoc}
              setGiayUyQuyenGoc={setGiayUyQuyenGoc}
              maUyQuyen={maUyQuyen}
              setMaUyQuyen={setMaUyQuyen}
              idGUQ={idGUQ}
              setIdGUQ={setIdGUQ}
              idKhachHang={gcn.idKhachHang}
            />
          </div>
        </Spin>

        <div className="flex flex-wrap justify-center gap-4 mt-6">
          <button
            type="button"
            onClick={() => navigate(`/gcn_sd_nh_vn_detail/${id}`)}
            className="bg-blue-500 hover:bg-blue-600 text-white font-medium px-5 py-2.5 rounded-lg shadow transition"
          >
            👁️ Xem chi tiết & Phản hồi Cục
          </button>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="bg-gray-400 hover:bg-gray-500 text-white font-medium px-5 py-2.5 rounded-lg shadow transition"
          >
            Quay lại
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={handleSubmit}
            className="bg-[#009999] hover:bg-[#007a7a] text-white font-medium px-6 py-2.5 rounded-lg shadow transition disabled:opacity-50"
          >
            {submitting ? "Đang lưu..." : "Lưu thay đổi"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default GCN_SD_NH_VNEdit;
