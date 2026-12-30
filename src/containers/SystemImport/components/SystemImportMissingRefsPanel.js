import React, { useMemo, useState } from "react";
import { Button, Input, Modal, Select, Tag } from "antd";
import { AlertTriangle, ChevronDown, ChevronUp, Plus, Trash2, Check } from "lucide-react";
import { showError, showSuccess, showWarning } from "../../../components/commom/Notification";
import { formatFriendlyImportError } from "../../AutoFillImport/autoFillConstants";
import { resolveSystemImportRef } from "../systemImportConfig";

const OPTIONAL_REF_META = [
  { field: "maNhanSu", label: "Nhân sự", color: "blue", lookupKey: "staffs" },
  { field: "maNganhNghe", label: "Ngành nghề", color: "geekblue", lookupKey: "industries" },
  { field: "maQuocGia", label: "Quốc gia", color: "purple", lookupKey: "countries" },
];

const suggestPartnerCode = (rawName) => {
  const cleaned = String(rawName || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "D")
    .toUpperCase()
    .replace(/[^A-Z0-9\s]/g, " ")
    .trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length === 0) return "";
  if (words.length === 1) return words[0].slice(0, 12);
  const acronym = words.map((w) => w[0]).join("").slice(0, 8);
  return acronym.length >= 2 ? acronym : cleaned.replace(/\s+/g, "").slice(0, 12);
};

function SystemImportMissingRefsPanel({
  batchId,
  summary,
  lookups,
  locked,
  onResolved,
  onPartnerCreated,
}) {
  const [selectedTargets, setSelectedTargets] = useState({});
  const [busyKey, setBusyKey] = useState(null);
  const [optionalExpanded, setOptionalExpanded] = useState(false);

  const [createModalItem, setCreateModalItem] = useState(null);
  const [newPartner, setNewPartner] = useState({
    maDoiTac: "",
    tenDoiTac: "",
    maQuocGia: "VN",
    nguoiLienHe: "",
    email: "",
  });
  const [creatingPartner, setCreatingPartner] = useState(false);

  const unresolved = summary?.unresolvedRefsSummary || null;
  const partnerMissing = useMemo(
    () => (Array.isArray(unresolved?.maDoiTac) ? unresolved.maDoiTac : []),
    [unresolved]
  );

  const optionalMissing = useMemo(() => {
    if (!unresolved) return [];
    const list = [];
    OPTIONAL_REF_META.forEach((meta) => {
      const items = Array.isArray(unresolved[meta.field]) ? unresolved[meta.field] : [];
      items.forEach((entry) => {
        list.push({ ...entry, ...meta });
      });
    });
    return list;
  }, [unresolved]);

  if (!unresolved || (partnerMissing.length === 0 && optionalMissing.length === 0)) {
    return null;
  }

  const rowKeyOf = (field, rawValue) => `${field}::${rawValue}`;

  const getPartnerOptions = (entry) => {
    const map = new Map();
    const candidates = Array.isArray(entry?.candidates) ? entry.candidates : [];
    candidates.forEach((c) => {
      if (!c?.maDoiTac) return;
      map.set(c.maDoiTac, {
        value: c.maDoiTac,
        label: `★ ${c.maDoiTac} — ${c.tenDoiTac || ""}${c.score ? ` (${c.score}%)` : ""}`,
      });
    });
    (lookups?.partners || []).forEach((opt) => {
      if (opt?.value && !map.has(opt.value)) map.set(opt.value, opt);
    });
    return [...map.values()];
  };

  const handleMapExisting = async (field, rawValue) => {
    const key = rowKeyOf(field, rawValue);
    const targetCode = selectedTargets[key];
    if (!targetCode) {
      showWarning("Chưa chọn giá trị", "Vui lòng chọn 1 mục sẵn có trước khi áp dụng.");
      return;
    }
    setBusyKey(key);
    try {
      const res = await resolveSystemImportRef(batchId, {
        field,
        rawValue,
        mode: "MAP_EXISTING",
        targetCode,
      });
      showSuccess("Đã gán hàng loạt", res?.message || `Đã cập nhật cho các dòng "${rawValue}".`);
      setSelectedTargets((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
      await onResolved?.();
    } catch (err) {
      showError("Không thể áp dụng", formatFriendlyImportError(err));
    } finally {
      setBusyKey(null);
    }
  };

  const handleClearField = async (field, rawValue) => {
    const key = rowKeyOf(field, rawValue);
    setBusyKey(key);
    try {
      const res = await resolveSystemImportRef(batchId, {
        field,
        rawValue,
        mode: "CLEAR_FIELD",
      });
      showSuccess("Đã bỏ trống", res?.message || `Đã để trống mục "${rawValue}".`);
      await onResolved?.();
    } catch (err) {
      showError("Không thể bỏ trống", formatFriendlyImportError(err));
    } finally {
      setBusyKey(null);
    }
  };

  const openCreatePartnerModal = (entry) => {
    const defaultCountry = (lookups?.countries || []).some((c) => c.value === "VN")
      ? "VN"
      : lookups?.countries?.[0]?.value || "";
    setCreateModalItem(entry);
    setNewPartner({
      maDoiTac: suggestPartnerCode(entry.rawValue),
      tenDoiTac: entry.rawValue || "",
      maQuocGia: defaultCountry,
      nguoiLienHe: "",
      email: "",
    });
  };

  const handleSubmitCreatePartner = async () => {
    if (!createModalItem) return;
    const maDoiTac = newPartner.maDoiTac.trim();
    const tenDoiTac = newPartner.tenDoiTac.trim();
    const maQuocGia = newPartner.maQuocGia;
    if (!maDoiTac || !tenDoiTac || !maQuocGia) {
      showWarning("Thiếu thông tin bắt buộc", "Vui lòng nhập đủ Mã đối tác, Tên đối tác và Quốc gia.");
      return;
    }

    setCreatingPartner(true);
    try {
      const res = await resolveSystemImportRef(batchId, {
        field: "maDoiTac",
        rawValue: createModalItem.rawValue,
        mode: "CREATE_PARTNER",
        partnerData: {
          maDoiTac,
          tenDoiTac,
          maQuocGia,
          nguoiLienHe: newPartner.nguoiLienHe.trim() || null,
          email: newPartner.email.trim() || null,
        },
      });
      showSuccess("Đã tạo nhanh Đối tác", res?.message || `Đã thêm "${maDoiTac}" và khớp lại khách hàng.`);
      setCreateModalItem(null);
      await onPartnerCreated?.();
      await onResolved?.();
    } catch (err) {
      showError("Không tạo được đối tác", formatFriendlyImportError(err));
    } finally {
      setCreatingPartner(false);
    }
  };

  return (
    <div className="space-y-3 mb-4 text-left">
      {partnerMissing.length > 0 && (
        <div className="bg-amber-50/70 border border-amber-300 rounded-xl p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-amber-800">
              <AlertTriangle size={16} className="text-amber-600 shrink-0" />
              <span>Đối tác chưa có trên hệ thống ({partnerMissing.length} nhóm — cần xử lý trước khi cập nhật)</span>
            </div>
          </div>

          <div className="space-y-2">
            {partnerMissing.map((entry) => {
              const key = rowKeyOf("maDoiTac", entry.rawValue);
              const isBusy = busyKey === key;
              const options = getPartnerOptions(entry);
              const sampleText = Array.isArray(entry.sampleCodes) && entry.sampleCodes.length > 0
                ? entry.sampleCodes.slice(0, 3).join(", ")
                : "";

              return (
                <div
                  key={key}
                  className="bg-white border border-amber-200 rounded-lg p-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-[210px] space-y-0.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-semibold text-slate-800">{entry.rawValue}</span>
                      <Tag color="orange" className="m-0 text-[10px]">
                        {entry.itemCount} KH
                      </Tag>
                    </div>
                    {sampleText && (
                      <div className="text-[11px] text-slate-400 font-mono">
                        Mẫu: {sampleText}
                        {entry.itemCount > 3 ? ` (+${entry.itemCount - 3})` : ""}
                      </div>
                    )}
                  </div>

                  {!locked && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Select
                        size="small"
                        showSearch
                        allowClear
                        optionFilterProp="label"
                        placeholder="Chọn đối tác có sẵn..."
                        style={{ minWidth: 230 }}
                        value={selectedTargets[key]}
                        onChange={(val) =>
                          setSelectedTargets((prev) => ({ ...prev, [key]: val }))
                        }
                        options={options}
                        disabled={isBusy}
                      />
                      <Button
                        size="small"
                        type="primary"
                        style={{ backgroundColor: "#009999" }}
                        icon={<Check size={12} />}
                        loading={isBusy}
                        disabled={!selectedTargets[key]}
                        onClick={() => handleMapExisting("maDoiTac", entry.rawValue)}
                      >
                        Áp dụng
                      </Button>
                      <Button
                        size="small"
                        icon={<Plus size={12} />}
                        disabled={isBusy}
                        onClick={() => openCreatePartnerModal(entry)}
                      >
                        Tạo mới
                      </Button>
                      <Button
                        size="small"
                        icon={<Trash2 size={12} />}
                        disabled={isBusy}
                        onClick={() => handleClearField("maDoiTac", entry.rawValue)}
                      >
                        Để trống
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {optionalMissing.length > 0 && (
        <div className="bg-slate-50 border border-slate-200 rounded-xl overflow-hidden">
          <button
            type="button"
            onClick={() => setOptionalExpanded((v) => !v)}
            className="w-full px-4 py-2.5 flex items-center justify-between gap-2 text-xs text-slate-700 hover:bg-slate-100 transition"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold">
                Nhân sự / Ngành nghề / Quốc gia chưa khớp ({optionalMissing.length} nhóm)
              </span>
              <span className="text-slate-500 font-normal">
                Không chặn cập nhật — hệ thống tự bỏ trống ô chưa khớp.
              </span>
            </div>
            {optionalExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>

          {optionalExpanded && (
            <div className="p-3 pt-1 space-y-2 border-t border-slate-200">
              {optionalMissing.map((entry) => {
                const key = rowKeyOf(entry.field, entry.rawValue);
                const isBusy = busyKey === key;
                const options = lookups?.[entry.lookupKey] || [];

                return (
                  <div
                    key={key}
                    className="bg-white border border-slate-200 rounded-lg p-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex items-center gap-1.5 flex-wrap min-w-[200px]">
                      <Tag color={entry.color} className="m-0 text-[10px]">
                        {entry.label}
                      </Tag>
                      <span className="font-semibold text-slate-800">{entry.rawValue}</span>
                      <Tag className="m-0 text-[10px]">{entry.itemCount} KH</Tag>
                    </div>

                    {!locked && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Select
                          size="small"
                          showSearch
                          allowClear
                          optionFilterProp="label"
                          placeholder={`Chọn ${entry.label.toLowerCase()}...`}
                          style={{ minWidth: 220 }}
                          value={selectedTargets[key]}
                          onChange={(val) =>
                            setSelectedTargets((prev) => ({ ...prev, [key]: val }))
                          }
                          options={options}
                          disabled={isBusy}
                        />
                        <Button
                          size="small"
                          type="primary"
                          style={{ backgroundColor: "#009999" }}
                          loading={isBusy}
                          disabled={!selectedTargets[key]}
                          onClick={() => handleMapExisting(entry.field, entry.rawValue)}
                        >
                          Áp dụng
                        </Button>
                        <Button
                          size="small"
                          disabled={isBusy}
                          onClick={() => handleClearField(entry.field, entry.rawValue)}
                        >
                          Để trống
                        </Button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      <Modal
        open={Boolean(createModalItem)}
        title="Tạo nhanh Đối tác mới"
        onCancel={() => !creatingPartner && setCreateModalItem(null)}
        onOk={handleSubmitCreatePartner}
        confirmLoading={creatingPartner}
        okText="Tạo & khớp lại"
        cancelText="Hủy"
        okButtonProps={{ style: { backgroundColor: "#009999" } }}
        width={520}
      >
        <div className="space-y-3 text-xs pt-1">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Mã đối tác <span className="text-red-500">*</span>
            </label>
            <Input
              placeholder="VD: CARRYIP"
              value={newPartner.maDoiTac}
              onChange={(e) => setNewPartner((p) => ({ ...p, maDoiTac: e.target.value }))}
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Tên đối tác <span className="text-red-500">*</span>
            </label>
            <Input
              value={newPartner.tenDoiTac}
              onChange={(e) => setNewPartner((p) => ({ ...p, tenDoiTac: e.target.value }))}
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Quốc gia <span className="text-red-500">*</span>
            </label>
            <Select
              showSearch
              optionFilterProp="label"
              className="w-full"
              placeholder="Chọn quốc gia"
              value={newPartner.maQuocGia || undefined}
              onChange={(val) => setNewPartner((p) => ({ ...p, maQuocGia: val || "" }))}
              options={lookups?.countries || []}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-slate-600 mb-1">Người liên hệ</label>
              <Input
                value={newPartner.nguoiLienHe}
                onChange={(e) => setNewPartner((p) => ({ ...p, nguoiLienHe: e.target.value }))}
              />
            </div>
            <div>
              <label className="block font-medium text-slate-600 mb-1">Email</label>
              <Input
                value={newPartner.email}
                onChange={(e) => setNewPartner((p) => ({ ...p, email: e.target.value }))}
              />
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default SystemImportMissingRefsPanel;
