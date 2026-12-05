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

    test("clears soDon and maSPDVList, preserves brand ID, strips document attachment IDs/links, and respects keepClientsRef", () => {
        const withoutRef = buildClonedApplicationState({
            ...baseSource,
            giayUyQuyenGoc: true,
        });
        expect(withoutRef.soDon).toBe("");
        expect(withoutRef.maSPDVList).toEqual([]);
        expect(withoutRef.maNhanHieuOld).toBe(99);
        expect(withoutRef.tenNhanHieu).toBe("RADIANT");
        expect(withoutRef.linkAnh).toBe("data:image/png;base64,abc");
        expect(withoutRef.clientsRef).toBe("");
        expect(withoutRef.taiLieuList).toEqual([
            { tenTaiLieu: "Giấy ủy quyền", linkTaiLieu: "", trangThai: "Đã nộp" },
            { tenTaiLieu: "Mẫu nhãn hiệu", linkTaiLieu: "", trangThai: "Đã nộp" },
        ]);

        const withRef = buildClonedApplicationState(
            { ...baseSource, giayUyQuyenGoc: true },
            { keepClientsRef: true }
        );
        expect(withRef.clientsRef).toBe("CLIENT-REF-01");
    });
});
