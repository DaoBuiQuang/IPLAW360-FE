import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { resolveFileUrl } from "../../utils/fileUrlHelper";
import dayjs from "dayjs";
import {
  getGcnCamStatusLabel,
  getAffidavitTypeLabel,
  getTrangThaiHieuLucKHLabel,
  getTrangThaiHieuLucKHBadgeClass,
  getAffidavitStatusLabel,
  getAffidavitStatusBadgeClass,
  getLyDoChamDutHuyBoKHLabel,
  calcAffidavitWindow,
  calcHanPhanDoiSauCapBang,
  calcRenewalWindowKH,
  calcGracePeriodKH,
  resolveAffidavitStatus,
} from "../../constants/gcnCamConstants";
import ECertPreviewModal_KH, { resolveECertFileUrl } from "./ECertPreviewModal_KH";

function GCN_NH_CAM_Info({ data }) {
  const navigate = useNavigate();
  const [eCertOpen, setECertOpen] = useState(false);

  if (!data) return <div>Không có dữ liệu</div>;

  const renderRow = (label, value) => (
    <div className="flex mb-3">
      <span className="w-60 shrink-0 font-semibold text-gray-700 text-left">{label}:</span>
      <span className="text-gray-900 text-left break-words">{value || "—"}</span>
    </div>
  );

  const renewalWin = calcRenewalWindowKH({
    ngayNopDon: data.ngayNopDon,
    ngayHetHanBang: data.ngayHetHanBang,
  });
  const displayNgayHetHan = renewalWin.ngayHetHanBang;
  const displayNgayMoGiaHan = data.ngayMoGiaHan || data.hanGiaHan || renewalWin.ngayMoGiaHan;
  const graceWin = calcGracePeriodKH(displayNgayHetHan);
  const displayHanAnHan = data.hanAnHanGiaHan || graceWin.hanAnHanGiaHan;

  const affWin = calcAffidavitWindow({
    ngayCapBang: data.ngayCapBang,
    ngayGiaHanGanNhat: data.ngayGiaHanGanNhat,
  });
  const displayMoTuyenThe = data.ngayMoNopTuyenThe || affWin.ngayMoNopTuyenThe;
  const displayChotTuyenThe = data.hanChotNopTuyenThe || data.hanNopTuyenThe || affWin.hanChotNopTuyenThe;
  const affStatusCode = resolveAffidavitStatus({
    ngayMoNopTuyenThe: displayMoTuyenThe,
    hanChotNopTuyenThe: displayChotTuyenThe,
    ngayNop: data.ngayNopYCTuyenThe,
    ngayGhiNhan: data.ngayGhiNhanTuyenThe,
    tinhTrangAffidavit: data.tinhTrangAffidavit,
  });

  const displayHanPhanDoi = data.hanPhanDoi || calcHanPhanDoiSauCapBang(data.ngayCongBo);
  const daysLeftPhanDoi = displayHanPhanDoi
    ? dayjs(displayHanPhanDoi).diff(dayjs().startOf("day"), "day")
    : null;

  const loaiBangText =
    Number(data.loaiBang) === 2
      ? "Đã sửa đổi"
      : Number(data.loaiBang) === 3 || Number(data.loaiBang) === 4
      ? "Đã chuyển nhượng"
      : "Bằng gốc";

  const eCertSrc = resolveECertFileUrl(
    data.fileVanBangDienTu || data.anhBang || data.linkScan
  );

  const hasPubInfo = Boolean(data.ngayCongBo || data.hanPhanDoi || data.soCongBao);

  const priorityInfoText = (() => {
    if (!data.thongTinQuyenUuTien) return null;
    if (typeof data.thongTinQuyenUuTien === "string") return data.thongTinQuyenUuTien;
    const p = data.thongTinQuyenUuTien;
    return [p.soDonUuTien, p.ngayUuTien, p.maQuocGiaUuTien].filter(Boolean).join(" | ");
  })();

  return (
    <div>
      {/* Hình ảnh mẫu nhãn & Văn bằng điện tử */}
      <div className="flex flex-col md:flex-row justify-center items-center gap-8 mb-8">
        {data.linkAnh && (
          <div className="text-center">
            <p className="font-semibold text-gray-700 mb-2">Mẫu nhãn hiệu</p>
            <img
              src={resolveFileUrl(data.linkAnh)}
              alt="Logo nhãn hiệu"
              className="max-h-56 rounded-lg border shadow-md"
            />
          </div>
        )}

        {(eCertSrc || data.laVanBangDienTu || data.soBang) && (
          <div className="text-center flex flex-col items-center p-4 rounded-xl border border-teal-200 bg-teal-50/40">
            <p className="font-semibold text-gray-800 mb-2">
              {Boolean(data.laVanBangDienTu)
                ? "📜 Văn bằng điện tử"
                : "📄 Văn bằng giấy"}
            </p>
            {(data.anhBang || data.linkScan) && (
              <img
                src={resolveFileUrl(data.anhBang || data.linkScan)}
                alt="Ảnh bằng GCN"
                onClick={() => setECertOpen(true)}
                className="max-h-48 rounded-lg border shadow-md cursor-pointer hover:opacity-90 transition mb-2"
              />
            )}
            {(Boolean(data.laVanBangDienTu) || data.maXacThucDienTu || data.thongTinChuKySo) && (
              <div className="text-xs text-gray-700 space-y-1 mb-2">
                <div>
                  <b>Mã xác thực điện tử:</b> {data.maXacThucDienTu || "—"}
                </div>
                <div>
                  <b>Chữ ký số:</b> {data.thongTinChuKySo || "—"}
                </div>
              </div>
            )}
            {eCertSrc ? (
              <button
                type="button"
                onClick={() => setECertOpen(true)}
                className="px-4 py-1.5 rounded-lg bg-[#009999] hover:bg-[#007a7a] text-white text-xs font-semibold shadow-sm"
              >
                {Boolean(data.laVanBangDienTu)
                  ? "🔍 Mở xem văn bằng điện tử"
                  : "🔍 Mở xem bản scan văn bằng"}
              </button>
            ) : (
              <span className="text-xs italic text-gray-500">Chưa tải lên tệp văn bằng</span>
            )}
            <ECertPreviewModal_KH
              open={eCertOpen}
              onClose={() => setECertOpen(false)}
              title={`${Boolean(data.laVanBangDienTu) ? "Văn bằng điện tử" : "Văn bằng giấy"} Campuchia - ${data.soBang || ""}`}
              fileSrc={data.fileVanBangDienTu || data.anhBang || data.linkScan}
              rawFileName={data.fileVanBangDienTu || ""}
              fileName={`GCN_KH_${data.soBang || data.id}`}
              laVanBangDienTu={Boolean(data.laVanBangDienTu)}
              maXacThucDienTu={data.maXacThucDienTu}
              thongTinChuKySo={data.thongTinChuKySo}
            />
          </div>
        )}
      </div>

      {/* Thông tin định danh & nội dung bảo hộ */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2">
        {renderRow("Số văn bằng (Số ĐK)", data.soBang)}
        <div className="flex mb-3 items-center">
          <span className="w-60 shrink-0 font-semibold text-gray-700 text-left">Loại bằng:</span>
          <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-blue-50 text-blue-700 border border-blue-200">
            {loaiBangText}
          </span>
        </div>

        {(data.idGCN_NH_Goc || data.soBangGoc) && (
          <div className="flex mb-3">
            <span className="w-60 shrink-0 font-semibold text-gray-700 text-left">Số bằng gốc:</span>
            <span
              className="text-indigo-600 font-semibold cursor-pointer hover:underline"
              onClick={() => {
                if (data.idGCN_NH_Goc) {
                  navigate(`/gcn_nh_camdetail/${data.idGCN_NH_Goc}`);
                  window.location.reload();
                }
              }}
            >
              {data.soBangGoc || `#${data.idGCN_NH_Goc}`}
            </span>
          </div>
        )}

        {renderRow("Số đơn gốc", data.soDon)}
        {renderRow("Mã hồ sơ", data.maHoSo)}
        {renderRow("Chủ sở hữu hiện tại", data.tenKhachHang)}
        {renderRow("Địa chỉ chủ sở hữu", data.diaChiKhachHang)}
        {renderRow("Đại diện SHTT tại KH", data.daiDienSHTT || data.tenDoiTac)}
        {data.diaChiGiaoDichDaiDienKH &&
          renderRow("Địa chỉ giao dịch tại KH", data.diaChiGiaoDichDaiDienKH)}
        {renderRow("Tên nhãn hiệu", data.tenNhanHieu)}
        {renderRow("Nhóm SP/DV được cấp", data.dsNhomSPDV)}
        {renderRow("Chi tiết nhóm SP/DV", data.chiTietNhomSPDV)}
        {renderRow("Màu sắc bảo hộ", data.mauSacNH)}
        {renderRow("Loại trừ phạm vi bảo hộ", data.tuyenBoLoaiTruBaoHo)}
        {priorityInfoText && renderRow("Thông tin quyền ưu tiên", priorityInfoText)}
        {renderRow("Ngày nộp đơn", data.ngayNopDon)}
        {renderRow("Ngày cấp bằng (Ngày ĐK)", data.ngayCapBang)}
        {renderRow(
          "Trạng thái hiệu lực (KH)",
          <span
            className={`px-2 py-0.5 text-xs font-semibold rounded-full border ${getTrangThaiHieuLucKHBadgeClass(
              data.trangThaiHieuLucKH
            )}`}
          >
            {getTrangThaiHieuLucKHLabel(data.trangThaiHieuLucKH)}
          </span>
        )}
        {data.lyDoChamDutHuyBo &&
          renderRow(
            "Lý do chấm dứt / hủy bỏ",
            <span className="text-rose-700 font-medium">
              {getLyDoChamDutHuyBoKHLabel(data.lyDoChamDutHuyBo)}
              {data.ngayChamDutHuyBo ? ` (${data.ngayChamDutHuyBo})` : ""}
            </span>
          )}
        {renderRow("Trạng thái xử lý nội bộ", getGcnCamStatusLabel(data.trangThaiBang))}
        {renderRow(
          "Người phụ trách",
          data.tenNguoiTiepNhan || data.nguoiTiepNhan?.hoTen || data.maNguoiTiepNhan
        )}
        {renderRow("Ghi chú", data.ghiChu)}
      </div>

      {/* Chu kỳ Affidavit & Gia hạn (+ Công bố & Phản đối nếu có) */}
      <div className={`mt-6 grid grid-cols-1 ${hasPubInfo ? "md:grid-cols-3" : "md:grid-cols-2"} gap-4 text-left`}>
        {hasPubInfo && (
          <div className="p-4 rounded-lg border border-amber-200 bg-amber-50/50 space-y-1.5 text-sm">
            <div className="font-semibold text-amber-900 border-b border-amber-200 pb-1">
              📢 Công bố & Phản đối
            </div>
            <div>
              <b>Ngày công bố:</b> {data.ngayCongBo || "—"}
            </div>
            <div>
              <b>Số công báo:</b> {data.soCongBao || "—"}
            </div>
            <div>
              <b>Hạn phản đối:</b>{" "}
              <span className="font-semibold">{displayHanPhanDoi || "—"}</span>
              {daysLeftPhanDoi !== null && (
                <span
                  className={`ml-1 text-xs ${
                    daysLeftPhanDoi >= 0 ? "text-amber-700" : "text-emerald-700"
                  }`}
                >
                  {daysLeftPhanDoi >= 0
                    ? `(Còn ${daysLeftPhanDoi} ngày)`
                    : "(Đã qua 90 ngày)"}
                </span>
              )}
            </div>
          </div>
        )}

        <div className="p-4 rounded-lg border border-teal-200 bg-teal-50/50 space-y-1.5 text-sm">
          <div className="font-semibold text-[#007a7a] border-b border-teal-200 pb-1 flex items-center justify-between gap-2">
            <span>📝 Bản tuyên thệ</span>
            <span
              className={`px-2 py-0.5 text-[11px] font-semibold rounded-full border ${getAffidavitStatusBadgeClass(
                affStatusCode
              )}`}
            >
              {getAffidavitStatusLabel(affStatusCode)}
            </span>
          </div>
          <div>
            <b>Chu kỳ hiện tại:</b> Chu kỳ #{data.chuKyHienTai ?? 0}
          </div>
          <div>
            <b>Mở cửa sổ nộp:</b> {displayMoTuyenThe || "—"}
          </div>
          <div>
            <b>Hạn chót nộp:</b>{" "}
            <span className="font-semibold text-red-700">{displayChotTuyenThe || "—"}</span>
          </div>
          <div>
            <b>Loại / Ngày ghi nhận:</b>{" "}
            {getAffidavitTypeLabel(data.loaiTuyenThe) || "—"}
            {data.ngayGhiNhanTuyenThe ? ` (${data.ngayGhiNhanTuyenThe})` : ""}
          </div>
        </div>

        <div className="p-4 rounded-lg border border-blue-200 bg-blue-50/50 space-y-1.5 text-sm">
          <div className="font-semibold text-blue-900 border-b border-blue-200 pb-1">
            🔄 Gia hạn & Ân hạn
          </div>
          <div>
            <b>Ngày hết hạn hiệu lực:</b>{" "}
            <span className="font-semibold">{displayNgayHetHan || "—"}</span>
          </div>
          <div>
            <b>Mở gia hạn đúng hạn:</b> {displayNgayMoGiaHan || "—"}
          </div>
          <div>
            <b>Hạn ân hạn muộn:</b>{" "}
            <span className="text-orange-700 font-medium">{displayHanAnHan || "—"}</span>
          </div>
          <div>
            <b>Ngày gia hạn gần nhất:</b> {data.ngayGiaHanGanNhat || "—"}
          </div>
        </div>
      </div>
    </div>
  );
}

export default GCN_NH_CAM_Info;
