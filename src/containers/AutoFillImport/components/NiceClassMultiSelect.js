import React from "react";
import { Button, Select, Tag } from "antd";
import {
  NICE_CLASS_OPTIONS,
  formatNiceClassCode2Digits,
  formatNiceClassHorizontal,
} from "../niceClassHelper";

/**
 * Ô chọn nhiều nhóm hàng hóa/dịch vụ Nice (01–45) dạng tag hàng ngang có tìm kiếm.
 * Không đặt maxTagCount để hiển thị đầy đủ kể cả đơn có 20–30 nhóm.
 */
function NiceClassMultiSelect({
  value = [],
  onChange,
  disabled = false,
  invalidTokens = [],
  dirtyLegacyTokens = [],
  onQuickClean,
}) {
  const safeValue = Array.isArray(value) ? value.map((v) => String(v)) : [];
  const hasInvalid = Array.isArray(invalidTokens) && invalidTokens.length > 0;
  const hasDirtyLegacy = Array.isArray(dirtyLegacyTokens) && dirtyLegacyTokens.length > 0;

  const renderTag = (props) => {
    const { value: tagValue, closable, onClose } = props;
    const onPreventMouseDown = (event) => {
      event.preventDefault();
      event.stopPropagation();
    };
    return (
      <Tag
        color="cyan"
        onMouseDown={onPreventMouseDown}
        closable={closable && !disabled}
        onClose={onClose}
        style={{
          marginInlineEnd: 3,
          marginTop: 1,
          marginBottom: 1,
          paddingInline: 5,
          fontSize: 11,
          lineHeight: "18px",
          backgroundColor: "#e6f7f7",
          borderColor: "#87d0d0",
          color: "#006666",
          fontWeight: 600,
        }}
      >
        {formatNiceClassCode2Digits(tagValue)}
      </Tag>
    );
  };

  const handleSelectChange = (nextVals) => {
    if (typeof onChange !== "function") return;
    const sorted = Array.from(new Set((nextVals || []).map((v) => String(v)))).sort(
      (a, b) => (Number.parseInt(a, 10) || 0) - (Number.parseInt(b, 10) || 0)
    );
    onChange(sorted);
  };

  return (
    <div className="space-y-1 min-w-[230px] max-w-[340px]">
      <div className="flex items-center justify-between gap-2 text-[10px] text-slate-500">
        <span>Nhóm SP/DV</span>
        {safeValue.length > 1 && (
          <span className="font-semibold text-[#007a7a]">{safeValue.length} nhóm</span>
        )}
      </div>

      <Select
        mode="multiple"
        showSearch
        allowClear={!disabled}
        size="small"
        disabled={disabled}
        status={hasInvalid || hasDirtyLegacy ? "error" : undefined}
        value={safeValue}
        placeholder="Chọn nhóm 01–45..."
        optionFilterProp="searchText"
        options={NICE_CLASS_OPTIONS}
        tagRender={renderTag}
        popupMatchSelectWidth={false}
        listHeight={240}
        className="w-full"
        onChange={handleSelectChange}
      />

      {hasDirtyLegacy && (
        <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-rose-600 leading-snug">
          <span>
            Dữ liệu cũ chưa tách: <b>{dirtyLegacyTokens.join(", ")}</b> →{" "}
            <b>{formatNiceClassHorizontal(safeValue)}</b>
          </span>
          {!disabled && typeof onQuickClean === "function" && (
            <Button
              type="link"
              size="small"
              danger
              className="px-0 h-auto text-[10px] font-semibold underline"
              onClick={onQuickClean}
            >
              Chuẩn hóa
            </Button>
          )}
        </div>
      )}

      {hasInvalid && (
        <div className="text-[10px] text-rose-600 leading-snug">
          Mã lỗi cần bỏ/sửa: <b>{invalidTokens.join(", ")}</b>
        </div>
      )}
    </div>
  );
}

export default NiceClassMultiSelect;
