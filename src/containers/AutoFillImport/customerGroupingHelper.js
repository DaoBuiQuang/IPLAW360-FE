import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import dayjs from "dayjs";
import { normalizeApplicantGroupKey } from "./autoFillParser";
import { formatDateVi } from "./autoFillConstants";

export const CUSTOMER_CONFLICT_STATUSES = [
  "NEEDS_REVIEW_FUZZY",
  "CONFLICT_MULTIPLE_NAME",
  "CONFLICT_PREFIX_MISMATCH",
  "INVALID_EXPLICIT_ID",
];

const STATE_PRIORITY = {
  fuzzy_or_conflict: 0,
  pending_new: 1,
  approved_new: 2,
  matched: 3,
  skipped: 4,
};

const CUSTOMER_STATE_LABEL_VI = {
  fuzzy_or_conflict: "Gần giống / Trùng nhiều KH",
  pending_new: "Chờ duyệt tạo KH mới",
  approved_new: "Đã duyệt tạo KH mới",
  matched: "Đã khớp KH sẵn có",
  skipped: "Tạm bỏ qua",
  existing_don: "Đơn đã có trên hệ thống",
};

export const getItemApplicantName = (it) => {
  const payload = it?.normalizedPayloadJson || {};
  const preview = it?.currentDbSnapshotJson?.resolutionPreview;
  return String(
    payload.tenChuDonTrenDon ||
      payload.tenKhachHang ||
      preview?.proposedCustomer?.tenKhachHang ||
      preview?.matchedCustomer?.tenKhachHang ||
      ""
  ).trim();
};

const getItemApplicantAddress = (it) => {
  const payload = it?.normalizedPayloadJson || {};
  return String(
    payload.diaChiTrenDon || payload.diaChi || payload.chuDon?.diaChi || ""
  ).trim();
};

/**
 * Trạng thái xử lý khách hàng hiệu lực của một dòng (có tính tới chỉnh sửa chưa lưu).
 */
export const getEffectiveItemCustomerState = (it, edited = null) => {
  if (it?.maDonDangKyMatched) return "existing_don";

  const payload = it?.normalizedPayloadJson || {};
  const selected = edited
    ? Boolean(edited.selectedForApply)
    : it?.selectedForApply !== false;
  const action = edited?.hanhDongDuKien || it?.hanhDongDuKien;
  if (!selected || action === "BO_QUA") return "skipped";

  const explicitKhId = edited ? edited.idKhachHang : payload.idKhachHang;
  const approvedNew = edited
    ? Boolean(edited.approveCreateNewCustomer)
    : Boolean(payload.approveCreateNewCustomer);
  const status = it?.currentDbSnapshotJson?.resolutionPreview?.customerStatus;

  if (explicitKhId || status === "MATCHED_EXISTING") return "matched";
  if (approvedNew) return "approved_new";
  if (CUSTOMER_CONFLICT_STATUSES.includes(status)) return "fuzzy_or_conflict";
  if (
    status === "PENDING_NEW_CUSTOMER" ||
    status === "WILL_CREATE_NEW" ||
    (!status && !it?.maDonDangKyMatched)
  ) {
    return "pending_new";
  }
  return "pending_new";
};

const mergeCandidates = (existingList, incomingList) => {
  const byId = new Map();
  [...(existingList || []), ...(incomingList || [])].forEach((c) => {
    if (!c || c.id === undefined || c.id === null) return;
    const prev = byId.get(c.id);
    if (!prev || Number(c.score || 0) > Number(prev.score || 0)) {
      byId.set(c.id, c);
    }
  });
  return [...byId.values()]
    .sort((a, b) => Number(b.score || 0) - Number(a.score || 0))
    .slice(0, 5);
};

/**
 * Gom nhóm các đơn mới theo Chủ đơn duy nhất để duyệt khách hàng nhanh ở Bước 4.
 */
export const buildApplicantApprovalGroups = (items = [], editedItems = {}) => {
  const map = new Map();

  (items || []).forEach((it) => {
    if (!it || it.maDonDangKyMatched || it.trangThaiDoiSoat === "LOI") return;
    const applicantName = getItemApplicantName(it);
    const groupKey =
      normalizeApplicantGroupKey(applicantName) || `__NO_APPLICANT__#${it.id}`;

    const preview = it.currentDbSnapshotJson?.resolutionPreview || {};
    const address = getItemApplicantAddress(it);

    if (!map.has(groupKey)) {
      map.set(groupKey, {
        groupKey,
        applicantName: applicantName || "(Chưa có tên chủ đơn)",
        address,
        itemIds: [],
        editableItemIds: [],
        items: [],
        totalCount: 0,
        selectedCount: 0,
        sampleSoDons: [],
        candidateCustomers: [],
        matchedCustomer: null,
        proposedCustomer: null,
        serverStatus: preview.customerStatus || null,
        maxScore: 0,
      });
    }

    const g = map.get(groupKey);
    g.items.push(it);
    g.itemIds.push(it.id);
    g.totalCount += 1;

    if (it.trangThaiDoiSoat !== "DA_AP_DUNG") {
      g.editableItemIds.push(it.id);
    }
    if (!g.address && address) {
      g.address = address;
    }

    const ed = editedItems?.[it.id] || null;
    const isSelected = ed
      ? Boolean(ed.selectedForApply) && ed.hanhDongDuKien !== "BO_QUA"
      : it.selectedForApply !== false && it.hanhDongDuKien !== "BO_QUA";
    if (isSelected) {
      g.selectedCount += 1;
    }

    if (it.soDon && g.sampleSoDons.length < 3 && !g.sampleSoDons.includes(it.soDon)) {
      g.sampleSoDons.push(it.soDon);
    }

    if (Array.isArray(preview.candidateCustomers) && preview.candidateCustomers.length > 0) {
      g.candidateCustomers = mergeCandidates(g.candidateCustomers, preview.candidateCustomers);
    }
    if (!g.matchedCustomer && preview.matchedCustomer) {
      g.matchedCustomer = preview.matchedCustomer;
    }
    if (!g.proposedCustomer && preview.proposedCustomer) {
      g.proposedCustomer = preview.proposedCustomer;
    }
    if (
      preview.customerStatus &&
      (!g.serverStatus ||
        (CUSTOMER_CONFLICT_STATUSES.includes(preview.customerStatus) &&
          !CUSTOMER_CONFLICT_STATUSES.includes(g.serverStatus)))
    ) {
      g.serverStatus = preview.customerStatus;
    }
  });

  const groups = [...map.values()].map((g) => {
    const activeStates = [];
    const selectedKhIds = new Set();

    g.items.forEach((it) => {
      const ed = editedItems?.[it.id] || null;
      const st = getEffectiveItemCustomerState(it, ed);
      if (st !== "skipped") {
        activeStates.push(st);
      }
      if (it.trangThaiDoiSoat !== "DA_AP_DUNG" && st !== "skipped") {
        const khId = ed ? ed.idKhachHang : it.normalizedPayloadJson?.idKhachHang;
        selectedKhIds.add(khId ?? null);
      }
    });

    let effectiveState = "skipped";
    if (activeStates.length > 0) {
      effectiveState = activeStates.reduce((best, cur) =>
        (STATE_PRIORITY[cur] ?? 9) < (STATE_PRIORITY[best] ?? 9) ? cur : best
      );
    }

    const selectedCustomerId =
      selectedKhIds.size === 1 ? [...selectedKhIds][0] : null;
    const maxScore = g.candidateCustomers.reduce(
      (max, c) => Math.max(max, Number(c?.score || 0)),
      0
    );

    return {
      ...g,
      effectiveState,
      selectedCustomerId,
      maxScore,
    };
  });

  groups.sort((a, b) => {
    const pa = STATE_PRIORITY[a.effectiveState] ?? 9;
    const pb = STATE_PRIORITY[b.effectiveState] ?? 9;
    if (pa !== pb) return pa - pb;
    if (b.maxScore !== a.maxScore) return b.maxScore - a.maxScore;
    if (b.totalCount !== a.totalCount) return b.totalCount - a.totalCount;
    return a.applicantName.localeCompare(b.applicantName, "vi");
  });

  const counts = {
    all: groups.length,
    needAction: 0,
    fuzzyOrConflict: 0,
    pendingNew: 0,
    resolved: 0,
    skipped: 0,
  };
  groups.forEach((g) => {
    if (g.effectiveState === "fuzzy_or_conflict") {
      counts.fuzzyOrConflict += 1;
      counts.needAction += 1;
    } else if (g.effectiveState === "pending_new") {
      counts.pendingNew += 1;
      counts.needAction += 1;
    } else if (g.effectiveState === "matched" || g.effectiveState === "approved_new") {
      counts.resolved += 1;
    } else if (g.effectiveState === "skipped") {
      counts.skipped += 1;
    }
  });

  return { groups, counts };
};

/**
 * Xuất file Excel rà soát gồm 2 sheet: "Chủ đơn cần duyệt" và "Đơn chưa sẵn sàng".
 */
export const exportCustomerReviewWorkbook = ({
  batch,
  groups = [],
  items = [],
  editedItems = {},
}) => {
  const reviewGroups = (groups || []).filter((g) =>
    ["fuzzy_or_conflict", "pending_new", "skipped"].includes(g.effectiveState)
  );

  const sheet1Rows = reviewGroups.map((g, idx) => ({
    STT: idx + 1,
    "Chủ đơn trong file": g.applicantName,
    "Địa chỉ": g.address || "",
    "Số lượng đơn": g.totalCount,
    "Số đơn mẫu": (g.sampleSoDons || []).join(", "),
    "Phân loại": CUSTOMER_STATE_LABEL_VI[g.effectiveState] || g.effectiveState,
    "Gợi ý KH gần giống trên hệ thống": (g.candidateCustomers || [])
      .slice(0, 3)
      .map(
        (c) =>
          `${c.maKhachHang || "—"} - ${c.tenKhachHang || ""}${
            c.score ? ` (${c.score}%)` : ""
          }`
      )
      .join(" | "),
    "Mã KH chọn (điền vào)": g.matchedCustomer?.maKhachHang || "",
    "Duyệt tạo mới (X)": g.effectiveState === "approved_new" ? "X" : "",
  }));

  const notReadyItems = (items || []).filter((it) => {
    const st = getEffectiveItemCustomerState(it, editedItems?.[it.id] || null);
    return (
      ["fuzzy_or_conflict", "pending_new", "skipped"].includes(st) ||
      it.trangThaiDoiSoat === "CAN_TRA_SOAT" ||
      it.trangThaiDoiSoat === "LOI"
    );
  });

  const sheet2Rows = notReadyItems.map((it) => {
    const payload = it.normalizedPayloadJson || {};
    const st = getEffectiveItemCustomerState(it, editedItems?.[it.id] || null);
    return {
      "Dòng": it.dongSo,
      "Số đơn": it.soDon || "",
      "Nhãn hiệu": payload.tenNhanHieu || "",
      "Ngày nộp đơn": payload.ngayNopDon ? formatDateVi(payload.ngayNopDon) : "",
      "Số bằng": payload.soBang || it.soBang || "",
      "Chủ đơn": getItemApplicantName(it),
      "Trạng thái KH": CUSTOMER_STATE_LABEL_VI[st] || st,
      "Lưu ý": it.luuYTraSoat || it.loiChiTiet || "",
    };
  });

  const wb = XLSX.utils.book_new();
  const ws1 = XLSX.utils.json_to_sheet(
    sheet1Rows.length > 0
      ? sheet1Rows
      : [{ "Thông báo": "Không còn chủ đơn nào cần duyệt." }]
  );
  const ws2 = XLSX.utils.json_to_sheet(
    sheet2Rows.length > 0
      ? sheet2Rows
      : [{ "Thông báo": "Tất cả đơn đều đã sẵn sàng." }]
  );

  XLSX.utils.book_append_sheet(wb, ws1, "Chủ đơn cần duyệt");
  XLSX.utils.book_append_sheet(wb, ws2, "Đơn chưa sẵn sàng");

  const buffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const fileName = `RaSoatKhachHang_${batch?.maBatch || "IMPORT"}_${dayjs().format(
    "YYYYMMDD_HHmm"
  )}.xlsx`;
  saveAs(blob, fileName);
};
