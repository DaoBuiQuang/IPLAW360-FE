import React, { useState, useEffect } from "react";
import Select from "react-select";
import dayjs from "dayjs";
import AddDocumentModal from "../../UpdateDocument/AddDocumentModal";
import callAPI from "../../../utils/api";
import {
  LOAI_BAN_NOP_OPTIONS,
  calcHanNopBanGocGUQ,
} from "../../../constants/gcnCamConstants";

const DocumentSection_KH = ({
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
  ngayNopDon,
}) => {
  const [dsTaiLieu, setDsTaiLieu] = useState([]);
  const [dsGiayUyQuyen, setDsGiayUyQuyen] = useState([]);

  const [modalState, setModalState] = useState({
    isOpen: false,
    fileName: "",
    file: null,
    status: "Đã nộp",
    loaiBanNop: "DA_NOP_BAN_QUET",
    daCongChung: false,
    editingIndex: null,
  });

  const hanBoSungBanGoc = calcHanNopBanGocGUQ(ngayNopDon);

  useEffect(() => {
    const fetchGiayUyQuyen = async () => {
      if (!idKhachHang) return;
      try {
        const res = await callAPI({
          method: "post",
          endpoint: "/power-of-attorney/all",
          data: { idKhachHang },
        });
        setDsGiayUyQuyen(res || []);
      } catch (error) {
        console.error("Lỗi khi lấy danh sách giấy ủy quyền:", error);
        setDsGiayUyQuyen([]);
      }
    };
    fetchGiayUyQuyen();
  }, [idKhachHang]);

  useEffect(() => {
    let docs = [];
    if (initialTaiLieus && initialTaiLieus.length > 0) {
      docs = initialTaiLieus.map((tl) => ({
        ...tl,
        loaiBanNop:
          tl.loaiBanNop ||
          (tl.trangThai === "Đã nộp" ? "DA_NOP_BAN_GOC" : "CHUA_NOP"),
        daCongChung: Boolean(tl.daCongChung),
      }));
    } else if (isAddOnly) {
      docs = [
        {
          tenTaiLieu: "Giấy ủy quyền (Công chứng)",
          linkTaiLieu: "",
          trangThai: "Chưa nộp",
          loaiBanNop: "CHUA_NOP",
          daCongChung: true,
          hanNopBanGoc: hanBoSungBanGoc,
        },
        {
          tenTaiLieu: "Tài liệu bổ sung / Quyền ưu tiên",
          linkTaiLieu: "",
          trangThai: "Chưa nộp",
          loaiBanNop: "CHUA_NOP",
          daCongChung: false,
          hanNopBanGoc: hanBoSungBanGoc,
        },
      ];
    }
    setDsTaiLieu(docs);
  }, [initialTaiLieus, isAddOnly, hanBoSungBanGoc]);

  const updateTaiLieuList = (newList) => {
    setDsTaiLieu(newList);
    onTaiLieuChange?.(newList);
  };

  const handleAfterUpdate = (link) => {
    const { fileName, status, loaiBanNop, daCongChung, editingIndex } = modalState;
    const derivedLoaiBanNop =
      loaiBanNop || (status === "Đã nộp" ? "DA_NOP_BAN_QUET" : "CHUA_NOP");
    const derivedTrangThai =
      derivedLoaiBanNop === "CHUA_NOP" ? "Chưa nộp" : "Đã nộp";

    const newTaiLieu = {
      tenTaiLieu: fileName,
      linkTaiLieu: link,
      trangThai: derivedTrangThai,
      loaiBanNop: derivedLoaiBanNop,
      daCongChung: Boolean(daCongChung),
      hanNopBanGoc: hanBoSungBanGoc || null,
      ngayNopBanGoc:
        derivedLoaiBanNop === "DA_NOP_BAN_GOC" ? dayjs().format("YYYY-MM-DD") : null,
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
      loaiBanNop: "DA_NOP_BAN_QUET",
      daCongChung: false,
      editingIndex: null,
    });
  };

  const handleAddTaiLieu = () => {
    const { file, fileName, editingIndex } = modalState;
    if (!fileName) return;
    if (file) {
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
    const item = dsTaiLieu[idx];
    setModalState({
      isOpen: true,
      fileName: item.tenTaiLieu,
      file: null,
      status: item.trangThai,
      loaiBanNop: item.loaiBanNop || "CHUA_NOP",
      daCongChung: Boolean(item.daCongChung),
      editingIndex: idx,
    });
  };

  const handleDelete = (idx) => {
    if (window.confirm("Bạn có chắc muốn xóa tài liệu này?")) {
      updateTaiLieuList(dsTaiLieu.filter((_, i) => i !== idx));
    }
  };

  const formatOptions = (data, valueKey, labelKey) =>
    (data || []).map((item) => ({
      value: item[valueKey],
      label: item[labelKey],
    }));

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <h3 className="text-sm font-semibold text-gray-800">
          Danh sách tài liệu & Theo dõi bản gốc (Campuchia)
        </h3>
        {hanBoSungBanGoc && (
          <span className="text-xs px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-medium">
            ⏳ Hạn bổ sung bản gốc (GUQ / Ưu tiên):{" "}
            <b>{dayjs(hanBoSungBanGoc).format("DD/MM/YYYY")}</b> (Ngày nộp + 1 tháng)
          </span>
        )}
      </div>

      <div className="mb-4 flex flex-col md:flex-row md:items-center md:gap-4">
        <div className="w-full md:w-1/2 flex items-center gap-2">
          <input
            type="checkbox"
            checked={Boolean(giayUyQuyenGoc)}
            onChange={(e) => {
              setGiayUyQuyenGoc?.(e.target.checked);
              if (e.target.checked) setMaUyQuyen?.(null);
            }}
            disabled={isViewOnly}
            className="h-4 w-4 accent-[#009999]"
          />
          <label className="text-sm font-medium">
            Đây là giấy ủy quyền gốc (Công chứng, không cần hợp pháp hóa lãnh sự)
          </label>
        </div>

        {!giayUyQuyenGoc && (
          <div className="w-full md:w-1/2">
            <label className="block text-gray-700 text-left text-xs font-medium">
              Nhập số đơn có giấy ủy quyền gốc (GUQ chung dùng được 10 năm)
            </label>
            <input
              type="text"
              value={maUyQuyen || ""}
              onChange={(e) => setMaUyQuyen?.(e.target.value)}
              placeholder="Nhập số đơn chứa GUQ gốc"
              className="w-full mt-1 rounded-lg text-left border p-2 h-10"
              disabled={isViewOnly}
            />
          </div>
        )}

        <div className="w-full md:w-1/2">
          <label className="block text-gray-700 text-left text-xs font-medium">
            Số giấy ủy quyền
          </label>
          <Select
            options={formatOptions(dsGiayUyQuyen, "id", "soGUQ")}
            value={
              idGUQ
                ? formatOptions(dsGiayUyQuyen, "id", "soGUQ").find(
                    (opt) => opt.value === idGUQ
                  ) || null
                : null
            }
            onChange={(selectedOption) =>
              setIdGUQ?.(selectedOption ? selectedOption.value : null)
            }
            placeholder="Chọn số giấy ủy quyền"
            className="w-full mt-1 rounded-lg text-left"
            isClearable
            isDisabled={isViewOnly}
          />
        </div>
      </div>

      {dsTaiLieu.length === 0 ? (
        <p className="text-sm text-gray-500">Chưa có tài liệu nào.</p>
      ) : (
        <div className="overflow-x-auto mb-2">
          <table className="min-w-full bg-white text-xs overflow-hidden rounded-lg border shadow">
            <thead className="bg-[#009999] text-white">
              <tr>
                <th className="px-4 py-2 border-b text-left">Tên tài liệu</th>
                <th className="px-4 py-2 border-b text-left">Tệp đính kèm</th>
                <th className="px-4 py-2 border-b text-center">Công chứng</th>
                <th className="px-4 py-2 border-b text-center">Trạng thái bản quét / bản gốc</th>
                <th className="px-4 py-2 border-b text-center">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {dsTaiLieu.map((tl, idx) => (
                <tr key={idx} className="hover:bg-gray-50">
                  <td className="px-4 py-2 border text-left font-medium">{tl.tenTaiLieu}</td>
                  <td className="px-4 py-2 border text-left">
                    {tl.linkTaiLieu ? (
                      <button
                        type="button"
                        onClick={() => {
                          const link = document.createElement("a");
                          link.href = tl.linkTaiLieu;
                          link.download = tl.tenTaiLieu || "tai_lieu.pdf";
                          document.body.appendChild(link);
                          link.click();
                          document.body.removeChild(link);
                        }}
                        className="text-blue-600 hover:underline"
                      >
                        Tải tài liệu
                      </button>
                    ) : (
                      <span className="text-gray-400 italic">Không có</span>
                    )}
                  </td>
                  <td className="px-4 py-2 border text-center">
                    <input
                      type="checkbox"
                      checked={Boolean(tl.daCongChung)}
                      disabled={isViewOnly}
                      onChange={(e) => {
                        const updatedList = [...dsTaiLieu];
                        updatedList[idx].daCongChung = e.target.checked;
                        updateTaiLieuList(updatedList);
                      }}
                      className="h-4 w-4 accent-[#009999]"
                    />
                  </td>
                  <td className="px-4 py-2 border text-center">
                    <div className="flex justify-center flex-wrap gap-2">
                      {LOAI_BAN_NOP_OPTIONS.map((opt) => (
                        <label key={opt.value} className="flex items-center gap-1 cursor-pointer">
                          <input
                            type="radio"
                            name={`loaiBanNop-${idx}`}
                            value={opt.value}
                            checked={(tl.loaiBanNop || "CHUA_NOP") === opt.value}
                            onChange={() => {
                              const updatedList = [...dsTaiLieu];
                              updatedList[idx].loaiBanNop = opt.value;
                              updatedList[idx].trangThai =
                                opt.value === "CHUA_NOP" ? "Chưa nộp" : "Đã nộp";
                              updatedList[idx].ngayNopBanGoc =
                                opt.value === "DA_NOP_BAN_GOC"
                                  ? dayjs().format("YYYY-MM-DD")
                                  : null;
                              updateTaiLieuList(updatedList);
                            }}
                            disabled={isViewOnly}
                          />
                          <span>{opt.label}</span>
                        </label>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-2 border text-center">
                    <button
                      type="button"
                      onClick={() => handleEdit(idx)}
                      className="text-yellow-600 hover:text-yellow-800 font-medium mr-3"
                      disabled={isViewOnly}
                    >
                      Sửa
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(idx)}
                      className="text-red-600 hover:text-red-800 font-medium"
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
          type="button"
          className="bg-[#009999] hover:bg-[#007a7a] text-white px-3 py-1.5 text-xs font-medium rounded"
          onClick={() =>
            setModalState({
              ...modalState,
              isOpen: true,
              editingIndex: null,
              fileName: "",
              file: null,
            })
          }
        >
          + Thêm tài liệu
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
        setFileName={(val) => setModalState({ ...modalState, fileName: val })}
        file={modalState.file}
        setFile={(val) => setModalState({ ...modalState, file: val })}
        status={modalState.status}
        setStatus={(val) =>
          setModalState({
            ...modalState,
            status: val,
            loaiBanNop: val === "Đã nộp" ? "DA_NOP_BAN_QUET" : "CHUA_NOP",
          })
        }
        editingIndex={modalState.editingIndex}
      />
    </div>
  );
};

export default DocumentSection_KH;
