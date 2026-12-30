import {
  BATCH_STEPS,
  BATCH_STEPS_DIRECT,
  AUDIT_ACTION_LABELS_VI,
  getBatchSteps,
  resolveBatchNextRoute,
} from "./autoFillConstants";

describe("autoFillConstants approval toggle helpers", () => {
  test("getBatchSteps returns 7 steps when approval is enabled", () => {
    const steps = getBatchSteps(true);
    expect(steps).toBe(BATCH_STEPS);
    expect(steps).toHaveLength(7);
    expect(steps[4]).toEqual({ id: 5, key: "pending", label: "5. Chờ duyệt" });
    expect(steps[5]).toEqual({ id: 6, key: "approve", label: "6. Phê duyệt" });
    expect(steps[6]).toEqual({ id: 7, key: "result", label: "7. Kết quả" });
  });

  test("getBatchSteps returns 5 steps ending with '5. Kết quả' when approval is disabled", () => {
    const steps = getBatchSteps(false);
    expect(steps).toBe(BATCH_STEPS_DIRECT);
    expect(steps).toHaveLength(5);
    expect(steps[3]).toEqual({ id: 4, key: "review", label: "4. Hiệu chỉnh" });
    expect(steps[4]).toEqual({ id: 5, key: "result", label: "5. Kết quả" });
  });

  test("resolveBatchNextRoute routes correctly with requireApproval = true", () => {
    expect(resolveBatchNextRoute(null, true)).toBe("/vn/import/overview");
    expect(resolveBatchNextRoute({ id: 10, trangThaiBatch: "CHO_DOI_SOAT" }, true)).toBe(
      "/vn/import/batch/10/match"
    );
    expect(resolveBatchNextRoute({ id: 10, trangThaiBatch: "CHO_PHE_DUYET" }, true)).toBe(
      "/vn/import/batch/10/approve"
    );
    expect(resolveBatchNextRoute({ id: 10, trangThaiBatch: "BI_TU_CHOI" }, true)).toBe(
      "/vn/import/batch/10/approve"
    );
    expect(resolveBatchNextRoute({ id: 10, trangThaiBatch: "DA_AP_DUNG" }, true)).toBe(
      "/vn/import/batch/10/result"
    );
    expect(resolveBatchNextRoute({ id: 10, trangThaiBatch: "LOI" }, true)).toBe(
      "/vn/import/batch/10/result"
    );
  });

  test("resolveBatchNextRoute skips approve page when requireApproval = false", () => {
    expect(resolveBatchNextRoute(null, false)).toBe("/vn/import/overview");
    expect(resolveBatchNextRoute({ id: 12, trangThaiBatch: "CHO_DOI_SOAT" }, false)).toBe(
      "/vn/import/batch/12/match"
    );
    expect(resolveBatchNextRoute({ id: 12, trangThaiBatch: "CHO_PHE_DUYET" }, false)).toBe(
      "/vn/import/batch/12/review"
    );
    expect(resolveBatchNextRoute({ id: 12, trangThaiBatch: "BI_TU_CHOI" }, false)).toBe(
      "/vn/import/batch/12/review"
    );
    expect(resolveBatchNextRoute({ id: 12, trangThaiBatch: "DA_AP_DUNG" }, false)).toBe(
      "/vn/import/batch/12/result"
    );
    expect(resolveBatchNextRoute({ id: 12, trangThaiBatch: "LOI" }, false)).toBe(
      "/vn/import/batch/12/result"
    );
  });

  test("AUDIT_ACTION_LABELS_VI includes DIRECT_APPLIED and APPROVED_AND_APPLIED", () => {
    expect(AUDIT_ACTION_LABELS_VI.DIRECT_APPLIED).toBe("Tự động nhập liệu (không qua duyệt)");
    expect(AUDIT_ACTION_LABELS_VI.APPROVED_AND_APPLIED).toBe("Phê duyệt & cập nhật");
  });
});
