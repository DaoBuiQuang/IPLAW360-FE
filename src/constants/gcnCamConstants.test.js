import {
  CAMBODIA_ECERT_MANDATORY_DATE,
  suggestIsECertKH,
  calcAffidavitWindow,
  calcHanGiaHanTuChoiKH,
  TRANG_THAI_HO_SO_KH_OPTIONS,
  TRANG_THAI_HIEU_LUC_KH_OPTIONS,
  getTrangThaiHoSoKHLabel,
  getTrangThaiHieuLucKHLabel,
} from "./gcnCamConstants";

describe("gcnCamConstants — Cambodia trademark rules", () => {
  test("suggestIsECertKH respects 2025-09-30 mandatory threshold", () => {
    expect(CAMBODIA_ECERT_MANDATORY_DATE).toBe("2025-09-30");
    expect(suggestIsECertKH("2025-09-29")).toBe(false);
    expect(suggestIsECertKH("2020-01-15")).toBe(false);
    expect(suggestIsECertKH("2025-09-30")).toBe(true);
    expect(suggestIsECertKH("2026-03-01")).toBe(true);
    expect(suggestIsECertKH(null)).toBe(false);
    expect(suggestIsECertKH("")).toBe(false);
  });

  test("calcAffidavitWindow handles regular dates, leap years, and renewal date", () => {
    expect(calcAffidavitWindow({ ngayCapBang: "2020-06-15" })).toEqual({
      ngayMoNopTuyenThe: "2025-06-15",
      hanChotNopTuyenThe: "2026-06-15",
    });

    expect(calcAffidavitWindow({ ngayCapBang: "2020-02-29" })).toEqual({
      ngayMoNopTuyenThe: "2025-02-28",
      hanChotNopTuyenThe: "2026-02-28",
    });

    expect(
      calcAffidavitWindow({
        ngayCapBang: "2016-01-15",
        ngayGiaHanGanNhat: "2026-02-10",
      })
    ).toEqual({
      ngayMoNopTuyenThe: "2031-02-10",
      hanChotNopTuyenThe: "2032-02-10",
    });
  });

  test("calcHanGiaHanTuChoiKH chains 3 consecutive extensions without limit", () => {
    const initial = "2025-03-02";
    const ext1 = calcHanGiaHanTuChoiKH(initial, 60);
    const ext2 = calcHanGiaHanTuChoiKH(ext1, 60);
    const ext3 = calcHanGiaHanTuChoiKH(ext2, 30);

    expect(ext1).toBe("2025-05-01");
    expect(ext2).toBe("2025-06-30");
    expect(ext3).toBe("2025-07-30");
  });

  test("certificate granted status labels no longer default to electronic", () => {
    const grantedAppOption = TRANG_THAI_HO_SO_KH_OPTIONS.find(
      (o) => o.value === "DA_CAP_VAN_BANG_DIEN_TU"
    );
    expect(grantedAppOption).toBeDefined();
    expect(grantedAppOption.label).toBe("Đã cấp văn bằng");
    expect(grantedAppOption.label).not.toMatch(/điện tử/i);

    const grantedGcnOption = TRANG_THAI_HIEU_LUC_KH_OPTIONS.find(
      (o) => o.value === "DA_CAP_CHO_CONG_BO"
    );
    expect(grantedGcnOption).toBeDefined();
    expect(grantedGcnOption.label).toBe("Đã cấp văn bằng – Chờ công bố");
    expect(getTrangThaiHieuLucKHLabel("DA_CAP_CHO_CONG_BO")).toBe(
      "Đã cấp văn bằng – Chờ công bố"
    );
    expect(getTrangThaiHieuLucKHLabel(null)).toBe(
      "Đã cấp văn bằng – Chờ công bố"
    );
  });

  test("streamlined Cambodia application statuses keep 5 concise options and legacy alias", () => {
    expect(TRANG_THAI_HO_SO_KH_OPTIONS.map((o) => o.value)).toEqual([
      "DA_NOP_DON",
      "DANG_THAM_DINH",
      "THONG_BAO_TU_CHOI_TAM_THOI",
      "DA_CAP_VAN_BANG_DIEN_TU",
      "HET_HIEU_LUC_TU_BO",
    ]);
    expect(getTrangThaiHoSoKHLabel("KHOI_TAO_TRA_CUU")).toBe("Nộp đơn");
  });
});
