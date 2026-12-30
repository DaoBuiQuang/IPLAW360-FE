import React, { useEffect, useMemo, useState } from "react";
import { Alert, Button, Checkbox, Input, Modal, Select, Tag } from "antd";
import { ExternalLink, Sparkles } from "lucide-react";
import callAPI from "../../../utils/api";
import {
  MATCH_STATUS_META,
  formatFriendlyImportError,
  renderStatusTag,
} from "../../AutoFillImport/autoFillConstants";
import { showError, showWarning } from "../../../components/commom/Notification";
import {
  CUSTOMER_STATUS_OPTIONS,
  CUSTOMER_TYPE_OPTIONS,
  SYSTEM_ACTION_OPTIONS,
  getSystemEntityMeta,
  parseJsonObject,
  reviewSystemImportItem,
} from "../systemImportConfig";

function SystemImportRowModal({
  open,
  item,
  entityType,
  lookups,
  locked,
  onSaved,
  onCancel,
}) {
  const meta = getSystemEntityMeta(entityType);
  const [formValues, setFormValues] = useState({});
  const [hanhDongDuKien, setHanhDongDuKien] = useState("CAP_NHAT_BO_SUNG");
  const [selectedForApply, setSelectedForApply] = useState(true);
  const [selectedOverwriteFields, setSelectedOverwriteFields] = useState([]);
  const [targetEntityId, setTargetEntityId] = useState(null);
  const [lyDoHieuChinh, setLyDoHieuChinh] = useState("");
  const [saving, setSaving] = useState(false);
  const [generatingCode, setGeneratingCode] = useState(false);

  const snapshot = useMemo(() => parseJsonObject(item?.currentDbSnapshotJson) || null, [item]);
  const diffJson = useMemo(() => parseJsonObject(item?.diffJson) || null, [item]);
  const candidates = Array.isArray(snapshot?.candidates) ? snapshot.candidates : [];
  const diffFields = Array.isArray(diffJson?.fields) ? diffJson.fields : [];

  useEffect(() => {
    if (!item || !open) return;
    const payload = parseJsonObject(item.normalizedPayloadJson) || {};
    const nextValues = {};
    meta.fields.forEach((f) => {
      nextValues[f.key] = payload[f.key] ?? "";
    });
    setFormValues(nextValues);
    setHanhDongDuKien(
      item.hanhDongDuKien && item.hanhDongDuKien !== "CHUA_XAC_DINH"
        ? item.hanhDongDuKien
        : "CAP_NHAT_BO_SUNG"
    );
    setSelectedForApply(Boolean(item.selectedForApply));
    setSelectedOverwriteFields(
      Array.isArray(diffJson?.selectedOverwriteFields) ? diffJson.selectedOverwriteFields : []
    );
    setTargetEntityId(item.targetEntityId || null);
    setLyDoHieuChinh(item.lyDoHieuChinh || "");
  }, [item, open, meta.fields, diffJson]);

  const toggleOverwriteField = (fieldKey, checked) => {
    setSelectedOverwriteFields((prev) => {
      const next = new Set(prev);
      if (checked) next.add(fieldKey);
      else next.delete(fieldKey);
      return [...next];
    });
  };

  const handleSave = async () => {
    if (!item) return;
    if (hanhDongDuKien === "GHI_DE_CO_CHON_LOC" && selectedOverwriteFields.length === 0) {
      showWarning("Chưa chọn trường ghi đè", "Hãy tích ít nhất 1 trường dữ liệu muốn ghi đè.");
      return;
    }

    setSaving(true);
    try {
      const payloadToSend = {};
      meta.fields.forEach((f) => {
        const val = formValues[f.key];
        payloadToSend[f.key] = typeof val === "string" ? val.trim() || null : val ?? null;
      });
      await reviewSystemImportItem(item.id, {
        normalizedPayloadJson: payloadToSend,
        hanhDongDuKien,
        selectedForApply: hanhDongDuKien === "BO_QUA" ? false : selectedForApply,
        selectedOverwriteFields,
        targetEntityId: targetEntityId || null,
        lyDoHieuChinh: lyDoHieuChinh.trim() || null,
      });
      onSaved?.();
    } catch (err) {
      showError("Không lưu được chỉnh sửa", formatFriendlyImportError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleGenerateNewCode = async () => {
    const nameForGen = String(formValues.tenVietTatKH || formValues.tenKhachHang || "").trim();
    if (!nameForGen) {
      showWarning("Thiếu thông tin", "Cần có Tên KH hoặc Tên viết tắt trước khi sinh mã mới.");
      return;
    }
    setGeneratingCode(true);
    try {
      const res = await callAPI({
        method: "post",
        endpoint: "/customer/generate-code-customer",
        data: { tenVietTatKH: nameForGen },
      });
      const nextCode = String(res?.maKhachHang || "").trim();
      if (nextCode) {
        setFormValues((prev) => ({ ...prev, maKhachHang: nextCode }));
        setTargetEntityId(null);
        setHanhDongDuKien("TAO_MOI");
        setSelectedForApply(true);
      }
    } catch (err) {
      showError("Không sinh được mã mới", formatFriendlyImportError(err));
    } finally {
      setGeneratingCode(false);
    }
  };

  const handleUseSuggestedCode = (suggestedCode) => {
    if (!suggestedCode) return;
    setFormValues((prev) => ({ ...prev, maKhachHang: suggestedCode }));
    setTargetEntityId(null);
    setHanhDongDuKien("TAO_MOI");
    setSelectedForApply(true);
  };

  const renderFieldInput = (field) => {
    const val = formValues[field.key] ?? "";
    const onChange = (nextVal) =>
      setFormValues((prev) => ({ ...prev, [field.key]: nextVal ?? "" }));

    if (field.key === "maKhachHang" && entityType === "KHACH_HANG" && !locked) {
      const suggested = snapshot?.suggestedNewCode || "";
      return (
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5">
            <Input
              value={val}
              onChange={(e) => onChange(e.target.value)}
            />
            <Button
              size="small"
              icon={<Sparkles size={12} />}
              loading={generatingCode}
              onClick={handleGenerateNewCode}
            >
              Tự sinh mã mới
            </Button>
          </div>
          {suggested && (
            <Button
              size="small"
              type="dashed"
              className="border-teal-500 text-[#009999]"
              onClick={() => handleUseSuggestedCode(suggested)}
            >
              Dùng mã {suggested}
            </Button>
          )}
        </div>
      );
    }

    if (field.inputType === "country") {
      return (
        <Select
          showSearch
          allowClear
          disabled={locked}
          className="w-full"
          placeholder="Chọn quốc gia"
          optionFilterProp="label"
          value={val || undefined}
          onChange={onChange}
          options={lookups.countries}
        />
      );
    }
    if (field.inputType === "partner") {
      return (
        <div className="flex items-center gap-1.5">
          <Select
            showSearch
            allowClear
            disabled={locked}
            className="w-full"
            placeholder="Chọn đối tác"
            optionFilterProp="label"
            value={val || undefined}
            onChange={onChange}
            options={lookups.partners}
          />
          {!locked && (
            <Button
              size="small"
              title="Thêm đối tác mới (mở tab mới)"
              icon={<ExternalLink size={13} />}
              onClick={() => window.open("/partneradd", "_blank", "noopener,noreferrer")}
            />
          )}
        </div>
      );
    }
    if (field.inputType === "industry") {
      return (
        <Select
          showSearch
          allowClear
          disabled={locked}
          className="w-full"
          placeholder="Chọn ngành nghề"
          optionFilterProp="label"
          value={val || undefined}
          onChange={onChange}
          options={lookups.industries}
        />
      );
    }
    if (field.inputType === "staff") {
      return (
        <Select
          showSearch
          allowClear
          disabled={locked}
          className="w-full"
          placeholder="Chọn nhân sự phụ trách"
          optionFilterProp="label"
          value={val || undefined}
          onChange={onChange}
          options={lookups.staffs}
        />
      );
    }
    if (field.inputType === "customerType") {
      return (
        <Select
          allowClear
          disabled={locked}
          className="w-full"
          placeholder="Chọn loại khách hàng"
          value={val || undefined}
          onChange={onChange}
          options={CUSTOMER_TYPE_OPTIONS}
        />
      );
    }
    if (field.inputType === "status") {
      return (
        <Select
          allowClear
          disabled={locked}
          className="w-full"
          placeholder="Chọn trạng thái"
          value={val || undefined}
          onChange={onChange}
          options={CUSTOMER_STATUS_OPTIONS}
        />
      );
    }
    if (field.multiline) {
      return (
        <Input.TextArea
          rows={2}
          disabled={locked}
          value={val}
          onChange={(e) => onChange(e.target.value)}
        />
      );
    }
    return (
      <Input
        disabled={locked}
        value={val}
        onChange={(e) => onChange(e.target.value)}
      />
    );
  };

  const hasPartnerWarning =
    entityType === "KHACH_HANG" &&
    /đối tác/i.test(`${item?.loiChiTiet || ""} ${item?.luuYTraSoat || ""}`);

  return (
    <Modal
      open={open}
      width={880}
      onCancel={onCancel}
      title={
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span>
            Dòng {item?.dongSo || "—"} — {meta.label}{" "}
            <b className="font-mono text-[#009999]">{item?.targetEntityCode || ""}</b>
          </span>
          {item && renderStatusTag(item.matchStatus, MATCH_STATUS_META)}
        </div>
      }
      footer={
        locked
          ? [
              <Button key="close" onClick={onCancel}>
                Đóng
              </Button>,
            ]
          : [
              <Button key="cancel" onClick={onCancel}>
                Hủy
              </Button>,
              <Button
                key="save"
                type="primary"
                style={{ backgroundColor: "#009999" }}
                loading={saving}
                onClick={handleSave}
              >
                Lưu &amp; Đối chiếu lại
              </Button>,
            ]
      }
    >
      {item && (
        <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1 text-xs">
          {(item.loiChiTiet || item.luuYTraSoat) && (
            <Alert
              type={item.loiChiTiet ? "error" : "warning"}
              showIcon
              message={item.loiChiTiet || item.luuYTraSoat}
              description={item.loiChiTiet && item.luuYTraSoat ? item.luuYTraSoat : undefined}
              action={
                hasPartnerWarning && !locked ? (
                  <Button
                    size="small"
                    icon={<ExternalLink size={12} />}
                    onClick={() => window.open("/partneradd", "_blank", "noopener,noreferrer")}
                  >
                    Thêm Đối tác
                  </Button>
                ) : undefined
              }
            />
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-slate-50 border rounded-lg p-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Hướng xử lý</label>
              <Select
                disabled={locked}
                className="w-full"
                value={hanhDongDuKien}
                onChange={(val) => {
                  setHanhDongDuKien(val);
                  if (val === "BO_QUA") setSelectedForApply(false);
                }}
                options={SYSTEM_ACTION_OPTIONS}
              />
            </div>
            <div className="flex items-end pb-1">
              <Checkbox
                disabled={locked || hanhDongDuKien === "BO_QUA"}
                checked={hanhDongDuKien !== "BO_QUA" && selectedForApply}
                onChange={(e) => setSelectedForApply(e.target.checked)}
              >
                Áp dụng dòng này
              </Checkbox>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Ghi chú chỉnh sửa</label>
              <Input
                disabled={locked}
                placeholder="Lý do sửa (nếu cần)"
                value={lyDoHieuChinh}
                onChange={(e) => setLyDoHieuChinh(e.target.value)}
              />
            </div>
          </div>

          {candidates.length > 0 && (
            <div className="border border-amber-200 bg-amber-50/60 rounded-lg p-3 space-y-2">
              <div className="font-semibold text-amber-800">
                Gợi ý bản ghi đang có trên hệ thống (chọn để ghép hoặc bỏ chọn):
              </div>
              <div className="flex flex-wrap gap-2">
                {candidates.map((c) => {
                  const code = c[meta.codeField] || c.maKhachHang || c.maDoiTac || "";
                  const name = c[meta.nameField] || c.tenKhachHang || c.tenDoiTac || "";
                  const isPicked = Number(targetEntityId) === Number(c.id);
                  return (
                    <Button
                      key={c.id}
                      size="small"
                      disabled={locked}
                      type={isPicked ? "primary" : "default"}
                      style={isPicked ? { backgroundColor: "#009999" } : undefined}
                      onClick={() => setTargetEntityId(isPicked ? null : c.id)}
                    >
                      {code} — {name}
                      {c.score ? ` (${c.score}%)` : ""}
                      {c.daXoa ? " [Đã xóa]" : ""}
                    </Button>
                  );
                })}
              </div>
            </div>
          )}

          {diffFields.length > 0 && (
            <div className="border rounded-lg overflow-hidden">
              <div className="bg-slate-100 px-3 py-2 font-semibold text-slate-700 flex items-center justify-between">
                <span>So sánh thay đổi ({diffFields.length} trường)</span>
                {hanhDongDuKien === "GHI_DE_CO_CHON_LOC" && (
                  <span className="text-[11px] font-normal text-amber-700">
                    Tích chọn các trường muốn ghi đè dữ liệu hiện tại
                  </span>
                )}
              </div>
              <table className="w-full text-xs border-collapse">
                <thead className="bg-slate-50 border-b text-slate-600">
                  <tr>
                    <th className="p-2 text-left w-[160px]">Trường</th>
                    <th className="p-2 text-left">Trên hệ thống</th>
                    <th className="p-2 text-left">Từ tệp</th>
                    <th className="p-2 text-center w-[95px]">Ghi đè</th>
                  </tr>
                </thead>
                <tbody>
                  {diffFields.map((df) => {
                    const isEmptyFill = df.kind === "FILL_EMPTY";
                    return (
                      <tr key={df.field} className="border-b">
                        <td className="p-2 font-medium text-slate-700">{df.label}</td>
                        <td className="p-2 text-slate-500 break-words">
                          {df.currentValue || <Tag color="default">Trống</Tag>}
                        </td>
                        <td className="p-2 text-emerald-700 break-words font-medium">
                          {df.incomingValue || "—"}
                        </td>
                        <td className="p-2 text-center">
                          {isEmptyFill ? (
                            <Tag color="blue" className="m-0">
                              Điền trống
                            </Tag>
                          ) : (
                            <Checkbox
                              disabled={locked || hanhDongDuKien !== "GHI_DE_CO_CHON_LOC"}
                              checked={selectedOverwriteFields.includes(df.field)}
                              onChange={(e) => toggleOverwriteField(df.field, e.target.checked)}
                            />
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <div>
            <div className="font-semibold text-slate-700 mb-2">Dữ liệu dòng tệp</div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {meta.fields.map((f) => (
                <div key={f.key} className={f.multiline ? "md:col-span-2" : ""}>
                  <label className="block font-medium text-slate-600 mb-1">
                    {f.label}
                    {f.required && <span className="text-red-500"> *</span>}
                    {f.autoGenHint && (
                      <span className="text-[10px] text-slate-400 font-normal ml-1">
                        (tự tạo nếu trống)
                      </span>
                    )}
                  </label>
                  {renderFieldInput(f)}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}

export default SystemImportRowModal;
