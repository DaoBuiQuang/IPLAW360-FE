import React, { useEffect, useMemo, useState } from "react";
import { Button, Checkbox, Input, Pagination, Select, Tag } from "antd";
import { Check, FileDown, Search, SkipForward, UserCheck } from "lucide-react";

const GROUP_STATE_TAG = {
  fuzzy_or_conflict: { label: "Gần giống / Trùng KH", color: "orange" },
  pending_new: { label: "Chờ duyệt tạo KH mới", color: "gold" },
  approved_new: { label: "Đã duyệt tạo KH mới", color: "cyan" },
  matched: { label: "Đã khớp KH sẵn có", color: "green" },
  skipped: { label: "Tạm bỏ qua", color: "default" },
};

function CustomerApprovalHub({
  groupsData,
  locked,
  busy,
  customerOptions,
  customerSearchLoading,
  onSearchCustomers,
  onSelectCustomerForGroup,
  onApproveNewGroups,
  onSkipGroups,
  onExportExcel,
}) {
  const { groups = [], counts = {} } = groupsData || {};
  const [subFilter, setSubFilter] = useState(
    (counts.needAction || 0) > 0 ? "need_action" : "all"
  );
  const [keyword, setKeyword] = useState("");
  const [selectedGroupKeys, setSelectedGroupKeys] = useState([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  useEffect(() => {
    setPage(1);
  }, [subFilter, keyword]);

  const filteredGroups = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    return groups.filter((g) => {
      if (subFilter === "need_action") {
        if (!["fuzzy_or_conflict", "pending_new"].includes(g.effectiveState)) return false;
      } else if (subFilter === "fuzzy_or_conflict") {
        if (g.effectiveState !== "fuzzy_or_conflict") return false;
      } else if (subFilter === "pending_new") {
        if (g.effectiveState !== "pending_new") return false;
      } else if (subFilter === "resolved") {
        if (!["matched", "approved_new"].includes(g.effectiveState)) return false;
      }

      if (!kw) return true;
      const haystack = [
        g.applicantName,
        g.address,
        ...(g.sampleSoDons || []),
        ...(g.candidateCustomers || []).map((c) => `${c.maKhachHang || ""} ${c.tenKhachHang || ""}`),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(kw);
    });
  }, [groups, subFilter, keyword]);

  const paginatedGroups = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredGroups.slice(start, start + pageSize);
  }, [filteredGroups, page, pageSize]);

  const selectableOnPage = useMemo(
    () => paginatedGroups.filter((g) => !locked && g.editableItemIds.length > 0),
    [paginatedGroups, locked]
  );

  const selectedGroups = useMemo(() => {
    const keySet = new Set(selectedGroupKeys);
    return groups.filter((g) => keySet.has(g.groupKey) && g.editableItemIds.length > 0);
  }, [groups, selectedGroupKeys]);

  const allPageSelected =
    selectableOnPage.length > 0 &&
    selectableOnPage.every((g) => selectedGroupKeys.includes(g.groupKey));
  const somePageSelected =
    !allPageSelected && selectableOnPage.some((g) => selectedGroupKeys.includes(g.groupKey));

  const toggleGroupKey = (groupKey, checked) => {
    setSelectedGroupKeys((prev) => {
      const next = new Set(prev);
      if (checked) next.add(groupKey);
      else next.delete(groupKey);
      return [...next];
    });
  };

  const toggleSelectPage = (checked) => {
    setSelectedGroupKeys((prev) => {
      const next = new Set(prev);
      selectableOnPage.forEach((g) => {
        if (checked) next.add(g.groupKey);
        else next.delete(g.groupKey);
      });
      return [...next];
    });
  };

  const getMergedCustomerOptions = (group) => {
    const map = new Map();
    const pushOpt = (c, prefix = "") => {
      if (!c || !c.id) return;
      if (!map.has(c.id)) {
        map.set(c.id, {
          value: c.id,
          label: `${prefix}${c.maKhachHang || "—"} — ${c.tenKhachHang || ""}${
            c.score ? ` (${c.score}%)` : ""
          }`,
        });
      }
    };
    (group.candidateCustomers || []).forEach((c) => pushOpt(c, "★ "));
    if (group.matchedCustomer) pushOpt(group.matchedCustomer);
    (customerOptions || []).forEach((opt) => {
      if (opt?.value && !map.has(opt.value)) {
        map.set(opt.value, opt);
      }
    });
    if (group.selectedCustomerId && !map.has(group.selectedCustomerId)) {
      map.set(group.selectedCustomerId, {
        value: group.selectedCustomerId,
        label: `Khách hàng #${group.selectedCustomerId}`,
      });
    }
    return [...map.values()];
  };

  const filterButtons = [
    { key: "need_action", label: `Cần xử lý (${counts.needAction || 0})` },
    {
      key: "fuzzy_or_conflict",
      label: `Gần giống / Trùng nhiều KH (${counts.fuzzyOrConflict || 0})`,
    },
    { key: "pending_new", label: `Chủ đơn mới (${counts.pendingNew || 0})` },
    { key: "resolved", label: `Đã khớp / Đã duyệt (${counts.resolved || 0})` },
    { key: "all", label: `Tất cả (${counts.all || 0})` },
  ];

  const handleBulkApprove = async () => {
    if (selectedGroups.length === 0) return;
    await onApproveNewGroups(selectedGroups);
    setSelectedGroupKeys([]);
  };

  const handleBulkSkip = async () => {
    if (selectedGroups.length === 0) return;
    await onSkipGroups(selectedGroups);
    setSelectedGroupKeys([]);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
        <div className="flex flex-wrap items-center gap-1.5">
          {filterButtons.map((fb) => (
            <Button
              key={fb.key}
              size="small"
              type={subFilter === fb.key ? "primary" : "default"}
              style={subFilter === fb.key ? { backgroundColor: "#009999" } : undefined}
              onClick={() => setSubFilter(fb.key)}
            >
              {fb.label}
            </Button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Input
            size="small"
            allowClear
            prefix={<Search size={13} className="text-slate-400" />}
            placeholder="Tìm tên chủ đơn, số đơn..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            style={{ width: 220 }}
          />
          {!locked && (
            <>
              <Button
                size="small"
                type="primary"
                style={{ backgroundColor: "#009999" }}
                icon={<UserCheck size={13} />}
                disabled={selectedGroups.length === 0 || busy}
                loading={busy}
                onClick={handleBulkApprove}
              >
                Duyệt tạo KH mới đã chọn ({selectedGroups.length})
              </Button>
              <Button
                size="small"
                icon={<SkipForward size={13} />}
                disabled={selectedGroups.length === 0 || busy}
                onClick={handleBulkSkip}
              >
                Bỏ qua đã chọn (nhập sau)
              </Button>
            </>
          )}
          <Button size="small" icon={<FileDown size={13} />} onClick={onExportExcel}>
            Xuất Excel rà soát
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto max-h-[540px] border rounded-lg">
        <table className="w-full text-xs border-collapse">
          <thead className="sticky top-0 bg-slate-100 z-10">
            <tr className="border-b text-slate-700">
              <th className="p-2 text-center w-10">
                <Checkbox
                  checked={allPageSelected}
                  indeterminate={somePageSelected}
                  disabled={locked || selectableOnPage.length === 0}
                  onChange={(e) => toggleSelectPage(e.target.checked)}
                />
              </th>
              <th className="p-2 text-left min-w-[230px]">Chủ đơn trong file</th>
              <th className="p-2 text-left min-w-[300px]">Gợi ý trên máy chủ</th>
              <th className="p-2 text-left min-w-[270px]">Quyết định</th>
            </tr>
          </thead>
          <tbody>
            {paginatedGroups.length === 0 ? (
              <tr>
                <td colSpan={4} className="p-8 text-center text-slate-400">
                  {groups.length === 0
                    ? "Không có chủ đơn mới nào cần duyệt trong lô này."
                    : "Không có chủ đơn phù hợp bộ lọc."}
                </td>
              </tr>
            ) : (
              paginatedGroups.map((group) => {
                const stateMeta = GROUP_STATE_TAG[group.effectiveState] || {
                  label: group.effectiveState,
                  color: "default",
                };
                const disabledRow = locked || busy || group.editableItemIds.length === 0;
                const isChecked = selectedGroupKeys.includes(group.groupKey);
                const topSuggestions = (group.candidateCustomers || []).slice(0, 3);

                return (
                  <tr key={group.groupKey} className="border-b align-top hover:bg-slate-50">
                    <td className="p-2 text-center">
                      <Checkbox
                        checked={isChecked}
                        disabled={disabledRow}
                        onChange={(e) => toggleGroupKey(group.groupKey, e.target.checked)}
                      />
                    </td>

                    <td className="p-2 space-y-1">
                      <div className="flex items-start gap-1.5 flex-wrap">
                        <span className="font-semibold text-slate-800 leading-snug">
                          {group.applicantName}
                        </span>
                        <Tag color="blue" className="m-0 text-[10px] leading-4">
                          {group.totalCount} đơn
                        </Tag>
                      </div>
                      {group.address && (
                        <div
                          className="text-[11px] text-slate-500 whitespace-normal break-words leading-snug"
                          title={group.address}
                        >
                          {group.address}
                        </div>
                      )}
                      {group.sampleSoDons.length > 0 && (
                        <div className="text-[10px] text-slate-400 font-mono">
                          Đơn mẫu: {group.sampleSoDons.join(", ")}
                          {group.totalCount > group.sampleSoDons.length
                            ? ` (+${group.totalCount - group.sampleSoDons.length})`
                            : ""}
                        </div>
                      )}
                    </td>

                    <td className="p-2 space-y-1.5">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <Tag color={stateMeta.color} className="m-0">
                          {stateMeta.label}
                        </Tag>
                        {group.proposedCustomer?.maKhachHang &&
                          ["pending_new", "approved_new", "fuzzy_or_conflict"].includes(
                            group.effectiveState
                          ) && (
                            <span className="text-[11px] text-slate-500">
                              Mã dự kiến:{" "}
                              <b className="font-mono text-slate-700">
                                {group.proposedCustomer.maKhachHang}
                              </b>
                            </span>
                          )}
                      </div>

                      {group.matchedCustomer && (
                        <div className="p-1.5 rounded bg-emerald-50 border border-emerald-200 text-[11px]">
                          <span className="font-mono font-semibold text-emerald-700">
                            {group.matchedCustomer.maKhachHang}
                          </span>{" "}
                          — {group.matchedCustomer.tenKhachHang}
                        </div>
                      )}

                      {topSuggestions.length > 0 && (
                        <div className="space-y-1">
                          {topSuggestions.map((cand) => (
                            <div
                              key={cand.id}
                              className="flex items-start justify-between gap-2 p-1.5 rounded border border-amber-200 bg-amber-50/60"
                            >
                              <div className="min-w-0 text-[11px] leading-snug">
                                <div className="flex items-center gap-1 flex-wrap">
                                  <span className="font-mono font-semibold text-slate-800">
                                    {cand.maKhachHang || "—"}
                                  </span>
                                  {cand.score ? (
                                    <Tag color={cand.score >= 85 ? "volcano" : "orange"} className="m-0 text-[10px] leading-4 px-1">
                                      {cand.score}%
                                    </Tag>
                                  ) : null}
                                  <span className="text-slate-700 whitespace-normal break-words">
                                    {cand.tenKhachHang}
                                  </span>
                                </div>
                                {cand.diaChi && (
                                  <div
                                    className="text-[10px] text-slate-500 whitespace-normal break-words leading-snug"
                                    title={cand.diaChi}
                                  >
                                    {cand.diaChi}
                                  </div>
                                )}
                              </div>
                              {!locked && (
                                <Button
                                  size="small"
                                  type={group.selectedCustomerId === cand.id ? "primary" : "default"}
                                  style={
                                    group.selectedCustomerId === cand.id
                                      ? { backgroundColor: "#009999" }
                                      : undefined
                                  }
                                  icon={<Check size={12} />}
                                  disabled={disabledRow}
                                  onClick={() => onSelectCustomerForGroup(group, cand.id)}
                                >
                                  Chọn
                                </Button>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </td>

                    <td className="p-2 space-y-2">
                      <Select
                        size="small"
                        className="w-full"
                        allowClear={false}
                        showSearch
                        filterOption={false}
                        loading={customerSearchLoading}
                        disabled={disabledRow}
                        value={group.selectedCustomerId || undefined}
                        placeholder="Tìm KH khác trên hệ thống..."
                        popupMatchSelectWidth={false}
                        dropdownStyle={{ maxWidth: 460 }}
                        optionRender={(option) => (
                          <div className="whitespace-normal break-words leading-snug py-0.5">
                            {option.label}
                          </div>
                        )}
                        options={getMergedCustomerOptions(group)}
                        onSearch={onSearchCustomers}
                        onChange={(val) => {
                          if (val) onSelectCustomerForGroup(group, val);
                        }}
                      />
                      {!locked && (
                        <div className="flex flex-wrap gap-1.5">
                          <Button
                            size="small"
                            disabled={disabledRow || group.effectiveState === "approved_new"}
                            onClick={() => onApproveNewGroups([group])}
                          >
                            Duyệt tạo mới
                          </Button>
                          <Button
                            size="small"
                            disabled={disabledRow || group.effectiveState === "skipped"}
                            onClick={() => onSkipGroups([group])}
                          >
                            Bỏ qua
                          </Button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {filteredGroups.length > pageSize && (
        <div className="flex justify-end pt-1">
          <Pagination
            size="small"
            current={page}
            pageSize={pageSize}
            total={filteredGroups.length}
            showSizeChanger
            pageSizeOptions={[20, 50, 100]}
            showTotal={(total, range) => `${range[0]}–${range[1]} / ${total} chủ đơn`}
            onChange={(p, ps) => {
              setPage(p);
              setPageSize(ps);
            }}
          />
        </div>
      )}
    </div>
  );
}

export default CustomerApprovalHub;
