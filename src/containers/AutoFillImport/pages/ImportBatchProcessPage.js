import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import dayjs from "dayjs";
import Swal from "sweetalert2";
import { Alert, Button, Checkbox, Input, Modal, Pagination, Select, Spin, Tag, Tooltip } from "antd";
import { CheckCircle2, FileDown, RotateCcw, Search, Send, ShieldCheck } from "lucide-react";
import callAPI from "../../../utils/api";
import { getApiBaseUrl, isDisplayableImage, resolveFileUrl } from "../../../utils/fileUrlHelper";
import { isAdminRole } from "../../../features/accountRoles";
import {
  showError,
  showInfo,
  showSuccess,
  showWarning,
} from "../../../components/commom/Notification";
import {
  IMPORT_TYPES,
  SOURCE_TO_IMPORT_CODE,
  downloadCsvFile,
  isPlaceholderImageUrl,
  normalizeApplicantGroupKey,
  normalizeDateValue,
} from "../autoFillParser";
import {
  ACTION_OPTIONS,
  APPLIED_BATCH_STATUSES,
  CUSTOMER_RESOLUTION_META,
  DATE_FIELD_KEYS,
  GUQ_RESOLUTION_META,
  MATCH_STATUS_META,
  REVIEW_STATUS_META,
  formatActionLabel,
  formatDateVi,
  formatFieldValueVi,
  formatFriendlyImportError,
  formatReviewStatusLabel,
  isBatchLockedStatus,
  renderStatusTag,
} from "../autoFillConstants";
import { fetchAutoFillSettings } from "../autoFillSettingsService";
import { ImportPageHeader, TraineeImportGuard } from "../components/ImportBatchStepper";
import DeleteBatchButton from "../components/DeleteBatchButton";
import CustomerApprovalHub from "../components/CustomerApprovalHub";
import {
  buildApplicantApprovalGroups,
  exportCustomerReviewWorkbook,
  getEffectiveItemCustomerState,
} from "../customerGroupingHelper";

const STAGE_META = {
  match: { stepNum: 3, stepKey: "match", title: "Đối chiếu dữ liệu hồ sơ" },
  review: { stepNum: 4, stepKey: "review", title: "Kiểm tra & Hiệu chỉnh dữ liệu" },
  approve: { stepNum: 6, stepKey: "approve", title: "Phê duyệt cập nhật" },
  result: { stepNum: 7, stepKey: "result", title: "Kết quả cập nhật dữ liệu" },
};

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const isImageErrorItem = (it) => /không tải được ảnh/i.test(String(it?.luuYTraSoat || ""));

const getItemCategory = (it) => {
  if (
    it.trangThaiDoiSoat === "LOI" ||
    it.matchStatus === "ROW_ERROR" ||
    it.trangThaiDoiSoat === "CAN_TRA_SOAT" ||
    it.matchStatus === "MATCH_CONFLICT"
  ) {
    return "review";
  }
  const diffs = it.currentDbSnapshotJson?.fieldDiffs;
  if (
    it.matchStatus === "MATCH_UNCHANGED" ||
    (it.maDonDangKyMatched && Array.isArray(diffs) && diffs.length === 0)
  ) {
    return "unchanged";
  }
  if (it.matchStatus === "MATCH_NEW" || (!it.maDonDangKyMatched && !it.idGCNMatched)) {
    return "new";
  }
  return "diff";
};

const getApplicantDisplayName = (it) => {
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

const getCustomerFilterBucket = (it) => {
  const snapshot = it?.currentDbSnapshotJson || {};
  const status = snapshot.resolutionPreview?.customerStatus;
  if (status === "MATCHED_EXISTING") return "matched";
  if (status === "WILL_CREATE_NEW") return "new";
  if (
    status === "NEEDS_REVIEW_FUZZY" ||
    status === "CONFLICT_PREFIX_MISMATCH" ||
    status === "CONFLICT_MULTIPLE_NAME" ||
    status === "INVALID_EXPLICIT_ID"
  ) {
    return "conflict";
  }
  if (status === "PENDING_NEW_CUSTOMER") return "new";
  if (snapshot.idKhachHang) return "matched";
  return "other";
};

function BrandThumbnail({ src, alt }) {
  const [broken, setBroken] = useState(false);
  if (!src || broken) return null;
  return (
    <img
      src={src}
      alt={alt || "Mẫu nhãn"}
      loading="lazy"
      className="w-9 h-9 rounded border border-slate-200 bg-white object-contain shrink-0"
      onError={() => setBroken(true)}
    />
  );
}

function ImportBatchProcessPage() {
  const { batchId, stage } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const activeStage = STAGE_META[stage] ? stage : "match";
  const stageMeta = STAGE_META[activeStage];

  const auth = useSelector((state) => state.auth || {});
  const autoFillSettings = useSelector((state) => state.ui?.autoFillSettings || {});
  const requireApproval = Boolean(autoFillSettings.requireApproval);
  const isApprover =
    isAdminRole(auth.role) || String(auth.role || "").trim().toLowerCase() === "manager";

  const [loading, setLoading] = useState(false);
  const [batch, setBatch] = useState(null);
  const [notFoundMsg, setNotFoundMsg] = useState("");
  const [editedItems, setEditedItems] = useState({});
  const [applySummary, setApplySummary] = useState(null);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [customerOptions, setCustomerOptions] = useState([]);
  const [customerSearchLoading, setCustomerSearchLoading] = useState(false);
  const [filterCategory, setFilterCategory] = useState("all");
  const [customerFilter, setCustomerFilter] = useState("all");
  const [searchKeyword, setSearchKeyword] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [reviewTab, setReviewTab] = useState("items");
  const [hubBusy, setHubBusy] = useState(false);
  const customerSearchTimerRef = useRef(null);
  const initialTabBatchRef = useRef(null);

  const resolvedTypeCode =
    batch?.loaiImportCode || SOURCE_TO_IMPORT_CODE[batch?.nguonDuLieu] || "IMP-01";
  const typeMeta = IMPORT_TYPES[resolvedTypeCode] || IMPORT_TYPES["IMP-01"];
  const isImp04 =
    resolvedTypeCode === "IMP-04" ||
    ["TO_KHAI_EFILING", "TO_KHAI_CU", "EXCEL"].includes(batch?.nguonDuLieu);
  const isPrimaryDateField = DATE_FIELD_KEYS.has(typeMeta.primaryDateKey);

  useEffect(() => {
    setCurrentPage(1);
  }, [filterCategory, customerFilter, searchKeyword, activeStage]);

  const searchCustomers = useCallback((keyword = "") => {
    if (customerSearchTimerRef.current) {
      clearTimeout(customerSearchTimerRef.current);
    }
    customerSearchTimerRef.current = setTimeout(async () => {
      setCustomerSearchLoading(true);
      try {
        const res = await callAPI({
          method: "post",
          endpoint: "/customers/by-name",
          data: { searchText: keyword || "", limit: 25 },
        });
        const list = Array.isArray(res) ? res : res?.data || [];
        setCustomerOptions(
          list.map((c) => ({
            value: c.id,
            label: `${c.maKhachHang || "—"} — ${c.tenKhachHang || ""}`,
            maKhachHang: c.maKhachHang,
            tenKhachHang: c.tenKhachHang,
          }))
        );
      } catch {
        setCustomerOptions([]);
      } finally {
        setCustomerSearchLoading(false);
      }
    }, 300);
  }, []);

  useEffect(() => {
    if (isImp04 && activeStage === "review") {
      searchCustomers("");
    }
    return () => {
      if (customerSearchTimerRef.current) {
        clearTimeout(customerSearchTimerRef.current);
      }
    };
  }, [isImp04, activeStage, searchCustomers]);

  const loadBatchDetail = useCallback(async () => {
    if (!batchId) return;
    setLoading(true);
    setNotFoundMsg("");
    try {
      const fetchOnce = () =>
        axios.get(`${getApiBaseUrl()}/autofill/batches/${batchId}`, {
          timeout: 60000,
          headers: getAuthHeaders(),
        });
      let response;
      try {
        response = await fetchOnce();
      } catch (firstErr) {
        if (!firstErr?.response) {
          await new Promise((resolve) => setTimeout(resolve, 700));
          response = await fetchOnce();
        } else {
          throw firstErr;
        }
      }
      const detail = response?.data;
      setBatch(detail);
      const inferred =
        detail?.loaiImportCode || SOURCE_TO_IMPORT_CODE[detail?.nguonDuLieu] || "IMP-01";
      const dateKey = (IMPORT_TYPES[inferred] || IMPORT_TYPES["IMP-01"]).primaryDateKey;
      const dateKeyIsDate = DATE_FIELD_KEYS.has(dateKey);

      const map = {};
      (detail?.items || []).forEach((it) => {
        const payload = it.normalizedPayloadJson || {};
        const rawPrimary = payload[dateKey] || payload.soBang || payload.tenNhanHieu || "";
        const displayPrimary =
          dateKeyIsDate && payload[dateKey]
            ? formatDateVi(payload[dateKey])
            : rawPrimary;
        map[it.id] = {
          selectedForApply:
            it.selectedForApply !== undefined
              ? Boolean(it.selectedForApply)
              : it.hanhDongDuKien !== "BO_QUA" && it.trangThaiDoiSoat !== "LOI",
          hanhDongDuKien: it.hanhDongDuKien || "CAP_NHAT_BO_SUNG",
          proposedPrimaryVal: displayPrimary,
          lyDoHieuChinh: it.lyDoHieuChinh || "",
          luuYTraSoat: it.luuYTraSoat || "",
          idKhachHang: payload.idKhachHang ?? null,
          approveCreateNewCustomer: Boolean(payload.approveCreateNewCustomer),
          createNewCustomerIfMissing: payload.createNewCustomerIfMissing !== false,
          autoCreateGUQIfMissing: payload.autoCreateGUQIfMissing !== false,
          ignoreRefPrefixForCustomer: Boolean(payload.ignoreRefPrefixForCustomer),
          dirty: false,
        };
      });
      setEditedItems(map);
    } catch (err) {
      setBatch(null);
      setNotFoundMsg(formatFriendlyImportError(err, "Không tìm thấy lô nhập liệu này."));
    } finally {
      setLoading(false);
    }
  }, [batchId]);

  useEffect(() => {
    loadBatchDetail();
  }, [loadBatchDetail]);

  useEffect(() => {
    if (!autoFillSettings.loaded) {
      fetchAutoFillSettings(dispatch);
    }
  }, [dispatch, autoFillSettings.loaded]);

  const items = useMemo(() => batch?.items || [], [batch]);
  const locked = isBatchLockedStatus(batch);
  const alreadyApplied = batch && APPLIED_BATCH_STATUSES.includes(batch.trangThaiBatch);

  useEffect(() => {
    if (activeStage === "approve" && autoFillSettings.loaded && !requireApproval && batch?.id) {
      navigate(
        alreadyApplied
          ? `/vn/import/batch/${batch.id}/result`
          : `/vn/import/batch/${batch.id}/review`,
        { replace: true }
      );
    }
  }, [activeStage, autoFillSettings.loaded, requireApproval, batch?.id, alreadyApplied, navigate]);

  const { categoryCounts, customerCounts, applicantGroupMap, editableSiblingCountMap } = useMemo(() => {
    const catCounts = { all: items.length, new: 0, diff: 0, unchanged: 0, review: 0, imageError: 0 };
    const custCounts = { all: items.length, matched: 0, new: 0, conflict: 0 };
    const groupMap = new Map();
    const editableGroupCounts = new Map();
    const itemGroupKey = new Map();

    items.forEach((it) => {
      const cat = getItemCategory(it);
      catCounts[cat] = (catCounts[cat] || 0) + 1;
      if (isImageErrorItem(it)) catCounts.imageError += 1;

      const bucket = getCustomerFilterBucket(it);
      if (bucket === "matched" || bucket === "new" || bucket === "conflict") {
        custCounts[bucket] += 1;
      }

      const appKey = normalizeApplicantGroupKey(getApplicantDisplayName(it));
      if (appKey) {
        itemGroupKey.set(it.id, appKey);
        if (!groupMap.has(appKey)) groupMap.set(appKey, []);
        groupMap.get(appKey).push(it.id);
        if (it.trangThaiDoiSoat !== "DA_AP_DUNG") {
          editableGroupCounts.set(appKey, (editableGroupCounts.get(appKey) || 0) + 1);
        }
      }
    });

    const siblingCounts = new Map();
    items.forEach((it) => {
      const appKey = itemGroupKey.get(it.id);
      if (!appKey) {
        siblingCounts.set(it.id, 0);
        return;
      }
      const totalEditable = editableGroupCounts.get(appKey) || 0;
      const selfEditable = it.trangThaiDoiSoat !== "DA_AP_DUNG" ? 1 : 0;
      siblingCounts.set(it.id, Math.max(0, totalEditable - selfEditable));
    });

    return {
      categoryCounts: catCounts,
      customerCounts: custCounts,
      applicantGroupMap: groupMap,
      editableSiblingCountMap: siblingCounts,
    };
  }, [items]);

  const applicantGroupsData = useMemo(
    () => (isImp04 ? buildApplicantApprovalGroups(items, editedItems) : { groups: [], counts: { all: 0, needAction: 0, fuzzyOrConflict: 0, pendingNew: 0, resolved: 0, skipped: 0 } }),
    [isImp04, items, editedItems]
  );

  useEffect(() => {
    if (!batch?.id || activeStage !== "review" || !isImp04) return;
    if (initialTabBatchRef.current === batch.id) return;
    initialTabBatchRef.current = batch.id;
    setReviewTab(applicantGroupsData.counts.needAction > 0 ? "customers" : "items");
  }, [batch?.id, activeStage, isImp04, applicantGroupsData.counts.needAction]);

  const filteredItems = useMemo(() => {
    const kw = searchKeyword.trim().toLowerCase();
    return items.filter((it) => {
      if (filterCategory === "imageError") {
        if (!isImageErrorItem(it)) return false;
      } else if (filterCategory !== "all" && getItemCategory(it) !== filterCategory) {
        return false;
      }
      if (isImp04 && customerFilter !== "all" && getCustomerFilterBucket(it) !== customerFilter) {
        return false;
      }
      if (!kw) return true;
      const payload = it.normalizedPayloadJson || {};
      const snapshot = it.currentDbSnapshotJson || {};
      const haystack = [
        it.soDon,
        it.soBang,
        it.maDonDangKyMatched,
        it.luuYTraSoat,
        payload.tenNhanHieu,
        snapshot.tenNhanHieu,
        payload.tenChuDonTrenDon,
        payload.tenKhachHang,
        snapshot.tenKhachHang,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(kw);
    });
  }, [items, filterCategory, customerFilter, isImp04, searchKeyword]);

  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredItems.slice(start, start + pageSize);
  }, [filteredItems, currentPage, pageSize]);

  const updateEditedField = (itemId, patch) => {
    setEditedItems((prev) => ({
      ...prev,
      [itemId]: { ...(prev[itemId] || {}), ...patch, dirty: true },
    }));
  };

  const handleApplyCustomerToSameApplicant = (sourceItem) => {
    if (locked || !sourceItem) return;
    const key = normalizeApplicantGroupKey(getApplicantDisplayName(sourceItem));
    if (!key) return;
    const siblingIds = applicantGroupMap.get(key) || [];
    if (siblingIds.length <= 1) return;

    const ed = editedItems[sourceItem.id] || {};
    const targetKhId = ed.idKhachHang || null;
    const targetApproveNew = targetKhId ? false : Boolean(ed.approveCreateNewCustomer);
    const targetCreateNew = targetKhId ? false : targetApproveNew || Boolean(ed.createNewCustomerIfMissing);
    const appliedStatusById = new Map(items.map((x) => [x.id, x.trangThaiDoiSoat]));

    let appliedCount = 0;
    setEditedItems((prev) => {
      const next = { ...prev };
      siblingIds.forEach((siblingId) => {
        if (siblingId === sourceItem.id) return;
        if (appliedStatusById.get(siblingId) === "DA_AP_DUNG") return;
        next[siblingId] = {
          ...(next[siblingId] || {}),
          idKhachHang: targetKhId,
          approveCreateNewCustomer: targetApproveNew,
          createNewCustomerIfMissing: targetCreateNew,
          dirty: true,
        };
        appliedCount += 1;
      });
      return next;
    });

    if (appliedCount > 0) {
      showInfo(`Đã áp dụng lựa chọn khách hàng cho ${appliedCount} dòng cùng chủ đơn.`);
    } else {
      showInfo("Không có dòng nào cùng chủ đơn có thể áp dụng.");
    }
  };

  const handleBulkSelectAction = (mode) => {
    if (locked) return;
    setEditedItems((prev) => {
      const next = { ...prev };
      let changedCount = 0;
      items.forEach((it) => {
        if (it.trangThaiDoiSoat === "DA_AP_DUNG") return;
        const cat = getItemCategory(it);
        const cur = next[it.id] || {};
        if (mode === "select_phase1_ready") {
          if (it.trangThaiDoiSoat === "LOI" || it.matchStatus === "ROW_ERROR") return;
          if (it.maDonDangKyMatched) {
            if (cat === "unchanged") {
              next[it.id] = { ...cur, selectedForApply: false, hanhDongDuKien: "BO_QUA", dirty: true };
            } else {
              next[it.id] = {
                ...cur,
                selectedForApply: true,
                hanhDongDuKien:
                  cur.hanhDongDuKien === "BO_QUA" || cur.hanhDongDuKien === "CHUA_XAC_DINH"
                    ? "CAP_NHAT_BO_SUNG"
                    : cur.hanhDongDuKien || "CAP_NHAT_BO_SUNG",
                dirty: true,
              };
            }
            changedCount += 1;
          } else {
            const custState = getEffectiveItemCustomerState(it, {
              ...cur,
              selectedForApply: true,
              hanhDongDuKien: "TAO_MOI",
            });
            if (custState === "matched" || custState === "approved_new") {
              next[it.id] = { ...cur, selectedForApply: true, hanhDongDuKien: "TAO_MOI", dirty: true };
            } else {
              next[it.id] = { ...cur, selectedForApply: false, hanhDongDuKien: "BO_QUA", dirty: true };
            }
            changedCount += 1;
          }
        } else if (mode === "select_new_and_diff" && (cat === "new" || cat === "diff")) {
          const nextAction =
            cur.hanhDongDuKien === "BO_QUA" || cur.hanhDongDuKien === "CHUA_XAC_DINH"
              ? cat === "new"
                ? "TAO_MOI"
                : "CAP_NHAT_BO_SUNG"
              : cur.hanhDongDuKien || (cat === "new" ? "TAO_MOI" : "CAP_NHAT_BO_SUNG");
          next[it.id] = { ...cur, selectedForApply: true, hanhDongDuKien: nextAction, dirty: true };
          changedCount += 1;
        } else if (mode === "skip_unchanged" && cat === "unchanged") {
          next[it.id] = { ...cur, selectedForApply: false, hanhDongDuKien: "BO_QUA", dirty: true };
          changedCount += 1;
        }
      });
      if (changedCount > 0) {
        showInfo(`Đã cập nhật lựa chọn cho ${changedCount} dòng.`);
      } else {
        showInfo("Không có dòng nào phù hợp để thay đổi.");
      }
      return next;
    });
  };

  const sendReviewEntries = async (reviewEntries) => {
    if (!batch || !Array.isArray(reviewEntries) || reviewEntries.length === 0) return;
    const headers = getAuthHeaders();
    try {
      await axios.put(
        `${getApiBaseUrl()}/autofill/batches/${batch.id}/items/bulk-review`,
        { items: reviewEntries },
        { timeout: 120000, headers }
      );
    } catch (bulkErr) {
      if (bulkErr?.response?.status !== 404) {
        throw bulkErr;
      }
      // Fallback nếu BE chưa hỗ trợ bulk-review: gửi song song theo nhóm 5 request
      const chunkSize = 5;
      for (let i = 0; i < reviewEntries.length; i += chunkSize) {
        const chunk = reviewEntries.slice(i, i + chunkSize);
        await Promise.all(
          chunk.map(({ id, ...body }) =>
            axios.put(`${getApiBaseUrl()}/autofill/items/${id}/review`, body, {
              timeout: 60000,
              headers,
            })
          )
        );
      }
    }
  };

  const persistDirtyItems = async () => {
    if (!batch) return;
    const dirtyIds = Object.keys(editedItems).filter((id) => editedItems[id]?.dirty);
    if (dirtyIds.length === 0) return;

    const reviewEntries = [];
    for (const id of dirtyIds) {
      const it = items.find((x) => String(x.id) === String(id));
      if (!it || it.trangThaiDoiSoat === "DA_AP_DUNG") continue;
      const ed = editedItems[id];
      const payload = { ...(it.normalizedPayloadJson || {}) };

      if (ed.proposedPrimaryVal !== undefined && typeMeta.primaryDateKey) {
        if (isPrimaryDateField) {
          const trimmed = String(ed.proposedPrimaryVal ?? "").trim();
          if (trimmed) {
            const parsed = normalizeDateValue(trimmed);
            if (!parsed.ok || !parsed.value) {
              throw new Error(
                `Dòng ${it.dongSo}: "${typeMeta.primaryDateLabel}" không hợp lệ (nhập dạng DD/MM/YYYY).`
              );
            }
            payload[typeMeta.primaryDateKey] = parsed.value;
          } else if (payload[typeMeta.primaryDateKey]) {
            payload[typeMeta.primaryDateKey] = "";
          }
        } else {
          payload[typeMeta.primaryDateKey] = ed.proposedPrimaryVal;
        }
      }

      if (isImp04) {
        payload.idKhachHang = ed.idKhachHang || null;
        payload.approveCreateNewCustomer = ed.idKhachHang
          ? false
          : Boolean(ed.approveCreateNewCustomer);
        payload.createNewCustomerIfMissing = ed.idKhachHang
          ? false
          : Boolean(ed.approveCreateNewCustomer || ed.createNewCustomerIfMissing);
        payload.autoCreateGUQIfMissing = Boolean(ed.autoCreateGUQIfMissing);
        payload.ignoreRefPrefixForCustomer = Boolean(ed.ignoreRefPrefixForCustomer);
      }

      let nextStatus = it.trangThaiDoiSoat;
      if (ed.hanhDongDuKien === "BO_QUA" || !ed.selectedForApply) {
        nextStatus = "TU_CHOI";
      } else if (nextStatus === "TU_CHOI" || nextStatus === "CAN_TRA_SOAT") {
        nextStatus = "DA_DUYET";
      }

      reviewEntries.push({
        id: it.id,
        normalizedPayloadJson: payload,
        hanhDongDuKien: ed.selectedForApply ? ed.hanhDongDuKien : "BO_QUA",
        trangThaiDoiSoat: nextStatus,
        selectedForApply: Boolean(ed.selectedForApply),
        lyDoHieuChinh: ed.lyDoHieuChinh,
        luuYTraSoat: ed.luuYTraSoat,
      });
    }

    await sendReviewEntries(reviewEntries);
  };

  const handleSelectCustomerForGroup = async (group, customerId) => {
    if (!batch || locked || !group || !customerId) return;
    const entries = group.items
      .filter((it) => it.trangThaiDoiSoat !== "DA_AP_DUNG")
      .map((it) => ({
        id: it.id,
        normalizedPayloadJson: {
          ...(it.normalizedPayloadJson || {}),
          idKhachHang: customerId,
          approveCreateNewCustomer: false,
          createNewCustomerIfMissing: false,
        },
        hanhDongDuKien: "TAO_MOI",
        trangThaiDoiSoat: "DA_DUYET",
        selectedForApply: true,
      }));
    if (entries.length === 0) return;

    setHubBusy(true);
    try {
      await sendReviewEntries(entries);
      showSuccess("Đã gán khách hàng", `Áp dụng cho ${entries.length} đơn của "${group.applicantName}".`);
      await loadBatchDetail();
    } catch (err) {
      showError("Không gán được khách hàng", formatFriendlyImportError(err));
    } finally {
      setHubBusy(false);
    }
  };

  const handleApproveNewGroups = async (targetGroups = []) => {
    if (!batch || locked || !Array.isArray(targetGroups) || targetGroups.length === 0) return;
    const entries = [];
    targetGroups.forEach((group) => {
      (group.items || []).forEach((it) => {
        if (it.trangThaiDoiSoat === "DA_AP_DUNG") return;
        entries.push({
          id: it.id,
          normalizedPayloadJson: {
            ...(it.normalizedPayloadJson || {}),
            idKhachHang: null,
            approveCreateNewCustomer: true,
            createNewCustomerIfMissing: true,
          },
          hanhDongDuKien: "TAO_MOI",
          trangThaiDoiSoat: "DA_DUYET",
          selectedForApply: true,
        });
      });
    });
    if (entries.length === 0) return;

    setHubBusy(true);
    try {
      await sendReviewEntries(entries);
      showSuccess(
        "Đã duyệt tạo khách hàng mới",
        `${targetGroups.length} chủ đơn (${entries.length} đơn).`
      );
      await loadBatchDetail();
    } catch (err) {
      showError("Không duyệt được khách hàng mới", formatFriendlyImportError(err));
    } finally {
      setHubBusy(false);
    }
  };

  const handleSkipGroups = async (targetGroups = []) => {
    if (!batch || locked || !Array.isArray(targetGroups) || targetGroups.length === 0) return;
    const entries = [];
    targetGroups.forEach((group) => {
      (group.items || []).forEach((it) => {
        if (it.trangThaiDoiSoat === "DA_AP_DUNG") return;
        entries.push({
          id: it.id,
          hanhDongDuKien: "BO_QUA",
          trangThaiDoiSoat: "TU_CHOI",
          selectedForApply: false,
        });
      });
    });
    if (entries.length === 0) return;

    setHubBusy(true);
    try {
      await sendReviewEntries(entries);
      showInfo(`Đã tạm bỏ qua ${targetGroups.length} chủ đơn (${entries.length} đơn) để nhập sau.`);
      await loadBatchDetail();
    } catch (err) {
      showError("Không bỏ qua được chủ đơn", formatFriendlyImportError(err));
    } finally {
      setHubBusy(false);
    }
  };

  const handleExportCustomerReviewExcel = () => {
    exportCustomerReviewWorkbook({
      batch,
      groups: applicantGroupsData.groups,
      items,
      editedItems,
    });
  };

  const handleSaveDraft = async () => {
    if (!batch) return;
    setLoading(true);
    try {
      await persistDirtyItems();
      showSuccess("Đã lưu hiệu chỉnh");
      await loadBatchDetail();
    } catch (err) {
      showError("Lưu hiệu chỉnh thất bại", formatFriendlyImportError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitForApproval = async () => {
    if (!batch) return;
    const selectedCount = items.filter((it) => editedItems[it.id]?.selectedForApply).length;
    if (selectedCount === 0) {
      showWarning("Chưa chọn dòng nào", "Vui lòng chọn ít nhất 1 dòng hợp lệ.");
      return;
    }
    if (isImp04) {
      const unresolvedKeys = new Set();
      let unresolvedItemsCount = 0;
      items.forEach((it) => {
        const ed = editedItems[it.id];
        if (!ed?.selectedForApply || ed?.hanhDongDuKien !== "TAO_MOI") return;
        const st = getEffectiveItemCustomerState(it, ed);
        if (st === "fuzzy_or_conflict" || st === "pending_new") {
          unresolvedItemsCount += 1;
          const appKey = normalizeApplicantGroupKey(getApplicantDisplayName(it)) || String(it.id);
          unresolvedKeys.add(appKey);
        }
      });
      if (unresolvedItemsCount > 0) {
        setReviewTab("customers");
        showWarning(
          "Còn chủ đơn chưa duyệt khách hàng",
          `Còn ${unresolvedKeys.size} chủ đơn (${unresolvedItemsCount} đơn) đang chọn tạo mới nhưng chưa xác nhận khách hàng. Vui lòng xử lý tại tab "Duyệt Khách hàng" hoặc bấm bỏ qua để nhập sau.`
        );
        return;
      }
    }
    setLoading(true);
    try {
      await persistDirtyItems();
      try {
        await axios.post(
          `${getApiBaseUrl()}/autofill/batches/${batch.id}/submit`,
          {},
          { timeout: 120000, headers: getAuthHeaders() }
        );
        if (isApprover) {
          showSuccess("Đã khóa dữ liệu, sẵn sàng phê duyệt");
        } else {
          showSuccess("Đã gửi phê duyệt", `Lô ${batch.maBatch} đã chuyển Quản lý duyệt.`);
        }
      } catch (subErr) {
        if (subErr?.response?.status === 404) {
          const toApprove = items.filter(
            (it) =>
              editedItems[it.id]?.selectedForApply &&
              !["DA_DUYET", "DA_AP_DUNG"].includes(it.trangThaiDoiSoat)
          );
          const chunkSize = 5;
          for (let i = 0; i < toApprove.length; i += chunkSize) {
            await Promise.all(
              toApprove.slice(i, i + chunkSize).map((it) =>
                axios.put(
                  `${getApiBaseUrl()}/autofill/items/${it.id}/review`,
                  { trangThaiDoiSoat: "DA_DUYET" },
                  { timeout: 60000, headers: getAuthHeaders() }
                )
              )
            );
          }
          showInfo("Đã chuyển chờ duyệt", `Lô ${batch.maBatch} đã sẵn sàng phê duyệt.`);
        } else {
          throw subErr;
        }
      }
      navigate(isApprover ? `/vn/import/batch/${batch.id}/approve` : "/vn/import/queue/pending");
    } catch (err) {
      if (err?.response?.data?.code === "APPROVAL_DISABLED") {
        await fetchAutoFillSettings(dispatch);
        showInfo("Chế độ phê duyệt đang tạm tắt", formatFriendlyImportError(err));
      } else {
        showError("Không gửi duyệt được", formatFriendlyImportError(err));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReviseBatch = async () => {
    if (!batch) return;
    setLoading(true);
    try {
      await axios.post(
        `${getApiBaseUrl()}/autofill/batches/${batch.id}/revise`,
        {},
        { timeout: 60000, headers: getAuthHeaders() }
      );
      showInfo("Đã mở lại lô để hiệu chỉnh");
      await loadBatchDetail();
    } catch (err) {
      showError("Không mở hiệu chỉnh được", formatFriendlyImportError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleDirectApply = async ({ skipPersist = false } = {}) => {
    if (!batch) return;
    const selectedItems = items.filter((it) => {
      const ed = editedItems[it.id];
      return (
        ed?.selectedForApply &&
        ed?.hanhDongDuKien !== "BO_QUA" &&
        it.trangThaiDoiSoat !== "DA_AP_DUNG"
      );
    });
    if (selectedItems.length === 0) {
      showWarning("Chưa chọn dòng nào", "Vui lòng chọn ít nhất 1 dòng hợp lệ.");
      return;
    }

    const blockingItems = selectedItems.filter((it) => {
      const ed = editedItems[it.id] || {};
      return (
        it.matchStatus === "ROW_ERROR" ||
        it.trangThaiDoiSoat === "LOI" ||
        ed.hanhDongDuKien === "CHUA_XAC_DINH"
      );
    });
    if (blockingItems.length > 0) {
      showWarning(
        "Còn dòng dữ liệu lỗi",
        `Vẫn còn ${blockingItems.length} dòng đang chọn bị lỗi hoặc chưa chọn hướng xử lý.`
      );
      return;
    }

    if (isImp04) {
      const unresolvedKeys = new Set();
      let unresolvedItemsCount = 0;
      selectedItems.forEach((it) => {
        const ed = editedItems[it.id];
        if (ed?.hanhDongDuKien !== "TAO_MOI") return;
        const st = getEffectiveItemCustomerState(it, ed);
        if (st === "fuzzy_or_conflict" || st === "pending_new") {
          unresolvedItemsCount += 1;
          const appKey = normalizeApplicantGroupKey(getApplicantDisplayName(it)) || String(it.id);
          unresolvedKeys.add(appKey);
        }
      });
      if (unresolvedItemsCount > 0) {
        setReviewTab("customers");
        showWarning(
          "Còn chủ đơn chưa duyệt khách hàng",
          `Còn ${unresolvedKeys.size} chủ đơn (${unresolvedItemsCount} đơn) đang chọn tạo mới nhưng chưa xác nhận khách hàng. Vui lòng xử lý tại tab "Duyệt Khách hàng" hoặc bấm bỏ qua để nhập sau.`
        );
        return;
      }
    }

    const confirmRes = await Swal.fire({
      icon: "question",
      title: "Xác nhận nhập liệu vào hệ thống?",
      text: `Hệ thống sẽ cập nhật ${selectedItems.length} dòng đang chọn.`,
      showCancelButton: true,
      confirmButtonText: "Nhập liệu ngay",
      cancelButtonText: "Hủy",
      confirmButtonColor: "#009999",
    });
    if (!confirmRes.isConfirmed) return;

    setLoading(true);
    try {
      const headers = getAuthHeaders();
      if (!skipPersist) {
        await persistDirtyItems();
      }
      const response = await axios.post(
        `${getApiBaseUrl()}/autofill/batches/${batch.id}/apply`,
        { itemIds: selectedItems.map((it) => it.id) },
        { timeout: 300000, headers }
      );
      const resData = response?.data || {};
      setApplySummary(resData);
      showSuccess("Đã nhập liệu vào hệ thống", resData?.message || "");
      await loadBatchDetail();
      navigate(`/vn/import/batch/${batch.id}/result`);
    } catch (err) {
      const status = err?.response?.status;
      const code = err?.response?.data?.code;
      const msg = formatFriendlyImportError(err);
      if (code === "APPROVAL_REQUIRED_CHANGED") {
        await fetchAutoFillSettings(dispatch);
        showWarning("Đã bật lại chế độ phê duyệt", msg);
      } else if (status === 409) {
        showError("Phát hiện xung đột dữ liệu", msg);
      } else if (status === 403) {
        showError("Không đủ quyền thực hiện", msg);
      } else {
        showError("Nhập liệu thất bại", msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleApproveAndApply = async () => {
    if (!batch || !isApprover) return;
    setLoading(true);
    try {
      const headers = getAuthHeaders();
      const eligibleIds = [];
      const needMarkApprovedIds = [];

      for (const it of items) {
        const ed = editedItems[it.id];
        if (!ed?.selectedForApply || ed?.hanhDongDuKien === "BO_QUA" || it.trangThaiDoiSoat === "DA_AP_DUNG") {
          continue;
        }
        eligibleIds.push(it.id);
        if (it.trangThaiDoiSoat !== "DA_DUYET" && !locked) {
          needMarkApprovedIds.push(it.id);
        }
      }

      if (needMarkApprovedIds.length > 0) {
        try {
          await axios.put(
            `${getApiBaseUrl()}/autofill/batches/${batch.id}/items/bulk-review`,
            {
              items: needMarkApprovedIds.map((id) => ({ id, trangThaiDoiSoat: "DA_DUYET" })),
            },
            { timeout: 120000, headers }
          );
        } catch (bulkErr) {
          if (bulkErr?.response?.status !== 404) throw bulkErr;
          const chunkSize = 5;
          for (let i = 0; i < needMarkApprovedIds.length; i += chunkSize) {
            await Promise.all(
              needMarkApprovedIds.slice(i, i + chunkSize).map((id) =>
                axios.put(
                  `${getApiBaseUrl()}/autofill/items/${id}/review`,
                  { trangThaiDoiSoat: "DA_DUYET" },
                  { timeout: 60000, headers }
                )
              )
            );
          }
        }
      }

      const response = await axios.post(
        `${getApiBaseUrl()}/autofill/batches/${batch.id}/apply`,
        { itemIds: eligibleIds },
        { timeout: 300000, headers }
      );
      const resData = response?.data || {};
      setApplySummary(resData);
      showSuccess("Đã phê duyệt & cập nhật hệ thống", resData?.message || "");
      await loadBatchDetail();
      navigate(`/vn/import/batch/${batch.id}/result`);
    } catch (err) {
      const status = err?.response?.status;
      const msg = formatFriendlyImportError(err);
      if (status === 409) showError("Phát hiện xung đột dữ liệu", msg);
      else if (status === 403) showError("Không đủ thẩm quyền phê duyệt", msg);
      else showError("Phê duyệt thất bại", msg);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmReject = async () => {
    if (!batch) return;
    if (!rejectReason.trim()) {
      showWarning("Thiếu lý do từ chối", "Vui lòng nhập lý do trả về.");
      return;
    }
    setLoading(true);
    try {
      const headers = getAuthHeaders();
      try {
        await axios.post(
          `${getApiBaseUrl()}/autofill/batches/${batch.id}/reject`,
          { lyDoTuChoi: rejectReason.trim() },
          { timeout: 60000, headers }
        );
      } catch (rejErr) {
        if (rejErr?.response?.status === 404) {
          const targets = items.filter((it) => it.trangThaiDoiSoat !== "DA_AP_DUNG");
          const chunkSize = 5;
          for (let i = 0; i < targets.length; i += chunkSize) {
            await Promise.all(
              targets.slice(i, i + chunkSize).map((it) =>
                axios.put(
                  `${getApiBaseUrl()}/autofill/items/${it.id}/review`,
                  {
                    trangThaiDoiSoat: "CAN_TRA_SOAT",
                    luuYTraSoat: `Từ chối: ${rejectReason.trim()}`,
                  },
                  { timeout: 60000, headers }
                )
              )
            );
          }
        } else {
          throw rejErr;
        }
      }
      showWarning("Đã trả về lô nhập liệu", `Lý do: ${rejectReason.trim()}`);
      setRejectModalOpen(false);
      setRejectReason("");
      navigate("/vn/import/queue/rejected");
    } catch (err) {
      showError("Không thể từ chối lô", formatFriendlyImportError(err));
    } finally {
      setLoading(false);
    }
  };

  const getRowCustomerOptions = (preview, snapshot, selectedId) => {
    const merged = [...customerOptions];
    const extra =
      preview?.matchedCustomer ||
      (snapshot?.idKhachHang
        ? {
          id: snapshot.idKhachHang,
          maKhachHang: snapshot.maKhachHang,
          tenKhachHang: snapshot.tenKhachHang,
        }
        : null);
    if (extra?.id && !merged.some((o) => o.value === extra.id)) {
      merged.unshift({
        value: extra.id,
        label: `${extra.maKhachHang || "—"} — ${extra.tenKhachHang || ""}`,
      });
    }
    if (selectedId && !merged.some((o) => o.value === selectedId)) {
      merged.unshift({ value: selectedId, label: `Khách hàng #${selectedId}` });
    }
    return merged;
  };

  const renderBrandPreview = (it) => {
    const payload = it.normalizedPayloadJson || {};
    const snapshot = it.currentDbSnapshotJson || {};
    const markName = payload.tenNhanHieu || snapshot.tenNhanHieu || "";
    const isPureImage = Boolean(payload.laNhanHinhThuanTuy);
    const isMadrid = String(payload.kenhNopDon || snapshot.kenhNopDon || "").toUpperCase() === "MADRID";

    const candidateUrl =
      snapshot.linkAnh ||
      payload.linkAnh ||
      (payload.linkAnhUrl && !isPlaceholderImageUrl(payload.linkAnhUrl) ? payload.linkAnhUrl : "");
    const resolvedImg = candidateUrl && isDisplayableImage(candidateUrl) ? resolveFileUrl(candidateUrl) : "";

    return (
      <div className="flex items-start gap-2 min-w-[170px] max-w-[230px]">
        <BrandThumbnail src={resolvedImg} alt={markName} />
        <div className="space-y-0.5 text-[11px] min-w-0">
          {markName ? (
            <div className="font-semibold text-slate-800 break-words leading-snug">{markName}</div>
          ) : isPureImage ? (
            <Tag color="geekblue" className="m-0">Thuần hình</Tag>
          ) : (
            <span className="text-slate-400">—</span>
          )}
          <div className="flex flex-wrap gap-1">
            {isMadrid && (
              <Tag color="purple" className="m-0 text-[10px] leading-4 px-1.5">
                Madrid
              </Tag>
            )}
            {markName && isPureImage && (
              <Tag color="geekblue" className="m-0 text-[10px] leading-4 px-1.5">
                Thuần hình
              </Tag>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderFieldDiffs = (it) => {
    const snapshot = it.currentDbSnapshotJson || {};
    const diffs = snapshot.fieldDiffs;

    if (
      it.matchStatus === "MATCH_UNCHANGED" ||
      (it.maDonDangKyMatched && Array.isArray(diffs) && diffs.length === 0)
    ) {
      return <Tag className="m-0">Không đổi</Tag>;
    }

    if (Array.isArray(diffs) && diffs.length > 0) {
      const top = diffs.slice(0, 3);
      const rest = diffs.slice(3);
      const formatDiffLine = (d) =>
        `${d.label || d.field}: ${formatFieldValueVi(d.field, d.currentValue)} → ${formatFieldValueVi(d.field, d.incomingValue)}`;
      return (
        <div className="space-y-0.5 text-[11px] min-w-[180px] max-w-[260px]">
          {top.map((d, idx) => (
            <div key={idx} className="leading-snug text-slate-700 break-words">
              <span className="font-medium text-slate-600">{d.label || d.field}:</span>{" "}
              <span className="text-slate-400">{formatFieldValueVi(d.field, d.currentValue)}</span>
              <span className="mx-1 text-slate-400">→</span>
              <span className="font-medium text-[#007a7a]">
                {formatFieldValueVi(d.field, d.incomingValue)}
              </span>
            </div>
          ))}
          {rest.length > 0 && (
            <Tooltip
              title={
                <div className="space-y-0.5 text-[11px]">
                  {rest.map((d, idx) => (
                    <div key={idx}>{formatDiffLine(d)}</div>
                  ))}
                </div>
              }
            >
              <span className="text-[#009999] cursor-pointer font-medium">
                +{rest.length} mục khác
              </span>
            </Tooltip>
          )}
        </div>
      );
    }

    const fallbackPrimary = snapshot[typeMeta.primaryDateKey];
    const currentText = fallbackPrimary
      ? isPrimaryDateField
        ? formatDateVi(fallbackPrimary)
        : String(fallbackPrimary)
      : snapshot.trangThaiDon || (it.maDonDangKyMatched ? "Đã có hồ sơ" : "Chưa có");
    const certNo = snapshot.soBang || it.soBang;
    const certDate = snapshot.ngayCapBang ? formatDateVi(snapshot.ngayCapBang) : "";
    const expDate = snapshot.ngayHetHanBang ? formatDateVi(snapshot.ngayHetHanBang) : "";

    return (
      <div className="text-[11px] text-slate-500 space-y-0.5">
        <div>{currentText}</div>
        {certNo && <div className="font-mono">Bằng: {certNo}</div>}
        {certDate && <div>Cấp: {certDate}</div>}
        {expDate && <div>Hết hạn: {expDate}</div>}
      </div>
    );
  };

  const renderProposedSummary = (it) => {
    const payload = it.normalizedPayloadJson || {};
    const primaryVal = payload[typeMeta.primaryDateKey];
    const displayPrimary = primaryVal
      ? isPrimaryDateField
        ? formatDateVi(primaryVal)
        : String(primaryVal)
      : "";
    if (!isImp04) {
      return (
        displayPrimary ||
        payload.soBang ||
        payload.tenNhanHieu ||
        "—"
      );
    }
    const parts = [];
    if (displayPrimary) parts.push(`${typeMeta.primaryDateLabel}: ${displayPrimary}`);
    if (payload.soBang) parts.push(`Bằng: ${payload.soBang}`);
    if (payload.ngayCapBang) parts.push(`Cấp: ${formatDateVi(payload.ngayCapBang)}`);
    if (payload.ngayHetHanBang) parts.push(`Hết hạn: ${formatDateVi(payload.ngayHetHanBang)}`);
    if (parts.length === 0) return payload.tenNhanHieu || "—";
    return (
      <div className="space-y-0.5 text-[11px]">
        {parts.map((p, idx) => (
          <div key={idx}>{p}</div>
        ))}
      </div>
    );
  };

  const renderResolutionSummary = (it) => {
    const payload = it.normalizedPayloadJson || {};
    const preview = it.currentDbSnapshotJson?.resolutionPreview;
    if (!preview) {
      return (
        <div className="space-y-0.5 text-[11px] text-slate-600">
          <div>{payload.tenChuDonTrenDon || payload.tenKhachHang || "—"}</div>
          {payload.maThamChieuToKhai && (
            <div className="text-slate-400">Ref: {payload.maThamChieuToKhai}</div>
          )}
        </div>
      );
    }
    const custCode =
      preview.matchedCustomer?.maKhachHang || preview.proposedCustomer?.maKhachHang;
    const custName =
      preview.matchedCustomer?.tenKhachHang ||
      preview.proposedCustomer?.tenKhachHang ||
      payload.tenChuDonTrenDon;
    const guqCode = preview.matchedGUQ?.soGUQ || preview.proposedGUQ?.soGUQ;
    return (
      <div className="space-y-1 text-[11px] min-w-[240px] max-w-[340px]">
        <div className="flex items-center gap-1 flex-wrap">
          {renderStatusTag(preview.customerStatus, CUSTOMER_RESOLUTION_META)}
          {custCode && <span className="font-mono font-semibold">{custCode}</span>}
        </div>
        {custName && (
          <div className="text-slate-700 whitespace-normal break-words leading-snug">
            {custName}
          </div>
        )}
        {preview.proposedMaHoSoVuViec && (
          <div className="text-slate-500">
            Mã HS: <span className="font-mono font-medium">{preview.proposedMaHoSoVuViec}</span>
          </div>
        )}
        <div className="flex items-center gap-1 flex-wrap">
          {renderStatusTag(preview.guqStatus, GUQ_RESOLUTION_META)}
          {guqCode && <span className="font-mono text-slate-600">{guqCode}</span>}
        </div>
      </div>
    );
  };

  const renderFilterToolbar = (showBulkActions = false) => {
    const filterButtons = [
      { key: "all", label: `Tất cả (${categoryCounts.all})` },
      { key: "new", label: `Tạo mới (${categoryCounts.new})` },
      { key: "diff", label: `Có sai khác (${categoryCounts.diff})` },
      { key: "unchanged", label: `Không đổi (${categoryCounts.unchanged})` },
      { key: "review", label: `Cần rà soát (${categoryCounts.review})` },
    ];
    if (categoryCounts.imageError > 0) {
      filterButtons.push({
        key: "imageError",
        label: `Ảnh lỗi (${categoryCounts.imageError})`,
        danger: true,
      });
    }
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
        <div className="flex flex-wrap items-center gap-1.5">
          {filterButtons.map((fb) => (
            <Button
              key={fb.key}
              size="small"
              danger={Boolean(fb.danger)}
              type={filterCategory === fb.key ? "primary" : "default"}
              style={
                !fb.danger && filterCategory === fb.key
                  ? { backgroundColor: "#009999" }
                  : undefined
              }
              onClick={() => setFilterCategory(fb.key)}
            >
              {fb.label}
            </Button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isImp04 && (
            <Select
              size="small"
              value={customerFilter}
              onChange={setCustomerFilter}
              style={{ width: 205 }}
              options={[
                { value: "all", label: `Tất cả KH (${customerCounts.all})` },
                { value: "matched", label: `Khớp KH sẵn có (${customerCounts.matched})` },
                { value: "new", label: `Tạo KH mới (${customerCounts.new})` },
                { value: "conflict", label: `Cần chọn lại KH (${customerCounts.conflict})` },
              ]}
            />
          )}
          <Input
            size="small"
            allowClear
            prefix={<Search size={13} className="text-slate-400" />}
            placeholder="Tìm số đơn, số bằng, nhãn hiệu..."
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            style={{ width: 230 }}
          />
          {showBulkActions && !locked && (
            <>
              {isImp04 && (
                <Button
                  size="small"
                  type="primary"
                  ghost
                  style={{ borderColor: "#009999", color: "#009999" }}
                  onClick={() => handleBulkSelectAction("select_phase1_ready")}
                >
                  Chỉ chọn đơn đã sẵn sàng (Đợt 1)
                </Button>
              )}
              <Button size="small" onClick={() => handleBulkSelectAction("select_new_and_diff")}>
                Chọn dòng mới &amp; có sai khác
              </Button>
              <Button size="small" onClick={() => handleBulkSelectAction("skip_unchanged")}>
                Bỏ qua dòng không đổi
              </Button>
              {isImp04 && (
                <Button
                  size="small"
                  icon={<FileDown size={13} />}
                  onClick={handleExportCustomerReviewExcel}
                >
                  Xuất Excel rà soát
                </Button>
              )}
            </>
          )}
        </div>
      </div>
    );
  };

  const renderPagination = () => {
    if (filteredItems.length <= pageSize && currentPage === 1) return null;
    return (
      <div className="flex justify-end pt-2">
        <Pagination
          size="small"
          current={currentPage}
          pageSize={pageSize}
          total={filteredItems.length}
          showSizeChanger
          pageSizeOptions={["20", "50", "100"]}
          showTotal={(total, range) => `${range[0]}–${range[1]} / ${total} dòng`}
          onChange={(page, size) => {
            setCurrentPage(page);
            setPageSize(size);
          }}
        />
      </div>
    );
  };

  const imageSummary = applySummary?.imageDownloadSummary;

  return (
    <TraineeImportGuard>
      <div className="p-4 md:p-6 bg-slate-50 min-h-screen text-slate-800 text-left">
        <ImportPageHeader
          title={stageMeta.title}
          batch={batch}
          activeStep={stageMeta.stepNum}
          activeStepKey={stageMeta.stepKey}
          rightExtra={
            <DeleteBatchButton batch={batch} onDeleted={() => navigate("/vn/import/overview")} />
          }
        />

        <Spin spinning={loading} tip="Đang tải dữ liệu lô...">
          {notFoundMsg ? (
            <div className="bg-white rounded-xl border p-6 space-y-3">
              <Alert type="error" showIcon message={notFoundMsg} />
              <div className="flex flex-wrap gap-2">
                <Button
                  type="primary"
                  style={{ backgroundColor: "#009999" }}
                  onClick={loadBatchDetail}
                >
                  Thử lại
                </Button>
                <Button onClick={() => navigate("/vn/import/overview")}>Về Tổng quan</Button>
                <DeleteBatchButton
                  size="middle"
                  batch={{ id: Number(batchId) || null, maBatch: `#${batchId}` }}
                  onDeleted={() => navigate("/vn/import/overview")}
                />
              </div>
            </div>
          ) : !batch ? null : (
            <>
              {activeStage === "match" && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                    <div className="p-3 rounded-lg border bg-slate-50">
                      <div className="text-xs text-slate-500">Tổng số dòng</div>
                      <div className="text-lg font-bold">{batch.tongSoBanGhi ?? items.length}</div>
                    </div>
                    <div className="p-3 rounded-lg border bg-emerald-50 border-emerald-200">
                      <div className="text-xs text-emerald-700">Hợp lệ / Khớp</div>
                      <div className="text-lg font-bold text-emerald-700">{batch.soBanGhiHopLe ?? 0}</div>
                    </div>
                    <div className="p-3 rounded-lg border bg-amber-50 border-amber-200">
                      <div className="text-xs text-amber-700">Cần rà soát</div>
                      <div className="text-lg font-bold text-amber-700">{batch.soBanGhiCanTraSoat ?? 0}</div>
                    </div>
                    <div className="p-3 rounded-lg border bg-cyan-50 border-cyan-200">
                      <div className="text-xs text-cyan-800">Đã ghi</div>
                      <div className="text-lg font-bold text-cyan-800">{batch.soBanGhiDaApDung ?? 0}</div>
                    </div>
                    <div className="p-3 rounded-lg border bg-rose-50 border-rose-200">
                      <div className="text-xs text-rose-700">Dòng lỗi</div>
                      <div className="text-lg font-bold text-rose-700">{batch.soBanGhiLoi ?? 0}</div>
                    </div>
                  </div>

                  {isImp04 && (
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50/80 text-xs text-slate-700">
                      <span className="font-semibold">Khách hàng:</span>
                      <button
                        type="button"
                        onClick={() => setCustomerFilter("matched")}
                        className={`hover:underline ${customerFilter === "matched" ? "font-bold text-emerald-700 underline" : "text-emerald-700"}`}
                      >
                        Khớp sẵn có {customerCounts.matched}
                      </button>
                      <span className="text-slate-300">•</span>
                      <button
                        type="button"
                        onClick={() => setCustomerFilter("new")}
                        className={`hover:underline ${customerFilter === "new" ? "font-bold text-amber-700 underline" : "text-amber-700"}`}
                      >
                        Tạo mới {customerCounts.new}
                      </button>
                      <span className="text-slate-300">•</span>
                      <button
                        type="button"
                        onClick={() => setCustomerFilter("conflict")}
                        className={`hover:underline ${customerFilter === "conflict" ? "font-bold text-rose-700 underline" : "text-rose-700"}`}
                      >
                        Cần chọn lại {customerCounts.conflict}
                      </button>
                      {customerFilter !== "all" && (
                        <button
                          type="button"
                          onClick={() => setCustomerFilter("all")}
                          className="ml-2 text-[#009999] underline"
                        >
                          Xem tất cả
                        </button>
                      )}
                    </div>
                  )}

                  {renderFilterToolbar(false)}

                  <div className="overflow-x-auto max-h-[480px]">
                    <table className="w-full text-xs border-collapse">
                      <thead className="sticky top-0 bg-slate-100 z-10">
                        <tr className="border-b text-slate-700">
                          <th className="p-2 text-center">Dòng</th>
                          <th className="p-2 text-left">Số đơn</th>
                          {isImp04 && <th className="p-2 text-left">Nhãn hiệu</th>}
                          <th className="p-2 text-left">Hồ sơ trong hệ thống</th>
                          {isImp04 && <th className="p-2 text-left">Sai khác</th>}
                          {isImp04 && <th className="p-2 text-left">Khách hàng / Mã HS / GUQ</th>}
                          <th className="p-2 text-left">Hướng xử lý</th>
                          <th className="p-2 text-center">Trạng thái</th>
                          <th className="p-2 text-left">Lưu ý</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedItems.length === 0 ? (
                          <tr>
                            <td colSpan={isImp04 ? 9 : 6} className="p-6 text-center text-slate-400">
                              Không có dòng phù hợp bộ lọc.
                            </td>
                          </tr>
                        ) : (
                          paginatedItems.map((it) => (
                            <tr key={it.id} className="border-b hover:bg-slate-50">
                              <td className="p-2 text-center">{it.dongSo}</td>
                              <td className="p-2">
                                <div className="font-mono font-semibold">{it.soDon || "—"}</div>
                                {it.matchStatus && (
                                  <div className="mt-0.5">
                                    {renderStatusTag(it.matchStatus, MATCH_STATUS_META)}
                                  </div>
                                )}
                              </td>
                              {isImp04 && <td className="p-2">{renderBrandPreview(it)}</td>}
                              <td className="p-2">
                                {it.maDonDangKyMatched ? (
                                  <button
                                    type="button"
                                    onClick={() => navigate(`/applicationdetail/${it.maDonDangKyMatched}`)}
                                    className="text-[#009999] underline font-medium"
                                  >
                                    {it.maDonDangKyMatched}
                                  </button>
                                ) : (
                                  <span className="text-slate-400">Chưa có</span>
                                )}
                              </td>
                              {isImp04 && <td className="p-2">{renderFieldDiffs(it)}</td>}
                              {isImp04 && <td className="p-2 min-w-[210px]">{renderResolutionSummary(it)}</td>}
                              <td className="p-2">{formatActionLabel(it.hanhDongDuKien)}</td>
                              <td className="p-2 text-center">
                                {renderStatusTag(it.trangThaiDoiSoat, REVIEW_STATUS_META)}
                              </td>
                              <td className="p-2 text-amber-700">{it.luuYTraSoat || "—"}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  {renderPagination()}

                  <div className="flex justify-between pt-2">
                    <Button onClick={() => navigate("/vn/import/overview")}>Về Tổng quan</Button>
                    <Button
                      type="primary"
                      style={{ backgroundColor: "#009999" }}
                      onClick={() => navigate(`/vn/import/batch/${batch.id}/review`)}
                    >
                      Kiểm tra &amp; Hiệu chỉnh
                    </Button>
                  </div>
                </div>
              )}

              {activeStage === "review" && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
                  {!requireApproval && batch.trangThaiBatch === "CHO_PHE_DUYET" && (
                    <Alert
                      type="info"
                      showIcon
                      message="Lô này đang khóa từ đợt trình duyệt trước."
                      action={
                        <div className="flex flex-wrap gap-2">
                          <Button
                            size="small"
                            icon={<RotateCcw size={13} />}
                            onClick={handleReviseBatch}
                          >
                            Mở khóa hiệu chỉnh
                          </Button>
                          <Button
                            size="small"
                            type="primary"
                            style={{ backgroundColor: "#009999" }}
                            icon={<CheckCircle2 size={13} />}
                            onClick={() => handleDirectApply({ skipPersist: true })}
                          >
                            Nhập liệu ngay
                          </Button>
                        </div>
                      }
                    />
                  )}
                  {!requireApproval && batch.trangThaiBatch === "BI_TU_CHOI" && (
                    <Alert
                      type="error"
                      showIcon
                      message={`Lý do từ chối trước đó: ${batch.lyDoTuChoi || "Chưa ghi rõ"}`}
                      action={
                        <Button
                          size="small"
                          icon={<RotateCcw size={13} />}
                          onClick={handleReviseBatch}
                        >
                          Mở lại hiệu chỉnh
                        </Button>
                      }
                    />
                  )}
                  {isImp04 && (
                    <div className="flex flex-wrap items-center gap-2 pb-2 border-b border-slate-100">
                      <Button
                        type={reviewTab === "customers" ? "primary" : "default"}
                        style={reviewTab === "customers" ? { backgroundColor: "#009999" } : undefined}
                        onClick={() => setReviewTab("customers")}
                      >
                        Duyệt Khách hàng ({applicantGroupsData.counts.needAction} cần xử lý /{" "}
                        {applicantGroupsData.counts.all} chủ đơn)
                      </Button>
                      <Button
                        type={reviewTab === "items" ? "primary" : "default"}
                        style={reviewTab === "items" ? { backgroundColor: "#009999" } : undefined}
                        onClick={() => setReviewTab("items")}
                      >
                        Chi tiết từng đơn ({items.length} dòng)
                      </Button>
                    </div>
                  )}

                  {isImp04 && reviewTab === "customers" ? (
                    <CustomerApprovalHub
                      groupsData={applicantGroupsData}
                      locked={locked}
                      busy={hubBusy}
                      customerOptions={customerOptions}
                      customerSearchLoading={customerSearchLoading}
                      onSearchCustomers={searchCustomers}
                      onSelectCustomerForGroup={handleSelectCustomerForGroup}
                      onApproveNewGroups={handleApproveNewGroups}
                      onSkipGroups={handleSkipGroups}
                      onExportExcel={handleExportCustomerReviewExcel}
                    />
                  ) : (
                    <>
                  {renderFilterToolbar(true)}

                  <div className="overflow-x-auto max-h-[520px]">
                    <table className="w-full text-xs border-collapse">
                      <thead className="sticky top-0 bg-slate-100 z-10">
                        <tr className="border-b text-slate-700">
                          <th className="p-2 text-center">Chọn</th>
                          <th className="p-2 text-center">Dòng</th>
                          <th className="p-2 text-left">Số đơn / Hồ sơ</th>
                          {isImp04 && <th className="p-2 text-left">Nhãn hiệu</th>}
                          <th className="p-2 text-left">
                            {isImp04 ? "So sánh / Hiện có" : "Dữ liệu hiện có"}
                          </th>
                          <th className="p-2 text-left">
                            {isPrimaryDateField ? `${typeMeta.primaryDateLabel} (DD/MM/YYYY)` : "Dữ liệu đề xuất"}
                          </th>
                          {isImp04 && <th className="p-2 text-left">Khách hàng &amp; GUQ</th>}
                          <th className="p-2 text-left">Xử lý</th>
                          <th className="p-2 text-left">Lý do / Ghi chú</th>
                          <th className="p-2 text-center">Trạng thái</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedItems.length === 0 ? (
                          <tr>
                            <td colSpan={isImp04 ? 10 : 8} className="p-6 text-center text-slate-400">
                              Không có dòng phù hợp bộ lọc.
                            </td>
                          </tr>
                        ) : (
                          paginatedItems.map((it) => {
                            const ed = editedItems[it.id] || {};
                            const payload = it.normalizedPayloadJson || {};
                            const snapshot = it.currentDbSnapshotJson || {};
                            const rowLocked = locked || it.trangThaiDoiSoat === "DA_AP_DUNG";
                            return (
                              <tr key={it.id} className="border-b hover:bg-slate-50">
                                <td className="p-2 text-center">
                                  <Checkbox
                                    checked={Boolean(ed.selectedForApply)}
                                    disabled={rowLocked}
                                    onChange={(e) =>
                                      updateEditedField(it.id, { selectedForApply: e.target.checked })
                                    }
                                  />
                                </td>
                                <td className="p-2 text-center">{it.dongSo}</td>
                                <td className="p-2">
                                  <div className="font-mono font-semibold">{it.soDon || "—"}</div>
                                  <div className="text-[11px] text-slate-500">
                                    {it.maDonDangKyMatched || (isImp04 ? "Tạo mới" : "Chưa khớp hồ sơ")}
                                  </div>
                                  {it.matchStatus && (
                                    <div className="mt-0.5">
                                      {renderStatusTag(it.matchStatus, MATCH_STATUS_META)}
                                    </div>
                                  )}
                                </td>
                                {isImp04 && <td className="p-2">{renderBrandPreview(it)}</td>}
                                <td className="p-2">{renderFieldDiffs(it)}</td>
                                <td className="p-2 min-w-[165px]">
                                  <Input
                                    size="small"
                                    disabled={rowLocked}
                                    value={ed.proposedPrimaryVal ?? ""}
                                    placeholder={
                                      isPrimaryDateField
                                        ? "DD/MM/YYYY"
                                        : payload.soCongVan || typeMeta.primaryDateLabel
                                    }
                                    onChange={(e) =>
                                      updateEditedField(it.id, { proposedPrimaryVal: e.target.value })
                                    }
                                  />
                                  {isImp04 && (payload.soBang || payload.ngayCapBang || payload.ngayHetHanBang) && (
                                    <div className="text-[10px] text-slate-500 mt-1 space-y-0.5">
                                      {payload.soBang && <div>Bằng: {payload.soBang}</div>}
                                      {payload.ngayCapBang && (
                                        <div>Cấp: {formatDateVi(payload.ngayCapBang)}</div>
                                      )}
                                      {payload.ngayHetHanBang && (
                                        <div>Hết hạn: {formatDateVi(payload.ngayHetHanBang)}</div>
                                      )}
                                    </div>
                                  )}
                                </td>
                                {isImp04 && (() => {
                                  const siblingEditableCount = editableSiblingCountMap.get(it.id) || 0;
                                  const initialKhId = payload.idKhachHang ?? null;
                                  const selectedExistingChanged = Boolean(
                                    ed.dirty && ed.idKhachHang && ed.idKhachHang !== initialKhId
                                  );
                                  const turnedOffAutoCreate = Boolean(
                                    ed.dirty && !ed.idKhachHang && !ed.createNewCustomerIfMissing
                                  );
                                  const canApplyToSiblings =
                                    !rowLocked &&
                                    siblingEditableCount > 0 &&
                                    (Boolean(ed.idKhachHang) || !ed.createNewCustomerIfMissing);

                                  return (
                                    <td className="p-2 min-w-[240px] space-y-1.5">
                                      {renderResolutionSummary(it)}
                                      {selectedExistingChanged ? (
                                        <div>
                                          <Tag color="green" className="m-0 whitespace-normal text-[10px] leading-4">
                                            Đã chọn KH sẵn có — bấm Lưu nháp để cập nhật Mã HS
                                          </Tag>
                                        </div>
                                      ) : turnedOffAutoCreate ? (
                                        <div>
                                          <Tag className="m-0 text-[10px] leading-4">Không tự tạo KH mới</Tag>
                                        </div>
                                      ) : null}
                                      <Select
                                        size="small"
                                        className="w-full"
                                        allowClear
                                        showSearch
                                        filterOption={false}
                                        loading={customerSearchLoading}
                                        disabled={rowLocked}
                                        value={ed.idKhachHang || undefined}
                                        placeholder="Chọn khách hàng sẵn có (để trống = tự xử lý)"
                                        popupMatchSelectWidth={false}
                                        dropdownStyle={{ maxWidth: 460 }}
                                        optionRender={(option) => (
                                          <div className="whitespace-normal break-words leading-snug py-0.5">
                                            {option.label}
                                          </div>
                                        )}
                                        options={getRowCustomerOptions(
                                          snapshot.resolutionPreview,
                                          snapshot,
                                          ed.idKhachHang
                                        )}
                                        onSearch={searchCustomers}
                                        onChange={(val) =>
                                          updateEditedField(it.id, {
                                            idKhachHang: val || null,
                                            approveCreateNewCustomer: val
                                              ? false
                                              : ed.approveCreateNewCustomer,
                                            createNewCustomerIfMissing: val
                                              ? false
                                              : ed.createNewCustomerIfMissing,
                                          })
                                        }
                                      />
                                      <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px]">
                                        {!ed.idKhachHang && (
                                          <Checkbox
                                            disabled={rowLocked}
                                            checked={Boolean(ed.approveCreateNewCustomer)}
                                            onChange={(e) =>
                                              updateEditedField(it.id, {
                                                approveCreateNewCustomer: e.target.checked,
                                                createNewCustomerIfMissing: e.target.checked,
                                              })
                                            }
                                          >
                                            Duyệt tạo KH mới
                                          </Checkbox>
                                        )}
                                        <Checkbox
                                          disabled={rowLocked}
                                          checked={Boolean(ed.autoCreateGUQIfMissing)}
                                          onChange={(e) =>
                                            updateEditedField(it.id, {
                                              autoCreateGUQIfMissing: e.target.checked,
                                            })
                                          }
                                        >
                                          Tự tạo GUQ
                                        </Checkbox>
                                        {snapshot.resolutionPreview?.customerStatus ===
                                          "CONFLICT_PREFIX_MISMATCH" && (
                                            <Checkbox
                                              disabled={rowLocked}
                                              checked={Boolean(ed.ignoreRefPrefixForCustomer)}
                                              onChange={(e) =>
                                                updateEditedField(it.id, {
                                                  ignoreRefPrefixForCustomer: e.target.checked,
                                                })
                                              }
                                            >
                                              Bỏ tiền tố tờ khai (sinh mã mới)
                                            </Checkbox>
                                          )}
                                      </div>
                                      {canApplyToSiblings && (
                                        <div>
                                          <Button
                                            type="link"
                                            size="small"
                                            className="px-0 h-auto text-[11px] text-[#009999]"
                                            onClick={() => handleApplyCustomerToSameApplicant(it)}
                                          >
                                            Áp dụng cho {siblingEditableCount} dòng cùng chủ đơn
                                          </Button>
                                        </div>
                                      )}
                                    </td>
                                  );
                                })()}
                                <td className="p-2 min-w-[165px]">
                                  <Select
                                    size="small"
                                    className="w-full"
                                    disabled={rowLocked}
                                    value={ed.hanhDongDuKien || "CAP_NHAT_BO_SUNG"}
                                    options={ACTION_OPTIONS}
                                    onChange={(val) =>
                                      updateEditedField(it.id, {
                                        hanhDongDuKien: val,
                                        selectedForApply: val !== "BO_QUA",
                                      })
                                    }
                                  />
                                </td>
                                <td className="p-2 min-w-[210px]">
                                  {it.luuYTraSoat && (
                                    <div className="text-[11px] text-amber-700 leading-snug mb-1">
                                      {it.luuYTraSoat}
                                    </div>
                                  )}
                                  <Input
                                    size="small"
                                    disabled={rowLocked}
                                    placeholder="Ghi lý do nếu sửa..."
                                    value={ed.lyDoHieuChinh || ""}
                                    onChange={(e) =>
                                      updateEditedField(it.id, {
                                        lyDoHieuChinh: e.target.value,
                                      })
                                    }
                                  />
                                </td>
                                <td className="p-2 text-center">
                                  {renderStatusTag(it.trangThaiDoiSoat, REVIEW_STATUS_META)}
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>

                  {renderPagination()}
                    </>
                  )}

                  <div className="flex flex-wrap justify-between gap-2 pt-2">
                    <Button onClick={() => navigate(`/vn/import/batch/${batch.id}/match`)}>
                      Quay lại
                    </Button>
                    <div className="flex flex-wrap gap-2">
                      <Button disabled={locked} onClick={handleSaveDraft}>
                        Lưu nháp
                      </Button>
                      {requireApproval ? (
                        <Button
                          type="primary"
                          icon={<Send size={14} />}
                          style={{ backgroundColor: "#009999" }}
                          disabled={locked}
                          onClick={handleSubmitForApproval}
                        >
                          Trình phê duyệt
                        </Button>
                      ) : (
                        <Button
                          type="primary"
                          icon={<CheckCircle2 size={14} />}
                          style={{ backgroundColor: "#009999" }}
                          disabled={locked || batch.trangThaiBatch === "BI_TU_CHOI"}
                          onClick={() => handleDirectApply({ skipPersist: false })}
                        >
                          Nhập liệu vào hệ thống
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {activeStage === "approve" && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3 rounded-lg bg-slate-50 border text-xs">
                    <div>
                      <span className="text-slate-500">Người trình:</span>{" "}
                      <b>{batch.maNhanSuTrinh || batch.maNhanSuTao || "—"}</b>
                    </div>
                    <div>
                      <span className="text-slate-500">Tệp nguồn:</span>{" "}
                      <b>{batch.tenFileNguon || "—"}</b>
                    </div>
                    <div>
                      <span className="text-slate-500">Ngày tạo:</span>{" "}
                      <b>{batch.createdAt ? dayjs(batch.createdAt).format("DD/MM/YYYY HH:mm") : "—"}</b>
                    </div>
                  </div>

                  {!isApprover && (
                    <Alert
                      type="info"
                      showIcon
                      message="Lô này cần Quản lý hoặc Ban giám đốc phê duyệt để cập nhật vào hệ thống."
                    />
                  )}

                  {batch.lyDoTuChoi && (
                    <Alert
                      type="error"
                      showIcon
                      message={`Lý do từ chối trước đó: ${batch.lyDoTuChoi}`}
                    />
                  )}

                  {renderFilterToolbar(false)}

                  <div className="overflow-x-auto max-h-[420px]">
                    <table className="w-full text-xs border-collapse">
                      <thead className="sticky top-0 bg-slate-100 z-10">
                        <tr className="border-b">
                          <th className="p-2 text-center">Dòng</th>
                          <th className="p-2 text-left">Số đơn</th>
                          {isImp04 && <th className="p-2 text-left">Nhãn hiệu</th>}
                          <th className="p-2 text-left">Hồ sơ</th>
                          {isImp04 && <th className="p-2 text-left">Khách hàng / Mã HS / GUQ</th>}
                          <th className="p-2 text-left">Xử lý</th>
                          <th className="p-2 text-left">Giá trị cập nhật</th>
                          <th className="p-2 text-center">Trạng thái</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedItems.length === 0 ? (
                          <tr>
                            <td colSpan={isImp04 ? 8 : 6} className="p-6 text-center text-slate-400">
                              Không có dòng phù hợp bộ lọc.
                            </td>
                          </tr>
                        ) : (
                          paginatedItems.map((it) => (
                            <tr key={it.id} className="border-b">
                              <td className="p-2 text-center">{it.dongSo}</td>
                              <td className="p-2 font-mono font-semibold">{it.soDon || "—"}</td>
                              {isImp04 && <td className="p-2">{renderBrandPreview(it)}</td>}
                              <td className="p-2">{it.maDonDangKyMatched || (isImp04 ? "Tạo mới" : "Chưa khớp hồ sơ")}</td>
                              {isImp04 && <td className="p-2 min-w-[210px]">{renderResolutionSummary(it)}</td>}
                              <td className="p-2">{formatActionLabel(it.hanhDongDuKien)}</td>
                              <td className="p-2">{renderProposedSummary(it)}</td>
                              <td className="p-2 text-center">
                                {renderStatusTag(it.trangThaiDoiSoat, REVIEW_STATUS_META)}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  {renderPagination()}

                  <div className="flex flex-wrap justify-between gap-2 pt-2">
                    <Button onClick={() => navigate("/vn/import/queue/pending")}>
                      Quay lại
                    </Button>
                    <Tooltip
                      title={
                        isApprover ? "" : "Chỉ Quản lý hoặc Admin có quyền phê duyệt"
                      }
                    >
                      <span className="flex gap-2">
                        <Button
                          danger
                          disabled={!isApprover || alreadyApplied}
                          onClick={() => setRejectModalOpen(true)}
                        >
                          Từ chối
                        </Button>
                        <Button
                          type="primary"
                          icon={<ShieldCheck size={15} />}
                          style={{ backgroundColor: "#009999" }}
                          disabled={!isApprover || alreadyApplied}
                          onClick={handleApproveAndApply}
                        >
                          Phê duyệt &amp; Cập nhật
                        </Button>
                      </span>
                    </Tooltip>
                  </div>
                </div>
              )}

              {activeStage === "result" && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div className="p-3 rounded-lg border bg-emerald-50 border-emerald-200">
                      <div className="text-xs text-emerald-700">Đã cập nhật</div>
                      <div className="text-xl font-bold text-emerald-700">
                        {batch.soBanGhiDaApDung ?? 0}
                      </div>
                    </div>
                    <div className="p-3 rounded-lg border bg-slate-50">
                      <div className="text-xs text-slate-500">Tổng dòng</div>
                      <div className="text-xl font-bold">{batch.tongSoBanGhi ?? items.length}</div>
                    </div>
                    <div className="p-3 rounded-lg border bg-amber-50 border-amber-200">
                      <div className="text-xs text-amber-700">Bỏ qua / Rà soát</div>
                      <div className="text-xl font-bold text-amber-700">
                        {batch.soBanGhiCanTraSoat ?? 0}
                      </div>
                    </div>
                    <div className="p-3 rounded-lg border bg-teal-50 border-teal-200">
                      <div className="text-xs text-teal-800">Mã lô / Giao dịch</div>
                      <div className="text-sm font-mono font-bold text-[#009999] mt-1">
                        {batch.commitCode || batch.maBatch}
                      </div>
                    </div>
                  </div>

                  {applySummary?.message && (
                    <Alert
                      type="success"
                      showIcon
                      message={applySummary.message}
                      description={
                        (applySummary.autoCreatedCustomersCount > 0 ||
                          applySummary.autoCreatedGUQsCount > 0 ||
                          imageSummary) ? (
                          <div className="space-y-0.5">
                            {(applySummary.autoCreatedCustomersCount > 0 ||
                              applySummary.autoCreatedGUQsCount > 0) && (
                                <div>
                                  Đã tự tạo {applySummary.autoCreatedCustomersCount || 0} khách hàng mới và{" "}
                                  {applySummary.autoCreatedGUQsCount || 0} giấy ủy quyền mới.
                                </div>
                              )}
                            {imageSummary && (
                              <div>
                                Ảnh mẫu nhãn: tải mới <b>{imageSummary.downloaded ?? 0}</b>, giữ ảnh cũ{" "}
                                <b>{imageSummary.skippedExisting ?? 0}</b>,{" "}
                                {(imageSummary.failed ?? 0) > 0 ? (
                                  <button
                                    type="button"
                                    onClick={() => setFilterCategory("imageError")}
                                    className="underline text-rose-700 font-bold cursor-pointer bg-transparent border-0 p-0"
                                  >
                                    lỗi {imageSummary.failed ?? 0} (xem danh sách)
                                  </button>
                                ) : (
                                  <>
                                    lỗi <b>{imageSummary.failed ?? 0}</b>
                                  </>
                                )}
                                .
                              </div>
                            )}
                          </div>
                        ) : null
                      }
                    />
                  )}

                  {renderFilterToolbar(false)}

                  <div className="overflow-x-auto max-h-[420px]">
                    <table className="w-full text-xs border-collapse">
                      <thead className="sticky top-0 bg-slate-100">
                        <tr className="border-b">
                          <th className="p-2 text-center">Dòng</th>
                          <th className="p-2 text-left">Số đơn</th>
                          {isImp04 && <th className="p-2 text-left">Nhãn hiệu</th>}
                          <th className="p-2 text-left">Hồ sơ hệ thống</th>
                          {isImp04 && <th className="p-2 text-left">Khách hàng / Mã HS / GUQ</th>}
                          <th className="p-2 text-center">Trạng thái</th>
                          <th className="p-2 text-left">Lưu ý</th>
                          <th className="p-2 text-left">Thời điểm ghi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedItems.length === 0 ? (
                          <tr>
                            <td colSpan={isImp04 ? 8 : 6} className="p-6 text-center text-slate-400">
                              Không có dòng phù hợp bộ lọc.
                            </td>
                          </tr>
                        ) : (
                          paginatedItems.map((it) => {
                            const resItem = Array.isArray(applySummary?.results)
                              ? applySummary.results.find((r) => r.itemId === it.id)
                              : null;
                            const resolvedMatter =
                              resItem?.maHoSoVuViec ||
                              it.diffJson?.maHoSoVuViec?.after ||
                              it.currentDbSnapshotJson?.resolutionPreview?.proposedMaHoSoVuViec;
                            const resolvedKH =
                              resItem?.maKhachHang ||
                              it.currentDbSnapshotJson?.resolutionPreview?.matchedCustomer?.maKhachHang ||
                              it.currentDbSnapshotJson?.resolutionPreview?.proposedCustomer?.maKhachHang;
                            const resolvedGUQ =
                              resItem?.soGUQ ||
                              it.currentDbSnapshotJson?.resolutionPreview?.matchedGUQ?.soGUQ ||
                              it.currentDbSnapshotJson?.resolutionPreview?.proposedGUQ?.soGUQ;
                            return (
                              <tr key={it.id} className="border-b">
                                <td className="p-2 text-center">{it.dongSo}</td>
                                <td className="p-2 font-mono">{it.soDon || "—"}</td>
                                {isImp04 && <td className="p-2">{renderBrandPreview(it)}</td>}
                                <td className="p-2">
                                  {it.maDonDangKyMatched ? (
                                    <button
                                      type="button"
                                      onClick={() => navigate(`/applicationdetail/${it.maDonDangKyMatched}`)}
                                      className="text-[#009999] underline font-medium"
                                    >
                                      {it.maDonDangKyMatched}
                                    </button>
                                  ) : (
                                    "—"
                                  )}
                                </td>
                                {isImp04 && (
                                  <td className="p-2 text-[11px] space-y-0.5">
                                    <div>KH: <b>{resolvedKH || "—"}</b> | HS: <b>{resolvedMatter || "—"}</b></div>
                                    <div className="text-slate-600">GUQ: {resolvedGUQ || "—"}</div>
                                  </td>
                                )}
                                <td className="p-2 text-center">
                                  {renderStatusTag(it.trangThaiDoiSoat, REVIEW_STATUS_META)}
                                </td>
                                <td
                                  className={`p-2 whitespace-normal break-words max-w-[260px] ${
                                    isImageErrorItem(it) ? "text-rose-600" : "text-amber-700"
                                  }`}
                                >
                                  {it.luuYTraSoat || "—"}
                                </td>
                                <td className="p-2 text-slate-500">
                                  {it.appliedAt ? dayjs(it.appliedAt).format("DD/MM/YYYY HH:mm") : "—"}
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>

                  {renderPagination()}

                  <div className="flex flex-wrap justify-between gap-2 pt-2">
                    <Button
                      icon={<FileDown size={14} />}
                      onClick={() =>
                        downloadCsvFile(
                          `KetQua_${batch.maBatch}.csv`,
                          ["Dòng", "Số đơn", "Hồ sơ", "Trạng thái", "Lưu ý"],
                          items.map((it) => [
                            it.dongSo,
                            it.soDon || "",
                            it.maDonDangKyMatched || "",
                            formatReviewStatusLabel(it.trangThaiDoiSoat),
                            it.luuYTraSoat || "",
                          ])
                        )
                      }
                    >
                      Tải kết quả
                    </Button>
                    <div className="flex gap-2">
                      <Button onClick={() => navigate("/vn/import/errors")}>Báo cáo lỗi</Button>
                      <Button
                        type="primary"
                        style={{ backgroundColor: "#009999" }}
                        onClick={() => navigate("/vn/import/history")}
                      >
                        Lịch sử Import
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </Spin>

        <Modal
          open={rejectModalOpen}
          title="Từ chối &amp; Trả về hiệu chỉnh"
          onCancel={() => setRejectModalOpen(false)}
          onOk={handleConfirmReject}
          okText="Xác nhận trả về"
          cancelText="Hủy"
          okButtonProps={{ danger: true }}
        >
          <Input.TextArea
            rows={3}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="Nhập lý do để nhân viên nhập liệu kiểm tra lại..."
          />
        </Modal>
      </div>
    </TraineeImportGuard>
  );
}

export default ImportBatchProcessPage;
