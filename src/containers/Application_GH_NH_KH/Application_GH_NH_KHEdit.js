import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button, message } from "antd";
import callAPI from "../../utils/api";
import { showSuccess, showError } from "../../components/commom/Notification";
import GCN_NH_CAM_Info from "../../components/commom/GCN_NH_CAM_Info";
import DocumentSection_KH from "../../components/TrademarkRegistrationProcess/KH/DocumentSection_KH";
import FormGiaHan_KH from "../../components/commom/FormGiaHan_KH";

function Application_GH_NH_KHEdit() {
    const navigate = useNavigate();
    const { id } = useParams();

    // -------------------- STATE --------------------
    const [loading, setLoading] = useState(true);
    const [gcnData, setGcnData] = useState(null);
    const [taiLieuList, setTaiLieuList] = useState([]);

    // Các trường form Gia hạn Campuchia
    const [soDon, setSoDon] = useState("");
    const [lanGiaHan, setLanGiaHan] = useState(1);
    const [ngayNopYCGiaHan, setNgayNopYCGiaHan] = useState(null);
    const [ngayHetHanCu, setNgayHetHanCu] = useState(null);
    const [ngayHetHanMoi, setNgayHetHanMoi] = useState(null);
    const [laGiaHanMuon, setLaGiaHanMuon] = useState(false);
    const [coPhuPhiGiaHanMuon, setCoPhuPhiGiaHanMuon] = useState(false);
    const [nopBuAffidavitKemTheo, setNopBuAffidavitKemTheo] = useState(false);
    const [soAffidavitBu, setSoAffidavitBu] = useState("");
    const [loaiTuyenTheBu, setLoaiTuyenTheBu] = useState("SU_DUNG");
    const [ngayNopAffidavitBu, setNgayNopAffidavitBu] = useState(null);
    const [trangThaiDuyet, setTrangThaiDuyet] = useState(0);
    const [soQuyetDinh, setSoQuyetDinh] = useState("");
    const [ngayQuyetDinhGiaHan, setNgayQuyetDinhGiaHan] = useState(null);
    const [ngayDangBa, setNgayDangBa] = useState(null);
    const [ghiChu, setGhiChu] = useState("");
    const [idGCN_NH, setIdGCN_NH] = useState(null);

    // -------------------- FETCH DETAIL --------------------
    const fetchAffidavitDetail = async () => {
        try {
            setLoading(true);
            const res = await callAPI({
                method: "post",
                endpoint: "/application_gh_nh_kh/detail",
                data: { id },
            });

            const detail = res?.data;
            if (!detail) throw new Error("Không có dữ liệu trả về");

            setGcnData(detail.gcn);
            setIdGCN_NH(detail.gcn?.id || detail.idGCN_NH || null);

            setSoDon(detail.soDon || "");
            setLanGiaHan(detail.lanGiaHan || 1);
            setNgayNopYCGiaHan(detail.ngayNopYCGiaHan || null);
            setNgayHetHanCu(detail.ngayHetHanCu || detail.gcn?.ngayHetHanBang || null);
            setNgayHetHanMoi(detail.ngayHetHanMoi || null);
            setLaGiaHanMuon(Boolean(detail.laGiaHanMuon));
            setCoPhuPhiGiaHanMuon(Boolean(detail.coPhuPhiGiaHanMuon));
            setNopBuAffidavitKemTheo(Boolean(detail.nopBuAffidavitKemTheo));
            setSoAffidavitBu(detail.soAffidavitBu || "");
            setLoaiTuyenTheBu(detail.loaiTuyenTheBu || "SU_DUNG");
            setNgayNopAffidavitBu(detail.ngayNopAffidavitBu || null);
            setTrangThaiDuyet(detail.trangThaiDuyet ?? 0);
            setSoQuyetDinh(detail.soQuyetDinh || "");
            setNgayQuyetDinhGiaHan(detail.ngayQuyetDinhGiaHan || null);
            setNgayDangBa(detail.ngayDangBa || null);
            setGhiChu(detail.ghiChu || "");
            setTaiLieuList(detail.taiLieus || []);
        } catch (error) {
            console.error("Lỗi khi lấy chi tiết đơn gia hạn:", error);
            showError("Không thể tải thông tin đơn gia hạn!");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (id) fetchAffidavitDetail();
    }, [id]);

    // -------------------- SUBMIT --------------------
    const handleSubmitDonGiaHan = async () => {
        try {
            const payload = {
                id,
                idGCN_NH,
                soDon,
                lanGiaHan,
                ngayNopYCGiaHan,
                ngayHetHanCu,
                ngayHetHanMoi,
                laGiaHanMuon,
                coPhuPhiGiaHanMuon,
                nopBuAffidavitKemTheo,
                soAffidavitBu: nopBuAffidavitKemTheo ? soAffidavitBu : null,
                loaiTuyenTheBu: nopBuAffidavitKemTheo ? loaiTuyenTheBu : null,
                ngayNopAffidavitBu: nopBuAffidavitKemTheo ? ngayNopAffidavitBu : null,
                trangThaiDuyet,
                soQuyetDinh,
                ngayQuyetDinhGiaHan,
                ngayDangBa,
                ghiChu,
                taiLieus: taiLieuList,
            };

            await callAPI({
                method: "put",
                endpoint: "/application_gh_nh_kh/update",
                data: payload,
            });

            showSuccess("Thành công!", "Cập nhật đơn gia hạn thành công!");
            message.success("Cập nhật đơn gia hạn thành công!");
            navigate(-1);
        } catch (error) {
            console.error("Lỗi khi cập nhật affidavit:", error);
            showError("Thất bại!", "Đã xảy ra lỗi khi cập nhật đơn gia hạn.");
        }
    };

    // -------------------- RENDER --------------------
    if (loading) return <div className="p-4">Đang tải dữ liệu...</div>;

    return (
        <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 flex justify-center">
            <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-5xl">
                <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center border-b pb-4">
                    Chi tiết Đơn Gia Hạn Nhãn Hiệu Campuchia
                </h2>

                {gcnData && (
                    <>
                        <h3 className="text-2xl font-semibold text-gray-700 mb-4">
                            Thông tin GCN Nhãn hiệu
                        </h3>
                        <GCN_NH_CAM_Info data={gcnData} />
                    </>
                )}

                <div className="mt-10 border-t pt-6">
                    <h3 className="text-2xl font-semibold text-gray-800 mb-4">
                        Cập nhật Đơn gia hạn
                    </h3>

                    <DocumentSection_KH
                        onTaiLieuChange={setTaiLieuList}
                        initialTaiLieus={taiLieuList}
                    />

                    <FormGiaHan_KH
                        gcnData={gcnData}
                        soDon={soDon}
                        setSoDon={setSoDon}
                        lanGiaHan={lanGiaHan}
                        setLanGiaHan={setLanGiaHan}
                        ngayNopYCGiaHan={ngayNopYCGiaHan}
                        setNgayNopYCGiaHan={setNgayNopYCGiaHan}
                        ngayHetHanCu={ngayHetHanCu}
                        setNgayHetHanCu={setNgayHetHanCu}
                        ngayHetHanMoi={ngayHetHanMoi}
                        setNgayHetHanMoi={setNgayHetHanMoi}
                        laGiaHanMuon={laGiaHanMuon}
                        setLaGiaHanMuon={setLaGiaHanMuon}
                        coPhuPhiGiaHanMuon={coPhuPhiGiaHanMuon}
                        setCoPhuPhiGiaHanMuon={setCoPhuPhiGiaHanMuon}
                        nopBuAffidavitKemTheo={nopBuAffidavitKemTheo}
                        setNopBuAffidavitKemTheo={setNopBuAffidavitKemTheo}
                        soAffidavitBu={soAffidavitBu}
                        setSoAffidavitBu={setSoAffidavitBu}
                        loaiTuyenTheBu={loaiTuyenTheBu}
                        setLoaiTuyenTheBu={setLoaiTuyenTheBu}
                        ngayNopAffidavitBu={ngayNopAffidavitBu}
                        setNgayNopAffidavitBu={setNgayNopAffidavitBu}
                        trangThaiDuyet={trangThaiDuyet}
                        setTrangThaiDuyet={setTrangThaiDuyet}
                        soQuyetDinh={soQuyetDinh}
                        setSoQuyetDinh={setSoQuyetDinh}
                        ngayQuyetDinhGiaHan={ngayQuyetDinhGiaHan}
                        setNgayQuyetDinhGiaHan={setNgayQuyetDinhGiaHan}
                        ngayDangBa={ngayDangBa}
                        setNgayDangBa={setNgayDangBa}
                        ghiChu={ghiChu}
                        setGhiChu={setGhiChu}
                    />

                    <div className="flex justify-end mt-6 gap-3">
                        <Button onClick={() => navigate(-1)}>← Quay lại</Button>
                        <Button
                            type="primary"
                            className="bg-[#009999]"
                            onClick={handleSubmitDonGiaHan}
                        >
                            Lưu Thay Đổi
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Application_GH_NH_KHEdit;
