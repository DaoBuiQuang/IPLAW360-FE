import React, { useState, useEffect } from "react";
import dayjs from "dayjs";
import { DatePicker } from "antd";
import AddDocumentModal from "../UpdateDocument/AddDocumentModal";
import callAPI from "../../utils/api";
import Select from "react-select";
import { downloadProtectedFile, uploadFileToCategory } from "../../utils/fileUrlHelper";

const TRANG_THAI_GUQ_OPTIONS = [
    { value: "BAN_GOC_KEM_THEO", label: "Bản gốc kèm theo đơn" },
    { value: "BAN_SAO_NOP_GOC_SAU", label: "Bản sao (nộp bản gốc sau trong 1 tháng)" },
    { value: "BAN_GOC_THEO_DON_KHAC", label: "Bản gốc đã nộp theo đơn khác" },
    { value: "DA_NOP_BO_SUNG_GOC", label: "Đã nộp bổ sung bản gốc" },
    { value: "KHONG_CO", label: "Chưa có / Không nộp" },
];

const LOAI_BAN_NOP_OPTIONS = [
    { value: "BAN_GOC", label: "Bản gốc" },
    { value: "BAN_SAO", label: "Bản sao" },
    { value: "NOP_SAU", label: "Nộp sau" },
    { value: "CHUA_NOP", label: "Chưa nộp" },
];

const DocumentSection = ({
    initialTaiLieus,
    onTaiLieuChange,
    isAddOnly,
    isViewOnly,
    maHoSoVuViec,
    giayUyQuyenGoc,
    setGiayUyQuyenGoc,
    maUyQuyen,
    setMaUyQuyen,
    idGUQ,
    setIdGUQ,
    idKhachHang,
    trangThaiBanGocGUQ,
    setTrangThaiBanGocGUQ,
    hanNopBanGocGUQ,
    setHanNopBanGocGUQ,
    ngayNopBanGocGUQ,
    setNgayNopBanGocGUQ,
    ngayNopDon,
}) => {
    const [dsTaiLieu, setDsTaiLieu] = useState([]);
    const [dsGiayUyQuyen, setDsGiayUyQuyen] = useState([]); // danh sách GUQ

    const [modalState, setModalState] = useState({
        isOpen: false,
        fileName: "",
        file: null,
        status: "Đã nộp",
        editingIndex: null,
    });

    // ===== LẤY DANH SÁCH GIẤY ỦY QUYỀN THEO idKhachHang =====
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

    // ===== KHỞI TẠO DANH SÁCH TÀI LIỆU =====
    useEffect(() => {
        let docs = [];

        if (initialTaiLieus && initialTaiLieus.length > 0) {
            docs = initialTaiLieus;
        } else if (isAddOnly) {
            docs = [
                {
                    tenTaiLieu: "Giấy ủy quyền",
                    linkTaiLieu: "",
                    trangThai: "Chưa nộp",
                },
                {
                    tenTaiLieu: "Tài liệu bổ sung",
                    linkTaiLieu: "",
                    trangThai: "Chưa nộp",
                },
            ];
        } else {
            docs = [];
        }

        setDsTaiLieu(docs);
        // ❌ KHÔNG gọi onTaiLieuChange ở đây nữa
    }, [initialTaiLieus, isAddOnly]);


    const updateTaiLieuList = (newList) => {
        setDsTaiLieu(newList);
        onTaiLieuChange?.(newList);
    };

    const handleAfterUpdate = (link) => {
        const { fileName, status, editingIndex } = modalState;
        const newTaiLieu = {
            tenTaiLieu: fileName,
            linkTaiLieu: link,
            trangThai: status,
            maTaiLieu:
                editingIndex !== null ? dsTaiLieu[editingIndex].maTaiLieu : undefined,
        };

        const updatedList =
            editingIndex !== null
                ? dsTaiLieu.map((tl, i) => (i === editingIndex ? newTaiLieu : tl))
                : [...dsTaiLieu, newTaiLieu];

        updateTaiLieuList(updatedList);
        setModalState({
            isOpen: false,
            fileName: "",
            file: null,
            status: "Đã nộp",
            editingIndex: null,
        });
    };

    const handleAddTaiLieu = async () => {
        const { file, fileName, editingIndex } = modalState;
        if (!fileName) return;

        if (file) {
            try {
                const uploaded = await uploadFileToCategory(file, "tailieu");
                if (uploaded?.fileName) {
                    handleAfterUpdate(uploaded.fileName);
                    return;
                }
            } catch {
                // Fallback sang Base64 nếu upload tạm lỗi
            }
            const reader = new FileReader();
            reader.onloadend = () => handleAfterUpdate(reader.result);
            reader.readAsDataURL(file);
        } else {
            const oldLink =
                editingIndex !== null ? dsTaiLieu[editingIndex].linkTaiLieu : null;
            handleAfterUpdate(oldLink);
        }
    };

    const handleEdit = (idx) => {
        const { tenTaiLieu, trangThai } = dsTaiLieu[idx];
        setModalState({
            isOpen: true,
            fileName: tenTaiLieu,
            file: null,
            status: trangThai,
            editingIndex: idx,
        });
    };

    const handleDelete = (idx) => {
        if (window.confirm("Bạn có chắc muốn xóa tài liệu này?")) {
            const newList = dsTaiLieu.filter((_, i) => i !== idx);
            updateTaiLieuList(newList);
        }
    };

    const formatOptions = (data, valueKey, labelKey) => {
        return data.map((item) => ({
            value: item[valueKey],
            label: item[labelKey],
        }));
    };

    return (
        <div className="mt-6">
            <h3 className="text-sm font-medium mb-2">Danh sách tài liệu</h3>

            <div className="mb-4 flex flex-col md:flex-row md:items-center md:gap-4">
                {/* Checkbox GUQ gốc */}
                <div className="w-full md:w-1/2 flex items-center gap-2">
                    <input
                        type="checkbox"
                        checked={giayUyQuyenGoc}
                        onChange={(e) => {
                            setGiayUyQuyenGoc(e.target.checked);
                            if (e.target.checked) {
                                setMaUyQuyen(null); // reset nếu chọn lại là gốc
                            }
                        }}
                        disabled={isViewOnly}
                    />
                    <label className="text-sm font-medium">
                        Đây là giấy ủy quyền gốc
                    </label>
                </div>

                {/* Nhập số đơn có GUQ gốc nếu KHÔNG phải gốc */}
                {!giayUyQuyenGoc && (
                    <div className="w-full md:w-1/2">
                        <label className="block text-gray-700 text-left">
                            Nhập số đơn có giấy ủy quyền gốc
                        </label>
                        <input
                            type="text"
                            value={maUyQuyen || ""}
                            onChange={(e) => setMaUyQuyen(e.target.value)}
                            placeholder="Nhập số đơn"
                            className="w-full mt-1 rounded-lg text-left border p-2"
                            disabled={isViewOnly}
                        />
                    </div>
                )}

                {/* Select số giấy ủy quyền (danh sách lấy từ API) */}
                <div className="w-full md:w-1/2">
                    <label className="block text-gray-700 text-left">
                        Số giấy ủy quyền
                    </label>
                    <Select
                        options={formatOptions(dsGiayUyQuyen, "id", "soGUQ")}
                        value={
                            idGUQ
                                ? formatOptions(dsGiayUyQuyen, "id", "soGUQ").find(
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
                        isDisabled={isViewOnly}
                    />
                </div>
            </div>

            {typeof setTrangThaiBanGocGUQ === "function" && (
                <div className="mb-4 p-3 rounded-lg border border-slate-200 bg-slate-50 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div>
                        <label className="block text-gray-700 font-medium mb-1">Tình trạng bản gốc Giấy ủy quyền</label>
                        <Select
                            options={TRANG_THAI_GUQ_OPTIONS}
                            value={TRANG_THAI_GUQ_OPTIONS.find((o) => o.value === trangThaiBanGocGUQ) || null}
                            onChange={(opt) => {
                                const val = opt?.value || null;
                                setTrangThaiBanGocGUQ(val);
                                if (typeof setGiayUyQuyenGoc === "function") {
                                    setGiayUyQuyenGoc(val === "BAN_GOC_KEM_THEO" || val === "DA_NOP_BO_SUNG_GOC");
                                }
                                if (val === "BAN_SAO_NOP_GOC_SAU" && ngayNopDon && typeof setHanNopBanGocGUQ === "function" && !hanNopBanGocGUQ) {
                                    setHanNopBanGocGUQ(dayjs(ngayNopDon).add(1, "month").format("YYYY-MM-DD"));
                                }
                            }}
                            placeholder="Chọn trạng thái bản gốc GUQ..."
                            isClearable
                            isDisabled={isViewOnly}
                        />
                    </div>
                    {typeof setHanNopBanGocGUQ === "function" && (
                        <div>
                            <label className="block text-gray-700 font-medium mb-1">Hạn nộp bản gốc GUQ</label>
                            <DatePicker
                                className="w-full"
                                format="DD/MM/YYYY"
                                value={hanNopBanGocGUQ ? dayjs(hanNopBanGocGUQ) : null}
                                onChange={(d) => setHanNopBanGocGUQ(d ? d.format("YYYY-MM-DD") : null)}
                                disabled={isViewOnly}
                            />
                        </div>
                    )}
                    {typeof setNgayNopBanGocGUQ === "function" && (
                        <div>
                            <label className="block text-gray-700 font-medium mb-1">Ngày nộp bổ sung bản gốc GUQ</label>
                            <DatePicker
                                className="w-full"
                                format="DD/MM/YYYY"
                                value={ngayNopBanGocGUQ ? dayjs(ngayNopBanGocGUQ) : null}
                                onChange={(d) => setNgayNopBanGocGUQ(d ? d.format("YYYY-MM-DD") : null)}
                                disabled={isViewOnly}
                            />
                        </div>
                    )}
                </div>
            )}

            {/* Bảng tài liệu */}
            {dsTaiLieu.length === 0 ? (
                <p className="text-sm text-gray-500">Chưa có tài liệu nào.</p>
            ) : (
                <div className="overflow-x-auto mb-2">
                    <table className="min-w-full bg-white text-xs overflow-hidden rounded-lg border shadow">
                        <thead>
                            <tr>
                                <th className="px-4 py-1 border">Tên tài liệu</th>
                                <th className="px-4 py-1 border">Link tài liệu</th>
                                <th className="px-4 py-1 border">Loại bản / Trang</th>
                                <th className="px-4 py-1 border">Trạng thái</th>
                                <th className="px-4 py-1 border text-center">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            {dsTaiLieu.map((tl, idx) => (
                                <tr key={idx} className="hover:bg-gray-50">
                                    <td className="px-4 py-1 border">{tl.tenTaiLieu}</td>
                                    <td className="px-4 py-1 border">
                                        {tl.linkTaiLieu ? (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    downloadProtectedFile(
                                                        tl.linkTaiLieu,
                                                        tl.tenTaiLieu || "tai_lieu"
                                                    )
                                                }
                                                className="text-blue-600 hover:underline"
                                            >
                                                Tải tài liệu
                                            </button>
                                        ) : (
                                            <span className="text-gray-400 italic">
                                                Không có
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-2 py-1 border">
                                        <div className="flex items-center gap-1">
                                            <select
                                                value={tl.loaiBanNop || ""}
                                                onChange={(e) => {
                                                    const updatedList = [...dsTaiLieu];
                                                    updatedList[idx].loaiBanNop = e.target.value || null;
                                                    updateTaiLieuList(updatedList);
                                                }}
                                                disabled={isViewOnly}
                                                className="border rounded px-1 py-0.5 text-[11px]"
                                            >
                                                <option value="">-- Loại bản --</option>
                                                {LOAI_BAN_NOP_OPTIONS.map((o) => (
                                                    <option key={o.value} value={o.value}>{o.label}</option>
                                                ))}
                                            </select>
                                            <input
                                                type="number"
                                                min={1}
                                                placeholder="Trang"
                                                value={tl.soTrang || ""}
                                                onChange={(e) => {
                                                    const updatedList = [...dsTaiLieu];
                                                    updatedList[idx].soTrang = e.target.value ? Number(e.target.value) : null;
                                                    updateTaiLieuList(updatedList);
                                                }}
                                                disabled={isViewOnly}
                                                className="border rounded px-1 py-0.5 w-14 text-[11px]"
                                            />
                                        </div>
                                    </td>
                                    <td className="px-4 py-1 border text-center">
                                        <div className="flex justify-center gap-2">
                                            <label className="flex items-center gap-1">
                                                <input
                                                    type="radio"
                                                    name={`trangThai-${idx}`}
                                                    value="Đã nộp"
                                                    checked={tl.trangThai === "Đã nộp"}
                                                    onChange={() => {
                                                        const updatedList = [...dsTaiLieu];
                                                        updatedList[idx].trangThai = "Đã nộp";
                                                        updateTaiLieuList(updatedList);
                                                    }}
                                                    disabled={isViewOnly}
                                                />
                                                Đã nộp
                                            </label>

                                            <label className="flex items-center gap-1">
                                                <input
                                                    type="radio"
                                                    name={`trangThai-${idx}`}
                                                    value="Chưa nộp"
                                                    checked={tl.trangThai === "Chưa nộp"}
                                                    onChange={() => {
                                                        const updatedList = [...dsTaiLieu];
                                                        updatedList[idx].trangThai = "Chưa nộp";
                                                        updateTaiLieuList(updatedList);
                                                    }}
                                                    disabled={isViewOnly}
                                                />
                                                Chưa nộp
                                            </label>
                                        </div>
                                    </td>
                                    <td className="px-4 py-1 border text-center">
                                        <button
                                            onClick={() => handleEdit(idx)}
                                            className="text-yellow-600 hover:text-yellow-800 font-medium mr-3"
                                            title="Chỉnh sửa"
                                            disabled={isViewOnly}
                                        >
                                            Sửa
                                        </button>
                                        <button
                                            onClick={() => handleDelete(idx)}
                                            className="text-red-600 hover:text-red-800 font-medium"
                                            title="Xóa"
                                            disabled={isViewOnly}
                                        >
                                            Xóa
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {!isViewOnly && (
                <button
                    className="bg-green-600 hover:bg-green-700 text-white px-2 py-1 text-sm rounded"
                    onClick={() =>
                        setModalState({
                            ...modalState,
                            isOpen: true,
                        })
                    }
                >
                    Thêm tài liệu
                </button>
            )}

            <AddDocumentModal
                isOpen={modalState.isOpen}
                onClose={() =>
                    setModalState({
                        ...modalState,
                        isOpen: false,
                    })
                }
                onAdd={handleAddTaiLieu}
                fileName={modalState.fileName}
                setFileName={(val) =>
                    setModalState({
                        ...modalState,
                        fileName: val,
                    })
                }
                file={modalState.file}
                setFile={(val) =>
                    setModalState({
                        ...modalState,
                        file: val,
                    })
                }
                status={modalState.status}
                setStatus={(val) =>
                    setModalState({
                        ...modalState,
                        status: val,
                    })
                }
                editingIndex={modalState.editingIndex}
            />
        </div>
    );
};

export default DocumentSection;
