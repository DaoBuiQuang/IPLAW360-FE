import {
  DEFAULT_TAI_LIEU_LIST_KH,
  buildClonedApplicationStateKH,
} from "./applicationCloneHelper_KH";

describe("applicationCloneHelper_KH", () => {
  const baseSource = {
    maHoSoVuViec: "KH-2025-001",
    soDon: "KH/T/2025/109588",
    idKhachHang: 12,
    idDoiTac: 34,
    daiDienSHTT: "IPAC KH Partner",
    ngayTiepNhan: "2025-01-10T00:00:00.000Z",
    ngayXuLy: "2025-01-12",
    ngayNopDon: "2025-02-01",
    maNguoiXuLy1: "NV01",
    maNguoiXuLy2: "NV02",
    clientsRef: "CLIENT-REF-99",
    ghiChu: "Ghi chú mẫu",
    idGUQ: 55,
    giayUyQuyenGoc: true,
    maUyQuyen: "",
    coQuyenUuTien: true,
    soDonUuTien: "VN-2024-888",
    ngayUuTien: "2024-10-05",
    maQuocGiaUuTien: "VN",
    nhanHieu: {
      maNhanHieu: "NH001",
      tenNhanHieu: "BUYMED",
      linkAnh: "/uploads/buymed.png",
    },
    mauSacYeuCauBaoHo: "Xanh dương, trắng",
    tuyenBoLoaiTruBaoHo: "Buy; Med",
    maSPDVList: [5, 35],
    spdvDetails: [
      { maSPDV: 5, tenSPDV: "Nhóm 5", danhMucChiTietSPDV: "Thuốc tây" },
      { maSPDV: 35, tenSPDV: "Nhóm 35", danhSachChiTiet: "Dịch vụ phân phối" },
    ],
    taiLieuChuaNop_KH: [
      { id: 1, tenTaiLieu: "Giấy ủy quyền (POA)", linkTaiLieu: "/old/poa.pdf", trangThai: "Đã nộp" },
      { id: 2, tenTaiLieu: "Giấy ủy quyền lại (DOS)", linkTaiLieu: "/old/dos.pdf", trangThai: "Đã nộp" },
    ],
    ngayKQThamDinhND_DuKien: "2025-11-01",
  };

  test("original POA chains to copy POA pointing to source soDon", () => {
    const cloned = buildClonedApplicationStateKH(baseSource);
    expect(cloned.giayUyQuyenGoc).toBe(false);
    expect(cloned.maUyQuyen).toBe("KH/T/2025/109588");
    expect(cloned.cloneMeta.missingOriginalSoDon).toBe(false);
    expect(cloned.cloneMeta.originalPoaSoDon).toBe("KH/T/2025/109588");
  });

  test("copy POA preserves original maUyQuyen rather than overwriting with source soDon", () => {
    const copySource = {
      ...baseSource,
      soDon: "KH/T/2025/200001",
      giayUyQuyenGoc: false,
      maUyQuyen: "KH/T/2024/000099",
    };
    const cloned = buildClonedApplicationStateKH(copySource);
    expect(cloned.giayUyQuyenGoc).toBe(false);
    expect(cloned.maUyQuyen).toBe("KH/T/2024/000099");
    expect(cloned.cloneMeta.missingOriginalSoDon).toBe(false);
  });

  test("flags missingOriginalSoDon when neither soDon nor maUyQuyen exists", () => {
    const cloned = buildClonedApplicationStateKH({
      ...baseSource,
      soDon: "",
      giayUyQuyenGoc: true,
      maUyQuyen: "",
    });
    expect(cloned.maUyQuyen).toBe("");
    expect(cloned.cloneMeta.missingOriginalSoDon).toBe(true);
  });

  test("deep-copies classes, details (supporting fallback), color, disclaimer, and priority fields", () => {
    const cloned = buildClonedApplicationStateKH(baseSource);
    expect(cloned.maSPDVList).toEqual([5, 35]);
    expect(cloned.maSPDVList).not.toBe(baseSource.maSPDVList);
    expect(cloned.spdvDetails).toEqual([
      { maSPDV: 5, tenSPDV: "Nhóm 5", danhMucChiTietSPDV: "Thuốc tây" },
      { maSPDV: 35, tenSPDV: "Nhóm 35", danhMucChiTietSPDV: "Dịch vụ phân phối" },
    ]);
    expect(cloned.mauSacYeuCauBaoHo).toBe("Xanh dương, trắng");
    expect(cloned.tuyenBoLoaiTruBaoHo).toBe("Buy; Med");
    expect(cloned.coQuyenUuTien).toBe(true);
    expect(cloned.soDonUuTien).toBe("VN-2024-888");
    expect(cloned.ngayUuTien).toBe("2024-10-05");
    expect(cloned.maQuocGiaUuTien).toBe("VN");
    expect(cloned.maHoSoVuViec).toBe("");
    expect(cloned.soDon).toBe("");
    expect(cloned.ngayKQThamDinhND_DuKien).toBeNull();
  });

  test("strips document links/status and falls back to default POA/DOS list", () => {
    const clonedFromExisting = buildClonedApplicationStateKH(baseSource);
    expect(clonedFromExisting.taiLieuList).toEqual([
      { tenTaiLieu: "Giấy ủy quyền (POA)", linkTaiLieu: "", trangThai: "Chưa nộp" },
      { tenTaiLieu: "Giấy ủy quyền lại (DOS)", linkTaiLieu: "", trangThai: "Chưa nộp" },
    ]);

    const clonedNoDocs = buildClonedApplicationStateKH({
      ...baseSource,
      taiLieuChuaNop_KH: [],
      taiLieus: [],
      taiLieuList: [],
    });
    expect(clonedNoDocs.taiLieuList).toEqual(DEFAULT_TAI_LIEU_LIST_KH);
    expect(clonedNoDocs.taiLieuList[0]).not.toBe(DEFAULT_TAI_LIEU_LIST_KH[0]);
  });

  test("respects keepClientsRef, keepFilingDate, and keepBrandImage options", () => {
    const defaults = buildClonedApplicationStateKH(baseSource);
    expect(defaults.clientsRef).toBe("");
    expect(defaults.ngayNopDon).toBeNull();
    expect(defaults.trangThaiHoSoKH).toBe("KHOI_TAO_TRA_CUU");
    expect(defaults.linkAnh).toBe("/uploads/buymed.png");
    expect(defaults.maNhanHieuOld).toBe("NH001");

    const custom = buildClonedApplicationStateKH(baseSource, {
      keepClientsRef: true,
      keepFilingDate: true,
      keepBrandImage: false,
    });
    expect(custom.clientsRef).toBe("CLIENT-REF-99");
    expect(custom.ngayNopDon).toBe("2025-02-01");
    expect(custom.trangThaiHoSoKH).toBe("DA_NOP_DON");
    expect(custom.linkAnh).toBe("");
    expect(custom.maNhanHieuOld).toBe("");
    expect(custom.sourceBrandSnapshot).toEqual({
      maNhanHieu: "NH001",
      tenNhanHieu: "BUYMED",
      linkAnh: "/uploads/buymed.png",
    });

    const textOnlyCleared = buildClonedApplicationStateKH(
      {
        ...baseSource,
        nhanHieu: { maNhanHieu: "NH002", tenNhanHieu: "WORDMARK", linkAnh: "" },
      },
      { keepBrandImage: false }
    );
    expect(textOnlyCleared.maNhanHieuOld).toBe("NH002");
  });
});
