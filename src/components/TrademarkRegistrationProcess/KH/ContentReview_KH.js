import React, { useState, useEffect } from "react";
import dayjs from "dayjs";
import { DatePicker, Select as AntSelect } from "antd";
import "dayjs/locale/vi";
import {
  LOAI_THONG_BAO_TU_CHOI_KH_OPTIONS,
  LY_DO_TU_CHOI_KH_OPTIONS,
  calcHanTraLoiTuChoiKH,
  calcHanGiaHanTuChoiKH,
} from "../../../constants/gcnCamConstants";

const ContentReview_KH = ({
  ngayKQThamDinhND_DuKien,
  setNgayKQThamDinhND_DuKien,
  ngayKQThamDinhND,
  setNgayKQThamDinhND,
  lichSuThamDinhND = [],
  setLichSuThamDinhND,
  setBuocXuLy,
  isViewOnly = false,
}) => {
  const [daDat, setDaDat] = useState(false);
  const [showLichSu, setShowLichSu] = useState(true);

  useEffect(() => {
    if (ngayKQThamDinhND) return;
    if (!Array.isArray(lichSuThamDinhND) || lichSuThamDinhND.length === 0) return;

    const latest = lichSuThamDinhND[lichSuThamDinhND.length - 1];
    if (!latest) return;

    if (latest.ngayNhanThongBaoTuChoiTD && !latest.ngayTraLoiThongBaoTuChoi) {
      setBuocXuLy?.(
        `Chờ trả lời thông báo từ chối tạm thời lần ${latest.lanThamDinh || lichSuThamDinhND.length}`
      );
    } else if (latest.ngayNhanThongBaoTuChoiTD && latest.ngayTraLoiThongBaoTuChoi) {
      setBuocXuLy?.(
        `Đã phản hồi từ chối lần ${latest.lanThamDinh || lichSuThamDinhND.length} – Chờ kết quả thẩm định lại`
      );
    }
  }, [lichSuThamDinhND, ngayKQThamDinhND, setBuocXuLy]);

  const handleFailure = () => {
    const today = dayjs().format("YYYY-MM-DD");
    const hanTraLoi = calcHanTraLoiTuChoiKH(today, "NOI_DUNG_60_NGAY");

    setLichSuThamDinhND((prev) => [
      ...(prev || []),
      {
        loaiThamDinh: "NoiDung",
        loaiThongBao: "NOI_DUNG_60_NGAY",
        lyDoTuChoi: "THIEU_KHA_NANG_PHAN_BIET",
        noiDungTuChoi: "",
        lanThamDinh: (prev?.length || 0) + 1,
        ngayNhanThongBaoTuChoiTD: today,
        hanTraLoi,
        giaHan: false,
        soNgayGiaHan: 60,
        giaHanList: [],
        ghiChu: "",
      },
    ]);
  };

  const handleDat = () => {
    const today = dayjs().format("YYYY-MM-DD");
    setNgayKQThamDinhND(today);
    setDaDat(true);
    setBuocXuLy?.("Thẩm định đạt – Chuyển sang cấp văn bằng điện tử");
  };

  const updateRefusal = (index, field, value) => {
    const updated = [...lichSuThamDinhND];
    updated[index] = { ...updated[index], [field]: value };

    if (field === "ngayNhanThongBaoTuChoiTD" || field === "loaiThongBao") {
      const ngayTB =
        field === "ngayNhanThongBaoTuChoiTD"
          ? value
          : updated[index].ngayNhanThongBaoTuChoiTD;
      const loaiTB =
        field === "loaiThongBao"
          ? value
          : updated[index].loaiThongBao || "NOI_DUNG_60_NGAY";
      updated[index].hanTraLoi = calcHanTraLoiTuChoiKH(ngayTB, loaiTB);
    }

    setLichSuThamDinhND(updated);
  };

  const deleteRefusal = (index) => {
    const updated = lichSuThamDinhND.filter((_, i) => i !== index);
    setLichSuThamDinhND(updated);
    if (updated.length === 0) setDaDat(false);
  };

  /** Campuchia: mỗi thông báo từ chối chỉ được gia hạn tối đa 01 lần */
  const addGiaHan = (refusalIndex) => {
    setLichSuThamDinhND((prev) => {
      const updated = [...prev];
      const target = { ...updated[refusalIndex] };
      const list = Array.isArray(target.giaHanList) ? [...target.giaHanList] : [];
      if (list.length >= 1) {
        return prev;
      }
      const soNgay = Number(target.soNgayGiaHan) > 0 ? Number(target.soNgayGiaHan) : 60;
      const baseHan = target.hanTraLoi;
      list.push({
        lanGiaHan: 1,
        ngayYeuCauGiaHan: dayjs().format("YYYY-MM-DD"),
        ngayCapGiaHan: null,
        soNgayGiaHan: soNgay,
        hanTraLoiGiaHan: calcHanGiaHanTuChoiKH(baseHan, soNgay),
      });
      target.giaHan = true;
      target.giaHanList = list;
      target.hanTraLoiGiaHan = list[0].hanTraLoiGiaHan;
      updated[refusalIndex] = target;
      return updated;
    });
  };

  const updateGiaHan = (refusalIndex, giaHanIndex, field, value) => {
    setLichSuThamDinhND((prev) => {
      const updated = [...prev];
      const target = { ...updated[refusalIndex] };
      const list = [...(target.giaHanList || [])];
      const gh = { ...list[giaHanIndex], [field]: value };

      if (field === "soNgayGiaHan" || field === "ngayYeuCauGiaHan") {
        const days =
          field === "soNgayGiaHan"
            ? Number(value) || 60
            : Number(gh.soNgayGiaHan) || 60;
        const newHan = calcHanGiaHanTuChoiKH(target.hanTraLoi, days);
        gh.hanTraLoiGiaHan = newHan;
        target.hanTraLoiGiaHan = newHan;
        target.soNgayGiaHan = days;
      }
      if (field === "hanTraLoiGiaHan") {
        target.hanTraLoiGiaHan = value;
      }
      list[giaHanIndex] = gh;
      target.giaHanList = list;
      updated[refusalIndex] = target;
      return updated;
    });
  };

  return (
    <div className="flex-1 mt-4 p-4 rounded-lg border border-gray-200 bg-gray-50/60">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <h3 className="text-lg font-semibold text-[#009999]">
          📌 Thẩm định (Hình thức & Nội dung) – Thông báo từ chối tạm thời (Campuchia)
        </h3>
        {lichSuThamDinhND.length > 0 && (
          <button
            type="button"
            onClick={() => setShowLichSu(!showLichSu)}
            className="text-blue-600 underline text-sm"
          >
            {showLichSu ? "Ẩn lịch sử từ chối" : "Hiển thị lịch sử từ chối"}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-gray-700 text-left text-sm font-medium">
            Ngày kết quả thẩm định dự kiến (Thông thường 9–12 tháng)
          </label>
          <DatePicker
            value={ngayKQThamDinhND_DuKien ? dayjs(ngayKQThamDinhND_DuKien) : null}
            onChange={(date) =>
              setNgayKQThamDinhND_DuKien(
                dayjs.isDayjs(date) && date.isValid() ? date.format("YYYY-MM-DD") : null
              )
            }
            format="DD/MM/YYYY"
            disabled={isViewOnly}
            className="mt-1 w-full"
          />
        </div>

        {(daDat || ngayKQThamDinhND || isViewOnly) && (
          <div>
            <label className="block text-gray-700 text-left text-sm font-medium">
              Ngày chấp thuận / Kết quả thẩm định đạt
            </label>
            <DatePicker
              value={ngayKQThamDinhND ? dayjs(ngayKQThamDinhND) : null}
              onChange={(date) =>
                setNgayKQThamDinhND(
                  dayjs.isDayjs(date) && date.isValid() ? date.format("YYYY-MM-DD") : null
                )
              }
              format="DD/MM/YYYY"
              placeholder="Chọn ngày có KQ thẩm định"
              disabled={isViewOnly}
              className="mt-1 w-full"
            />
          </div>
        )}
      </div>

      {lichSuThamDinhND.length === 0 && !isViewOnly && (
        <div className="mt-4 flex space-x-2">
          <button
            type="button"
            onClick={handleDat}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-1.5 rounded text-sm font-medium"
          >
            ✅ Chấp thuận (Đạt thẩm định)
          </button>
          <button
            type="button"
            onClick={handleFailure}
            className="bg-rose-600 hover:bg-rose-700 text-white px-4 py-1.5 rounded text-sm font-medium"
          >
            ⚠️ Ghi nhận Thông báo từ chối tạm thời / Yêu cầu sửa đổi
          </button>
        </div>
      )}

      {lichSuThamDinhND.length > 0 && showLichSu && (
        <div className="mt-4 space-y-3">
          {lichSuThamDinhND.map((refusal, index) => {
            const giaHanList = Array.isArray(refusal.giaHanList) ? refusal.giaHanList : [];
            const effectiveDeadline =
              giaHanList[0]?.hanTraLoiGiaHan ||
              refusal.hanTraLoiGiaHan ||
              refusal.hanTraLoi;
            const isOverdue =
              effectiveDeadline &&
              !refusal.ngayTraLoiThongBaoTuChoi &&
              dayjs().startOf("day").isAfter(dayjs(effectiveDeadline), "day");

            return (
              <div
                key={index}
                className="p-3 rounded-lg border border-gray-300 bg-white text-sm space-y-3"
              >
                <div className="flex justify-between items-center border-b pb-1.5">
                  <span className="font-semibold text-gray-800">
                    Thông báo từ chối tạm thời / Yêu cầu sửa đổi #{index + 1}
                  </span>
                  {!isViewOnly && (
                    <button
                      type="button"
                      onClick={() => deleteRefusal(index)}
                      className="text-red-500 hover:text-red-700 text-xs"
                    >
                      🗑 Xóa
                    </button>
                  )}
                </div>

                {isOverdue && (
                  <div className="p-2 rounded border border-red-300 bg-red-50 text-red-800 text-xs font-medium text-left">
                    🚨 Đã quá hạn phản hồi ({dayjs(effectiveDeadline).format("DD/MM/YYYY")}) mà chưa có ngày trả lời — Theo quy định Campuchia đơn sẽ chuyển trạng thái <b>Hết hiệu lực / Từ bỏ đơn</b> (không hoàn phí).
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs text-gray-600 text-left mb-1">
                      Loại thông báo (60 ngày / 45 ngày)
                    </label>
                    <AntSelect
                      value={refusal.loaiThongBao || "NOI_DUNG_60_NGAY"}
                      onChange={(val) => updateRefusal(index, "loaiThongBao", val)}
                      options={LOAI_THONG_BAO_TU_CHOI_KH_OPTIONS}
                      disabled={isViewOnly}
                      className="w-full text-left"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-gray-600 text-left mb-1">
                      Ngày nhận thông báo
                    </label>
                    <DatePicker
                      value={
                        refusal.ngayNhanThongBaoTuChoiTD
                          ? dayjs(refusal.ngayNhanThongBaoTuChoiTD)
                          : null
                      }
                      onChange={(date) =>
                        updateRefusal(
                          index,
                          "ngayNhanThongBaoTuChoiTD",
                          dayjs.isDayjs(date) && date.isValid()
                            ? date.format("YYYY-MM-DD")
                            : null
                        )
                      }
                      format="DD/MM/YYYY"
                      disabled={isViewOnly}
                      className="w-full"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-gray-600 text-left mb-1">
                      Hạn chót trả lời ban đầu
                    </label>
                    <DatePicker
                      value={refusal.hanTraLoi ? dayjs(refusal.hanTraLoi) : null}
                      onChange={(date) =>
                        updateRefusal(
                          index,
                          "hanTraLoi",
                          dayjs.isDayjs(date) && date.isValid()
                            ? date.format("YYYY-MM-DD")
                            : null
                        )
                      }
                      format="DD/MM/YYYY"
                      disabled={isViewOnly}
                      className="w-full"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-gray-600 text-left mb-1">
                      Phân loại lý do từ chối
                    </label>
                    <AntSelect
                      value={refusal.lyDoTuChoi || "THIEU_KHA_NANG_PHAN_BIET"}
                      onChange={(val) => updateRefusal(index, "lyDoTuChoi", val)}
                      options={LY_DO_TU_CHOI_KH_OPTIONS}
                      disabled={isViewOnly}
                      className="w-full text-left"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-gray-600 text-left mb-1">
                      Ngày trả lời thông báo thực tế
                    </label>
                    <DatePicker
                      value={
                        refusal.ngayTraLoiThongBaoTuChoi
                          ? dayjs(refusal.ngayTraLoiThongBaoTuChoi)
                          : null
                      }
                      onChange={(date) =>
                        updateRefusal(
                          index,
                          "ngayTraLoiThongBaoTuChoi",
                          dayjs.isDayjs(date) && date.isValid()
                            ? date.format("YYYY-MM-DD")
                            : null
                        )
                      }
                      format="DD/MM/YYYY"
                      disabled={isViewOnly}
                      className="w-full"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-gray-600 text-left mb-1">
                      Ghi chú / Nội dung từ chối
                    </label>
                    <input
                      type="text"
                      value={refusal.noiDungTuChoi || refusal.ghiChu || ""}
                      onChange={(e) => {
                        updateRefusal(index, "noiDungTuChoi", e.target.value);
                      }}
                      disabled={isViewOnly}
                      placeholder="Chi tiết lý do từ chối..."
                      className="w-full p-2 border rounded h-8 text-xs"
                    />
                  </div>
                </div>

                {/* Gia hạn trả lời: tối đa 01 lần */}
                {giaHanList.map((gh, ghIndex) => (
                  <div
                    key={ghIndex}
                    className="border border-blue-200 rounded-lg p-3 bg-blue-50/40 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-blue-700">
                        📅 Gia hạn thời gian trả lời (Tối đa 01 lần theo quy định Campuchia)
                      </span>
                      {!isViewOnly && (
                        <button
                          type="button"
                          className="text-red-500 hover:text-red-700 text-xs"
                          onClick={() => {
                            setLichSuThamDinhND((prev) => {
                              const updated = [...prev];
                              updated[index] = {
                                ...updated[index],
                                giaHan: false,
                                hanTraLoiGiaHan: null,
                                giaHanList: [],
                              };
                              return updated;
                            });
                          }}
                        >
                          🗑 Xóa gia hạn
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-xs text-gray-600 text-left">
                          Ngày yêu cầu gia hạn
                        </label>
                        <DatePicker
                          value={gh.ngayYeuCauGiaHan ? dayjs(gh.ngayYeuCauGiaHan) : null}
                          onChange={(d) =>
                            updateGiaHan(
                              index,
                              ghIndex,
                              "ngayYeuCauGiaHan",
                              d && d.isValid() ? d.format("YYYY-MM-DD") : null
                            )
                          }
                          format="DD/MM/YYYY"
                          disabled={isViewOnly}
                          className="w-full mt-1"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-600 text-left">
                          Số ngày gia hạn (theo thông báo)
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={gh.soNgayGiaHan || 60}
                          onChange={(e) =>
                            updateGiaHan(index, ghIndex, "soNgayGiaHan", e.target.value)
                          }
                          disabled={isViewOnly}
                          className="w-full p-2 mt-1 border rounded h-8 bg-white text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-600 text-left">
                          Ngày cấp gia hạn
                        </label>
                        <DatePicker
                          value={gh.ngayCapGiaHan ? dayjs(gh.ngayCapGiaHan) : null}
                          onChange={(d) =>
                            updateGiaHan(
                              index,
                              ghIndex,
                              "ngayCapGiaHan",
                              d && d.isValid() ? d.format("YYYY-MM-DD") : null
                            )
                          }
                          format="DD/MM/YYYY"
                          disabled={isViewOnly}
                          className="w-full mt-1"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-600 text-left">
                          Hạn trả lời sau gia hạn
                        </label>
                        <DatePicker
                          value={gh.hanTraLoiGiaHan ? dayjs(gh.hanTraLoiGiaHan) : null}
                          onChange={(d) =>
                            updateGiaHan(
                              index,
                              ghIndex,
                              "hanTraLoiGiaHan",
                              d && d.isValid() ? d.format("YYYY-MM-DD") : null
                            )
                          }
                          format="DD/MM/YYYY"
                          disabled={isViewOnly}
                          className="w-full mt-1"
                        />
                      </div>
                    </div>
                  </div>
                ))}

                {!isViewOnly && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    {giaHanList.length < 1 ? (
                      <button
                        type="button"
                        onClick={() => addGiaHan(index)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-xs"
                      >
                        + Yêu cầu gia hạn (Tối đa 1 lần)
                      </button>
                    ) : (
                      <span className="text-xs text-gray-500 italic">
                        Đã sử dụng tối đa 1/1 lần gia hạn cho thông báo này.
                      </span>
                    )}

                    {index === lichSuThamDinhND.length - 1 && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={handleDat}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1 rounded text-xs"
                        >
                          ✅ Thẩm định Đạt
                        </button>
                        <button
                          type="button"
                          onClick={handleFailure}
                          className="bg-rose-600 hover:bg-rose-700 text-white px-3 py-1 rounded text-xs"
                        >
                          + Thêm lần từ chối mới
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ContentReview_KH;
