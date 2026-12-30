import * as XLSX from "xlsx";
import {
  formatDateDisplayVi,
  isPlaceholderImageUrl,
  mapSourceStatusToSystem,
  normalizeApplicantGroupKey,
  normalizeDateValue,
  parseGroupedClassDescriptions,
  parseSpreadsheetForAutoFill,
} from "./autoFillParser";
import { formatDateVi, formatFieldValueVi } from "./autoFillConstants";

const buildMockXlsxFile = (rows, sheetName = "Sheet1", fileName = "VietnamTrademarkNet_Export.xlsx") => {
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(rows);
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  const out = XLSX.write(wb, { type: "array", bookType: "xlsx" });
  return {
    name: fileName,
    arrayBuffer: async () => out,
  };
};

describe("autoFillParser - VietnamTrademarkNet (IMP-04)", () => {
  test("normalizeDateValue hỗ trợ YYYY.MM.DD, DD/MM/YYYY và từ chối ngày không hợp lệ", () => {
    expect(normalizeDateValue("2019.04.26")).toEqual({ ok: true, value: "2019-04-26" });
    expect(normalizeDateValue("26/04/2019")).toEqual({ ok: true, value: "2019-04-26" });
    expect(normalizeDateValue("2026-07-09")).toEqual({ ok: true, value: "2026-07-09" });
    expect(normalizeDateValue("2024.02.31")).toEqual({ ok: false, value: "2024.02.31" });
  });

  test("formatDateDisplayVi & formatDateVi hiển thị chuẩn DD/MM/YYYY", () => {
    expect(formatDateDisplayVi("2019-04-26")).toBe("26/04/2019");
    expect(formatDateDisplayVi("2024.06.05")).toBe("05/06/2024");
    expect(formatDateDisplayVi("2025-11-11T00:00:00.000Z")).toBe("11/11/2025");
    expect(formatDateVi("2031-06-28")).toBe("28/06/2031");
    expect(formatDateVi("")).toBe("");
    expect(formatFieldValueVi("ngayCapBang", "2024-06-05")).toBe("05/06/2024");
    expect(formatFieldValueVi("trangThaiVuViec", "2")).toBe("Cấp bằng");
    expect(formatFieldValueVi("kenhNopDon", "MADRID")).toBe("Madrid");
    expect(formatFieldValueVi("linkAnh", "brands/abc.jpg")).toBe("Có ảnh");
    expect(formatFieldValueVi("linkAnh", "")).toBe("Chưa có");
  });

  test("parseGroupedClassDescriptions tách chính xác nhiều nhóm có ngoặc vuông lồng & chuỗi cắt cụt", () => {
    const grouped =
      "[35: Quảng cáo; dịch vụ đại lý.], [41: Dịch vụ quản lý [về nghệ thuật] cho nghệ sĩ; tổ chức cuộc thi [giáo dục hoặc giải trí].], [45: Dịch vụ mạng xã hội trực tuyến.]";
    const map = parseGroupedClassDescriptions(grouped);
    expect(map.get("35")).toBe("Quảng cáo; dịch vụ đại lý.");
    expect(map.get("41")).toBe(
      "Dịch vụ quản lý [về nghệ thuật] cho nghệ sĩ; tổ chức cuộc thi [giáo dục hoặc giải trí]."
    );
    expect(map.get("45")).toBe("Dịch vụ mạng xã hội trực tuyến.");

    const truncated = "[9: Phần mềm máy tính; thiết bị ngoại vi; phần mề";
    const truncMap = parseGroupedClassDescriptions(truncated);
    expect(truncMap.get("9")).toBe("Phần mềm máy tính; thiết bị ngoại vi; phần mề");

    const plain = "Dịch vụ tư vấn pháp luật";
    expect(parseGroupedClassDescriptions(plain).size).toBe(0);
  });

  test("isPlaceholderImageUrl lọc bỏ no_logo và URL không hợp lệ", () => {
    expect(isPlaceholderImageUrl("https://vietnamtrademark.net/Content/img/no_logo.jpg")).toBe(true);
    expect(isPlaceholderImageUrl("")).toBe(true);
    expect(isPlaceholderImageUrl("not-a-url")).toBe(true);
    expect(
      isPlaceholderImageUrl(
        "https://r37.vietnamtrademark.net/trademarks/2019/4201914487.jpg?cb=5b5046b3"
      )
    ).toBe(false);
  });

  test("mapSourceStatusToSystem ánh xạ đầy đủ 6 trạng thái nguồn", () => {
    expect(mapSourceStatusToSystem("Đang giải quyết").trangThaiVuViec).toBe("1");
    expect(mapSourceStatusToSystem("Cấp bằng")).toMatchObject({
      trangThaiVuViec: "2",
      trangThaiDon: "Hoàn tất nhận bằng",
      tinhTrangPhapLy: "CON_HIEU_LUC",
    });
    expect(mapSourceStatusToSystem("Từ chối").trangThaiVuViec).toBe("3");
    expect(mapSourceStatusToSystem("Rút đơn").trangThaiVuViec).toBe("4");
    expect(mapSourceStatusToSystem("Hết hạn")).toMatchObject({
      trangThaiVuViec: "5",
      tinhTrangPhapLy: "HET_HIEU_LUC",
    });
    const res1879 = mapSourceStatusToSystem("1879");
    expect(res1879.trangThaiVuViec).toBe("1");
    expect(res1879.trangThaiDon).toBe("Thẩm định nội dung");
    expect(res1879.warning).toMatch(/1879/);
  });

  test("parseSpreadsheetForAutoFill nhận diện đúng IMP-04 và xử lý đầy đủ trường hợp biên 15 cột", async () => {
    const file = buildMockXlsxFile([
      {
        STT: 1,
        "Số đơn": "4-2021-26095",
        "Nhãn hiệu": "Oppa Huy IDol",
        Nhóm: "35, 41",
        "Chi tiết nhóm":
          "[35: Quảng cáo trực tuyến.], [41: Dịch vụ quản lý [về nghệ thuật] cho nghệ sĩ.]",
        "Trạng thái": "Cấp bằng",
        "Ngày nộp đơn": "2021.06.28",
        "Số bằng": "4-0494631-000",
        "Ngày cấp bằng": "2024.06.05",
        "Ngày hết hạn": "2031.06.28",
        "Chủ đơn": "Nguyễn Văn Huy",
        "Địa chỉ chủ đơn": "Hải Phòng",
        "Đại diện SHCN": "Công ty cổ phần tư vấn Sở hữu trí tuệ IPAC",
        "Mẫu nhãn": "https://r37.vietnamtrademark.net/trademarks/2021/4202126095.jpg?cb=1",
        "Link web": "https://vietnamtrademark.net/oppa",
      },
      {
        STT: 2,
        "Số đơn": "1194173",
        "Nhãn hiệu": "ORIHIRO",
        Nhóm: "05",
        "Chi tiết nhóm": "[05: Dietary supplements.]",
        "Trạng thái": "Cấp bằng",
        "Ngày nộp đơn": "2013.12.03",
        "Số bằng": "",
        "Ngày cấp bằng": "",
        "Ngày hết hạn": "",
        "Chủ đơn": "ORIHIRO Company Limited",
        "Địa chỉ chủ đơn": "Japan",
        "Đại diện SHCN": "IPAC",
        "Mẫu nhãn": "https://vietnamtrademark.net/Content/img/no_logo.jpg",
        "Link web": "https://vietnamtrademark.net/orihiro",
      },
      {
        STT: 3,
        "Số đơn": "4-2023-14094",
        "Nhãn hiệu": "",
        Nhóm: "25",
        "Chi tiết nhóm": "[25: Quần áo.]",
        "Trạng thái": "1879",
        "Ngày nộp đơn": "2023.04.13",
        "Số bằng": "",
        "Ngày cấp bằng": "",
        "Ngày hết hạn": "",
        "Chủ đơn": "Bảo Minh",
        "Địa chỉ chủ đơn": "Bắc Giang",
        "Đại diện SHCN": "IPAC",
        "Mẫu nhãn": "https://r37.vietnamtrademark.net/trademarks/2023/4202314094.jpg",
        "Link web": "https://vietnamtrademark.net/nm",
      },
      {
        STT: 4,
        "Số đơn": "4- 2021 - 26095",
        "Nhãn hiệu": "Oppa Huy IDol Dup",
        Nhóm: "35",
        "Chi tiết nhóm": "[35: Quảng cáo.]",
        "Trạng thái": "Cấp bằng",
        "Ngày nộp đơn": "2021.06.28",
        "Số bằng": "4-0494631-000",
        "Ngày cấp bằng": "2024.06.05",
        "Ngày hết hạn": "2031.06.28",
        "Chủ đơn": "Nguyễn Văn Huy",
        "Địa chỉ chủ đơn": "Hải Phòng",
        "Đại diện SHCN": "IPAC",
        "Mẫu nhãn": "https://r37.vietnamtrademark.net/trademarks/2021/4202126095.jpg",
        "Link web": "https://vietnamtrademark.net/oppa",
      },
    ]);

    const result = await parseSpreadsheetForAutoFill(file);
    expect(result.resolvedTypeCode).toBe("IMP-04");
    expect(result.headerValidation.valid).toBe(true);
    expect(result.items).toHaveLength(4);

    // Dòng 1: đơn VN cấp bằng nhiều nhóm
    const row1 = result.items[0];
    expect(row1.rowErrors).toHaveLength(0);
    expect(row1.normalizedPayloadJson.ngayNopDon).toBe("2021-06-28");
    expect(row1.normalizedPayloadJson.ngayCapBang).toBe("2024-06-05");
    expect(row1.normalizedPayloadJson.ngayHetHanBang).toBe("2031-06-28");
    expect(row1.normalizedPayloadJson.trangThaiVuViec).toBe("2");
    expect(row1.normalizedPayloadJson.trangThaiDon).toBe("Hoàn tất nhận bằng");
    expect(row1.normalizedPayloadJson.autoCreateGUQIfMissing).toBe(false);
    expect(row1.normalizedPayloadJson.spdvDetails).toEqual([
      { maSPDV: "35", danhMucChiTietSPDV: "Quảng cáo trực tuyến.", soLuongSPDV: null },
      {
        maSPDV: "41",
        danhMucChiTietSPDV: "Dịch vụ quản lý [về nghệ thuật] cho nghệ sĩ.",
        soLuongSPDV: null,
      },
    ]);

    // Dòng 2: đơn Madrid + lọc no_logo.jpg
    const row2 = result.items[1];
    expect(row2.normalizedPayloadJson.kenhNopDon).toBe("MADRID");
    expect(row2.normalizedPayloadJson.soDangKyQuocTe).toBe("1194173");
    expect(row2.normalizedPayloadJson.maSPDVList).toEqual(["5"]);
    expect(row2.normalizedPayloadJson.linkAnhUrl).toBeUndefined();

    // Dòng 3: nhãn thuần hình + trạng thái 1879 có warning (không phải error)
    const row3 = result.items[2];
    expect(row3.rowErrors).toHaveLength(0);
    expect(row3.normalizedPayloadJson.laNhanHinhThuanTuy).toBe(true);
    expect(row3.normalizedPayloadJson.trangThaiVuViec).toBe("1");
    expect(row3.normalizedPayloadJson.trangThaiDon).toBe("Thẩm định nội dung");
    expect(row3.luuYTraSoat).toMatch(/1879/);

    // Dòng 4: trùng số đơn sau chuẩn hóa
    const row4 = result.items[3];
    expect(row4.isDuplicateInFile).toBe(true);
    expect(row4.rowErrors).toContain("Trùng số đơn trong cùng tệp");
  });

  test("normalizeApplicantGroupKey gom đúng các dòng cùng chủ đơn", () => {
    expect(normalizeApplicantGroupKey("Công ty cổ phần AMBER CAPITAL")).toBe(
      normalizeApplicantGroupKey("Công ty CP Amber Capital")
    );
    expect(normalizeApplicantGroupKey("JINHUA MEICHEN TRADE CO., LTD.")).toBe(
      normalizeApplicantGroupKey("JINHUA MEICHEN TRADE CO., LTD")
    );
    expect(normalizeApplicantGroupKey("Công ty TNHH giấy MYLAN")).not.toBe(
      normalizeApplicantGroupKey("CÔNG TY TNHH SẢN XUẤT GIẤY MYLAN")
    );
    expect(normalizeApplicantGroupKey("")).toBe("");
    expect(normalizeApplicantGroupKey(null)).toBe("");
  });

  test("parseSpreadsheetForAutoFill xử lý các tình huống biên của cột Nhóm SP/DV", async () => {
    const file = buildMockXlsxFile([
      {
        "Số đơn": "4-2026-00001",
        "Ngày nộp đơn": "2026-12-01",
        "Nhãn hiệu": "Case 1",
        Nhóm: "05 05",
        "Chủ đơn": "A",
      },
      {
        "Số đơn": "4-2026-00002",
        "Ngày nộp đơn": "2026-12-01",
        "Nhãn hiệu": "Case 2",
        Nhóm: "03\n05\n05",
        "Chủ đơn": "A",
      },
      {
        "Số đơn": "4-2026-00003",
        "Ngày nộp đơn": "2026-12-01",
        "Nhãn hiệu": "Case 3",
        Nhóm: "Nhóm 03, Nhóm 05,",
        "Chủ đơn": "A",
      },
      {
        "Số đơn": "4-2026-00004",
        "Ngày nộp đơn": "2026-12-01",
        "Nhãn hiệu": "Case 4",
        Nhóm: "0505",
        "Chủ đơn": "A",
      },
      {
        "Số đơn": "4-2026-00005",
        "Ngày nộp đơn": "2026-12-01",
        "Nhãn hiệu": "Case 5",
        Nhóm: "3.5",
        "Chủ đơn": "A",
      },
      {
        "Số đơn": "4-2026-00006",
        "Ngày nộp đơn": "2026-12-01",
        "Nhãn hiệu": "Case 6",
        Nhóm: "03-05",
        "Chủ đơn": "A",
      },
      {
        "Số đơn": "4-2026-00007",
        "Ngày nộp đơn": "2026-12-01",
        "Nhãn hiệu": "Case 7",
        Nhóm: "03, abc",
        "Chủ đơn": "A",
      },
    ]);

    const result = await parseSpreadsheetForAutoFill(file, "IMP-04");
    const [r1, r2, r3, r4, r5, r6, r7] = result.items;

    expect(r1.rowErrors).toHaveLength(0);
    expect(r1.normalizedPayloadJson.maSPDVList).toEqual(["5"]);
    expect(r1.normalizedPayloadJson.dsNhomSPDV).toBe("5");
    expect(r1.luuYTraSoat).toMatch(/Đã tự chuẩn hóa nhóm SP\/DV thành: 05/);

    expect(r2.rowErrors).toHaveLength(0);
    expect(r2.normalizedPayloadJson.maSPDVList).toEqual(["3", "5"]);
    expect(r2.luuYTraSoat).toMatch(/03, 05/);

    expect(r3.rowErrors).toHaveLength(0);
    expect(r3.normalizedPayloadJson.maSPDVList).toEqual(["3", "5"]);

    expect(r4.rowErrors[0]).toMatch(/0505/);
    expect(r4.normalizedPayloadJson.invalidSPDVTokens).toEqual(["0505"]);

    expect(r5.rowErrors[0]).toMatch(/3\.5/);
    expect(r5.normalizedPayloadJson.invalidSPDVTokens).toEqual(["3.5"]);

    expect(r6.rowErrors[0]).toMatch(/03-05/);
    expect(r6.normalizedPayloadJson.invalidSPDVTokens).toEqual(["03-05"]);

    expect(r7.normalizedPayloadJson.maSPDVList).toEqual(["3"]);
    expect(r7.normalizedPayloadJson.invalidSPDVTokens).toEqual(["abc"]);
    expect(r7.rowErrors[0]).toMatch(/abc/);
  });
});
