import React, { useState, useEffect } from "react";
import dayjs from "dayjs";
import { DatePicker } from "antd";
import "dayjs/locale/vi";
import {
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
  onAddRefusalStatusSync,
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
        `Chờ trả lời thông báo dự định từ chối lần ${latest.lanThamDinh || lichSuThamDinhND.length}`
      );
    } else if (latest.ngayNhanThongBaoTuChoiTD && latest.ngayTraLoiThongBaoTuChoi) {
      setBuocXuLy?.(
        `Đã trả lời từ chối lần ${latest.lanThamDinh || lichSuThamDinhND.length} – Chờ kết quả thẩm định lại`
      );
    }
  }, [lichSuThamDinhND, ngayKQThamDinhND, setBuocXuLy]);

  const recomputeGiaHanChain = (baseHan, list, startIndex = 0) => {
    const cloned = (list || []).map((g, idx) => ({ ...g, lanGiaHan: idx + 1 }));
    let runningHan =
      startIndex > 0
        ? cloned[startIndex - 1]?.hanTraLoiGiaHan || baseHan
        : baseHan;
    for (let i = startIndex; i < cloned.length; i += 1) {
      const days = Number(cloned[i].soNgayGiaHan) > 0 ? Number(cloned[i].soNgayGiaHan) : 60;
      const anchorDate = cloned[i].ngayCapGiaHan || runningHan;
      const nextHan = calcHanGiaHanTuChoiKH(anchorDate, days);
      cloned[i].soNgayGiaHan = days;
      cloned[i].hanTraLoiGiaHan = nextHan;
      runningHan = nextHan;
    }
    return cloned;
  };

  const handleFailure = () => {
    const today = dayjs().format("YYYY-MM-DD");
    const hanTraLoi = calcHanTraLoiTuChoiKH(today, "NOI_DUNG_60_NGAY");

    setLichSuThamDinhND((prev) => [
      ...(prev || []),
      {
        loaiThamDinh: "NoiDung",
        loaiThongBao: "NOI_DUNG_60_NGAY",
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
    onAddRefusalStatusSync?.();
  };

  const handleDat = () => {
    const today = dayjs().format("YYYY-MM-DD");
    setNgayKQThamDinhND(today);
    setDaDat(true);
    setBuocXuLy?.("Thẩm định đạt – Chờ cấp văn bằng");
  };

  const updateRefusal = (index, field, value) => {
    const updated = [...lichSuThamDinhND];
    const target = { ...updated[index], [field]: value };

    if (field === "ngayNhanThongBaoTuChoiTD") {
      target.hanTraLoi = calcHanTraLoiTuChoiKH(value, "NOI_DUNG_60_NGAY");
      if (Array.isArray(target.giaHanList) && target.giaHanList.length > 0) {
        const chained = recomputeGiaHanChain(target.hanTraLoi, target.giaHanList, 0);
        target.giaHanList = chained;
        target.hanTraLoiGiaHan = chained[chained.length - 1]?.hanTraLoiGiaHan || null;
      }
    }

    updated[index] = target;
    setLichSuThamDinhND(updated);
  };

  const deleteRefusal = (index) => {
    const updated = lichSuThamDinhND.filter((_, i) => i !== index);
    setLichSuThamDinhND(updated);
    if (updated.length === 0) setDaDat(false);
  };

  /** Campuchia: không giới hạn số lần gia hạn trả lời (cấp gia hạn + 60 ngày, hoặc nối tiếp hạn trước) */
  const addGiaHan = (refusalIndex) => {
    setLichSuThamDinhND((prev) => {
      const updated = [...prev];
      const target = { ...updated[refusalIndex] };
      const list = Array.isArray(target.giaHanList) ? [...target.giaHanList] : [];
      const lanGiaHan = list.length + 1;
      const soNgay = 60;
      const baseHan =
        list.length > 0
          ? list[list.length - 1].hanTraLoiGiaHan || target.hanTraLoi
          : target.hanTraLoi;
      const nextHan = calcHanGiaHanTuChoiKH(baseHan, soNgay);
      list.push({
        lanGiaHan,
        ngayYeuCauGiaHan: dayjs().format("YYYY-MM-DD"),
        ngayCapGiaHan: null,
        soNgayGiaHan: soNgay,
        hanTraLoiGiaHan: nextHan,
      });
      target.giaHan = true;
      target.giaHanList = list;
      target.hanTraLoiGiaHan = nextHan;
      target.soNgayGiaHan = soNgay;
      updated[refusalIndex] = target;
      return updated;
    });
  };

  const updateGiaHan = (refusalIndex, giaHanIndex, field, value) => {
    setLichSuThamDinhND((prev) => {
      const updated = [...prev];
      const target = { ...updated[refusalIndex] };
      let list = (target.giaHanList || []).map((g) => ({ ...g }));
      const gh = { ...list[giaHanIndex], [field]: value };
      list[giaHanIndex] = gh;

      if (field === "soNgayGiaHan" || field === "ngayCapGiaHan") {
        list = recomputeGiaHanChain(target.hanTraLoi, list, giaHanIndex);
      } else if (field === "hanTraLoiGiaHan") {
        if (giaHanIndex < list.length - 1) {
          list = recomputeGiaHanChain(target.hanTraLoi, list, giaHanIndex + 1);
        }
      }

      target.giaHanList = list;
      target.hanTraLoiGiaHan =
        list.length > 0 ? list[list.length - 1]?.hanTraLoiGiaHan || null : null;
      target.soNgayGiaHan =
        list.length > 0 ? Number(list[list.length - 1]?.soNgayGiaHan) || 60 : 60;
      updated[refusalIndex] = target;
      return updated;
    });
  };

  const deleteGiaHan = (refusalIndex, giaHanIndex) => {
    setLichSuThamDinhND((prev) => {
      const updated = [...prev];
      const target = { ...updated[refusalIndex] };
      const filtered = (target.giaHanList || []).filter((_, i) => i !== giaHanIndex);
      const remaining = recomputeGiaHanChain(target.hanTraLoi, filtered, 0);
      target.giaHanList = remaining;
      target.giaHan = remaining.length > 0;
      target.hanTraLoiGiaHan =
        remaining.length > 0 ? remaining[remaining.length - 1]?.hanTraLoiGiaHan || null : null;
      target.soNgayGiaHan =
        remaining.length > 0 ? Number(remaining[remaining.length - 1]?.soNgayGiaHan) || 60 : 60;
      updated[refusalIndex] = target;
      return updated;
    });
  };

  return (
    <div className="flex-1 mt-4 p-4 rounded-lg border border-gray-200 bg-gray-50/60">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <h3 className="text-lg font-semibold text-[#009999]">
          📌 Thẩm định (HT + ND) – Thông báo dự định từ chối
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
          <label className="flex items-center gap-2 text-gray-700 text-left text-sm font-medium">
            <span>Ngày theo dõi KQ thẩm định</span>
            <span className="px-2 py-0.5 text-[11px] font-normal rounded-full bg-gray-200 text-gray-600">
              Dự kiến nội bộ
            </span>
          </label>
          <DatePicker
            value={ngayKQThamDinhND_DuKien ? dayjs(ngayKQThamDinhND_DuKien) : null}
            onChange={(date) =>
              setNgayKQThamDinhND_DuKien(
                dayjs.isDayjs(date) && date.isValid() ? date.format("YYYY-MM-DD") : null
              )
            }
            format="DD/MM/YYYY"
            allowClear
            placeholder="Chọn ngày nhắc theo dõi (không bắt buộc)"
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
        <div className="mt-4 flex flex-wrap gap-2">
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
            ⚠️ Thông báo dự định từ chối
          </button>
        </div>
      )}

      {lichSuThamDinhND.length > 0 && showLichSu && (
        <div className="mt-4 space-y-3">
          {lichSuThamDinhND.map((refusal, index) => {
            const giaHanList = Array.isArray(refusal.giaHanList) ? refusal.giaHanList : [];
            const effectiveDeadline =
              giaHanList[giaHanList.length - 1]?.hanTraLoiGiaHan ||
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
                    Thông báo dự định từ chối #{index + 1}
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
                    🚨 Quá hạn trả lời ({dayjs(effectiveDeadline).format("DD/MM/YYYY")})
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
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
                      Hạn trả lời (+60 ngày)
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
                      Ngày trả lời thực tế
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
                      Nội dung / Ghi chú
                    </label>
                    <input
                      type="text"
                      value={refusal.noiDungTuChoi || refusal.ghiChu || ""}
                      onChange={(e) => {
                        updateRefusal(index, "noiDungTuChoi", e.target.value);
                      }}
                      disabled={isViewOnly}
                      placeholder="Nhập nội dung / ghi chú..."
                      className="w-full p-2 border rounded h-8 text-xs"
                    />
                  </div>
                </div>

                {/* Gia hạn trả lời (không giới hạn số lần) */}
                {giaHanList.map((gh, ghIndex) => (
                  <div
                    key={ghIndex}
                    className="border border-blue-200 rounded-lg p-3 bg-blue-50/40 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-blue-700">
                        📅 Gia hạn trả lời lần {gh.lanGiaHan || ghIndex + 1}
                      </span>
                      {!isViewOnly && (
                        <button
                          type="button"
                          className="text-red-500 hover:text-red-700 text-xs"
                          onClick={() => deleteGiaHan(index, ghIndex)}
                        >
                          🗑 Xóa lần này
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
                          Số ngày gia hạn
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
                    <button
                      type="button"
                      onClick={() => addGiaHan(index)}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-xs"
                    >
                      + Gia hạn lần {giaHanList.length + 1}
                    </button>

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
