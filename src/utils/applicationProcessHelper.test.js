import dayjs from "dayjs";
import {
    computeVietnamApplicationProgress,
    computeRefusalBuocXuLy,
    normalizeDateOnly,
    sanitizeExaminationHistory,
    validateExaminationHistory,
} from "./applicationProcessHelper";

describe("applicationProcessHelper", () => {
    test("nhập hàng loạt có từ chối HT và ND nhưng đã đạt và sang Hoàn tất nhận bằng thì buocXuLy phải rỗng", () => {
        const result = computeVietnamApplicationProgress({
            ngayNopDon: "2025-05-07",
            lichSuThamDinhHT: [
                {
                    loaiThamDinh: "HinhThuc",
                    lanThamDinh: 1,
                    ngayNhanThongBaoTuChoiTD: "2025-06-01",
                    ngayTraLoiThongBaoTuChoi: "2025-06-15",
                },
            ],
            ngayKQThamDinhHinhThuc: "2025-07-01",
            ngayCongBo: "2025-08-01",
            lichSuThamDinhND: [
                {
                    loaiThamDinh: "NoiDung",
                    lanThamDinh: 1,
                    ngayNhanThongBaoTuChoiTD: "2025-10-01",
                    ngayTraLoiThongBaoTuChoi: "2025-11-01",
                },
            ],
            ngayKQThamDinhND: "2026-01-10",
            trangThaiTraLoiKQThamDinhND: false,
            ngayThongBaoCapBang: "2026-02-01",
        });

        expect(result.trangThaiDon).toBe("Hoàn tất nhận bằng");
        expect(result.buocXuLy).toBe("");
    });

    test("hiển thị đúng buocXuLy khi đang ở Thẩm định hình thức hoặc Thẩm định nội dung có từ chối", () => {
        expect(
            computeVietnamApplicationProgress({
                ngayNopDon: "2025-05-07",
                lichSuThamDinhHT: [
                    {
                        lanThamDinh: 1,
                        ngayNhanThongBaoTuChoiTD: "2025-06-01",
                    },
                ],
            })
        ).toEqual({
            trangThaiDon: "Thẩm định hình thức",
            buocXuLy: "Chờ trả lời thông báo từ chối thẩm định hình thức lần: 1",
        });

        expect(
            computeVietnamApplicationProgress({
                ngayNopDon: "2025-05-07",
                ngayKQThamDinhHinhThuc: "2025-07-01",
                ngayCongBo: "2025-08-01",
                lichSuThamDinhND: [
                    {
                        lanThamDinh: 1,
                        ngayNhanThongBaoTuChoiTD: "2025-10-01",
                        ngayTraLoiThongBaoTuChoi: "2025-11-01",
                    },
                ],
            })
        ).toEqual({
            trangThaiDon: "Thẩm định nội dung",
            buocXuLy: "Chờ cục phản hồi trả lời thông báo từ chối thẩm định nội dung lần: 1",
        });

        expect(
            computeRefusalBuocXuLy(
                [{ lanThamDinh: 1, ngayNhanThongBaoTuChoiTD: "2025-10-01", ngayKhieuNaiCSHTT: "2025-12-01" }],
                "NoiDung"
            )
        ).toBe("Chờ kết quả khiếu nại cục sở hữu trí tuệ");

        expect(
            computeRefusalBuocXuLy(
                [{ lanThamDinh: 1, ngayNhanThongBaoTuChoiTD: "2025-10-01", ngayKhieuNaiBKHCN: "2026-01-01" }],
                "HinhThuc"
            )
        ).toBe("Chờ kết quả khiếu nại bộ khoa học và công nghệ");
    });

    test("khi khiếu nại thành công thì buocXuLy phải rỗng", () => {
        expect(
            computeRefusalBuocXuLy(
                [
                    {
                        lanThamDinh: 1,
                        ngayNhanThongBaoTuChoiTD: "2025-06-01",
                        ngayKhieuNaiCSHTT: "2025-07-01",
                        ketQuaKhieuNaiCSHTT: "ThanhCong",
                    },
                ],
                "HinhThuc"
            )
        ).toBe("");

        expect(
            computeRefusalBuocXuLy(
                [
                    {
                        lanThamDinh: 1,
                        ngayNhanThongBaoTuChoiTD: "2025-06-01",
                        ngayKhieuNaiBKHCN: "2025-08-01",
                        ketQuaKhieuNaiBKHCN: "ThanhCong",
                    },
                ],
                "NoiDung"
            )
        ).toBe("");
    });

    test("khi đã có số bằng dù chưa gửi bằng cho KH vẫn giữ trạng thái Đơn đăng ký hoàn tất và buocXuLy rỗng", () => {
        const result = computeVietnamApplicationProgress({
            soBang: "VN-456789",
            ngayNopDon: "2024-01-01",
            ngayKQThamDinhHinhThuc: "2024-02-01",
            ngayCongBo: "2024-03-01",
            ngayKQThamDinhND: "2024-10-01",
            ngayNhanBang: "2025-01-01",
            lichSuThamDinhND: [
                {
                    lanThamDinh: 1,
                    ngayNhanThongBaoTuChoiTD: "2024-08-01",
                },
            ],
        });

        expect(result).toEqual({
            trangThaiDon: "Đơn đăng ký hoàn tất",
            buocXuLy: "",
        });
    });

    test("sanitizeExaminationHistory chuẩn hóa ngày từ dayjs/ISO/empty string, ép loaiThamDinh và đánh số lại lanThamDinh", () => {
        const sanitized = sanitizeExaminationHistory(
            [
                {
                    loaiThamDinh: "HT",
                    lanThamDinh: 9,
                    ngayNhanThongBaoTuChoiTD: dayjs("2026-03-10"),
                    hanTraLoi: "2026-05-10T00:00:00.000Z",
                    ngayTraLoiThongBaoTuChoi: "",
                    ketQuaKhieuNaiCSHTT: "",
                    ghiChu: "  Ghi chú test  ",
                },
            ],
            "HinhThuc"
        );

        expect(sanitized).toHaveLength(1);
        expect(sanitized[0]).toMatchObject({
            loaiThamDinh: "HinhThuc",
            lanThamDinh: 1,
            ngayNhanThongBaoTuChoiTD: "2026-03-10",
            hanTraLoi: "2026-05-10",
            ngayTraLoiThongBaoTuChoi: null,
            ketQuaKhieuNaiCSHTT: null,
            ketQuaKhieuNaiBKHCN: null,
            ghiChu: "Ghi chú test",
        });
        expect(normalizeDateOnly("   ")).toBeNull();
    });

    test("validateExaminationHistory phát hiện bản ghi thiếu ngayNhanThongBaoTuChoiTD", () => {
        expect(
            validateExaminationHistory(
                [{ ngayNhanThongBaoTuChoiTD: "2026-01-01" }, { ngayNhanThongBaoTuChoiTD: null }],
                "từ chối thẩm định nội dung"
            )
        ).toBe("Vui lòng chọn Ngày thông báo từ chối cho lần từ chối thẩm định nội dung #2.");

        expect(
            validateExaminationHistory([{ ngayNhanThongBaoTuChoiTD: "2026-01-01" }], "từ chối thẩm định nội dung")
        ).toBeNull();
    });
});
