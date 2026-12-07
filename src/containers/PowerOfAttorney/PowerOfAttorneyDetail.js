import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { Modal, Spin } from "antd";
import dayjs from "dayjs";
import callAPI from "../../utils/api";
import { showError } from "../../components/commom/Notification";

const LOAI_GUQ_LABELS = {
  1: "Ủy quyền chung",
  2: "Ủy quyền theo vụ việc",
};

const getApplicationDetailPath = (app) => {
  if (!app?.maDonDangKy) return null;
  return String(app.quocGia || "").toUpperCase() === "KH"
    ? `/applicationdetail_kh/${app.maDonDangKy}`
    : `/applicationdetail/${app.maDonDangKy}`;
};

const formatDateDDMMYYYY = (value) => {
  if (!value) return "—";
  const parsed = dayjs(value);
  return parsed.isValid() ? parsed.format("DD/MM/YYYY") : "—";
};

const getExpiryBadge = (ngayHetHan) => {
  if (!ngayHetHan) return null;
  const expiredDate = dayjs(ngayHetHan).startOf("day");
  if (!expiredDate.isValid()) return null;
  const today = dayjs().startOf("day");
  const diff = expiredDate.diff(today, "day");
  return {
    isExpired: diff < 0,
    text: diff < 0 ? `Quá ${Math.abs(diff)} ngày` : `Còn ${diff} ngày`,
  };
};

function PowerOfAttorneyDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  const role = useSelector((state) => state.auth.role);

  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState(null);
  const [applications, setApplications] = useState([]);
  const [previewFile, setPreviewFile] = useState(null);

  useEffect(() => {
    let active = true;

    const loadData = async () => {
      setLoading(true);
      try {
        const [detailRes, appsRes] = await Promise.all([
          callAPI({
            method: "post",
            endpoint: "/power-of-attorney/detail",
            data: { id },
          }),
          callAPI({
            method: "post",
            endpoint: "/application/guq",
            data: { idGUQ: id },
          }).catch(() => ({ data: [] })),
        ]);

        if (!active) return;
        setDetail(detailRes || null);
        setApplications(Array.isArray(appsRes?.data) ? appsRes.data : []);
      } catch (err) {
        if (active) {
          showError("Lỗi", "Không tải được chi tiết giấy ủy quyền", err);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    if (id) {
      loadData();
    } else {
      setLoading(false);
    }

    return () => {
      active = false;
    };
  }, [id]);

  const apiBase = (process.env.REACT_APP_API_URL || "").replace(/\/api\/?$/, "");
  const expiryBadge = getExpiryBadge(detail?.ngayHetHan);
  const originPath = getApplicationDetailPath(detail?.donGocInfo);

  const customerDisplay = detail?.KhachHangCuoi?.tenKhachHang
    ? detail.KhachHangCuoi.maKhachHang
      ? `${detail.KhachHangCuoi.maKhachHang} - ${detail.KhachHangCuoi.tenKhachHang}`
      : detail.KhachHangCuoi.tenKhachHang
    : detail?.idKhachHang || "—";

  const partnerDisplay = detail?.DoiTac?.tenDoiTac
    ? detail.DoiTac.maDoiTac
      ? `${detail.DoiTac.maDoiTac} - ${detail.DoiTac.tenDoiTac}`
      : detail.DoiTac.tenDoiTac
    : "—";

  const countryDisplay =
    detail?.QuocGia?.tenQuocGia || detail?.maQuocGia || "—";

  return (
    <div className="p-2 bg-gray-100 flex items-center justify-center">
      <div className="bg-white p-6 rounded-lg shadow-md w-full max-w-4xl">
        <div className="flex items-center justify-between border-b pb-3 mb-5">
          <h2 className="text-2xl font-semibold text-gray-700">
            📄 Chi tiết giấy ủy quyền
          </h2>
          {(role === "admin" || role === "staff") && detail && (
            <button
              type="button"
              onClick={() => navigate(`/power-of-attorneyedit/${id}`)}
              className="bg-[#009999] hover:bg-[#007a7a] text-white px-4 py-2 rounded-lg text-sm"
            >
              Chỉnh sửa
            </button>
          )}
        </div>

        <Spin spinning={loading} tip="Đang tải dữ liệu...">
          {!loading && !detail ? (
            <p className="text-center text-gray-500 py-8">
              Không tìm thấy thông tin giấy ủy quyền.
            </p>
          ) : (
            <div className="space-y-6 text-left text-sm">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border rounded-lg p-3 bg-gray-50">
                  <div className="text-xs text-gray-500 mb-1">
                    Số giấy ủy quyền
                  </div>
                  <div className="font-medium text-gray-800">
                    {detail?.soGUQ || "—"}
                  </div>
                </div>

                <div className="border rounded-lg p-3 bg-gray-50">
                  <div className="text-xs text-gray-500 mb-1">
                    Loại giấy ủy quyền
                  </div>
                  <div className="font-medium text-gray-800">
                    {LOAI_GUQ_LABELS[Number(detail?.loaiGUQ)] || "—"}
                  </div>
                </div>

                <div className="border rounded-lg p-3 bg-gray-50">
                  <div className="text-xs text-gray-500 mb-1">Khách hàng</div>
                  <div className="font-medium text-gray-800">
                    {customerDisplay}
                  </div>
                </div>

                <div className="border rounded-lg p-3 bg-gray-50">
                  <div className="text-xs text-gray-500 mb-1">Đối tác</div>
                  <div className="font-medium text-gray-800">
                    {partnerDisplay}
                  </div>
                </div>

                <div className="border rounded-lg p-3 bg-gray-50">
                  <div className="text-xs text-gray-500 mb-1">Quốc gia</div>
                  <div className="font-medium text-gray-800">
                    {countryDisplay}
                  </div>
                </div>

                <div className="border rounded-lg p-3 bg-gray-50">
                  <div className="text-xs text-gray-500 mb-1">Số đơn gốc</div>
                  <div className="font-medium text-gray-800">
                    {originPath && detail?.soDonGoc ? (
                      <button
                        type="button"
                        onClick={() => navigate(originPath)}
                        className="text-blue-600 hover:underline font-medium inline-flex items-center gap-1.5"
                      >
                        <span>{detail.soDonGoc}</span>
                        {detail?.donGocInfo?.quocGia && (
                          <span className="text-xs px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                            {detail.donGocInfo.quocGia}
                          </span>
                        )}
                      </button>
                    ) : (
                      <span>{detail?.soDonGoc || "—"}</span>
                    )}
                  </div>
                </div>

                <div className="border rounded-lg p-3 bg-gray-50">
                  <div className="text-xs text-gray-500 mb-1">Ngày ủy quyền</div>
                  <div className="font-medium text-gray-800">
                    {formatDateDDMMYYYY(detail?.ngayUyQuyen)}
                  </div>
                </div>

                <div className="border rounded-lg p-3 bg-gray-50">
                  <div className="text-xs text-gray-500 mb-1">Ngày hết hạn</div>
                  <div className="font-medium text-gray-800 flex items-center gap-2">
                    <span>{formatDateDDMMYYYY(detail?.ngayHetHan)}</span>
                    {expiryBadge && (
                      <span
                        className={`text-xs font-semibold ${
                          expiryBadge.isExpired ? "text-red-600" : "text-sky-600"
                        }`}
                      >
                        ({expiryBadge.text})
                      </span>
                    )}
                  </div>
                </div>

                <div className="border rounded-lg p-3 bg-gray-50">
                  <div className="text-xs text-gray-500 mb-1">Người ký</div>
                  <div className="font-medium text-gray-800">
                    {detail?.nguoiKy || "—"}
                  </div>
                </div>

                <div className="border rounded-lg p-3 bg-gray-50">
                  <div className="text-xs text-gray-500 mb-1">Chức danh</div>
                  <div className="font-medium text-gray-800">
                    {detail?.chucDanh || "—"}
                  </div>
                </div>

                <div className="md:col-span-2 border rounded-lg p-3 bg-gray-50">
                  <div className="text-xs text-gray-500 mb-1">Ảnh / File</div>
                  {detail?.linkAnh ? (
                    <div className="flex flex-wrap items-center gap-4">
                      <span className="text-gray-700 break-all">
                        {detail.linkAnh}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewFile({
                            name: detail.linkAnh,
                            url: `${apiBase}/api/files/view/${detail.linkAnh}`,
                          })
                        }
                        className="text-blue-600 hover:underline font-medium"
                      >
                        Xem file
                      </button>
                      <a
                        href={`${apiBase}/api/files/download/${detail.linkAnh}`}
                        download
                        className="text-green-600 hover:underline font-medium"
                      >
                        Tải file
                      </a>
                    </div>
                  ) : (
                    <span className="text-gray-500">Chưa có file đính kèm</span>
                  )}
                </div>

                <div className="md:col-span-2 border rounded-lg p-3 bg-gray-50">
                  <div className="text-xs text-gray-500 mb-1">
                    Nội dung Giấy ủy quyền
                  </div>
                  <div className="text-gray-800 whitespace-pre-wrap break-words">
                    {detail?.ghiChu || "—"}
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-base font-semibold text-gray-800 mb-2">
                  Danh sách đơn đã chỉ định
                </h3>
                {applications.length === 0 ? (
                  <p className="text-gray-500 text-sm">
                    Chưa có đơn nào được chỉ định cho giấy ủy quyền này.
                  </p>
                ) : (
                  <div className="overflow-x-auto border rounded-lg">
                    <table className="w-full border-collapse text-sm">
                      <thead className="bg-gray-50 text-gray-700">
                        <tr>
                          <th className="border-b px-3 py-2 text-left">STT</th>
                          <th className="border-b px-3 py-2 text-left">
                            Mã đơn đăng ký
                          </th>
                          <th className="border-b px-3 py-2 text-left">
                            Mã hồ sơ
                          </th>
                          <th className="border-b px-3 py-2 text-left">
                            Số đơn
                          </th>
                          <th className="border-b px-3 py-2 text-left">
                            Quốc gia
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {applications.map((app, idx) => {
                          const appPath = getApplicationDetailPath(app);
                          return (
                            <tr
                              key={`${app.quocGia || "VN"}-${app.maDonDangKy}`}
                              className="border-b last:border-b-0 hover:bg-gray-50"
                            >
                              <td className="px-3 py-2">{idx + 1}</td>
                              <td className="px-3 py-2">
                                {appPath ? (
                                  <button
                                    type="button"
                                    onClick={() => navigate(appPath)}
                                    className="text-blue-600 hover:underline font-medium"
                                  >
                                    {app.maDonDangKy}
                                  </button>
                                ) : (
                                  app.maDonDangKy || "—"
                                )}
                              </td>
                              <td className="px-3 py-2">
                                {app.maHoSoVuViec || "—"}
                              </td>
                              <td className="px-3 py-2">
                                {appPath && app.soDon ? (
                                  <button
                                    type="button"
                                    onClick={() => navigate(appPath)}
                                    className="text-blue-600 hover:underline"
                                  >
                                    {app.soDon}
                                  </button>
                                ) : (
                                  app.soDon || "—"
                                )}
                              </td>
                              <td className="px-3 py-2">
                                {app.quocGia || "VN"}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </Spin>

        <div className="flex justify-center gap-4 mt-6">
          <button
            type="button"
            className="bg-gray-300 hover:bg-gray-400 px-5 py-2 rounded-lg"
            onClick={() => navigate(-1)}
          >
            Quay lại
          </button>
          {(role === "admin" || role === "staff") && detail && (
            <button
              type="button"
              onClick={() => navigate(`/power-of-attorneyedit/${id}`)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg"
            >
              Chỉnh sửa
            </button>
          )}
        </div>
      </div>

      <Modal
        title={`Xem trước file${previewFile?.name ? `: ${previewFile.name}` : ""}`}
        open={Boolean(previewFile)}
        onCancel={() => setPreviewFile(null)}
        footer={null}
        width="90vw"
        destroyOnClose
        centered
      >
        {previewFile && (
          <iframe
            src={previewFile.url}
            title={`Xem trước ${previewFile.name}`}
            className="w-full h-[75vh] border-0"
          />
        )}
      </Modal>
    </div>
  );
}

export default PowerOfAttorneyDetail;
