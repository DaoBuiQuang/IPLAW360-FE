import React, { useEffect } from "react";
import dayjs from "dayjs";
import { DatePicker, Radio } from "antd";
import "dayjs/locale/vi";
import {
  calcAffidavitWindow,
  calcGracePeriodKH,
  calcRenewalWindowKH,
  isInGracePeriod,
  resolveAffidavitStatus,
} from "../../constants/gcnCamConstants";

const FormGiaHan_KH = ({
  gcnData,
  soDon,
  setSoDon,
  lanGiaHan,
  setLanGiaHan,
  ngayNopYCGiaHan,
  setNgayNopYCGiaHan,
  ngayHetHanCu,
  setNgayHetHanCu,
  ngayHetHanMoi,
  setNgayHetHanMoi,
  laGiaHanMuon,
  setLaGiaHanMuon,
  coPhuPhiGiaHanMuon,
  setCoPhuPhiGiaHanMuon,
  nopBuAffidavitKemTheo,
  setNopBuAffidavitKemTheo,
  soAffidavitBu,
  setSoAffidavitBu,
  loaiTuyenTheBu,
  setLoaiTuyenTheBu,
  ngayNopAffidavitBu,
  setNgayNopAffidavitBu,
  trangThaiDuyet,
  setTrangThaiDuyet,
  soQuyetDinh,
  setSoQuyetDinh,
  ngayQuyetDinhGiaHan,
  setNgayQuyetDinhGiaHan,
  ngayDangBa,
  setNgayDangBa,
  ghiChu,
  setGhiChu,
}) => {
  const effectiveHetHanCu =
    ngayHetHanCu ||
    calcRenewalWindowKH({
      ngayNopDon: gcnData?.ngayNopDon,
      ngayHetHanBang: gcnData?.ngayHetHanBang,
    }).ngayHetHanBang;

  const graceWin = calcGracePeriodKH(effectiveHetHanCu);
  const graceCheck = isInGracePeriod(ngayNopYCGiaHan, effectiveHetHanCu);

  const affStatus = gcnData
    ? resolveAffidavitStatus({
        ngayMoNopTuyenThe: gcnData.ngayMoNopTuyenThe,
        hanChotNopTuyenThe: gcnData.hanChotNopTuyenThe || gcnData.hanNopTuyenThe,
        ngayNop: gcnData.ngayNopYCTuyenThe,
        ngayGhiNhan: gcnData.ngayGhiNhanTuyenThe,
        tinhTrangAffidavit: gcnData.tinhTrangAffidavit,
      })
    : "CHUA_DEN_HAN";
  const isAffidavitConfirmed = affStatus === "DA_GHI_NHAN";

  useEffect(() => {
    if (!ngayHetHanCu && effectiveHetHanCu) {
      setNgayHetHanCu?.(effectiveHetHanCu);
    }
    if (!ngayHetHanMoi && effectiveHetHanCu) {
      const nextWin = calcRenewalWindowKH({ ngayHetHanBang: effectiveHetHanCu });
      setNgayHetHanMoi?.(nextWin.ngayHetHanMoi);
    }
  }, [effectiveHetHanCu, ngayHetHanCu, ngayHetHanMoi, setNgayHetHanCu, setNgayHetHanMoi]);

  useEffect(() => {
    if (ngayNopYCGiaHan && effectiveHetHanCu) {
      setLaGiaHanMuon?.(graceCheck.inGrace);
      setCoPhuPhiGiaHanMuon?.(graceCheck.inGrace);
    }
  }, [ngayNopYCGiaHan, effectiveHetHanCu, graceCheck.inGrace, setLaGiaHanMuon, setCoPhuPhiGiaHanMuon]);

  const nextCycleAffPreview = calcAffidavitWindow({
    ngayCapBang: ngayQuyetDinhGiaHan || effectiveHetHanCu,
  });

  return (
    <div className="flex-1 space-y-4">
      {/* Banner kiểm tra Affidavit bắt buộc trước khi gia hạn */}
      {gcnData && !isAffidavitConfirmed && (
        <div className="p-4 rounded-lg border border-red-300 bg-red-50 text-red-900 text-left space-y-2">
          <div className="font-semibold text-sm">
            🚨 Cảnh báo bắt buộc: Văn bằng chưa có xác nhận ghi nhận Bản tuyên thệ sử dụng / không sử dụng (Affidavit) cho chu kỳ hiện tại!
          </div>
          <p className="text-xs">
            Theo quy định Campuchia, phải nộp/ghi nhận Affidavit (năm thứ 5–6) trước khi được gia hạn hiệu lực. Hệ thống chỉ cho phép tiếp tục nếu đánh dấu nộp bù Affidavit kèm theo hồ sơ gia hạn.
          </p>
          <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(nopBuAffidavitKemTheo)}
              onChange={(e) => setNopBuAffidavitKemTheo?.(e.target.checked)}
              className="h-4 w-4 accent-red-600"
            />
            Nộp bù Bản tuyên thệ sử dụng / không sử dụng (Affidavit) kèm theo đơn gia hạn này
          </label>

          {nopBuAffidavitKemTheo && typeof setSoAffidavitBu === "function" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 bg-white p-3 rounded border border-red-200">
              <div>
                <label className="block text-xs font-medium text-gray-700">Số Affidavit nộp bù</label>
                <input
                  type="text"
                  value={soAffidavitBu || ""}
                  onChange={(e) => setSoAffidavitBu(e.target.value)}
                  placeholder="Nhập số Affidavit"
                  className="w-full p-2 mt-1 border rounded h-9 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700">Loại tuyên thệ</label>
                <select
                  value={loaiTuyenTheBu || "SU_DUNG"}
                  onChange={(e) => setLoaiTuyenTheBu?.(e.target.value)}
                  className="w-full p-2 mt-1 border rounded h-9 text-xs bg-white"
                >
                  <option value="SU_DUNG">Tuyên thệ sử dụng</option>
                  <option value="KHONG_SU_DUNG">Tuyên thệ không sử dụng</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700">Ngày nộp Affidavit bù</label>
                <DatePicker
                  value={ngayNopAffidavitBu ? dayjs(ngayNopAffidavitBu) : null}
                  onChange={(d) =>
                    setNgayNopAffidavitBu?.(d && d.isValid() ? d.format("YYYY-MM-DD") : null)
                  }
                  format="DD/MM/YYYY"
                  className="mt-1 w-full"
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Cảnh báo gia hạn muộn / quá ân hạn */}
      {graceCheck.expiredBeyondGrace && (
        <div className="p-3 rounded-lg border border-red-400 bg-red-100 text-red-900 text-xs font-semibold text-left">
          ⛔ Ngày nộp yêu cầu gia hạn đã vượt quá thời gian ân hạn 6 tháng (Hạn chót ân hạn: {graceWin.hanAnHanGiaHan ? dayjs(graceWin.hanAnHanGiaHan).format("DD/MM/YYYY") : "—"}). Văn bằng đã hết hiệu lực không thể gia hạn!
        </div>
      )}

      {(laGiaHanMuon || graceCheck.inGrace) && !graceCheck.expiredBeyondGrace && (
        <div className="p-3 rounded-lg border border-amber-300 bg-amber-50 text-amber-900 text-xs font-semibold text-left">
          ⚠️ Gia hạn muộn (trong thời gian ân hạn 6 tháng đến {graceWin.hanAnHanGiaHan ? dayjs(graceWin.hanAnHanGiaHan).format("DD/MM/YYYY") : "—"}): Hệ thống tự động đánh dấu phát sinh phụ phí gia hạn muộn!
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-gray-700 text-left">Số đơn gia hạn</label>
          <input
            type="text"
            value={soDon || ""}
            placeholder="Nhập số đơn gia hạn"
            onChange={(e) => setSoDon(e.target.value)}
            className="w-full p-2 mt-1 border rounded-lg text-input h-10"
          />
        </div>

        <div>
          <label className="block text-gray-700 text-left">Lần gia hạn</label>
          <input
            type="number"
            min={1}
            value={lanGiaHan || 1}
            onChange={(e) => setLanGiaHan?.(Number(e.target.value) || 1)}
            className="w-full p-2 mt-1 border rounded-lg text-input h-10"
          />
        </div>

        <div>
          <label className="block text-gray-700 text-left">Ngày nộp yêu cầu gia hạn</label>
          <DatePicker
            value={ngayNopYCGiaHan ? dayjs(ngayNopYCGiaHan) : null}
            onChange={(date) =>
              setNgayNopYCGiaHan(date && date.isValid() ? date.format("YYYY-MM-DD") : null)
            }
            format="DD/MM/YYYY"
            placeholder="Chọn ngày nộp YC gia hạn"
            className="mt-1 w-full"
          />
        </div>

        <div className="flex items-center gap-4 pt-6">
          <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(laGiaHanMuon)}
              onChange={(e) => {
                setLaGiaHanMuon?.(e.target.checked);
                setCoPhuPhiGiaHanMuon?.(e.target.checked);
              }}
              className="h-4 w-4 accent-amber-600"
            />
            Gia hạn muộn (trong ân hạn 6 tháng)
          </label>
          <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(coPhuPhiGiaHanMuon)}
              onChange={(e) => setCoPhuPhiGiaHanMuon?.(e.target.checked)}
              className="h-4 w-4 accent-amber-600"
            />
            Phát sinh phụ phí gia hạn muộn
          </label>
        </div>

        <div>
          <label className="block text-gray-700 text-left">Ngày hết hạn chu kỳ cũ</label>
          <DatePicker
            value={ngayHetHanCu ? dayjs(ngayHetHanCu) : null}
            onChange={(date) => {
              const val = date && date.isValid() ? date.format("YYYY-MM-DD") : null;
              setNgayHetHanCu?.(val);
              if (val) {
                setNgayHetHanMoi?.(dayjs(val).add(10, "year").format("YYYY-MM-DD"));
              }
            }}
            format="DD/MM/YYYY"
            className="mt-1 w-full"
          />
        </div>

        <div>
          <label className="block text-gray-700 text-left">
            Ngày hết hạn mới (+10 năm từ Ngày hết hạn cũ)
          </label>
          <DatePicker
            value={ngayHetHanMoi ? dayjs(ngayHetHanMoi) : null}
            onChange={(date) =>
              setNgayHetHanMoi?.(date && date.isValid() ? date.format("YYYY-MM-DD") : null)
            }
            format="DD/MM/YYYY"
            className="mt-1 w-full"
          />
        </div>

        <div className="md:col-span-2 p-3 rounded-lg border border-blue-200 bg-blue-50/40 space-y-3">
          <label className="block font-semibold text-gray-800 text-left text-sm">
            Kết quả xét duyệt gia hạn của Cục Quyền SHTT Campuchia
          </label>
          <Radio.Group
            value={Number(trangThaiDuyet ?? 0)}
            onChange={(e) => setTrangThaiDuyet?.(Number(e.target.value))}
            className="flex flex-wrap gap-4"
          >
            <Radio value={0}>⏳ Đang xử lý</Radio>
            <Radio value={1}>✅ Chấp thuận gia hạn</Radio>
            <Radio value={2}>❌ Từ chối</Radio>
          </Radio.Group>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
            <div>
              <label className="block text-gray-700 text-left text-xs">Số quyết định gia hạn</label>
              <input
                type="text"
                value={soQuyetDinh || ""}
                onChange={(e) => setSoQuyetDinh?.(e.target.value)}
                placeholder="Nhập số QĐ"
                className="w-full p-2 mt-1 border rounded h-9 bg-white"
              />
            </div>

            <div>
              <label className="block text-gray-700 text-left text-xs">
                Ngày quyết định / Ngày gia hạn
              </label>
              <DatePicker
                value={ngayQuyetDinhGiaHan ? dayjs(ngayQuyetDinhGiaHan) : null}
                onChange={(date) =>
                  setNgayQuyetDinhGiaHan(
                    date && date.isValid() ? date.format("YYYY-MM-DD") : null
                  )
                }
                format="DD/MM/YYYY"
                className="mt-1 w-full"
              />
            </div>

            <div>
              <label className="block text-gray-700 text-left text-xs">Ngày đăng bạ</label>
              <DatePicker
                value={ngayDangBa ? dayjs(ngayDangBa) : null}
                onChange={(date) =>
                  setNgayDangBa(date && date.isValid() ? date.format("YYYY-MM-DD") : null)
                }
                format="DD/MM/YYYY"
                className="mt-1 w-full"
              />
            </div>
          </div>

          {Number(trangThaiDuyet) === 1 && nextCycleAffPreview.ngayMoNopTuyenThe && (
            <div className="text-xs text-teal-800 bg-teal-50 p-2 rounded border border-teal-200 text-left">
              🔁 Khi lưu chấp thuận gia hạn, chu kỳ Affidavit mới sẽ tự kích hoạt:{" "}
              <b>
                {dayjs(nextCycleAffPreview.ngayMoNopTuyenThe).format("DD/MM/YYYY")} →{" "}
                {dayjs(nextCycleAffPreview.hanChotNopTuyenThe).format("DD/MM/YYYY")}
              </b>
            </div>
          )}
        </div>

        <div className="md:col-span-2">
          <label className="block text-gray-700 text-left">Ghi chú</label>
          <textarea
            rows={3}
            value={ghiChu || ""}
            onChange={(e) => setGhiChu?.(e.target.value)}
            placeholder="Nhập ghi chú đơn gia hạn..."
            className="w-full p-2 mt-1 border rounded-lg text-input"
          />
        </div>
      </div>
    </div>
  );
};

export default FormGiaHan_KH;
