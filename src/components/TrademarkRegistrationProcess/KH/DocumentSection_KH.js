import React, { useState, useEffect } from "react";
import Select from "react-select";
import AddDocumentModal from "../../UpdateDocument/AddDocumentModal";
import callAPI from "../../../utils/api";
import { downloadProtectedFile, uploadFileToCategory } from "../../../utils/fileUrlHelper";
import { DEFAULT_TAI_LIEU_LIST_KH } from "../../../utils/applicationCloneHelper_KH";

const DocumentSection_KH = ({
  initialTaiLieus,
  onTaiLieuChange,
  isAddOnly,
  isViewOnly,
  giayUyQuyenGoc,
  setGiayUyQuyenGoc,
  maUyQuyen,
  setMaUyQuyen,
  idGUQ,
  setIdGUQ,
  idKhachHang,
}) => {
  const [dsTaiLieu, setDsTaiLieu] = useState([]);
  const [dsGiayUyQuyen, setDsGiayUyQuyen] = useState([]);

  const [modalState, setModalState] = useState({
    isOpen: false,
    fileName: "",
    file: null,
    status: "Đã nộp",
    editingIndex: null,
  });

  useEffect(() => {
    const fetchGiayUyQuyen = async () => {
      if (!idKhachHang) {
        setDsGiayUyQuyen([]);
        return;
      }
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
    if (initialTaiLieus && initialTaiLieus.length > 0) {
      setDsTaiLieu(initialTaiLieus);
    } else if (isAddOnly) {
      setDsTaiLieu(DEFAULT_TAI_LIEU_LIST_KH.map((doc) => ({ ...doc })));
    } else {
      setDsTaiLieu([]);
    }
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
      trangThai: status || "Chưa nộp",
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
    const item = dsTaiLieu[idx];
    setModalState({
      isOpen: true,
      fileName: item.tenTaiLieu,
      file: null,
      status: item.trangThai || "Chưa nộp",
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
      <h3 className="text-sm font-semibold text-gray-800 mb-2 text-left">
        Danh sách tài liệu
      </h3>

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
          <label className="text-sm font-medium">Đây là giấy ủy quyền gốc</label>
        </div>

        {!giayUyQuyenGoc && (
          <div className="w-full md:w-1/2">
            <label className="block text-gray-700 text-left text-xs font-medium">
              Số đơn có giấy ủy quyền gốc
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
                <th className="px-4 py-2 border-b text-center">Trạng thái</th>
                <th className="px-4 py-2 border-b text-left">Tài liệu</th>
                <th className="px-4 py-2 border-b text-center">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {dsTaiLieu.map((tl, idx) => (
                <tr key={idx} className="hover:bg-gray-50">
                  <td className="px-4 py-2 border text-left font-medium">{tl.tenTaiLieu}</td>
                  <td className="px-4 py-2 border text-center">
                    <select
                      value={tl.trangThai || "Chưa nộp"}
                      disabled={isViewOnly}
                      onChange={(e) => {
                        const updatedList = [...dsTaiLieu];
                        updatedList[idx] = { ...updatedList[idx], trangThai: e.target.value };
                        updateTaiLieuList(updatedList);
                      }}
                      className="border rounded px-2 py-1 text-xs bg-white"
                    >
                      <option value="Chưa nộp">Chưa nộp</option>
                      <option value="Đã nộp">Đã nộp</option>
                    </select>
                  </td>
                  <td className="px-4 py-2 border text-left">
                    {tl.linkTaiLieu ? (
                      <button
                        type="button"
                        onClick={() => downloadProtectedFile(tl.linkTaiLieu, tl.tenTaiLieu || "tai_lieu.pdf")}
                        className="text-blue-600 hover:underline"
                      >
                        Tải tài liệu
                      </button>
                    ) : (
                      <span className="text-gray-400 italic">Không có</span>
                    )}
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
              status: "Đã nộp",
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
          })
        }
        editingIndex={modalState.editingIndex}
      />
    </div>
  );
};

export default DocumentSection_KH;
