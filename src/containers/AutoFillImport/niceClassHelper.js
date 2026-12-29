const MAX_RAW_LENGTH = 2000;

export const formatNiceClassCode2Digits = (code) => {
  if (code === undefined || code === null) return "";
  const s = String(code).trim();
  if (!s) return "";
  if (/^\d+$/.test(s)) {
    const n = Number.parseInt(s, 10);
    if (n >= 1 && n <= 45) return String(n).padStart(2, "0");
    return String(n);
  }
  return s;
};

export const normalizeSingleNiceClassCode = (raw) => {
  if (raw === undefined || raw === null) return "";
  let s = String(raw).trim();
  if (!s) return "";
  s = s.replace(/^(?:nh[oó]m|nhom|class)\s*[:.-]?\s*/i, "").trim();
  if (!s) return "";
  if (/^\d+$/.test(s)) {
    const n = Number.parseInt(s, 10);
    return Number.isNaN(n) ? s : String(n);
  }
  return s;
};

export const NICE_CLASS_OPTIONS = Array.from({ length: 45 }, (_, idx) => {
  const num = idx + 1;
  const val = String(num);
  const padded = String(num).padStart(2, "0");
  return {
    value: val,
    label: padded,
    searchText: `${padded} ${val} nhóm ${padded} nhóm ${val} nhom ${padded} nhom ${val} class ${padded} class ${val}`,
  };
});

const cleanTokenBoundary = (token) =>
  String(token || "")
    .replace(/^[,;.:()[\]{}]+/, "")
    .replace(/[,;.:()[\]{}]+$/, "")
    .trim();

const parseSingleStringInput = (str, allowedSet) => {
  const original = String(str || "");
  if (original.length > MAX_RAW_LENGTH) {
    return {
      validCodes: [],
      invalidTokens: [original.slice(0, 60) + "..."],
      hadDuplicates: false,
      hadLooseSeparator: false,
      hasMultipleTokens: false,
    };
  }

  let normalized = original
    .replace(/_x000d_/gi, " ")
    .replace(/[\r\n\t]+/g, " ")
    .trim();

  if (!normalized || /^[-—–]+$/.test(normalized)) {
    return {
      validCodes: [],
      invalidTokens: [],
      hadDuplicates: false,
      hadLooseSeparator: false,
      hasMultipleTokens: false,
    };
  }

  const hasNewlineOrTab = /[\r\n\t]/.test(original) || /_x000d_/i.test(original);

  // Loại bỏ tiền tố lặp lại như "Nhóm 03", "Nhom: 05", "Class 35" (không backtracking)
  const hadPrefix = /(?:^|[\s,;|/&+])(?:nh[oó]m|nhom|class)\s*[:.-]?\s*(?=\d)/i.test(normalized);
  if (hadPrefix) {
    normalized = normalized.replace(
      /(^|[\s,;|/&+])(?:nh[oó]m|nhom|class)\s*[:.-]?\s*(?=\d)/gi,
      "$1"
    );
  }

  // Tách từ nối tiếng Việt "và"/"va" bằng capture group (tránh lookbehind để tương thích rộng)
  const hadConjunction = /(^|[\s,;|/&+])(?:v[aà])(?=[\s,;|/&+]|$)/i.test(normalized);
  if (hadConjunction) {
    normalized = normalized.replace(
      /(^|[\s,;|/&+])(?:v[aà])(?=[\s,;|/&+]|$)/gi,
      "$1,"
    );
  }

  // Phát hiện 2 mã tách nhau chỉ bởi khoảng trắng mà không có dấu phân cách chuẩn (, ; |)
  const hasSpaceBetweenCodes = /\d\s+\d/.test(normalized);
  const hasOtherLooseSep = /[/&+]/.test(normalized);

  const rawParts = normalized.split(/[\s,;|/&+]+/);
  const validCodes = [];
  const validSeen = new Set();
  const invalidTokens = [];
  const invalidSeen = new Set();
  let hadDuplicates = false;
  let nonEmptyCount = 0;

  for (const part of rawParts) {
    const token = cleanTokenBoundary(part);
    if (!token || /^[-—–]+$/.test(token)) continue;
    nonEmptyCount += 1;

    if (/^\d+$/.test(token)) {
      const n = Number.parseInt(token, 10);
      const codeStr = String(n);
      const isAllowed = allowedSet ? allowedSet.has(codeStr) : n >= 1 && n <= 45;
      if (isAllowed) {
        if (validSeen.has(codeStr)) {
          hadDuplicates = true;
        } else {
          validSeen.add(codeStr);
          validCodes.push(codeStr);
        }
      } else if (!invalidSeen.has(token)) {
        invalidSeen.add(token);
        invalidTokens.push(token);
      }
    } else if (!invalidSeen.has(token)) {
      invalidSeen.add(token);
      invalidTokens.push(token);
    }
  }

  const hadLooseSeparator =
    hasNewlineOrTab ||
    hasSpaceBetweenCodes ||
    hasOtherLooseSep ||
    hadConjunction ||
    hadPrefix;

  return {
    validCodes,
    invalidTokens,
    hadDuplicates,
    hadLooseSeparator,
    hasMultipleTokens: nonEmptyCount > 1,
  };
};

/**
 * Chuẩn hóa & tách linh hoạt đầu vào nhóm hàng hóa/dịch vụ Nice (01–45).
 * Không tự đoán tách chuỗi số dính liền ("0505") hoặc dải số ("03-05").
 */
export const parseNiceClassInput = (rawInput, { allowedCodes = null } = {}) => {
  const allowedSet =
    allowedCodes instanceof Set
      ? allowedCodes
      : Array.isArray(allowedCodes)
        ? new Set(allowedCodes.map((c) => normalizeSingleNiceClassCode(c)).filter(Boolean))
        : null;

  if (rawInput === undefined || rawInput === null) {
    return {
      validCodes: [],
      invalidTokens: [],
      hadDuplicates: false,
      hadLooseSeparator: false,
      wasAutoCleaned: false,
    };
  }

  const inputs = Array.isArray(rawInput) ? rawInput : [rawInput];
  const validSet = new Set();
  const invalidSet = new Set();
  let hadDuplicates = false;
  let hadLooseSeparator = false;

  for (const item of inputs) {
    if (item === undefined || item === null) continue;
    const str = typeof item === "number" ? (Number.isFinite(item) ? String(item) : "NaN") : String(item);
    if (!str.trim()) continue;

    const res = parseSingleStringInput(str, allowedSet);
    if (res.hadDuplicates) hadDuplicates = true;
    if (res.hadLooseSeparator) hadLooseSeparator = true;

    for (const c of res.validCodes) {
      if (validSet.has(c)) {
        hadDuplicates = true;
      } else {
        validSet.add(c);
      }
    }
    for (const inv of res.invalidTokens) {
      invalidSet.add(inv);
    }
  }

  const validCodes = Array.from(validSet).sort(
    (a, b) => Number.parseInt(a, 10) - Number.parseInt(b, 10)
  );
  const invalidTokens = Array.from(invalidSet);

  return {
    validCodes,
    invalidTokens,
    hadDuplicates,
    hadLooseSeparator,
    wasAutoCleaned: hadDuplicates || hadLooseSeparator,
  };
};

/**
 * Trích trạng thái nhóm SP/DV từ normalizedPayloadJson (hỗ trợ cả lô cũ còn giữ "05 05").
 */
export const extractItemNiceClassState = (payload = {}, { allowedCodes = null } = {}) => {
  const safePayload = payload && typeof payload === "object" ? payload : {};
  const sourceList = [];

  if (Array.isArray(safePayload.maSPDVList) && safePayload.maSPDVList.length > 0) {
    sourceList.push(...safePayload.maSPDVList);
  } else if (safePayload.dsNhomSPDV !== undefined && safePayload.dsNhomSPDV !== null && String(safePayload.dsNhomSPDV).trim() !== "") {
    sourceList.push(safePayload.dsNhomSPDV);
  } else if (Array.isArray(safePayload.spdvDetails) && safePayload.spdvDetails.length > 0) {
    sourceList.push(...safePayload.spdvDetails.map((d) => d?.maSPDV).filter(Boolean));
  }

  // Phát hiện token lô cũ dạng "05 05" hoặc "03\n05" bị lưu nguyên chuỗi trong mảng maSPDVList/spdvDetails
  const dirtyLegacyTokens = [];
  const dirtySeen = new Set();
  const checkDirtyEntry = (rawVal) => {
    if (rawVal === undefined || rawVal === null) return;
    const s = String(rawVal).trim();
    if (!s) return;
    if (/[\s,;|/&+\r\n\t]|_x000d_/i.test(s)) {
      const sub = parseNiceClassInput(s, { allowedCodes });
      if (sub.validCodes.length > 0 && sub.invalidTokens.length === 0 && !dirtySeen.has(s)) {
        dirtySeen.add(s);
        dirtyLegacyTokens.push(s);
      }
    }
  };

  if (Array.isArray(safePayload.maSPDVList)) {
    safePayload.maSPDVList.forEach(checkDirtyEntry);
  }
  if (Array.isArray(safePayload.spdvDetails)) {
    safePayload.spdvDetails.forEach((d) => checkDirtyEntry(d?.maSPDV));
  }
  if (
    dirtyLegacyTokens.length === 0 &&
    !Array.isArray(safePayload.maSPDVList) &&
    typeof safePayload.dsNhomSPDV === "string"
  ) {
    const rawDs = safePayload.dsNhomSPDV.trim();
    if (rawDs && (/\d\s+\d/.test(rawDs) || /[\r\n\t]|_x000d_/i.test(rawDs))) {
      const sub = parseNiceClassInput(rawDs, { allowedCodes });
      if (sub.validCodes.length > 0 && sub.invalidTokens.length === 0) {
        dirtyLegacyTokens.push(rawDs);
      }
    }
  }

  const parsed = parseNiceClassInput(sourceList, { allowedCodes });

  // Nếu invalidSPDVTokens được BE/parser lưu sẵn thì gộp vào danh sách lỗi
  const invalidSet = new Set(parsed.invalidTokens);
  if (Array.isArray(safePayload.invalidSPDVTokens)) {
    safePayload.invalidSPDVTokens.forEach((tok) => {
      const s = String(tok ?? "").trim();
      if (s) invalidSet.add(s);
    });
  }
  // Kiểm tra thêm spdvDetails có mã nào lạ ngoài nguồn chính không
  if (Array.isArray(safePayload.spdvDetails)) {
    safePayload.spdvDetails.forEach((d) => {
      if (!d?.maSPDV) return;
      const sub = parseNiceClassInput(d.maSPDV, { allowedCodes });
      sub.invalidTokens.forEach((t) => invalidSet.add(t));
    });
  }

  const invalidTokens = Array.from(invalidSet);

  return {
    validCodes: parsed.validCodes,
    invalidTokens,
    dirtyLegacyTokens,
    wasAutoCleaned: parsed.wasAutoCleaned,
    needsFix: invalidTokens.length > 0 || dirtyLegacyTokens.length > 0,
  };
};

/**
 * Hiển thị danh sách nhóm SP/DV theo hàng ngang phân tách bằng dấu phẩy (VD: "03, 05, 35").
 */
export const formatNiceClassHorizontal = (codes = [], { padTwoDigits = true } = {}) => {
  if (!Array.isArray(codes) || codes.length === 0) return "";
  const sorted = Array.from(
    new Set(
      codes
        .map((c) => normalizeSingleNiceClassCode(c))
        .filter(Boolean)
    )
  ).sort((a, b) => (Number.parseInt(a, 10) || 0) - (Number.parseInt(b, 10) || 0));

  return sorted
    .map((c) => (padTwoDigits ? formatNiceClassCode2Digits(c) : c))
    .join(", ");
};

const collapseToSingleLine = (text) =>
  String(text || "")
    .replace(/_x000d_/gi, " ")
    .replace(/[\r\n\t]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/**
 * Gom danh mục hàng hóa/dịch vụ gọn trên 1 dòng để dễ quét mắt; kèm mảng chi tiết để xem trong Tooltip/Popover.
 */
export const formatGoodsSummarySingleLine = (spdvDetails = [], fallbackText = "") => {
  const items = [];
  if (Array.isArray(spdvDetails)) {
    const sorted = [...spdvDetails].sort(
      (a, b) =>
        (Number.parseInt(normalizeSingleNiceClassCode(a?.maSPDV), 10) || 0) -
        (Number.parseInt(normalizeSingleNiceClassCode(b?.maSPDV), 10) || 0)
    );
    for (const row of sorted) {
      const text = collapseToSingleLine(row?.danhMucChiTietSPDV);
      if (!text) continue;
      const code = normalizeSingleNiceClassCode(row?.maSPDV);
      const label = formatNiceClassCode2Digits(code);
      items.push({ code, label, text });
    }
  }

  if (items.length > 0) {
    const singleLine = items
      .map((it) => (it.label ? `[${it.label}] ${it.text}` : it.text))
      .join("; ");
    return { singleLine, items };
  }

  const fb = collapseToSingleLine(fallbackText);
  return {
    singleLine: fb,
    items: fb ? [{ code: "", label: "", text: fb }] : [],
  };
};

/**
 * Đồng bộ mảng spdvDetails khi người dùng chỉnh sửa danh sách nhóm ở Bước 4.
 * Bảo toàn mô tả chi tiết (danhMucChiTietSPDV, danhMucSPDV_EN, soLuongSPDV) của các nhóm vẫn còn.
 */
export const syncSpdvDetailsWithClasses = (
  currentDetails = [],
  nextCodes = [],
  fallbackDesc = null
) => {
  const cleanNext = Array.from(
    new Set(
      (Array.isArray(nextCodes) ? nextCodes : [])
        .map((c) => normalizeSingleNiceClassCode(c))
        .filter(Boolean)
    )
  ).sort((a, b) => (Number.parseInt(a, 10) || 0) - (Number.parseInt(b, 10) || 0));

  if (cleanNext.length === 0) return [];

  const detailByCode = new Map();
  if (Array.isArray(currentDetails)) {
    for (const row of currentDetails) {
      if (!row || typeof row !== "object") continue;
      const parsed = parseNiceClassInput(row.maSPDV);
      for (const code of parsed.validCodes) {
        const existing = detailByCode.get(code);
        if (!existing || (!existing.danhMucChiTietSPDV && row.danhMucChiTietSPDV)) {
          detailByCode.set(code, {
            maSPDV: code,
            danhMucChiTietSPDV: row.danhMucChiTietSPDV ?? existing?.danhMucChiTietSPDV ?? null,
            ...(row.danhMucSPDV_EN !== undefined
              ? { danhMucSPDV_EN: row.danhMucSPDV_EN }
              : existing?.danhMucSPDV_EN !== undefined
                ? { danhMucSPDV_EN: existing.danhMucSPDV_EN }
                : {}),
            soLuongSPDV: row.soLuongSPDV ?? existing?.soLuongSPDV ?? null,
          });
        }
      }
    }
  }

  const fb = fallbackDesc !== null && fallbackDesc !== undefined && String(fallbackDesc).trim() !== ""
    ? String(fallbackDesc).trim()
    : null;

  return cleanNext.map((code, idx) => {
    const existing = detailByCode.get(code);
    if (existing) return existing;
    return {
      maSPDV: code,
      danhMucChiTietSPDV: detailByCode.size === 0 && idx === 0 ? fb : null,
      soLuongSPDV: null,
    };
  });
};
