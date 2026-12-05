import React from "react";
import { useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import {
  KET_QUA_PHAN_DOI_KH_OPTIONS,
  calcHanNopPhanBien,
  calcHanPhanDoiSauCapBang,
} from "../../constants/gcnCamConstants";

function PhanDoiSection_KH({
  gcnId,
  ngayCongBo,
  hanPhanDoi,
  phanDois = [],
  isBangDongBang = false,
}) {
  const navigate = useNavigate();
  const effectiveHanPhanDoi90 = hanPhanDoi || calcHanPhanDoiSauCapBang(ngayCongBo);

  const getKetQuaLabel = (val) =>
    KET_QUA_PHAN_DOI_KH_OPTIONS.find((o) => o.value === val)?.label || val;

  return (
    <div className="mt-6 bg-gray-50 p-4 rounded-lg border border-gray-200 text-left space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-2">
        <div>
          <h3 className="text-base font-semibold text-[#009999] uppercase">
            ⚖️ Theo dõi Công bố & Phản đối sau cấp bằng
          </h3>
          <p className="text-xs text-gray-600 mt-0.5">
            Ngày công bố:{" "}
            <b>{ngayCongBo ? dayjs(ngayCongBo).format("DD/MM/YYYY") : "Chưa công bố"}</b> | Hạn chót
            phản đối:{" "}
            <b>
              {effectiveHanPhanDoi90 ? dayjs(effectiveHanPhanDoi90).format("DD/MM/YYYY") : "—"}
            </b>
          </p>
        </div>
        {!isBangDongBang && (
          <button
            type="button"
            onClick={() => navigate(`/gcn_pd_nh_kh_add/${gcnId}`)}
            className="px-3 py-1.5 text-xs font-semibold rounded bg-amber-600 hover:bg-amber-700 text-white shadow-sm"
          >
            + Ghi nhận phản đối bên thứ ba
          </button>
        )}
      </div>

      {Array.isArray(phanDois) && phanDois.length > 0 ? (
        <div className="overflow-x-auto bg-white rounded border">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#009999] text-white">
              <tr>
                <th className="p-2">Số vụ việc</th>
                <th className="p-2">Bên phản đối</th>
                <th className="p-2">Ngày nhận TB</th>
                <th className="p-2">Hạn phản biện</th>
                <th className="p-2">Ngày nộp phản biện</th>
                <th className="p-2">Kết quả cuối cùng</th>
                <th className="p-2 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {phanDois.map((item) => {
                const han45 =
                  item.hanNopPhanBien || calcHanNopPhanBien(item.ngayNhanThongBaoPhanDoi);
                return (
                  <tr key={item.id} className="border-t hover:bg-gray-50">
                    <td className="p-2 font-medium">{item.soVuViecPhanDoi || `#${item.id}`}</td>
                    <td className="p-2">{item.benPhanDoi}</td>
                    <td className="p-2">
                      {item.ngayNhanThongBaoPhanDoi
                        ? dayjs(item.ngayNhanThongBaoPhanDoi).format("DD/MM/YYYY")
                        : "—"}
                    </td>
                    <td className="p-2 font-semibold text-red-700">
                      {han45 ? dayjs(han45).format("DD/MM/YYYY") : "—"}
                    </td>
                    <td className="p-2">
                      {item.ngayNopPhanBien
                        ? dayjs(item.ngayNopPhanBien).format("DD/MM/YYYY")
                        : "Chưa nộp"}
                    </td>
                    <td className="p-2">{getKetQuaLabel(item.ketQuaPhanDoi)}</td>
                    <td className="p-2 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          navigate(`/gcn_pd_nh_kh_edit/${gcnId}/${item.id}`, {
                            state: { item },
                          })
                        }
                        className="text-blue-600 underline"
                      >
                        Cập nhật / Kết quả
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-xs text-gray-500 italic">
          Chưa có đơn phản đối nào từ bên thứ ba trên văn bằng này.
        </p>
      )}
    </div>
  );
}

export default PhanDoiSection_KH;
