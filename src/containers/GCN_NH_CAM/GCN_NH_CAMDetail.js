import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import callAPI from "../../utils/api";
import GCN_NH_CAM_Info from "../../components/commom/GCN_NH_CAM_Info";
import PhanDoiSection_KH from "./PhanDoiSection_KH";
import {
  getAffidavitTypeLabel,
  getAffidavitStatusLabel,
  getAffidavitStatusBadgeClass,
} from "../../constants/gcnCamConstants";

function GCN_NH_CAMDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [data, setData] = useState(null);

  const fetchDetail = async () => {
    try {
      const response = await callAPI({
        method: "post",
        endpoint: `/gcn_nh_kh/detail`,
        data: { id },
      });
      setData(response);
    } catch (error) {
      console.error("Lỗi khi lấy chi tiết GCN_NH:", error);
    }
  };

  useEffect(() => {
    if (id) fetchDetail();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (!data) return <div className="p-4">Đang tải dữ liệu...</div>;

  const formatVN = (d) => (d ? new Date(d).toLocaleDateString("vi-VN") : "—");
  const isBangDongBang = Number(data?.bangGoc) === 1;

  return (
    <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 flex justify-center">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-5xl">
        <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center border-b pb-4">
          Thông tin GCN Nhãn hiệu CAMPUCHIA
        </h2>

        {isBangDongBang && (
          <div className="mb-4 p-4 rounded-lg border border-gray-300 bg-gray-100 text-gray-800 text-left">
            <div className="font-semibold">
              🔒 Văn bằng gốc đã đóng băng (Lưu lịch sử chuyển nhượng / sửa đổi)
            </div>
          </div>
        )}

        <GCN_NH_CAM_Info data={data} />

        {/* Phần Phản đối sau cấp bằng */}
        <PhanDoiSection_KH
          gcnId={data.id}
          ngayCongBo={data.ngayCongBo}
          hanPhanDoi={data.hanPhanDoi}
          phanDois={data.phanDois || []}
          isBangDongBang={isBangDongBang}
        />

        {/* Lịch sử Affidavit */}
        <div className="mt-6 bg-white rounded-xl border border-gray-200 p-4 text-left">
          <div className="text-base font-bold text-[#009999] mb-2 uppercase">
            Lịch sử Bản tuyên thệ sử dụng / không sử dụng (Affidavit)
          </div>
          {Array.isArray(data.affidavits) && data.affidavits.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse border border-gray-200">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="p-2 border">Số Affidavit</th>
                    <th className="p-2 border">Lần / Chu kỳ</th>
                    <th className="p-2 border">Loại tuyên thệ</th>
                    <th className="p-2 border">Ngày nộp</th>
                    <th className="p-2 border">Ngày ghi nhận</th>
                    <th className="p-2 border">Trạng thái</th>
                    <th className="p-2 border">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {data.affidavits.map((a) => (
                    <tr key={a.id} className="hover:bg-gray-50">
                      <td className="p-2 border font-semibold">{a.soAffidavit || `#${a.id}`}</td>
                      <td className="p-2 border">
                        Lần {a.lanNop} (Chu kỳ {a.chuKyGiaHan ?? 0})
                      </td>
                      <td className="p-2 border">{getAffidavitTypeLabel(a.loaiTuyenThe)}</td>
                      <td className="p-2 border">{formatVN(a.ngayNop)}</td>
                      <td className="p-2 border">{formatVN(a.ngayGhiNhan)}</td>
                      <td className="p-2 border">
                        <span
                          className={`px-2 py-0.5 rounded-full border ${getAffidavitStatusBadgeClass(
                            a.trangThaiAffidavit
                          )}`}
                        >
                          {getAffidavitStatusLabel(a.trangThaiAffidavit)}
                        </span>
                      </td>
                      <td className="p-2 border">
                        <button
                          type="button"
                          onClick={() => navigate(`/affidavitedit/${a.id}`)}
                          className="text-[#009999] hover:underline font-medium"
                        >
                          Chi tiết / Sửa
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-xs italic text-gray-500">Chưa có hồ sơ Affidavit.</div>
          )}
        </div>

        {/* Lịch sử Gia hạn */}
        {Array.isArray(data.donGiaHans) && data.donGiaHans.length > 0 && (
          <div className="mt-4 bg-white rounded-xl border border-gray-200 p-4 text-left">
            <div className="text-base font-bold text-[#009999] mb-2 uppercase">
              Lịch sử Gia hạn văn bằng ({data.donGiaHans.length})
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse border border-gray-200">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="p-2 border">Số đơn</th>
                    <th className="p-2 border">Lần GH</th>
                    <th className="p-2 border">Ngày nộp YC</th>
                    <th className="p-2 border">Hết hạn cũ → mới</th>
                    <th className="p-2 border">Ghi chú đặc biệt</th>
                    <th className="p-2 border">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {data.donGiaHans.map((gh) => (
                    <tr key={gh.id} className="hover:bg-gray-50">
                      <td className="p-2 border font-semibold">{gh.soDon || `#${gh.id}`}</td>
                      <td className="p-2 border">Lần {gh.lanGiaHan || 1}</td>
                      <td className="p-2 border">{formatVN(gh.ngayNopYCGiaHan)}</td>
                      <td className="p-2 border">
                        {formatVN(gh.ngayHetHanCu)} → <b>{formatVN(gh.ngayHetHanMoi)}</b>
                      </td>
                      <td className="p-2 border space-x-1">
                        {gh.laGiaHanMuon && (
                          <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                            Gia hạn muộn
                          </span>
                        )}
                        {gh.nopBuAffidavitKemTheo && (
                          <span className="px-1.5 py-0.5 rounded bg-sky-100 text-sky-800">
                            Kèm Affidavit bù
                          </span>
                        )}
                      </td>
                      <td className="p-2 border">
                        <button
                          type="button"
                          onClick={() => navigate(`/application_gh_nh_kh_detail/${gh.id}`)}
                          className="text-[#009999] hover:underline font-medium"
                        >
                          Xem
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Lịch sử Sửa đổi / Chuyển nhượng / Li-xăng */}
        {(data.donSuaDois?.length > 0 ||
          data.donChuyenNhuongs?.length > 0 ||
          data.hopDongLiXangs?.length > 0) && (
          <div className="mt-4 bg-white rounded-xl border border-gray-200 p-4 text-left space-y-3">
            {data.donSuaDois?.length > 0 && (
              <div>
                <div className="text-sm font-bold text-[#009999] mb-1">
                  Đơn sửa đổi văn bằng ({data.donSuaDois.length})
                </div>
                <div className="space-y-1 text-xs">
                  {data.donSuaDois.map((sd) => (
                    <div
                      key={sd.id}
                      className="flex justify-between items-center bg-gray-50 p-2 rounded border"
                    >
                      <span>
                        Số đơn: <b>{sd.soDonSD || `#${sd.id}`}</b> | Ngày YC:{" "}
                        {formatVN(sd.ngayYeuCau)} | {sd.moTaSuaDoi || "Sửa đổi"}
                      </span>
                      <button
                        type="button"
                        onClick={() => navigate(`/application_sd_gcn_nh_kh_detail/${sd.id}`)}
                        className="text-[#009999] underline"
                      >
                        Xem
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {data.donChuyenNhuongs?.length > 0 && (
              <div>
                <div className="text-sm font-bold text-[#009999] mb-1">
                  Chuyển nhượng quyền sở hữu ({data.donChuyenNhuongs.length})
                </div>
                <div className="space-y-1 text-xs">
                  {data.donChuyenNhuongs.map((cn) => (
                    <div
                      key={cn.id}
                      className="flex justify-between items-center bg-gray-50 p-2 rounded border"
                    >
                      <span>
                        Số đơn: <b>{cn.soDon || `#${cn.id}`}</b> | Bên nhận:{" "}
                        <b>{cn.tenBenNhanChuyenNhuong || cn.khachHangMoi?.tenKhachHang || "—"}</b> |
                        HĐ: {cn.soHopDong || "—"}
                      </span>
                      <button
                        type="button"
                        onClick={() => navigate(`/gcn_cq_nh_kh_detail/${cn.id}`)}
                        className="text-[#009999] underline"
                      >
                        Xem
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {data.hopDongLiXangs?.length > 0 && (
              <div>
                <div className="text-sm font-bold text-[#009999] mb-1">
                  Hợp đồng chuyển quyền sử dụng / Li-xăng ({data.hopDongLiXangs.length})
                </div>
                <div className="space-y-1 text-xs">
                  {data.hopDongLiXangs.map((lx) => (
                    <div
                      key={lx.id}
                      className="flex justify-between items-center bg-gray-50 p-2 rounded border"
                    >
                      <span>
                        Số đơn: <b>{lx.soDon || `#${lx.id}`}</b> | Bên nhận:{" "}
                        <b>{lx.benNhanLiXang}</b> (
                        {lx.phamViLiXang === "DOC_QUYEN" ? "Độc quyền" : "Không độc quyền"})
                      </span>
                      <button
                        type="button"
                        onClick={() => navigate(`/gcn_lx_nh_kh_detail/${lx.id}`)}
                        className="text-[#009999] underline"
                      >
                        Xem
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Hàng 1: Hành động cơ bản */}
        <div className="flex justify-center mt-8 gap-4 flex-wrap">
          <button
            type="button"
            className="bg-gray-500 text-white font-medium hover:bg-gray-600 px-6 py-3 rounded-lg shadow transition"
            onClick={() => navigate(-1)}
          >
            ← Quay lại
          </button>

          {!isBangDongBang && (
            <button
              type="button"
              onClick={() => navigate(`/gcn_nh_camedit/${id}`)}
              className="bg-[#009999] hover:bg-[#007a7a] text-white font-medium px-6 py-3 rounded-lg shadow transition"
            >
              Sửa thông tin
            </button>
          )}
        </div>

        {/* Hàng 2: Các dịch vụ nghiệp vụ tách trang riêng */}
        {!isBangDongBang && (
          <div className="mt-6 pt-4 border-t border-gray-200">
            <div className="flex flex-wrap gap-3 items-center justify-center">
              <button
                type="button"
                onClick={() => navigate(`/affidavit_add/${id}`)}
                className="bg-[#009999] hover:bg-[#007a7a] text-white font-medium px-4 py-2 rounded-lg shadow-sm transition-colors"
              >
                Thêm mới Affidavit
              </button>
              <button
                type="button"
                onClick={() => navigate(`/gcn_gh_nh_kh_add/${id}`)}
                className="bg-teal-600 hover:bg-teal-700 text-white font-medium px-4 py-2 rounded-lg shadow-sm transition-colors"
              >
                Thêm mới đơn gia hạn
              </button>
              <button
                type="button"
                onClick={() => navigate(`/gcn_sd_nh_kh_add/${id}`)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-4 py-2 rounded-lg shadow-sm transition-colors"
              >
                Thêm mới đơn sửa đổi
              </button>
              <button
                type="button"
                onClick={() => navigate(`/gcn_cq_nh_kh_add/${id}`)}
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg shadow-sm transition-colors"
              >
                Thêm mới đơn chuyển nhượng
              </button>
              <button
                type="button"
                onClick={() => navigate(`/gcn_lx_nh_kh_add/${id}`)}
                className="bg-purple-600 hover:bg-purple-700 text-white font-medium px-4 py-2 rounded-lg shadow-sm transition-colors"
              >
                Đăng ký Li-xăng
              </button>
              <button
                type="button"
                onClick={() => navigate(`/gcn_pd_nh_kh_add/${id}`)}
                className="bg-amber-600 hover:bg-amber-700 text-white font-medium px-4 py-2 rounded-lg shadow-sm transition-colors"
              >
                Ghi nhận phản đối
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default GCN_NH_CAMDetail;
