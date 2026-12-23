import {
    buildClonedApplicationState,
    extractMaKhachHangPrefix,
} from "./applicationCloneHelper";

describe("extractMaKhachHangPrefix", () => {
    test("extracts customer code before first hyphen", () => {
        expect(extractMaKhachHangPrefix("KH001-00012")).toBe("KH001");
        expect(extractMaKhachHangPrefix("T00072-00006")).toBe("T00072");
    });

    test("returns empty string when input is missing or has no hyphen", () => {
        expect(extractMaKhachHangPrefix("")).toBe("");
        expect(extractMaKhachHangPrefix(null)).toBe("");
        expect(extractMaKhachHangPrefix("KH001")).toBe("");
    });
});

describe("buildClonedApplicationState", () => {
    const baseSource = {
        maHoSoVuViec: "KH001-00001",
        soDon: "4-2026-10001",
        idKhachHang: 10,
        idDoiTac: 20,
        loaiDon: 1,
        daiDienSHTT: "Công ty tư vấn SHTT IPAC",
        ngayTiepNhan: "2026-12-01",
        ngayXuLy: "2026-12-02",
        ngayNopDon: "2026-12-05",
        maNguoiXuLy1: "NS01",
        maNguoiXuLy2: "NS02",
        clientsRef: "CLIENT-REF-01",
        ghiChu: "Nộp cùng ngày",
        idGUQ: 55,
        maSPDVList: ["35", "42"],
        nhanHieu: {
            maNhanHieu: 99,
            tenNhanHieu: "RADIANT",
            linkAnh: "data:image/png;base64,abc",
        },
        taiLieu: [
            {
                maTaiLieu: 1,
                tenTaiLieu: "Giấy ủy quyền",
                linkTaiLieu: "data:application/pdf;base64,xyz",
                trangThai: "Đã nộp",
            },
            {
                maTaiLieu: 2,
                tenTaiLieu: "Mẫu nhãn hiệu",
                linkTaiLieu: "data:image/png;base64,123",
                trangThai: "Đã nộp",
            },
        ],
    };

    test("converts original POA to copy POA pointing to source application number", () => {
        const cloned = buildClonedApplicationState({
            ...baseSource,
            giayUyQuyenGoc: true,
        });

        expect(cloned.giayUyQuyenGoc).toBe(false);
        expect(cloned.maUyQuyen).toBe("4-2026-10001");
        expect(cloned.cloneMeta.missingOriginalSoDon).toBe(false);
        expect(cloned.cloneMeta.originalPoaSoDon).toBe("4-2026-10001");
    });

    test("keeps existing original POA number when cloning from a copy-POA application", () => {
        const cloned = buildClonedApplicationState({
            ...baseSource,
            soDon: "4-2026-10002",
            giayUyQuyenGoc: false,
            maUyQuyen: "4-2026-10001",
        });

        expect(cloned.giayUyQuyenGoc).toBe(false);
        expect(cloned.maUyQuyen).toBe("4-2026-10001");
        expect(cloned.cloneMeta.sourceSoDon).toBe("4-2026-10002");
        expect(cloned.cloneMeta.originalPoaSoDon).toBe("4-2026-10001");
        expect(cloned.cloneMeta.missingOriginalSoDon).toBe(false);
    });

    test("flags missing original application number when original POA has empty soDon", () => {
        const cloned = buildClonedApplicationState({
            ...baseSource,
            soDon: "   ",
            giayUyQuyenGoc: true,
        });

        expect(cloned.giayUyQuyenGoc).toBe(false);
        expect(cloned.maUyQuyen).toBe("");
        expect(cloned.cloneMeta.missingOriginalSoDon).toBe(true);
    });

    test("leaves maHoSoVuViec, soDon, ngayNopDon empty by default, copies maSPDVList as new array, preserves brand ID, strips document attachment IDs/links, and respects keepClientsRef & keepFilingDate", () => {
        const source = {
            ...baseSource,
            giayUyQuyenGoc: true,
        };
        const withoutOpts = buildClonedApplicationState(source);
        expect(withoutOpts.maHoSoVuViec).toBe("");
        expect(withoutOpts.soDon).toBe("");
        expect(withoutOpts.ngayNopDon).toBeNull();
        expect(withoutOpts.trangThaiDon).toBe("Nộp đơn");
        expect(withoutOpts.maSPDVList).toEqual(["35", "42"]);
        expect(withoutOpts.maSPDVList).not.toBe(source.maSPDVList);
        expect(withoutOpts.maNhanHieuOld).toBe(99);
        expect(withoutOpts.tenNhanHieu).toBe("RADIANT");
        expect(withoutOpts.linkAnh).toBe("data:image/png;base64,abc");
        expect(withoutOpts.clientsRef).toBe("");
        expect(withoutOpts.taiLieuList).toEqual([
            { tenTaiLieu: "Giấy ủy quyền", linkTaiLieu: "", trangThai: "Đã nộp" },
            { tenTaiLieu: "Mẫu nhãn hiệu", linkTaiLieu: "", trangThai: "Đã nộp" },
        ]);

        const withOpts = buildClonedApplicationState(source, {
            keepClientsRef: true,
            keepFilingDate: true,
        });
        expect(withOpts.clientsRef).toBe("CLIENT-REF-01");
        expect(withOpts.ngayNopDon).toBe("2026-12-05");
        expect(withOpts.trangThaiDon).toBe("Thẩm định hình thức");
        expect(withOpts.linkAnh).toBe("data:image/png;base64,abc");
        expect(withOpts.maNhanHieuOld).toBe(99);
        expect(withOpts.sourceBrandSnapshot).toEqual({
            maNhanHieu: 99,
            tenNhanHieu: "RADIANT",
            linkAnh: "data:image/png;base64,abc",
        });
    });

    test("handles keepBrandImage option when source has an image vs no image", () => {
        const sourceWithImage = {
            ...baseSource,
            giayUyQuyenGoc: true,
        };
        const clearedFromImage = buildClonedApplicationState(sourceWithImage, {
            keepBrandImage: false,
        });
        expect(clearedFromImage.linkAnh).toBe("");
        expect(clearedFromImage.maNhanHieuOld).toBe("");
        expect(clearedFromImage.tenNhanHieu).toBe("RADIANT");
        expect(clearedFromImage.sourceBrandSnapshot).toEqual({
            maNhanHieu: 99,
            tenNhanHieu: "RADIANT",
            linkAnh: "data:image/png;base64,abc",
        });

        const sourceWithoutImage = {
            ...baseSource,
            giayUyQuyenGoc: true,
            nhanHieu: {
                maNhanHieu: 105,
                tenNhanHieu: "TEXTONLY",
                linkAnh: "",
            },
        };
        const keptBrandIdWithoutImage = buildClonedApplicationState(sourceWithoutImage, {
            keepBrandImage: false,
        });
        expect(keptBrandIdWithoutImage.linkAnh).toBe("");
        expect(keptBrandIdWithoutImage.maNhanHieuOld).toBe(105);
        expect(keptBrandIdWithoutImage.tenNhanHieu).toBe("TEXTONLY");
        expect(keptBrandIdWithoutImage.sourceBrandSnapshot).toEqual({
            maNhanHieu: 105,
            tenNhanHieu: "TEXTONLY",
            linkAnh: "",
        });
    });
});
