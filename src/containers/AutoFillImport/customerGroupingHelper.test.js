import {
  buildApplicantApprovalGroups,
  getEffectiveItemCustomerState,
} from "./customerGroupingHelper";

const makeItem = (overrides = {}) => ({
  id: overrides.id ?? 1,
  soDon: overrides.soDon ?? "4-2025-00001",
  maDonDangKyMatched: overrides.maDonDangKyMatched ?? null,
  hanhDongDuKien: overrides.hanhDongDuKien ?? "TAO_MOI",
  trangThaiDoiSoat: overrides.trangThaiDoiSoat ?? "CAN_TRA_SOAT",
  selectedForApply: overrides.selectedForApply ?? true,
  normalizedPayloadJson: {
    tenChuDonTrenDon: "Công ty TNHH ABC",
    diaChiTrenDon: "Hà Nội",
    ...(overrides.normalizedPayloadJson || {}),
  },
  currentDbSnapshotJson: {
    resolutionPreview: {
      customerStatus: "PENDING_NEW_CUSTOMER",
      candidateCustomers: [],
      ...(overrides.resolutionPreview || {}),
    },
  },
});

describe("customerGroupingHelper", () => {
  test("groups multiple rows of same applicant and excludes existing matched applications", () => {
    const items = [
      makeItem({
        id: 1,
        soDon: "4-2025-00001",
        normalizedPayloadJson: { tenChuDonTrenDon: "CTCP LEPINE" },
      }),
      makeItem({
        id: 2,
        soDon: "4-2025-00002",
        normalizedPayloadJson: { tenChuDonTrenDon: "ctcp  lepine" },
      }),
      makeItem({
        id: 3,
        soDon: "4-2025-00003",
        maDonDangKyMatched: "L00003-00001",
        trangThaiDoiSoat: "CHO_DUYET",
      }),
      makeItem({
        id: 4,
        soDon: "4-2025-00004",
        trangThaiDoiSoat: "LOI",
      }),
    ];

    const { groups, counts } = buildApplicantApprovalGroups(items);
    expect(groups).toHaveLength(1);
    expect(groups[0].totalCount).toBe(2);
    expect(groups[0].sampleSoDons).toEqual(["4-2025-00001", "4-2025-00002"]);
    expect(counts.all).toBe(1);
    expect(counts.pendingNew).toBe(1);
    expect(counts.needAction).toBe(1);
  });

  test("sorts fuzzy_or_conflict before pending_new before approved_new and matched", () => {
    const items = [
      makeItem({
        id: 1,
        normalizedPayloadJson: { tenChuDonTrenDon: "Matched Co" },
        resolutionPreview: {
          customerStatus: "MATCHED_EXISTING",
          matchedCustomer: { id: 10, maKhachHang: "M00001", tenKhachHang: "Matched Co" },
        },
      }),
      makeItem({
        id: 2,
        normalizedPayloadJson: { tenChuDonTrenDon: "Brand New Co", approveCreateNewCustomer: true },
        resolutionPreview: { customerStatus: "WILL_CREATE_NEW" },
      }),
      makeItem({
        id: 3,
        normalizedPayloadJson: { tenChuDonTrenDon: "Pending New Co" },
        resolutionPreview: { customerStatus: "PENDING_NEW_CUSTOMER" },
      }),
      makeItem({
        id: 4,
        normalizedPayloadJson: { tenChuDonTrenDon: "Mylan Paper" },
        resolutionPreview: {
          customerStatus: "NEEDS_REVIEW_FUZZY",
          candidateCustomers: [
            { id: 99, maKhachHang: "M00006", tenKhachHang: "Cong ty TNHH Giay Mylan", score: 88 },
          ],
        },
      }),
    ];

    const { groups, counts } = buildApplicantApprovalGroups(items);
    expect(groups.map((g) => g.effectiveState)).toEqual([
      "fuzzy_or_conflict",
      "pending_new",
      "approved_new",
      "matched",
    ]);
    expect(counts).toEqual({
      all: 4,
      needAction: 2,
      fuzzyOrConflict: 1,
      pendingNew: 1,
      resolved: 2,
      skipped: 0,
    });
  });

  test("deduplicates candidateCustomers keeping highest score and limits to 5", () => {
    const items = [
      makeItem({
        id: 1,
        normalizedPayloadJson: { tenChuDonTrenDon: "Alpha Corp" },
        resolutionPreview: {
          customerStatus: "NEEDS_REVIEW_FUZZY",
          candidateCustomers: [
            { id: 1, maKhachHang: "A1", tenKhachHang: "One", score: 70 },
            { id: 2, maKhachHang: "A2", tenKhachHang: "Two", score: 82 },
            { id: 3, maKhachHang: "A3", tenKhachHang: "Three", score: 75 },
          ],
        },
      }),
      makeItem({
        id: 2,
        normalizedPayloadJson: { tenChuDonTrenDon: "Alpha Corp" },
        resolutionPreview: {
          customerStatus: "NEEDS_REVIEW_FUZZY",
          candidateCustomers: [
            { id: 1, maKhachHang: "A1", tenKhachHang: "One", score: 91 },
            { id: 4, maKhachHang: "A4", tenKhachHang: "Four", score: 80 },
            { id: 5, maKhachHang: "A5", tenKhachHang: "Five", score: 69 },
            { id: 6, maKhachHang: "A6", tenKhachHang: "Six", score: 65 },
          ],
        },
      }),
    ];

    const { groups } = buildApplicantApprovalGroups(items);
    expect(groups[0].candidateCustomers).toHaveLength(5);
    expect(groups[0].candidateCustomers[0]).toMatchObject({ id: 1, score: 91 });
    expect(groups[0].maxScore).toBe(91);
  });

  test("respects editedItems when resolving effective state and skipping group", () => {
    const item = makeItem({
      id: 10,
      normalizedPayloadJson: { tenChuDonTrenDon: "Beta Ltd" },
      resolutionPreview: { customerStatus: "NEEDS_REVIEW_FUZZY" },
    });

    expect(getEffectiveItemCustomerState(item)).toBe("fuzzy_or_conflict");
    expect(
      getEffectiveItemCustomerState(item, {
        selectedForApply: true,
        hanhDongDuKien: "TAO_MOI",
        idKhachHang: 42,
      })
    ).toBe("matched");
    expect(
      getEffectiveItemCustomerState(item, {
        selectedForApply: true,
        hanhDongDuKien: "TAO_MOI",
        idKhachHang: null,
        approveCreateNewCustomer: true,
      })
    ).toBe("approved_new");
    expect(
      getEffectiveItemCustomerState(item, {
        selectedForApply: false,
        hanhDongDuKien: "BO_QUA",
      })
    ).toBe("skipped");

    const { groups, counts } = buildApplicantApprovalGroups([item], {
      10: { selectedForApply: false, hanhDongDuKien: "BO_QUA" },
    });
    expect(groups[0].effectiveState).toBe("skipped");
    expect(counts.skipped).toBe(1);
    expect(counts.needAction).toBe(0);
  });
});
