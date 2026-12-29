import React, { useState, useEffect } from "react";
import { resolveFileUrl } from "../../utils/fileUrlHelper";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import dayjs from 'dayjs';
import callAPI from "../../utils/api";
import DonProgress from "../../components/commom/DonProgess.js";
import ExportWordModal from "../../components/ExportFile/ExportWordModal.js";
import 'dayjs/locale/vi';
import { showSuccess, showError } from "../../components/commom/Notification";
import { Spin } from "antd";
import {
    formatGoodsSummarySingleLine,
    formatNiceClassHorizontal,
} from "../AutoFillImport/niceClassHelper";
function ApplicationDetail() {
    const role = useSelector((state) => state.auth.role);
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const { maDonDangKy } = useParams();
    
    const isViewOnly = true
    const [maHoSoVuViec, setMaHoSoVuViec] = useState("");
    const [soDon, setSoDon] = useState("")
    const [ngayNopDon, setNgayNopDon] = useState(null);
    const [maNhanHieu, setMaNhanHieu] = useState("");
    const [tenNhanHieu, setTenNhanHieu] = useState("");
    const [linkAnh, setLinkAnh] = useState("");
    const [maSPDVList, setMaSPDVList] = useState([]);
    const [spdvDetails, setSpdvDetails] = useState([]);
    const [expandGoodsList, setExpandGoodsList] = useState(false);

    const [ngayHoanThanhHSTL_DuKien, setNgayHoanThanhHSTL_DuKien] = useState(null);
    const [ngayHoanThanhHSTL, setNgayHoanThanhHSTL] = useState(null);
    const [trangThaiHoanThanhHSTL, setTrangThaiHoanThanhHSTL] = useState("");

    const [ngayKQThamDinhHinhThuc_DuKien, setNgayKQThamDinhHinhThuc_DuKien] = useState(null);
    const [ngayKQThamDinhHinhThuc, setNgayKQThamDinhHinhThuc] = useState(null);
    const [lichSuThamDinhHT, setLichSuThamDinhHT] = useState([])
    const [ngayKQThamDinhHinhThuc_DK_SauKN, setNgayKQThamDinhHinhThuc_DK_SauKN] = useState(null)

    const [ngayCongBo_DuKien, setNgayCongBo_DuKien] = useState(null);
    const [ngayCongBo, setNgayCongBo] = useState(null);

    const [ngayKQThamDinhND_DuKien, setNgayKQThamDinhND_DuKien] = useState(null);
    const [ngayKQThamDinhND, setNgayKQThamDinhND] = useState(null);
    const [lichSuThamDinhND, setLichSuThamDinhND] = useState([]);
    const [ngayKQThamDinhND_DK_SauKN, setNgayKQThamDinhND_DK_SauKN] = useState(null)
    const [trangThaiTraLoiKQThamDinhND, setTrangThaiTraLoiKQThamDinhND] = useState(null)


    const [ngayTraLoiKQThamDinhND_DuKien, setNgayTraLoiKQThamDinhND_DuKien] = useState(null);
    const [ngayTraLoiKQThamDinhND, setNgayTraLoiKQThamDinhND] = useState(null);

    const [ngayThongBaoCapBang, setNgayThongBaoCapBang] = useState(null);
    const [trangThaiCapBang, setTrangThaiCapBang] = useState(null);
    const [ngayNopYKien, setNgayNopYKien] = useState(null);
    const [ngayNhanKQYKien, setNgayNhanKQYKien] = useState(null);
    const [ketQuaYKien, setKetQuaYKien] = useState(null);
    const [ngayPhanHoiKQYKien, setNgayPhanHoiKQYKien] = useState(null);

    const [ngayNopPhiCapBang, setNgayNopPhiCapBang] = useState(null);
    const [ngayNhanBang, setNgayNhanBang] = useState(null);
    const [ngayGuiBangChoKH, setNgayGuiBangChoKH] = useState(null);
    const [soBang, setSoBang] = useState("");
    const [ngayCapBang, setNgayCapBang] = useState(null);
    const [ngayHetHanBang, setNgayHetHanBang] = useState(null);

    const [trangThaiDon, setTrangThaiDon] = useState("");
    const [buocXuLy, setBuocXuLy] = useState("");
    const [taiLieuList, setTaiLieuList] = useState([]);
    const [brands, setBrands] = useState([]);
    const [productAndService, setProductAndService] = useState([]);

    const fetchBrands = async () => {
        try {
            const response = await callAPI({
                method: "post",
                endpoint: "/brand/shortlist",
                data: {},
            });
            setBrands(response);
        } catch (error) {
            console.error("Lỗi khi lấy dữ liệu nhãn hiệu:", error);
        }
    };
    const fetchItems = async (searchValue) => {
        try {
            const response = await callAPI({
                method: "post",
                endpoint: "/productsandservices/list",
                data: { search: searchValue },
            });
            setProductAndService(response);
        } catch (error) {
            console.error("Lỗi khi lấy danh sách sản phẩm/dịch vụ:", error);
        }
    };
    useEffect(() => {
        fetchBrands();
        fetchItems();
        detailApplication();
    }, [])

    const formatOptions = (data, valueKey, labelKey) => {
        return data.map(item => ({
            value: item[valueKey],
            label: item[labelKey]
        }));
    };
    const formatDate = (dateString) => {
        if (!dateString) return "";
        return new Date(dateString).toISOString().split("T")[0];
    };
    const detailApplication = async () => {
        setLoading(true);
        try {
            const response = await callAPI({
                method: "post",
                endpoint: "application/detail",
                data: { maDonDangKy }
            });

            if (response) {
                setMaHoSoVuViec(response.maHoSoVuViec);
                setSoDon(response.soDon)
                setMaNhanHieu(response.nhanHieu.maNhanHieu);
                setTenNhanHieu(response.nhanHieu.tenNhanHieu);
                setLinkAnh(response.nhanHieu.linkAnh);
                setTrangThaiDon(response.trangThaiDon);
                setBuocXuLy(response.buocXuLy);
                setMaSPDVList(Array.isArray(response.maSPDVList) ? response.maSPDVList : []);
                setSpdvDetails(Array.isArray(response.spdvDetails) ? response.spdvDetails : []);
                setNgayNopDon(formatDate(response.ngayNopDon));
                setNgayHoanThanhHSTL_DuKien(formatDate(response.ngayHoanThanhHoSoTaiLieu_DuKien));
                setNgayHoanThanhHSTL(formatDate(response.ngayHoanThanhHoSoTaiLieu));
                setTrangThaiHoanThanhHSTL(response.trangThaiHoanThienHoSoTaiLieu);
                setNgayKQThamDinhHinhThuc_DuKien(formatDate(response.ngayKQThamDinhHinhThuc_DuKien));
                setLichSuThamDinhHT(response.lichSuThamDinhHT)
                setNgayKQThamDinhHinhThuc_DK_SauKN(response.ngayKQThamDinhHinhThuc_DK_SauKN)

                setNgayKQThamDinhHinhThuc(formatDate(response.ngayKQThamDinhHinhThuc));
                setNgayCongBo_DuKien(formatDate(response.ngayCongBoDonDuKien));
                setNgayCongBo(formatDate(response.ngayCongBoDon));
                setNgayKQThamDinhND_DuKien(formatDate(response.ngayKQThamDinhND_DuKien));
                setNgayKQThamDinhND(formatDate(response.ngayKQThamDinhND));
                setNgayTraLoiKQThamDinhND_DuKien(formatDate(response.ngayTraLoiKQThamDinhND_DuKien));
                setNgayTraLoiKQThamDinhND(formatDate(response.ngayTraLoiKQThamDinhND));
                setLichSuThamDinhND(response.lichSuThamDinhND)
                setNgayKQThamDinhND_DK_SauKN(response.ngayKQThamDinhND_DK_SauKN);
                setTrangThaiTraLoiKQThamDinhND(response.trangThaiTraLoiKQThamDinhND);

                setNgayThongBaoCapBang(formatDate(response.ngayThongBaoCapBang));
                setTrangThaiCapBang(response.trangThaiDYTBCapBang);
                setNgayNopYKien(formatDate(response.ngayNopYKien));
                setNgayNhanKQYKien(formatDate(response.ngayNhanKQYKien));
                setKetQuaYKien(response.ketQuaYKien);
                setNgayPhanHoiKQYKien(formatDate(response.ngayPhanHoiKQYKien));

                setNgayNopPhiCapBang(formatDate(response.ngayNopPhiCapBang));
                setNgayNhanBang(formatDate(response.ngayNhanBang));
                setNgayGuiBangChoKH(formatDate(response.ngayGuiBangChoKhachHang));
                setSoBang(response.soBang);
                setNgayCapBang(formatDate(response.ngayCapBang));
                setNgayHetHanBang(formatDate(response.ngayHetHanBang));
                setTrangThaiDon(response.trangThaiDon);
                setTaiLieuList(response.taiLieu)
            }
        } catch (error) {
            console.error("Lỗi khi gọi API chi tiết đơn:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleTaiLieuChange = (list) => {
        setTaiLieuList(list);
    };

    return (
        <div className="p-1 bg-gray-100 flex items-center justify-center space-y-4">
            <DonProgress trangThaiDon={trangThaiDon} />
            <div className="bg-white p-4 rounded-lg shadow-md w-full max-w-4xl">
                {/* <h2 className="text-2xl font-semibold text-gray-700 mb-4"> Thông tin đơn đăng ký nhãn hiệu</h2> */}
                <Spin spinning={loading} tip="Loading..." size="large">
                    <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                        <div className="text-xl font-semibold text-gray-700 mb-4">📌Thông tin chi tiết đơn đăng ký nhãn hiệu</div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 text-gray-800 text-sm">
                            {/* Thông tin chung */}
                            <div className="text-left"><span className="font-medium">Mã hồ sơ vụ việc:</span> {maHoSoVuViec}</div>
                            <div className="text-left"><span className="font-medium">Số đơn:</span> {soDon}</div>
                            <div className="text-left"><span className="font-medium">Ngày nộp đơn:</span> {ngayNopDon}</div>
                            <div className="text-left"><span className="font-medium">Mã nhãn hiệu:</span> {maNhanHieu}</div>
                            <div className="text-left"><span className="font-medium">Tên nhãn hiệu:</span> {tenNhanHieu}</div>

                            <div className="col-span-1 md:col-span-2 text-center my-4">
                                {linkAnh ? (
                                    <img
                                        src={resolveFileUrl(linkAnh)}
                                        alt="Ảnh nhãn hiệu"
                                        className="h-32 mx-auto border rounded-md shadow-sm"
                                    />
                                ) : (
                                    <div className="italic text-gray-400">Không có ảnh</div>
                                )}
                            </div>

                            <div className="text-left"><span className="font-medium">Trạng thái đơn:</span> {trangThaiDon}</div>
                            <div className="text-left"><span className="font-medium">Bước xử lý:</span> {buocXuLy}</div>

                            {/* Sản phẩm dịch vụ */}
                            {(() => {
                                const classDisplay = formatNiceClassHorizontal(maSPDVList);
                                const goodsSummary = formatGoodsSummarySingleLine(spdvDetails);
                                return (
                                    <div className="md:col-span-2 text-left space-y-1">
                                        <div>
                                            <span className="font-medium">
                                                Nhóm sản phẩm/dịch vụ
                                                {Array.isArray(maSPDVList) && maSPDVList.length > 1
                                                    ? ` (${maSPDVList.length} nhóm)`
                                                    : ""}
                                                :
                                            </span>{" "}
                                            <span className="text-gray-800 whitespace-normal break-words">
                                                {classDisplay || "—"}
                                            </span>
                                        </div>
                                        {goodsSummary.singleLine && (
                                            <div className="text-sm text-gray-700">
                                                <span className="font-medium text-gray-800">Danh mục hàng hóa/dịch vụ:</span>{" "}
                                                {expandGoodsList ? (
                                                    <div className="mt-1 space-y-1 pl-2 border-l-2 border-teal-200">
                                                        {goodsSummary.items.map((item, idx) => (
                                                            <div key={idx} className="leading-snug">
                                                                {item.label ? <b>[{item.label}] </b> : null}
                                                                <span>{item.text}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <span className="inline-block max-w-full align-bottom truncate" title={goodsSummary.singleLine}>
                                                        {goodsSummary.singleLine}
                                                    </span>
                                                )}
                                                {goodsSummary.singleLine.length > 100 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setExpandGoodsList((v) => !v)}
                                                        className="ml-2 text-xs text-teal-700 underline bg-transparent border-0 p-0 cursor-pointer"
                                                    >
                                                        {expandGoodsList ? "Thu gọn" : "Xem đầy đủ"}
                                                    </button>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                );
                            })()}

                            {/* Các mốc thời gian khác */}
                            <div className="text-left m-0 p-0">
                                <span className="font-medium">Ngày hoàn thành hồ sơ (dự kiến):</span> {ngayHoanThanhHSTL_DuKien}
                            </div>

                            <div className="text-left"><span className="font-medium">Ngày hoàn thành hồ sơ:</span> {ngayHoanThanhHSTL}</div>
                            <div className="text-left"><span className="font-medium">Trạng thái hoàn thiện hồ sơ:</span> {trangThaiHoanThanhHSTL}</div>

                            <div className="text-left"><span className="font-medium">Ngày KQ TĐ hình thức (dự kiến):</span> {ngayKQThamDinhHinhThuc_DuKien}</div>
                            <div className="text-left"><span className="font-medium">Ngày KQ TĐ hình thức:</span> {ngayKQThamDinhHinhThuc}</div>
                            <div className="text-left"><span className="font-medium">Ngày KQ TĐ hình thức sau KN:</span> {ngayKQThamDinhHinhThuc_DK_SauKN}</div>

                            <div className="text-left"><span className="font-medium">Ngày công bố (dự kiến):</span> {ngayCongBo_DuKien}</div>
                            <div className="text-left"><span className="font-medium">Ngày công bố:</span> {ngayCongBo}</div>

                            <div className="text-left"><span className="font-medium">Ngày KQ TĐ nội dung (dự kiến):</span> {ngayKQThamDinhND_DuKien}</div>
                            <div className="text-left"><span className="font-medium">Ngày KQ TĐ nội dung:</span> {ngayKQThamDinhND}</div>
                            <div className="text-left"><span className="font-medium">Ngày KQ TĐ nội dung sau KN:</span> {ngayKQThamDinhND_DK_SauKN}</div>
                            {/* <div className="text-left"><span className="font-medium">Trạng thái trả lời TĐND:</span> {trangThaiTraLoiKQThamDinhND}</div> */}

                            {ngayTraLoiKQThamDinhND_DuKien && (
                                <div className="text-left">
                                    <span className="font-medium">Ngày trả lời TĐND (dự kiến):</span> {ngayTraLoiKQThamDinhND_DuKien}
                                </div>
                            )}

                            {ngayTraLoiKQThamDinhND && (
                                <div className="text-left">
                                    <span className="font-medium">Ngày trả lời TĐND:</span> {ngayTraLoiKQThamDinhND}
                                </div>
                            )}

                            <div className="text-left"><span className="font-medium">Ngày thông báo cấp bằng:</span> {ngayThongBaoCapBang}</div>
                            <div className="text-left"><span className="font-medium">Trạng thái cấp bằng:</span> {trangThaiCapBang}</div>

                            {ngayNopYKien && (
                                <div className="text-left">
                                    <span className="font-medium">Ngày nộp ý kiến:</span> {ngayNopYKien}
                                </div>
                            )}

                            {ngayNhanKQYKien && (
                                <div className="text-left">
                                    <span className="font-medium">Ngày nhận KQ ý kiến:</span> {ngayNhanKQYKien}
                                </div>
                            )}

                            {ketQuaYKien && (
                                <div className="text-left">
                                    <span className="font-medium">Kết quả ý kiến:</span> {ketQuaYKien}
                                </div>
                            )}

                            {/* {ngayPhanHoiKQYKien && (
                                <div className="text-left">
                                    <span className="font-medium">Ngày phản hồi KQ ý kiến:</span> {ngayPhanHoiKQYKien}
                                </div>
                            )} */}


                            <div className="text-left"><span className="font-medium">Ngày nộp phí cấp bằng:</span> {ngayNopPhiCapBang}</div>
                            <div className="text-left"><span className="font-medium">Ngày nhận bằng:</span> {ngayNhanBang}</div>
                            <div className="text-left"><span className="font-medium">Ngày gửi bằng cho KH:</span> {ngayGuiBangChoKH}</div>

                            <div className="text-left"><span className="font-medium">Số bằng:</span> {soBang}</div>
                            <div className="text-left"><span className="font-medium">Ngày cấp bằng:</span> {ngayCapBang}</div>
                            <div className="text-left"><span className="font-medium">Ngày hết hạn bằng:</span> {ngayHetHanBang}</div>
                        </div>

                        {/* Danh sách tài liệu */}
                        <div className="mt-8">
                            <div className="text-lg font-semibold text-gray-700 mb-2">Danh sách tài liệu</div>
                            <table className="w-full text-sm border border-gray-200 rounded-md overflow-hidden">
                                <thead className="bg-gray-100 text-left">
                                    <tr>
                                        <th className="px-3 py-2 border-b">Tên tài liệu</th>
                                        <th className="px-3 py-2 border-b">Trạng thái</th>
                                        <th className="px-3 py-2 border-b">Link</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {taiLieuList?.length > 0 ? taiLieuList.map((item) => (
                                        <tr key={item.maTaiLieu} className="hover:bg-gray-50 text-left">
                                            <td className="px-3 py-2 border-b">{item.tenTaiLieu}</td>
                                            <td className="px-3 py-2 border-b">{item.trangThai}</td>
                                            <td className="px-3 py-2 border-b">
                                                {item.linkTaiLieu ? (
                                                    <a href={item.linkTaiLieu} className="text-blue-600 underline" target="_blank" rel="noreferrer">
                                                        Xem tài liệu
                                                    </a>
                                                ) : (
                                                    <span className="italic text-gray-400">Chưa có</span>
                                                )}
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr>
                                            <td colSpan="3" className="text-center text-gray-500 italic py-4">Không có tài liệu</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </Spin>

                <div className="flex justify-center gap-4 mt-4">
                    <button onClick={() => navigate(-1)} className="bg-gray-300 hover:bg-gray-400 px-4 py-2 rounded-lg">Quay lại</button>
                    {(role === "admin" || role === "staff") && (
                        <button
                            type="button"
                            onClick={() => navigate("/applicationadd", { state: { cloneFromMaDonDangKy: maDonDangKy } })}
                            className="bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg"
                        >
                            Sao chép đơn
                        </button>
                    )}
                </div>
                <div className="mt-4">
                    <ExportWordModal
                        data={{
                            maHoSoVuViec: maHoSoVuViec,
                            soDon: soDon,
                            trangThaiDon: trangThaiDon,
                            ngayNopDon: ngayNopDon,
                            maNhanHieu: maNhanHieu,
                            ngayHoanThanhHSTL_DuKien: ngayHoanThanhHSTL_DuKien,
                            ngayHoanThanhHSTL: ngayHoanThanhHSTL,
                            ngayKQThamDinhHinhThuc_DuKien: ngayKQThamDinhHinhThuc_DuKien,
                            ngayKQThamDinhHinhThuc: ngayKQThamDinhHinhThuc,

                            ngayCongBo_DuKien: ngayCongBo_DuKien,
                            ngayCongBo: ngayCongBo,

                        }}
                        fileName={`ThongDonDangKy_${maDonDangKy}`}
                    />
                </div>

            </div>
        </div>
    );
}

export default ApplicationDetail;
