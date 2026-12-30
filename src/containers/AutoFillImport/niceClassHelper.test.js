import {
  NICE_CLASS_OPTIONS,
  extractItemNiceClassState,
  formatGoodsSummarySingleLine,
  formatNiceClassCode2Digits,
  formatNiceClassHorizontal,
  parseNiceClassInput,
  syncSpdvDetailsWithClasses,
} from "./niceClassHelper";

describe("niceClassHelper", () => {
  test("NICE_CLASS_OPTIONS đủ 45 nhóm 01..45 với value chuẩn không số 0 đầu", () => {
    expect(NICE_CLASS_OPTIONS).toHaveLength(45);
    expect(NICE_CLASS_OPTIONS[0]).toMatchObject({ value: "1", label: "01" });
    expect(NICE_CLASS_OPTIONS[44]).toMatchObject({ value: "45", label: "45" });
    expect(formatNiceClassCode2Digits("5")).toBe("05");
    expect(formatNiceClassCode2Digits("35")).toBe("35");
  });

  test("parseNiceClassInput xử lý tình huống trùng lặp & tách khoảng trắng/xuống dòng", () => {
    expect(parseNiceClassInput("05 05")).toEqual({
      validCodes: ["5"],
      invalidTokens: [],
      hadDuplicates: true,
      hadLooseSeparator: true,
      wasAutoCleaned: true,
    });

    expect(parseNiceClassInput("03\n05\r\n05")).toEqual({
      validCodes: ["3", "5"],
      invalidTokens: [],
      hadDuplicates: true,
      hadLooseSeparator: true,
      wasAutoCleaned: true,
    });

    expect(parseNiceClassInput("03, 05 05")).toEqual({
      validCodes: ["3", "5"],
      invalidTokens: [],
      hadDuplicates: true,
      hadLooseSeparator: true,
      wasAutoCleaned: true,
    });

    expect(parseNiceClassInput("Nhóm 03, Nhóm 05,")).toEqual({
      validCodes: ["3", "5"],
      invalidTokens: [],
      hadDuplicates: false,
      hadLooseSeparator: true,
      wasAutoCleaned: true,
    });

    expect(parseNiceClassInput("03 / 05 và 09")).toEqual({
      validCodes: ["3", "5", "9"],
      invalidTokens: [],
      hadDuplicates: false,
      hadLooseSeparator: true,
      wasAutoCleaned: true,
    });

    expect(parseNiceClassInput("Class 3; 5.")).toEqual({
      validCodes: ["3", "5"],
      invalidTokens: [],
      hadDuplicates: false,
      hadLooseSeparator: true,
      wasAutoCleaned: true,
    });

    expect(parseNiceClassInput(5)).toEqual({
      validCodes: ["5"],
      invalidTokens: [],
      hadDuplicates: false,
      hadLooseSeparator: false,
      wasAutoCleaned: false,
    });

    expect(parseNiceClassInput("03, 05")).toEqual({
      validCodes: ["3", "5"],
      invalidTokens: [],
      hadDuplicates: false,
      hadLooseSeparator: false,
      wasAutoCleaned: false,
    });
  });

  test("parseNiceClassInput chặn mã lỗi và KHÔNG tự đoán tách số dính liền hoặc dải số", () => {
    expect(parseNiceClassInput("0505")).toMatchObject({
      validCodes: [],
      invalidTokens: ["0505"],
    });
    expect(parseNiceClassInput("99")).toMatchObject({
      validCodes: [],
      invalidTokens: ["99"],
    });
    expect(parseNiceClassInput("0")).toMatchObject({
      validCodes: [],
      invalidTokens: ["0"],
    });
    expect(parseNiceClassInput("3.5")).toMatchObject({
      validCodes: [],
      invalidTokens: ["3.5"],
    });
    expect(parseNiceClassInput("03-05")).toMatchObject({
      validCodes: [],
      invalidTokens: ["03-05"],
    });
    expect(parseNiceClassInput("03, abc")).toMatchObject({
      validCodes: ["3"],
      invalidTokens: ["abc"],
    });
  });

  test("parseNiceClassInput xử lý rỗng và dấu gạch ngang", () => {
    expect(parseNiceClassInput("")).toMatchObject({ validCodes: [], invalidTokens: [] });
    expect(parseNiceClassInput(null)).toMatchObject({ validCodes: [], invalidTokens: [] });
    expect(parseNiceClassInput("—")).toMatchObject({ validCodes: [], invalidTokens: [] });
    expect(parseNiceClassInput("-")).toMatchObject({ validCodes: [], invalidTokens: [] });
  });

  test("extractItemNiceClassState nhận diện đúng dữ liệu lô cũ bị lưu '05 05'", () => {
    const state = extractItemNiceClassState({
      maSPDVList: ["3", "05 05"],
      dsNhomSPDV: "3, 05 05",
      spdvDetails: [{ maSPDV: "05 05", danhMucChiTietSPDV: "Dược phẩm" }],
    });
    expect(state.validCodes).toEqual(["3", "5"]);
    expect(state.invalidTokens).toEqual([]);
    expect(state.dirtyLegacyTokens).toEqual(["05 05"]);
    expect(state.needsFix).toBe(true);
  });

  test("formatNiceClassHorizontal & formatGoodsSummarySingleLine", () => {
    expect(formatNiceClassHorizontal(["35", "3", "5"])).toBe("03, 05, 35");
    expect(formatNiceClassHorizontal(["35", "3", "5"], { padTwoDigits: false })).toBe("3, 5, 35");

    const summary = formatGoodsSummarySingleLine([
      { maSPDV: "5", danhMucChiTietSPDV: "Dược phẩm;\nthực phẩm chức năng" },
      { maSPDV: "3", danhMucChiTietSPDV: "Mỹ phẩm;   nước hoa" },
    ]);
    expect(summary.singleLine).toBe("[03] Mỹ phẩm; nước hoa; [05] Dược phẩm; thực phẩm chức năng");
    expect(summary.items).toHaveLength(2);
  });

  test("syncSpdvDetailsWithClasses bảo toàn mô tả chi tiết khi sửa mã lỗi từ lô cũ", () => {
    const synced = syncSpdvDetailsWithClasses(
      [
        { maSPDV: "3", danhMucChiTietSPDV: "Mỹ phẩm", soLuongSPDV: 2 },
        { maSPDV: "05 05", danhMucChiTietSPDV: "Dược phẩm", danhMucSPDV_EN: "Pharmaceuticals", soLuongSPDV: 1 },
      ],
      ["3", "5", "35"]
    );
    expect(synced).toEqual([
      { maSPDV: "3", danhMucChiTietSPDV: "Mỹ phẩm", soLuongSPDV: 2 },
      { maSPDV: "5", danhMucChiTietSPDV: "Dược phẩm", danhMucSPDV_EN: "Pharmaceuticals", soLuongSPDV: 1 },
      { maSPDV: "35", danhMucChiTietSPDV: null, soLuongSPDV: null },
    ]);
  });
});
