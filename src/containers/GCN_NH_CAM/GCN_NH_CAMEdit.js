//Chưa đẩy lên 29/09
import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import callAPI from "../../utils/api";
import { showSuccess, showError } from "../../components/commom/Notification";
import Select from "react-select";
import { Upload, Button, DatePicker, Radio } from "antd";
import { UploadOutlined } from "@ant-design/icons";
import dayjs from 'dayjs';
import {
    GCN_CAM_STATUS_OPTIONS,
    AFFIDAVIT_TYPE_OPTIONS,
    TRANG_THAI_HIEU_LUC_KH_OPTIONS,
    AFFIDAVIT_STATUS_OPTIONS,
    LY_DO_CHAM_DUT_HUY_BO_KH_OPTIONS,
    calcNextAffidavitDeadline,
    calcAffidavitWindow,
    calcRenewalWindowKH,
    calcGracePeriodKH,
    calcHanPhanDoiSauCapBang,
    suggestIsECertKH,
} from "../../constants/gcnCamConstants";
function GCN_NH_CAMEdit() {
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
    const [errors, setErrors] = useState({});
    const [maSPDVList, setMaSPDVList] = useState([]);
    const [brands, setBrands] = useState([]);
    const [maNhanHieu, setMaNhanHieu] = useState("");
    const [tenNhanHieu, setTenNhanHieu] = useState("");
    const [hanGiaHanBang, setHanGiaHanBang] = useState(null);
    const [hanNopTuyenThe, setHanNopTuyenThe] = useState(null);
    const [ngayNopYCTuyenThe, setNgayNopYCTuyenThe] = useState(null);
    const [loaiTuyenThe, setLoaiTuyenThe] = useState(null);
    const [ngayGhiNhanTuyenThe, setNgayGhiNhanTuyenThe] = useState(null);
    const [trangThaiBang, setTrangThaiBang] = useState(null);
    const [idGUQ, setIdGUQ] = useState(null);
    const [dsGiayUyQuyen, setDsGiayUyQuyen] = useState([]);

    // Các trường pháp lý & văn bằng điện tử Campuchia
    const [ngayCongBo, setNgayCongBo] = useState(null);
    const [soCongBao, setSoCongBao] = useState("");
    const [hanPhanDoi, setHanPhanDoi] = useState(null);
    const [laVanBangDienTu, setLaVanBangDienTu] = useState(false);
    const userPickedVanBangTypeRef = useRef(false);
    const [fileVanBangDienTu, setFileVanBangDienTu] = useState("");
    const [uploadingECert, setUploadingECert] = useState(false);
    const [maXacThucDienTu, setMaXacThucDienTu] = useState("");
    const [thongTinChuKySo, setThongTinChuKySo] = useState("");
    const [trangThaiHieuLucKH, setTrangThaiHieuLucKH] = useState("DA_CAP_CHO_CONG_BO");
    const [tinhTrangAffidavit, setTinhTrangAffidavit] = useState("CHUA_DEN_HAN");
    const [lyDoChamDutHuyBo, setLyDoChamDutHuyBo] = useState(null);
    const [ngayChamDutHuyBo, setNgayChamDutHuyBo] = useState(null);
    const [diaChiGiaoDichDaiDienKH, setDiaChiGiaoDichDaiDienKH] = useState("");
    const [tuyenBoLoaiTruBaoHo, setTuyenBoLoaiTruBaoHo] = useState("");
    const [thongTinQuyenUuTien, setThongTinQuyenUuTien] = useState("");
    const [ngayGiaHanGanNhat, setNgayGiaHanGanNhat] = useState(null);
    const [chuKyHienTai, setChuKyHienTai] = useState(0);
    const [ngayMoNopTuyenThe, setNgayMoNopTuyenThe] = useState(null);
    const [hanChotNopTuyenThe, setHanChotNopTuyenThe] = useState(null);
    const [ngayMoGiaHan, setNgayMoGiaHan] = useState(null);
    const [hanAnHanGiaHan, setHanAnHanGiaHan] = useState(null);
    const [showAdvanced, setShowAdvanced] = useState(false);

    const selectedStatus = GCN_CAM_STATUS_OPTIONS.find(option => option.value === trangThaiBang) ?? null;
    const isFormValid = Boolean(soBang.trim()) && (selectedStatus !== null || Boolean(trangThaiHieuLucKH));

    const handleUploadECert = async (file) => {
        setUploadingECert(true);
        try {
            const formData = new FormData();
            formData.append("file", file);
            const res = await callAPI({
                method: "post",
                endpoint: "/upload",
                data: formData,
            });
            const uploadedPath = res?.filePath || res?.filename || res?.url || res?.data?.filePath || res?.data?.filename;
            if (uploadedPath) {
                setFileVanBangDienTu(uploadedPath);
                showSuccess("Thành công", "Đã tải lên tệp văn bằng điện tử.");
            } else {
                showError("Thất bại", "Không nhận được đường dẫn tệp sau khi tải lên.");
            }
        } catch (err) {
            showError("Lỗi tải tệp", err?.message || "Không thể tải lên tệp văn bằng điện tử.");
        } finally {
            setUploadingECert(false);
        }
        return false;
    };
    const fetchDetail = async () => {
        try {
            const response = await callAPI({
                method: "post",
                endpoint: "/gcn_nh_kh/detail",
                data: { id },
            });

            if (response) {
                const item = response;

                // Gán dữ liệu từ API về state
                setSoBang(item.soBang || "");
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
                setHanGiaHanBang(item.hanGiaHan || item.hanGiaHanBang || null);
                setHanNopTuyenThe(item.hanNopTuyenThe || null);
                setNgayNopYCTuyenThe(item.ngayNopYCTuyenThe || null);
                setLoaiTuyenThe(item.loaiTuyenThe || null);
                setNgayGhiNhanTuyenThe(item.ngayGhiNhanTuyenThe || null);
                setTrangThaiBang(item.trangThaiBang == null ? null : String(item.trangThaiBang).trim());
                setChiTietNhomSPDV(item.chiTietNhomSPDV || "");
                setMauSac(item.mauSacNH || "");
                setProductAndService(item.productAndService || []);
                setDsNhomSPDV(item.dsNhomSPDV || null);
                setAnhBangBase64(item.anhBang || null);
                setIdGUQ(item.idGUQ || null);
                setNgayCongBo(item.ngayCongBo || null);
                setSoCongBao(item.soCongBao || "");
                setHanPhanDoi(item.hanPhanDoi || null);
                const hasExplicitECert =
                    item.laVanBangDienTu !== undefined && item.laVanBangDienTu !== null;
                setLaVanBangDienTu(
                    hasExplicitECert
                        ? Boolean(item.laVanBangDienTu)
                        : suggestIsECertKH(item.ngayCapBang)
                );
                userPickedVanBangTypeRef.current = hasExplicitECert;
                setFileVanBangDienTu(item.fileVanBangDienTu || "");
                setMaXacThucDienTu(item.maXacThucDienTu || "");
                setThongTinChuKySo(item.thongTinChuKySo || "");
                setTrangThaiHieuLucKH(item.trangThaiHieuLucKH || "DA_CAP_CHO_CONG_BO");
                setTinhTrangAffidavit(item.tinhTrangAffidavit || "CHUA_DEN_HAN");
                setLyDoChamDutHuyBo(item.lyDoChamDutHuyBo || null);
                setNgayChamDutHuyBo(item.ngayChamDutHuyBo || null);
                setDiaChiGiaoDichDaiDienKH(item.diaChiGiaoDichDaiDienKH || "");
                setTuyenBoLoaiTruBaoHo(item.tuyenBoLoaiTruBaoHo || "");
                setThongTinQuyenUuTien(item.thongTinQuyenUuTien || "");
                setNgayGiaHanGanNhat(item.ngayGiaHanGanNhat || null);
                setChuKyHienTai(item.chuKyHienTai ?? 0);
                setNgayMoNopTuyenThe(item.ngayMoNopTuyenThe || null);
                setHanChotNopTuyenThe(item.hanChotNopTuyenThe || null);
                setNgayMoGiaHan(item.ngayMoGiaHan || null);
                setHanAnHanGiaHan(item.hanAnHanGiaHan || null);
            }
        } catch (error) {
            console.error("❌ Lỗi khi lấy chi tiết GCN_NH:", error);
        }
    };


    useEffect(() => {
        if (id) fetchDetail();
    }, [id]);
    const handleFileChange = async (file) => {
        setAnhBang(file);

        const reader = new FileReader();
        reader.onloadend = () => {
            setAnhBangBase64(reader.result); // Base64 string
        };
        reader.readAsDataURL(file); // đọc file thành base64
        return false; // chặn upload tự động
    };
    // Validate
    const validateField = (field, value) => {
        let error = "";
        if (!value || (typeof value === "string" && !value.trim())) {
            if (field === "soBang") error = "Số bằng không được để trống";
        }

        setErrors((prevErrors) => ({
            ...prevErrors,
            [field]: error,
        }));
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
                soDon: soDon || null,
                idKhachHang: idKhachHang || null,
                idDoiTac: idDoiTac || null,
                maHoSo: maHoSo || null,
                quyetDinhSo: quyetDinhSo || null,
                ghiChu: ghiChu || null,
                dsNhomSPDV: dsNhomSPDV || null,
                maUyQuyen: maUyQuyen || null,
                ngayNopDon: ngayNopDon || null,
                ngayCapBang: ngayCapBang || null,
                ngayHetHanBang: ngayHetHanBang || null,
                chiTietNhomSPDV: chiTietNhomSPDV || null,
                mauSacNH: mauSac || null,
                maNhanHieu: maNhanHieu || null,
                tenNhanHieu: tenNhanHieu || null,
                hanGiaHan: hanGiaHanBang || null,
                hanGiaHanBang: hanGiaHanBang || null,
                hanNopTuyenThe: hanNopTuyenThe || null,
                ngayMoNopTuyenThe: ngayMoNopTuyenThe || null,
                hanChotNopTuyenThe: hanChotNopTuyenThe || null,
                ngayMoGiaHan: ngayMoGiaHan || null,
                hanAnHanGiaHan: hanAnHanGiaHan || null,
                ngayNopYCTuyenThe: ngayNopYCTuyenThe || null,
                loaiTuyenThe: loaiTuyenThe || null,
                ngayGhiNhanTuyenThe: ngayGhiNhanTuyenThe || null,
                trangThaiBang,
                trangThaiHieuLucKH,
                tinhTrangAffidavit,
                lyDoChamDutHuyBo: (trangThaiHieuLucKH === "CHAM_DUT_HIEU_LUC" || trangThaiHieuLucKH === "BI_HUY_BO") ? (lyDoChamDutHuyBo || null) : null,
                ngayChamDutHuyBo: (trangThaiHieuLucKH === "CHAM_DUT_HIEU_LUC" || trangThaiHieuLucKH === "BI_HUY_BO") ? (ngayChamDutHuyBo || null) : null,
                ngayCongBo: ngayCongBo || null,
                soCongBao: soCongBao?.trim() || null,
                hanPhanDoi: hanPhanDoi || null,
                laVanBangDienTu: laVanBangDienTu,
                fileVanBangDienTu: fileVanBangDienTu || null,
                maXacThucDienTu: maXacThucDienTu?.trim() || null,
                thongTinChuKySo: thongTinChuKySo?.trim() || null,
                diaChiGiaoDichDaiDienKH: diaChiGiaoDichDaiDienKH?.trim() || null,
                tuyenBoLoaiTruBaoHo: tuyenBoLoaiTruBaoHo?.trim() || null,
                thongTinQuyenUuTien: thongTinQuyenUuTien?.trim() || null,
                ngayGiaHanGanNhat: ngayGiaHanGanNhat || null,
                chuKyHienTai: Number(chuKyHienTai) || 0,
                anhBang: anhBang ? anhBangBase64 : undefined,
                anhBangBase64: anhBang ? anhBangBase64 : undefined,
                idGUQ: idGUQ || null,
            };

            await callAPI({
                method: "put",
                endpoint: "/gcn_nh_cam/edit",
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

    useEffect(() => {
        fetchPartners();
        fetchCustomers();
        fetchItems();
        fetchBrands();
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
                    📌 Cập nhật Giấy chứng nhận (Văn bằng) Campuchia
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div className="flex-1">
                        <label htmlFor="soBang" className="block text-gray-700 text-left">
                            Số bằng <span className="text-red-500">*</span>
                        </label>
                        <input
                            id="soBang"
                            required
                            type="text"
                            value={soBang}
                            onChange={(e) => {
                                setSoBang(e.target.value);
                                validateField("soBang", e.target.value);
                            }}
                            placeholder="Nhập số bằng"
                            className="w-full p-2 mt-1 border rounded-lg text-input h-10"
                        />
                        {errors.soBang && (
                            <p className="text-red-500 text-xs mt-1 text-left">
                                {errors.soBang}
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
                            onChange={(e) => {
                                setSoDon(e.target.value);
                            }}
                            placeholder="Nhập số đơn"
                            className="w-full p-2 mt-1 border rounded-lg text-input h-10"
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700 text-left">Ngày nộp đơn</label>
                        <DatePicker
                            value={ngayNopDon ? dayjs(ngayNopDon) : null}
                            onChange={(date) => {
                                if (dayjs.isDayjs(date) && date.isValid()) {
                                    const formatted = date.format("YYYY-MM-DD");
                                    const rw = calcRenewalWindowKH({ ngayNopDon: formatted });
                                    const grace = calcGracePeriodKH(rw.ngayHetHanBang);
                                    setNgayNopDon(formatted);
                                    setNgayHetHanBang(rw.ngayHetHanBang);
                                    setHanGiaHanBang(rw.hanGiaHan);
                                    setNgayMoGiaHan(rw.ngayMoGiaHan);
                                    setHanAnHanGiaHan(grace.hanAnHanGiaHan);
                                } else {
                                    setNgayNopDon(null);
                                }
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
                                const val = date && date.isValid() ? date.format("YYYY-MM-DD") : null;
                                setNgayHetHanBang(val);
                                if (val) {
                                    const rw = calcRenewalWindowKH({ ngayHetHanBang: val });
                                    const grace = calcGracePeriodKH(val);
                                    setHanGiaHanBang(rw.hanGiaHan);
                                    setNgayMoGiaHan(rw.ngayMoGiaHan);
                                    setHanAnHanGiaHan(grace.hanAnHanGiaHan);
                                }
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
                                const val = date && date.isValid() ? date.format("YYYY-MM-DD") : null;
                                setNgayCapBang(val);
                                const win = calcAffidavitWindow({ ngayCapBang: val, ngayGiaHanGanNhat });
                                setNgayMoNopTuyenThe(win.ngayMoNopTuyenThe);
                                setHanChotNopTuyenThe(win.hanChotNopTuyenThe);
                                setHanNopTuyenThe(win.hanChotNopTuyenThe);
                                if (!userPickedVanBangTypeRef.current) {
                                    setLaVanBangDienTu(suggestIsECertKH(val));
                                }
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
                                validateField("maNhanHieu", value);

                                const found = brands.find((b) => b.maNhanHieu === value);
                                setTenNhanHieu(found ? found.tenNhanHieu : "");
                            }}
                            isClearable
                            placeholder="Chọn nhãn hiệu"
                            className="mt-1 text-left"
                        />
                        {errors?.maNhanHieu && (
                            <p className="text-red-500 text-xs mt-1 text-left">
                                {errors.maNhanHieu}
                            </p>
                        )}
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
                            placeholder="Nhập danh sách nhóm SPDV"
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
                        <label className="block text-gray-700 text-left">Tuyên bố loại trừ phạm vi bảo hộ (Disclaimer)</label>
                        <input
                            type="text"
                            value={tuyenBoLoaiTruBaoHo}
                            onChange={(e) => setTuyenBoLoaiTruBaoHo(e.target.value)}
                            placeholder="Thành phần không được bảo hộ riêng..."
                            className="w-full p-2 mt-1 border rounded-lg text-input h-10"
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
                        <label className="block text-gray-700 text-left">Mở nộp Affidavit (+5 năm)</label>
                        <DatePicker
                            value={ngayMoNopTuyenThe ? dayjs(ngayMoNopTuyenThe) : null}
                            format="DD/MM/YYYY"
                            placeholder="Tự tính từ ngày cấp bằng"
                            disabled
                            className="mt-1 w-full"
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700 text-left">Hạn nộp tuyên thệ (+6 năm)</label>
                        <DatePicker
                            value={hanNopTuyenThe ? dayjs(hanNopTuyenThe) : null}
                            onChange={(date) => {
                                const val = date && date.isValid() ? date.format("YYYY-MM-DD") : null;
                                setHanNopTuyenThe(val);
                                setHanChotNopTuyenThe(val);
                            }}
                            format="DD/MM/YYYY"
                            placeholder="Chọn hạn nộp tuyên thệ"
                            className="mt-1 w-full"
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700 text-left">Ngày nộp YC ghi nhận tuyên thệ</label>
                        <DatePicker
                            value={ngayNopYCTuyenThe ? dayjs(ngayNopYCTuyenThe) : null}
                            onChange={(date) => {
                                setNgayNopYCTuyenThe(
                                    date && date.isValid() ? date.format("YYYY-MM-DD") : null
                                );
                            }}
                            format="DD/MM/YYYY"
                            placeholder="Chọn ngày nộp YC tuyên thệ"
                            className="mt-1 w-full"
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700 text-left">Loại tuyên thệ (Affidavit)</label>
                        <Select
                            options={AFFIDAVIT_TYPE_OPTIONS}
                            value={AFFIDAVIT_TYPE_OPTIONS.find(opt => opt.value === loaiTuyenThe) || null}
                            onChange={(option) => {
                                const val = option ? option.value : null;
                                setLoaiTuyenThe(val);
                                if (ngayGhiNhanTuyenThe && val) {
                                    setTrangThaiBang(val === "SU_DUNG" ? "6" : "7");
                                }
                            }}
                            placeholder="Chọn loại tuyên thệ"
                            isClearable
                            className="w-full mt-1 rounded-lg text-left"
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700 text-left">Ngày ghi nhận tuyên thệ</label>
                        <DatePicker
                            value={ngayGhiNhanTuyenThe ? dayjs(ngayGhiNhanTuyenThe) : null}
                            onChange={(date) => {
                                const val = date && date.isValid() ? date.format("YYYY-MM-DD") : null;
                                setNgayGhiNhanTuyenThe(val);
                                if (val && loaiTuyenThe) {
                                    setTrangThaiBang(loaiTuyenThe === "SU_DUNG" ? "6" : "7");
                                    setTinhTrangAffidavit("DA_GHI_NHAN");
                                }
                            }}
                            format="DD/MM/YYYY"
                            placeholder="Chọn ngày ghi nhận tuyên thệ"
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
                            options={GCN_CAM_STATUS_OPTIONS}
                            value={selectedStatus}
                            onChange={(option) => setTrangThaiBang(option?.value ?? null)}
                            placeholder="Chọn trạng thái bằng"
                            isClearable
                            required
                            className="w-full mt-1 rounded-lg text-left"
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700 text-left">Tình trạng Affidavit</label>
                        <Select
                            options={AFFIDAVIT_STATUS_OPTIONS}
                            value={AFFIDAVIT_STATUS_OPTIONS.find((o) => o.value === tinhTrangAffidavit) || null}
                            onChange={(opt) => setTinhTrangAffidavit(opt?.value || "CHUA_DEN_HAN")}
                            placeholder="Chọn tình trạng Affidavit"
                            className="w-full mt-1 rounded-lg text-left"
                        />
                    </div>
                    <div className="md:col-span-2">
                        <button
                            type="button"
                            onClick={() => setShowAdvanced((prev) => !prev)}
                            className="text-sm font-medium text-[#009999] hover:text-[#007a7a] flex items-center gap-1 bg-transparent border-0 p-0 cursor-pointer"
                        >
                            <span>{showAdvanced ? "▾" : "▸"}</span>
                            <span>Thông tin mở rộng (Công bố, phản đối, chấm dứt...)</span>
                        </button>
                    </div>
                    {showAdvanced && (
                        <>
                            <div>
                                <label className="block text-gray-700 text-left">Trạng thái hiệu lực văn bằng (KH)</label>
                                <Select
                                    options={TRANG_THAI_HIEU_LUC_KH_OPTIONS}
                                    value={TRANG_THAI_HIEU_LUC_KH_OPTIONS.find((o) => o.value === trangThaiHieuLucKH) || null}
                                    onChange={(opt) => setTrangThaiHieuLucKH(opt?.value || "DA_CAP_CHO_CONG_BO")}
                                    placeholder="Chọn trạng thái hiệu lực"
                                    className="w-full mt-1 rounded-lg text-left"
                                />
                            </div>
                            {(trangThaiHieuLucKH === "CHAM_DUT_HIEU_LUC" || trangThaiHieuLucKH === "BI_HUY_BO") && (
                                <>
                                    <div>
                                        <label className="block text-gray-700 text-left">Lý do chấm dứt / hủy bỏ (7 nhóm KH)</label>
                                        <Select
                                            options={LY_DO_CHAM_DUT_HUY_BO_KH_OPTIONS}
                                            value={LY_DO_CHAM_DUT_HUY_BO_KH_OPTIONS.find((o) => o.value === lyDoChamDutHuyBo) || null}
                                            onChange={(opt) => setLyDoChamDutHuyBo(opt?.value || null)}
                                            placeholder="Chọn lý do chấm dứt / hủy bỏ"
                                            isClearable
                                            className="w-full mt-1 rounded-lg text-left"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-gray-700 text-left">Ngày chấm dứt / hủy bỏ</label>
                                        <DatePicker
                                            value={ngayChamDutHuyBo ? dayjs(ngayChamDutHuyBo) : null}
                                            onChange={(d) => setNgayChamDutHuyBo(d && d.isValid() ? d.format("YYYY-MM-DD") : null)}
                                            format="DD/MM/YYYY"
                                            className="mt-1 w-full"
                                        />
                                    </div>
                                </>
                            )}
                            <div>
                                <label className="block text-gray-700 text-left">Ngày công bố (Công báo KH)</label>
                                <DatePicker
                                    value={ngayCongBo ? dayjs(ngayCongBo) : null}
                                    onChange={(d) => {
                                        const val = d && d.isValid() ? d.format("YYYY-MM-DD") : null;
                                        setNgayCongBo(val);
                                        setHanPhanDoi(val ? calcHanPhanDoiSauCapBang(val) : null);
                                    }}
                                    format="DD/MM/YYYY"
                                    className="mt-1 w-full"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 text-left">Số công báo</label>
                                <input
                                    type="text"
                                    value={soCongBao}
                                    onChange={(e) => setSoCongBao(e.target.value)}
                                    placeholder="Số công báo"
                                    className="w-full p-2 mt-1 border rounded-lg text-input h-10"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 text-left">Hạn phản đối (+90 ngày)</label>
                                <DatePicker
                                    value={hanPhanDoi ? dayjs(hanPhanDoi) : null}
                                    onChange={(d) => setHanPhanDoi(d && d.isValid() ? d.format("YYYY-MM-DD") : null)}
                                    format="DD/MM/YYYY"
                                    className="mt-1 w-full"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 text-left">Ngày gia hạn gần nhất &amp; Chu kỳ</label>
                                <div className="flex gap-2 mt-1">
                                    <DatePicker
                                        value={ngayGiaHanGanNhat ? dayjs(ngayGiaHanGanNhat) : null}
                                        onChange={(d) => {
                                            const val = d && d.isValid() ? d.format("YYYY-MM-DD") : null;
                                            setNgayGiaHanGanNhat(val);
                                            const win = calcAffidavitWindow({ ngayCapBang, ngayGiaHanGanNhat: val });
                                            setNgayMoNopTuyenThe(win.ngayMoNopTuyenThe);
                                            setHanChotNopTuyenThe(win.hanChotNopTuyenThe);
                                            setHanNopTuyenThe(win.hanChotNopTuyenThe);
                                        }}
                                        format="DD/MM/YYYY"
                                        placeholder="Ngày gia hạn gần nhất"
                                        className="flex-1"
                                    />
                                    <input
                                        type="number"
                                        min={0}
                                        value={chuKyHienTai}
                                        onChange={(e) => setChuKyHienTai(e.target.value)}
                                        placeholder="Chu kỳ"
                                        title="Chu kỳ hiện tại"
                                        className="w-20 p-2 border rounded-lg text-input h-10"
                                    />
                                </div>
                            </div>
                        </>
                    )}
                    <div className="md:col-span-2 p-3 rounded-lg border border-teal-200 bg-teal-50/40 grid grid-cols-1 md:grid-cols-2 gap-3 text-left">
                        <div className="md:col-span-2 flex items-center flex-wrap gap-3">
                            <span className="font-semibold text-sm text-[#009999]">
                                Hình thức văn bằng:
                            </span>
                            <Radio.Group
                                value={Boolean(laVanBangDienTu)}
                                onChange={(e) => {
                                    userPickedVanBangTypeRef.current = true;
                                    setLaVanBangDienTu(Boolean(e.target.value));
                                }}
                            >
                                <Radio value={false}>Văn bằng giấy</Radio>
                                <Radio value={true}>Văn bằng điện tử</Radio>
                            </Radio.Group>
                        </div>
                        <div className={laVanBangDienTu ? "" : "md:col-span-2"}>
                            <label className="block text-xs text-gray-700 mb-1">
                                {laVanBangDienTu ? "Tệp văn bằng điện tử (PDF / Ảnh)" : "Bản scan văn bằng (PDF / Ảnh)"}
                            </label>
                            <Upload
                                beforeUpload={handleUploadECert}
                                maxCount={1}
                                accept=".pdf,.jpg,.jpeg,.png"
                                showUploadList={false}
                            >
                                <Button icon={<UploadOutlined />} loading={uploadingECert} className="w-full">
                                    Tải tệp PDF/Ảnh
                                </Button>
                            </Upload>
                            {fileVanBangDienTu && (
                                <p className="text-xs text-emerald-700 mt-1 break-all">
                                    ✔️ {fileVanBangDienTu}
                                </p>
                            )}
                        </div>
                        {laVanBangDienTu && (
                            <>
                                <div>
                                    <label className="block text-xs text-gray-700 mb-1">Mã xác thực điện tử</label>
                                    <input
                                        type="text"
                                        value={maXacThucDienTu}
                                        onChange={(e) => setMaXacThucDienTu(e.target.value)}
                                        placeholder="Mã xác thực / QR Code"
                                        className="w-full p-2 border rounded-lg text-input h-9"
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-xs text-gray-700 mb-1">Thông tin chữ ký số</label>
                                    <input
                                        type="text"
                                        value={thongTinChuKySo}
                                        onChange={(e) => setThongTinChuKySo(e.target.value)}
                                        placeholder="Thông tin chữ ký số DIP Campuchia"
                                        className="w-full p-2 border rounded-lg text-input h-9"
                                    />
                                </div>
                            </>
                        )}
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
                        Lưu thông tin giấy chứng nhận
                    </button>
                </div>
            </div>
        </div>
    );
}

export default GCN_NH_CAMEdit;
