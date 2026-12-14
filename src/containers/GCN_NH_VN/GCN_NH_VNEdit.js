//Chưa đẩy lên 29/09
import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import callAPI from "../../utils/api";
import { showSuccess, showError } from "../../components/commom/Notification";
import Select from "react-select";
import { Upload, Button, DatePicker, Checkbox, message } from "antd";
import { UploadOutlined } from "@ant-design/icons";
import dayjs from 'dayjs';
import { compressImageFileToDataUrl } from "../../utils/imageCompressHelper";
import { TINH_TRANG_PHAP_LY_OPTIONS } from "../../constants/gcnVnConstants";
function GCN_NH_VNEdit() {
    const { id } = useParams();
    const navigate = useNavigate();

    // State cho form GCN
    const [soBang, setSoBang] = useState("");
    const [soDon, setSoDon] = useState("");
    const [idKhachHang, setIdKhachHang] = useState("");
    const [idDoiTac, setIdDoiTac] = useState("");
    const [maKhachHang, setMaKhachHang] = useState(null);
    const [maDoiTac, setMaDoiTac] = useState(null);
    const [dsNhomSPDV, setDsNhomSPDV] = useState(null);
    const [maHoSo, setMaHoSo] = useState("");
    const [ghiChu, setGhiChu] = useState("");
    const [quyetDinhSo, setQuyetDinhSo] = useState("");
    const [maUyQuyen, setMaUyQuyen] = useState("");
    const [anhBang, setAnhBang] = useState(null);
    const [anhBangBase64, setAnhBangBase64] = useState(null);
    const [ngayNopDon, setNgayNopDon] = useState(null);
    const [ngayCapBang, setNgayCapBang] = useState(null);
    const [ngayHetHanBang, setNgayHetHanBang] = useState(null);
    const [chiTietNhomSPDV, setChiTietNhomSPDV] = useState("");
    const [mauSac, setMauSac] = useState("");
    const [productAndService, setProductAndService] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [partners, setPartners] = useState([]);
    const [soBangTouched, setSoBangTouched] = useState(false);
    const [maSPDVList, setMaSPDVList] = useState([]);
    const [brands, setBrands] = useState([]);
    const [maNhanHieu, setMaNhanHieu] = useState("");
    const [tenNhanHieu, setTenNhanHieu] = useState("");
    const [hanGiaHanBang, setHanGiaHanBang] = useState(null);
    const [hanNopTuyenThe, setHanNopTuyenThe] = useState(null);
    const [trangThaiBang, setTrangThaiBang] = useState(null);
    const [idGUQ, setIdGUQ] = useState(null);
    const [dsGiayUyQuyen, setDsGiayUyQuyen] = useState([]);
    const [maNguoiTiepNhan, setMaNguoiTiepNhan] = useState(null);
    const [tinhTrangPhapLy, setTinhTrangPhapLy] = useState("CON_HIEU_LUC");
    const [laBangChiDinhNghiepVu, setLaBangChiDinhNghiepVu] = useState(false);
    const [staffList, setStaffList] = useState([]);
    const [daiDienList, setDaiDienList] = useState([]);
    const [idDaiDienSHTT, setIdDaiDienSHTT] = useState(null);
    const [daiDienSHTT, setDaiDienSHTT] = useState("");
    const [soCongBao, setSoCongBao] = useState("");
    const [ngayCongBo, setNgayCongBo] = useState(null);
    const [ngayQuyetDinhCapBang, setNgayQuyetDinhCapBang] = useState(null);
    const [kenhNopDon, setKenhNopDon] = useState("QUOC_GIA");
    const [soDangKyQuocTe, setSoDangKyQuocTe] = useState("");
    const [loaiNhanHieu, setLoaiNhanHieu] = useState("THONG_THUONG");
    const [moTaNhanHieu, setMoTaNhanHieu] = useState("");
    const [tuyenBoLoaiTruBaoHo, setTuyenBoLoaiTruBaoHo] = useState("");
    const [maPhanLoaiVienna, setMaPhanLoaiVienna] = useState("");
    const [thongTinQuyenUuTien, setThongTinQuyenUuTien] = useState("");
    const statusOptions = [
        { value: "1", label: "Chưa xử lý" },
        { value: "2", label: "Đang xử lý gia hạn" },
        { value: "4", label: "Không xử lý gia hạn" },
    ];
    const hasSoBang = soBang.trim().length > 0;
    const selectedStatus = statusOptions.find(option => option.value === trangThaiBang)
        ?? (trangThaiBang === "Đã chuyển quyền" ? { value: trangThaiBang, label: trangThaiBang } : null);
    const isFormValid = hasSoBang && selectedStatus !== null;
    const fetchDetail = async () => {
        try {
            const response = await callAPI({
                method: "post",
                endpoint: "/gcn_nh/detail",
                data: { id },
            });

            if (response) {
                const item = response;

                // Gán dữ liệu từ API về state
                setSoBang(item.soBang || "");
                setTrangThaiBang(item.trangThaiBang == null ? null : String(item.trangThaiBang));
                setSoDon(item.soDon || "");
                setIdKhachHang(item.idKhachHang || "");
                setIdDoiTac(item.idDoiTac || "");
                setMaKhachHang(item.maKhachHang || null);
                setMaDoiTac(item.maDoiTac || null);
                setMaNhanHieu(item.maNhanHieu || null);
                setTenNhanHieu(item.tenNhanHieu || "");
                setMaHoSo(item.maHoSo || "");
                setQuyetDinhSo(item.quyetDinhSo || "");
                setMaUyQuyen(item.maUyQuyen || "");
                setGhiChu(item.ghiChu || "");
                setNgayNopDon(item.ngayNopDon || null);
                setNgayCapBang(item.ngayCapBang || null);
                setNgayHetHanBang(item.ngayHetHanBang || null);
                setHanGiaHanBang(item.hanGiaHan || null);
                setHanNopTuyenThe(item.hanNopTuyenThe || null);
                setChiTietNhomSPDV(item.chiTietNhomSPDV || "");
                setMauSac(item.mauSacNH || "");
                setProductAndService(item.productAndService || []);
                setDsNhomSPDV(item.dsNhomSPDV || null);
                setAnhBangBase64(item.anhBang || null);
                setIdGUQ(item.idGUQ || null);
                setMaNguoiTiepNhan(item.maNguoiTiepNhan || null);
                setTinhTrangPhapLy(item.tinhTrangPhapLy || "CON_HIEU_LUC");
                setLaBangChiDinhNghiepVu(Boolean(item.laBangChiDinhNghiepVu));
                setIdDaiDienSHTT(item.idDaiDienSHTT || item.daiDienSHTTInfo?.id || null);
                setDaiDienSHTT(item.daiDienSHTT || "");
                setSoCongBao(item.soCongBao || "");
                setNgayCongBo(item.ngayCongBo || null);
                setNgayQuyetDinhCapBang(item.ngayQuyetDinhCapBang || null);
                setKenhNopDon(item.kenhNopDon || "QUOC_GIA");
                setSoDangKyQuocTe(item.soDangKyQuocTe || "");
                setLoaiNhanHieu(item.loaiNhanHieu || "THONG_THUONG");
                setMoTaNhanHieu(item.moTaNhanHieu || "");
                setTuyenBoLoaiTruBaoHo(item.tuyenBoLoaiTruBaoHo || "");
                setMaPhanLoaiVienna(item.maPhanLoaiVienna || "");
                setThongTinQuyenUuTien(item.thongTinQuyenUuTien || "");
            }
        } catch (error) {
            console.error("❌ Lỗi khi lấy chi tiết GCN_NH:", error);
        }
    };


    useEffect(() => {
        if (id) fetchDetail();
    }, [id]);
    const handleFileChange = async (file) => {
        try {
            const { dataUrl, compressed } = await compressImageFileToDataUrl(file);
            setAnhBang(file);
            setAnhBangBase64(dataUrl);
            if (compressed) {
                message.info("Đã tự động tối ưu dung lượng ảnh bằng để phù hợp giới hạn lưu trữ.");
            }
        } catch (err) {
            message.error(err?.message || "Không thể xử lý ảnh bằng.");
        }
        return false; // chặn upload tự động
    };
    useEffect(() => {
        const fetchGiayUyQuyen = async () => {
            if (!idKhachHang) return;

            try {
                const res = await callAPI({
                    method: "post",
                    endpoint: "/power-of-attorney/all",
                    data: { idKhachHang },
                });

                // res giả sử là array [{ id, soGUQ, ... }]
                setDsGiayUyQuyen(res);
            } catch (error) {
                console.error("Lỗi khi lấy danh sách giấy ủy quyền:", error);
                setDsGiayUyQuyen([]);
            }
        };

        fetchGiayUyQuyen();
    }, [idKhachHang]);
    // Submit
    const handleEditGCN = async () => {
        if (!isFormValid) return;

        try {
            const payload = {
                id,
                soBang: soBang.trim(),
                trangThaiBang,
                soDon,
                idKhachHang: idKhachHang || null,
                idDoiTac: idDoiTac || null,
                maHoSo,
                quyetDinhSo,
                ghiChu,
                dsNhomSPDV: dsNhomSPDV,
                maUyQuyen,
                ngayNopDon,
                ngayCapBang,
                ngayHetHanBang,
                chiTietNhomSPDV,
                mauSacNH: mauSac,
                maNhanHieu: maNhanHieu || null,
                tenNhanHieu,
                hanGiaHan: hanGiaHanBang,
                hanNopTuyenThe,
                linkAnh: anhBang ? anhBangBase64 : undefined,
                anhBang: anhBang ? anhBangBase64 : undefined,
                anhBangBase64: anhBang ? anhBangBase64 : undefined,
                idGUQ,
                maNguoiTiepNhan: maNguoiTiepNhan || null,
                tinhTrangPhapLy: tinhTrangPhapLy || "CON_HIEU_LUC",
                laBangChiDinhNghiepVu: Boolean(laBangChiDinhNghiepVu),
                idDaiDienSHTT: idDaiDienSHTT || null,
                daiDienSHTT: daiDienSHTT || null,
                soCongBao: soCongBao || null,
                ngayCongBo: ngayCongBo || null,
                ngayQuyetDinhCapBang: ngayQuyetDinhCapBang || null,
                kenhNopDon: kenhNopDon || "QUOC_GIA",
                soDangKyQuocTe: soDangKyQuocTe || null,
                loaiNhanHieu: loaiNhanHieu || null,
                moTaNhanHieu: moTaNhanHieu || null,
                tuyenBoLoaiTruBaoHo: tuyenBoLoaiTruBaoHo || null,
                maPhanLoaiVienna: maPhanLoaiVienna || null,
                thongTinQuyenUuTien: thongTinQuyenUuTien || null,
            };

            await callAPI({
                method: "put",
                endpoint: "/gcn_nh_vn/edit",
                data: payload,
            });

            await showSuccess("Thành công!", "Cập nhật giấy chứng nhận thành công!");
            navigate(-1);
        } catch (error) {
            showError("Thất bại!", "Đã xảy ra lỗi.", error);
            console.error("Lỗi khi thêm giấy chứng nhận!", error);
        }
    };
    const fetchPartners = async () => {
        try {
            const response = await callAPI({ method: "post", endpoint: "/partner/all", data: {} });
            setPartners(response);
        } catch (error) { console.error(error); }
    };
    const fetchCustomers = async () => {
        try {
            const response = await callAPI({ method: "post", endpoint: "/customers/by-name", data: {} });
            setCustomers(response);
        } catch (error) { console.error(error); }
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
    const formatOptions = (data, idKey, valueKey, labelKey) => {
        return data.map(item => ({
            id: item[idKey],
            value: valueKey ? item[valueKey] : item[idKey],
            label: labelKey ? item[labelKey] : item[idKey]
        }));
    };
    const formatOptionsNew = (data, valueKey, labelKey) => {
        return data.map(item => ({
            value: item[valueKey],  // maNhanHieu (khóa chính)
            label: item[labelKey]   // tenNhanHieu (hiển thị)
        }));
    };

    const fetchStaff = async () => {
        try {
            const response = await callAPI({ method: "post", endpoint: "/staff/basiclist", data: {} });
            setStaffList(Array.isArray(response) ? response : response?.data || []);
        } catch (error) {
            setStaffList([]);
        }
    };

    const fetchDaiDien = async () => {
        try {
            const res = await callAPI({ method: "post", endpoint: "/dai-dien-shtt/shortlist", data: { maQuocGia: "VN" } });
            setDaiDienList(Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : []);
        } catch {
            setDaiDienList([]);
        }
    };

    useEffect(() => {
        fetchPartners();
        fetchCustomers();
        fetchItems();
        fetchBrands();
        fetchStaff();
        fetchDaiDien();
    }, []);

    const handleMaKhachHangChange = (selectedOption) => {
        if (selectedOption) {
            setMaKhachHang({ id: selectedOption.id, ma: selectedOption.value });
            setIdKhachHang(selectedOption.id);
        } else {
            setMaKhachHang(null);
            setIdKhachHang(null);
        }
    };
    const handleMaDoiTacChange = (selectedOption) => {
        if (selectedOption) {
            setMaDoiTac({ id: selectedOption.id, ma: selectedOption.value });
            setIdDoiTac(selectedOption.id);
        } else {
            setMaDoiTac(null);
            setIdDoiTac(null);
        }
    };

    return (
        <div className="p-1 bg-gray-100 flex items-center justify-center">
            <div className="bg-white p-4 rounded-lg shadow-md w-full max-w-4xl">
                <h2 className="text-2xl font-semibold text-gray-700 mb-4">
                    📌 Cập nhật Giấy chứng nhận Việt Nam
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div className="flex-1">
                        <label htmlFor="soBang" className="block text-gray-700 text-left">
                            Số bằng <span className="text-red-500">*</span>
                        </label>
                        <input
                            id="soBang"
                            type="text"
                            value={soBang}
                            onChange={(e) => {
                                setSoBang(e.target.value);
                                setSoBangTouched(true);
                            }}
                            required
                            placeholder="Nhập số bằng"
                            className="w-full p-2 mt-1 border rounded-lg text-input h-10"
                        />
                        {soBangTouched && !hasSoBang && (
                            <p className="text-red-500 text-xs mt-1 text-left">
                                Số bằng không được để trống
                            </p>
                        )}
                    </div>

                    <div>
                        <label className="block text-gray-700 text-left">
                            Số đơn
                        </label>
                        <input
                            type="text"
                            value={soDon}
                            onChange={(e) => setSoDon(e.target.value)}
                            placeholder="Nhập số đơn"
                            className="w-full p-2 mt-1 border rounded-lg text-input h-10"
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700 text-left">Ngày nộp đơn</label>
                        <DatePicker
                            value={ngayNopDon ? dayjs(ngayNopDon) : null}
                            onChange={(date) => {
                                const filingDate = date?.isValid() ? date : null;
                                setNgayNopDon(filingDate?.format("YYYY-MM-DD") ?? null);
                                setNgayHetHanBang(filingDate?.add(10, "year").format("YYYY-MM-DD") ?? null);
                                setHanGiaHanBang(filingDate?.add(9.5, "year").format("YYYY-MM-DD") ?? null);
                            }}
                            format="DD/MM/YYYY"
                            placeholder="Chọn ngày nộp đơn"
                            className="mt-1 w-full"
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700 text-left">Ngày hết hạn bằng</label>
                        <DatePicker
                            value={ngayHetHanBang ? dayjs(ngayHetHanBang) : null}
                            onChange={(date) => {
                                setNgayHetHanBang(
                                    date && date.isValid() ? date.format("YYYY-MM-DD") : null
                                );
                            }}
                            format="DD/MM/YYYY"
                            placeholder="Chọn ngày hết hạn bằng"
                            className="mt-1 w-full"
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700 text-left">Ngày cấp bằng</label>
                        <DatePicker
                            value={ngayCapBang ? dayjs(ngayCapBang) : null}
                            onChange={(date) => {
                                const grantDate = date?.isValid() ? date : null;
                                setNgayCapBang(grantDate?.format("YYYY-MM-DD") ?? null);
                                setHanNopTuyenThe(grantDate?.add(5, "year").format("YYYY-MM-DD") ?? null);
                            }}
                            format="DD/MM/YYYY"
                            placeholder="Chọn ngày cấp bằng"
                            className="mt-1 w-full"
                        />
                    </div>
                    <div className="flex-1">
                        <label className="block text-gray-700 text-left">Khách hàng</label>
                        <Select
                            options={formatOptions(customers, "id", "maKhachHang", "tenKhachHang")}
                            value={idKhachHang ? formatOptions(customers, "id", "maKhachHang", "tenKhachHang").find(opt => opt.id === idKhachHang) : null}
                            onChange={handleMaKhachHangChange}
                            placeholder="Chọn khách hàng"
                            className="w-full mt-1 rounded-lg text-left"
                            isClearable
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700 text-left">Đối tác</label>
                        <Select
                            options={formatOptions(partners, "id", "maDoiTac", "tenDoiTac")}
                            value={idDoiTac ? formatOptions(partners, "id", "maDoiTac", "tenDoiTac").find(opt => opt.id === idDoiTac) : null}
                            onChange={handleMaDoiTacChange}
                            placeholder="Chọn đối tác"
                            className="w-full mt-1 rounded-lg text-left"
                            isClearable
                        />
                    </div>
                    <div className="">
                        <label className="block text-gray-700 text-left mb-1">
                            Chọn nhãn hiệu
                        </label>
                        <Select
                            options={formatOptionsNew(brands, "maNhanHieu", "tenNhanHieu")}
                            value={
                                maNhanHieu
                                    ? formatOptionsNew(brands, "maNhanHieu", "tenNhanHieu").find(
                                        (opt) => opt.value === maNhanHieu
                                    )
                                    : null
                            }
                            onChange={(selectedOption) => {
                                const value = selectedOption?.value || "";
                                setMaNhanHieu(value);

                                const found = brands.find((b) => b.maNhanHieu === value);
                                setTenNhanHieu(found ? found.tenNhanHieu : "");
                            }}
                            isClearable
                            placeholder="Chọn nhãn hiệu"
                            className="mt-1 text-left"
                        />
                    </div>
                    <div className="w-full">
                        <label className="block text-gray-700 text-left">
                            Số giấy ủy quyền
                        </label>
                        <Select
                            options={formatOptionsNew(dsGiayUyQuyen, "id", "soGUQ")}
                            value={
                                idGUQ
                                    ? formatOptionsNew(dsGiayUyQuyen, "id", "soGUQ").find(
                                        (opt) => opt.value === idGUQ
                                    )
                                    : null
                            }
                            onChange={(selectedOption) =>
                                setIdGUQ(selectedOption ? selectedOption.value : null)
                            }
                            placeholder="Chọn số giấy ủy quyền"
                            className="w-full mt-1 rounded-lg text-left"
                            isClearable
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700 text-left">Danh sách nhóm Sản phẩm dịch vụ</label>
                        <input
                            type="text"
                            value={dsNhomSPDV ?? ""}
                            onChange={(e) => setDsNhomSPDV(e.target.value)}
                            placeholder="Nhập mã hồ sơ"
                            className="w-full p-2 mt-1 border rounded-lg text-input h-10"
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700 text-left">Mã hồ sơ</label>
                        <input
                            type="text"
                            value={maHoSo}
                            onChange={(e) => setMaHoSo(e.target.value)}
                            placeholder="Nhập mã hồ sơ"
                            className="w-full p-2 mt-1 border rounded-lg text-input h-10"
                        />
                    </div>

                    <div>
                        <label className="block text-gray-700 text-left">Quyết định số</label>
                        <input
                            type="text"
                            value={quyetDinhSo}
                            onChange={(e) => setQuyetDinhSo(e.target.value)}
                            placeholder="Nhập quyết định số"
                            className="w-full p-2 mt-1 border rounded-lg text-input h-10"
                        />
                    </div>

                    <div>
                        <label className="block text-gray-700 text-left">Mã ủy quyền</label>
                        <input
                            type="text"
                            value={maUyQuyen}
                            onChange={(e) => setMaUyQuyen(e.target.value)}
                            placeholder="Nhập mã ủy quyền"
                            className="w-full p-2 mt-1 border rounded-lg text-input h-10"
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700 text-left">Màu sắc nhãn hiệu</label>
                        <input
                            type="text"
                            value={mauSac}
                            onChange={(e) => setMauSac(e.target.value)}
                            placeholder="Nhập màu sắc nhãn hiệu"
                            className="w-full p-2 mt-1 border rounded-lg text-input h-10"
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700 text-left">Đại diện SHCN</label>
                        <Select
                            options={daiDienList.map((d) => ({ value: d.id, label: d.tenDaiDien }))}
                            value={daiDienList.map((d) => ({ value: d.id, label: d.tenDaiDien })).find((o) => o.value === idDaiDienSHTT) || null}
                            onChange={(opt) => {
                                setIdDaiDienSHTT(opt?.value || null);
                                setDaiDienSHTT(opt?.label || "");
                            }}
                            placeholder="Chọn đại diện SHCN"
                            className="w-full mt-1 rounded-lg text-left"
                            isClearable
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700 text-left">Số tập Công báo B</label>
                        <input
                            type="text"
                            value={soCongBao}
                            onChange={(e) => setSoCongBao(e.target.value)}
                            placeholder="VD: 465B"
                            className="w-full p-2 mt-1 border rounded-lg text-input h-10"
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700 text-left">Ngày công bố văn bằng</label>
                        <DatePicker
                            value={ngayCongBo ? dayjs(ngayCongBo) : null}
                            onChange={(date) => setNgayCongBo(date && date.isValid() ? date.format("YYYY-MM-DD") : null)}
                            format="DD/MM/YYYY"
                            placeholder="Chọn ngày công bố"
                            className="mt-1 w-full"
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700 text-left">Ngày QĐ cấp bằng</label>
                        <DatePicker
                            value={ngayQuyetDinhCapBang ? dayjs(ngayQuyetDinhCapBang) : null}
                            onChange={(date) => setNgayQuyetDinhCapBang(date && date.isValid() ? date.format("YYYY-MM-DD") : null)}
                            format="DD/MM/YYYY"
                            placeholder="Chọn ngày QĐ cấp bằng"
                            className="mt-1 w-full"
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700 text-left">Kênh nộp đơn</label>
                        <select
                            value={kenhNopDon}
                            onChange={(e) => setKenhNopDon(e.target.value)}
                            className="w-full p-2 mt-1 border rounded-lg text-input h-10"
                        >
                            <option value="QUOC_GIA">Quốc gia (VN)</option>
                            <option value="MADRID">Quốc tế (Madrid)</option>
                        </select>
                    </div>
                    {kenhNopDon === "MADRID" && (
                        <div>
                            <label className="block text-gray-700 text-left">Số ĐKQT Madrid</label>
                            <input
                                type="text"
                                value={soDangKyQuocTe}
                                onChange={(e) => setSoDangKyQuocTe(e.target.value)}
                                className="w-full p-2 mt-1 border rounded-lg text-input h-10"
                            />
                        </div>
                    )}
                    <div>
                        <label className="block text-gray-700 text-left">Loại nhãn hiệu</label>
                        <input
                            type="text"
                            value={loaiNhanHieu}
                            onChange={(e) => setLoaiNhanHieu(e.target.value)}
                            placeholder="THONG_THUONG / TAP_THE..."
                            className="w-full p-2 mt-1 border rounded-lg text-input h-10"
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700 text-left">Phân loại hình Vienna (531)</label>
                        <input
                            type="text"
                            value={maPhanLoaiVienna}
                            onChange={(e) => setMaPhanLoaiVienna(e.target.value)}
                            placeholder="VD: 26.01.01"
                            className="w-full p-2 mt-1 border rounded-lg text-input h-10"
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700 text-left">Yếu tố loại trừ bảo hộ</label>
                        <input
                            type="text"
                            value={tuyenBoLoaiTruBaoHo}
                            onChange={(e) => setTuyenBoLoaiTruBaoHo(e.target.value)}
                            placeholder="Disclaimer (nếu có)"
                            className="w-full p-2 mt-1 border rounded-lg text-input h-10"
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700 text-left">Thông tin quyền ưu tiên</label>
                        <input
                            type="text"
                            value={thongTinQuyenUuTien}
                            onChange={(e) => setThongTinQuyenUuTien(e.target.value)}
                            placeholder="Số đơn / ngày / nước ưu tiên"
                            className="w-full p-2 mt-1 border rounded-lg text-input h-10"
                        />
                    </div>
                    <div className="col-span-2">
                        <label className="block text-gray-700 text-left">Mô tả nhãn hiệu</label>
                        <textarea
                            rows={2}
                            value={moTaNhanHieu}
                            onChange={(e) => setMoTaNhanHieu(e.target.value)}
                            placeholder="Mô tả đặc điểm nhãn hiệu trên văn bằng"
                            className="w-full p-2 mt-1 border rounded-lg text-input"
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700 text-left">Hạn gia hạn bằng</label>
                        <DatePicker
                            value={hanGiaHanBang ? dayjs(hanGiaHanBang) : null}
                            onChange={(date) => {
                                setHanGiaHanBang(
                                    date && date.isValid() ? date.format("YYYY-MM-DD") : null
                                );
                            }}
                            format="DD/MM/YYYY"
                            placeholder="Chọn hạn gia hạn bằng"
                            className="mt-1 w-full"
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700 text-left">Hạn nộp tuyên thệ</label>
                        <DatePicker
                            value={hanNopTuyenThe ? dayjs(hanNopTuyenThe) : null}
                            onChange={(date) => {
                                setHanNopTuyenThe(
                                    date && date.isValid() ? date.format("YYYY-MM-DD") : null
                                );
                            }}
                            format="DD/MM/YYYY"
                            placeholder="Chọn hạn nộp tuyên thệ"
                            className="mt-1 w-full"
                        />
                    </div>
                    <div>
                        <label htmlFor="trangThaiBang" className="block text-gray-700 text-left">
                            Trạng thái bằng{" "}
                            <span className="text-red-500">*</span>
                        </label>

                        <Select
                            inputId="trangThaiBang"
                            options={statusOptions}
                            value={selectedStatus}
                            onChange={(option) => setTrangThaiBang(option?.value ?? null)}
                            placeholder="Chọn trạng thái bằng"
                            isClearable
                            required
                            className="w-full mt-1 rounded-lg text-left"
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700 text-left">Người phụ trách</label>
                        <Select
                            options={(staffList || []).map((s) => ({
                                value: s.maNhanSu,
                                label: `${s.hoTen || s.maNhanSu}${s.maNhanSu ? ` (${s.maNhanSu})` : ""}`,
                            }))}
                            value={
                                maNguoiTiepNhan
                                    ? (staffList || [])
                                        .map((s) => ({
                                            value: s.maNhanSu,
                                            label: `${s.hoTen || s.maNhanSu}${s.maNhanSu ? ` (${s.maNhanSu})` : ""}`,
                                        }))
                                        .find((o) => o.value === maNguoiTiepNhan) || {
                                            value: maNguoiTiepNhan,
                                            label: maNguoiTiepNhan,
                                        }
                                    : null
                            }
                            onChange={(opt) => setMaNguoiTiepNhan(opt?.value || null)}
                            placeholder="Chọn người phụ trách"
                            isClearable
                            className="w-full mt-1 rounded-lg text-left"
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700 text-left">Tình trạng pháp lý văn bằng</label>
                        <Select
                            options={TINH_TRANG_PHAP_LY_OPTIONS}
                            value={
                                TINH_TRANG_PHAP_LY_OPTIONS.find((o) => o.value === tinhTrangPhapLy) || null
                            }
                            onChange={(opt) => setTinhTrangPhapLy(opt?.value || "CON_HIEU_LUC")}
                            placeholder="Chọn tình trạng pháp lý"
                            className="w-full mt-1 rounded-lg text-left"
                        />
                    </div>
                    <div className="flex items-center pt-5">
                        <Checkbox
                            checked={laBangChiDinhNghiepVu}
                            onChange={(e) => setLaBangChiDinhNghiepVu(e.target.checked)}
                        >
                            Văn bằng chỉ định nghiệp vụ
                        </Checkbox>
                    </div>
                    <div>
                        <label className="block text-gray-700 text-left">Ảnh bằng</label>
                        <Upload
                            beforeUpload={handleFileChange}
                            maxCount={1}
                            accept=".jpg,.jpeg,.png"
                            showUploadList={false}
                            className="w-full"
                        >
                            <Button icon={<UploadOutlined />} className="w-full">
                                Chọn file
                            </Button>
                        </Upload>

                        {(anhBang || anhBangBase64) && (
                            <div className="mt-3">
                                {anhBang && (
                                    <p className="text-green-600">
                                        ✔️ Đã chọn: {anhBang.name}
                                    </p>
                                )}

                                <img
                                    src={
                                        `${anhBangBase64}` // khi lấy từ API
                                    }
                                    alt="preview"
                                    className="mt-2 rounded-lg border w-64 h-auto"
                                />
                            </div>
                        )}
                    </div>

                    <div className="md:col-span-2">
                        <label className="block text-gray-700 text-left">Chi tiết nhóm sản phẩm dịch vụ</label>
                        <textarea
                            value={chiTietNhomSPDV}
                            onChange={(e) => setChiTietNhomSPDV(e.target.value)}
                            placeholder="Nhập ghi chú"
                            className="w-full p-2 mt-1 border rounded-lg text-input h-10"
                            rows="3"
                        ></textarea>
                    </div>
                    <div className="md:col-span-2">
                        <label className="block text-gray-700 text-left">Ghi chú</label>
                        <textarea
                            value={ghiChu}
                            onChange={(e) => setGhiChu(e.target.value)}
                            placeholder="Nhập ghi chú"
                            className="w-full p-2 mt-1 border rounded-lg text-input h-10"
                            rows="3"
                        ></textarea>
                    </div>
                </div>
                <div className="flex justify-center gap-4 mt-4">
                    <button
                        className="bg-gray-300 hover:bg-gray-400 px-4 py-2 rounded-lg"
                        onClick={() => navigate(-1)}
                    >
                        Quay lại
                    </button>
                    <button
                        onClick={handleEditGCN}
                        disabled={!isFormValid}
                        className={`px-4 py-2 rounded-lg text-white ${isFormValid
                            ? "bg-blue-600 hover:bg-blue-700"
                            : "bg-blue-300 cursor-not-allowed"
                            }`}
                    >
                        Lưu thông tin
                    </button>
                </div>
            </div>
        </div>
    );
}

export default GCN_NH_VNEdit;
