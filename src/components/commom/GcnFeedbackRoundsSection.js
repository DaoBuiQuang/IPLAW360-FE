import React, { useState } from "react";
import dayjs from "dayjs";
import { Modal, DatePicker, Input } from "antd";
import callAPI from "../../utils/api";
import { showSuccess, showError, showWarning } from "./Notification";
import { isTraineeRestrictedHere, openTraineeRequestModal } from "../../utils/traineeRequestHelper";

export const fmtDate = (d) => (d ? dayjs(d).format("DD/MM/YYYY") : "—");

export const DeadlineBadge = ({ date }) => {
  if (!date) return null;
  const diff = dayjs(date).startOf("day").diff(dayjs().startOf("day"), "day");
  let cls = "bg-emerald-100 text-emerald-800 border-emerald-300";
  let text = `Còn ${diff} ngày`;
  if (diff < 0) {
    cls = "bg-red-100 text-red-700 border-red-300";
    text = `Quá hạn ${Math.abs(diff)} ngày`;
  } else if (diff === 0) {
    cls = "bg-orange-100 text-orange-800 border-orange-300";
    text = "Hạn là hôm nay";
  } else if (diff <= 7) {
    cls = "bg-orange-100 text-orange-800 border-orange-300";
  }
  return (
    <span className={`ml-2 px-2 py-0.5 text-xs font-semibold rounded-full border ${cls}`}>
      {text}
    </span>
  );
};

export const renderDeadlineCell = (hanTraLoi, st) => {
  if (!hanTraLoi || Number(st) !== 0) return <span className="text-gray-400">—</span>;
  const diff = dayjs(hanTraLoi).startOf("day").diff(dayjs().startOf("day"), "day");
  let cls = "text-emerald-600";
  let label = `Còn ${diff} ngày`;
  if (diff < 0) {
    cls = "text-red-600";
    label = `Quá hạn ${Math.abs(diff)} ngày`;
  } else if (diff === 0) {
    cls = "text-orange-600";
    label = "Hạn là hôm nay";
  } else if (diff <= 7) {
    cls = "text-orange-500";
  }
  return (
    <div className="flex flex-col items-center">
      <span className="text-xs text-gray-700">{dayjs(hanTraLoi).format("DD/MM/YYYY")}</span>
      <span className={`text-xs font-semibold ${cls}`}>{label}</span>
    </div>
  );
};

const readFileAsDataUrl = (file, cb) => {
  if (!file) return;
  const reader = new FileReader();
  reader.onloadend = () => cb(reader.result);
  reader.readAsDataURL(file);
};

const downloadFile = (url, name) => {
  if (!url) return;
  const link = document.createElement("a");
  link.href = url;
  link.download = name || "tai_lieu";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

const emptyRound = {
  id: null,
  soThongBao: "",
  ngayNhanThongBao: dayjs().format("YYYY-MM-DD"),
  hanTraLoi: null,
  noiDungThongBao: "",
  tenFileThongBao: "",
  linkFileThongBao: "",
  ngayTraLoi: null,
  noiDungTraLoi: "",
  tenFileTraLoi: "",
  linkFileTraLoi: "",
};

/**
 * Mục Quá trình thẩm định & Phản hồi với Cục SHTT dùng chung cho các tờ khai Văn bằng
 */
function GcnFeedbackRoundsSection({
  rounds = [],
  recordId,
  idFieldName,
  saveEndpoint,
  deleteEndpoint,
  trangThaiDuyet = 0,
  tuDongTuChoi = false,
  editPath = "",
  traineeModuleName = "GCN_PHAN_HOI",
  onChanged,
  onNavigateEdit,
}) {
  const st = Number(trangThaiDuyet ?? 0);
  const [roundOpen, setRoundOpen] = useState(false);
  const [round, setRound] = useState(emptyRound);
  const [reopenIfAutoRejected, setReopenIfAutoRejected] = useState(false);
  const [saving, setSaving] = useState(false);

  const openNewRound = () => {
    setRound({ ...emptyRound, ngayNhanThongBao: dayjs().format("YYYY-MM-DD") });
    setReopenIfAutoRejected(Boolean(st === 2 && tuDongTuChoi));
    setRoundOpen(true);
  };

  const openEditRound = (r) => {
    setRound({
      id: r.id,
      soThongBao: r.soThongBao || "",
      ngayNhanThongBao: r.ngayNhanThongBao || r.ngayThongBao || dayjs().format("YYYY-MM-DD"),
      hanTraLoi: r.hanTraLoi || null,
      noiDungThongBao: r.noiDungThongBao || "",
      tenFileThongBao: r.tenFileThongBao || "",
      linkFileThongBao: r.linkFileThongBao || "",
      ngayTraLoi: r.ngayTraLoi || null,
      noiDungTraLoi: r.noiDungTraLoi || "",
      tenFileTraLoi: r.tenFileTraLoi || "",
      linkFileTraLoi: r.linkFileTraLoi || "",
    });
    setReopenIfAutoRejected(Boolean(st === 2 && tuDongTuChoi));
    setRoundOpen(true);
  };

  const handleSaveRound = async () => {
    if (!round.ngayNhanThongBao || !round.hanTraLoi) {
      showWarning("Thiếu thông tin", "Vui lòng nhập Ngày nhận thông báo và Hạn trả lời Cục.");
      return;
    }
    setSaving(true);
    try {
      await callAPI({
        method: "post",
        endpoint: saveEndpoint,
        data: {
          ...round,
          [idFieldName]: Number(recordId),
          ...(reopenIfAutoRejected ? { reopenIfAutoRejected: true } : {}),
        },
      });
      await showSuccess("Thành công", "Đã lưu thông tin phản hồi với Cục SHTT.");
      setRoundOpen(false);
      onChanged?.();
    } catch (e) {
      showError("Thất bại", "Không thể lưu vòng phản hồi.", e);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteRound = (roundId) => {
    if (isTraineeRestrictedHere()) {
      openTraineeRequestModal({
        actionType: "DELETE",
        moduleName: traineeModuleName,
        targetId: String(roundId),
        targetLabel: `Vòng thông báo #${roundId}`,
        requestPayload: {
          endpoint: deleteEndpoint,
          method: "post",
          body: { id: roundId },
        },
      });
      return;
    }
    Modal.confirm({
      title: "Xác nhận xóa vòng thông báo?",
      content: "Hạn trả lời hiện hành của tờ khai sẽ được tự động cập nhật lại.",
      okText: "Xóa",
      cancelText: "Hủy",
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          await callAPI({
            method: "post",
            endpoint: deleteEndpoint,
            data: { id: roundId },
          });
          await showSuccess("Thành công", "Đã xóa vòng thông báo.");
          onChanged?.();
        } catch (e) {
          showError("Thất bại", "Không thể xóa vòng thông báo.", e);
        }
      },
    });
  };

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#009999] pb-1.5 mb-3">
        <h3 className="text-base font-semibold text-[#009999] uppercase text-left m-0">
          Quá trình thẩm định & Phản hồi với Cục SHTT
        </h3>
        {st !== 1 && (
          <button
            type="button"
            onClick={openNewRound}
            className="px-3 py-1.5 text-xs font-semibold bg-[#009999] hover:bg-[#007a7a] text-white rounded-md shadow-sm"
          >
            + Ghi nhận thông báo từ Cục
          </button>
        )}
      </div>

      {rounds.length === 0 ? (
        <div className="p-4 rounded-lg border border-dashed border-gray-300 text-sm italic text-gray-500 text-left">
          Chưa có thông báo nào từ Cục SHTT.
        </div>
      ) : (
        <div className="space-y-3">
          {rounds.map((r, idx) => {
            const answered = Boolean(r.ngayTraLoi);
            return (
              <div
                key={r.id || idx}
                className={`border rounded-lg p-4 text-sm text-left ${
                  answered ? "bg-gray-50 border-gray-200" : "bg-orange-50/40 border-orange-300"
                }`}
              >
                <div className="flex flex-wrap justify-between items-center gap-2 pb-2 border-b">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-800">
                      Lần thông báo #{r.lanThongBao || idx + 1}
                      {r.soThongBao ? ` — Số TB: ${r.soThongBao}` : ""}
                    </span>
                    {answered ? (
                      <span className="px-2 py-0.5 text-xs rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                        ✓ Đã trả lời Cục
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 text-xs rounded-full bg-orange-100 text-orange-800 border border-orange-300">
                        ⏳ Chờ công ty trả lời
                      </span>
                    )}
                  </div>
                  {st !== 1 && (
                    <div className="flex items-center gap-3 text-xs font-medium">
                      <button
                        type="button"
                        className="text-blue-600 hover:underline"
                        onClick={() => openEditRound(r)}
                      >
                        {answered ? "✏️ Sửa" : "↩️ Ghi nhận đã trả lời / Sửa"}
                      </button>
                      <button
                        type="button"
                        className="text-red-600 hover:underline"
                        onClick={() => handleDeleteRound(r.id)}
                      >
                        🗑️ Xóa
                      </button>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2 mt-2.5">
                  <div>
                    <span className="text-gray-600">Ngày nhận thông báo:</span>{" "}
                    <b>{fmtDate(r.ngayNhanThongBao || r.ngayThongBao)}</b>
                  </div>
                  <div>
                    <span className="text-gray-600">Hạn trả lời Cục:</span>{" "}
                    <b>{fmtDate(r.hanTraLoi)}</b>
                    {!answered && st === 0 && <DeadlineBadge date={r.hanTraLoi} />}
                  </div>
                  <div className="md:col-span-2 whitespace-pre-line">
                    <span className="text-gray-600">Nội dung thông báo:</span>{" "}
                    {r.noiDungThongBao || "—"}
                  </div>
                  {r.linkFileThongBao && (
                    <div className="md:col-span-2">
                      <button
                        type="button"
                        className="text-blue-600 underline text-xs"
                        onClick={() => downloadFile(r.linkFileThongBao, r.tenFileThongBao)}
                      >
                        📎 Tải thông báo Cục: {r.tenFileThongBao || "thong_bao_cuc"}
                      </button>
                    </div>
                  )}

                  <div className="md:col-span-2 border-t pt-2 mt-1">
                    {answered ? (
                      <div className="space-y-1">
                        <div>
                          <span className="text-gray-600">Ngày công ty trả lời Cục:</span>{" "}
                          <b className="text-emerald-700">{fmtDate(r.ngayTraLoi)}</b>
                        </div>
                        <div className="whitespace-pre-line">
                          <span className="text-gray-600">Nội dung trả lời:</span>{" "}
                          {r.noiDungTraLoi || "—"}
                        </div>
                        {r.linkFileTraLoi && (
                          <button
                            type="button"
                            className="text-blue-600 underline text-xs"
                            onClick={() => downloadFile(r.linkFileTraLoi, r.tenFileTraLoi)}
                          >
                            📎 Tải công văn trả lời: {r.tenFileTraLoi || "cong_van_tra_loi"}
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-orange-700 font-medium text-xs">
                          Chưa ghi nhận ngày công ty trả lời Cục.
                        </span>
                        {st !== 1 && (editPath || onNavigateEdit) && (
                          <button
                            type="button"
                            onClick={() => onNavigateEdit?.(editPath)}
                            className="text-xs text-purple-700 underline hover:text-purple-900"
                          >
                            📝 Sửa nội dung tờ khai để nộp trả lời
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        title={round.id ? "✏️ Cập nhật vòng thông báo / trả lời Cục SHTT" : "📩 Ghi nhận thông báo mới từ Cục SHTT"}
        open={roundOpen}
        onOk={handleSaveRound}
        onCancel={() => setRoundOpen(false)}
        confirmLoading={saving}
        okText="Lưu vòng phản hồi"
        cancelText="Hủy"
        width={680}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Số thông báo</label>
              <Input
                value={round.soThongBao}
                onChange={(e) => setRound((p) => ({ ...p, soThongBao: e.target.value }))}
                placeholder="VD: TB-12345"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Ngày nhận thông báo <span className="text-red-500">*</span>
              </label>
              <DatePicker
                className="w-full"
                format="DD/MM/YYYY"
                value={round.ngayNhanThongBao ? dayjs(round.ngayNhanThongBao) : null}
                onChange={(d) =>
                  setRound((p) => ({ ...p, ngayNhanThongBao: d ? d.format("YYYY-MM-DD") : null }))
                }
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Hạn trả lời Cục <span className="text-red-500">*</span>
              </label>
              <DatePicker
                className="w-full"
                format="DD/MM/YYYY"
                value={round.hanTraLoi ? dayjs(round.hanTraLoi) : null}
                onChange={(d) =>
                  setRound((p) => ({ ...p, hanTraLoi: d ? d.format("YYYY-MM-DD") : null }))
                }
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Nội dung thông báo</label>
            <Input.TextArea
              rows={2}
              value={round.noiDungThongBao}
              onChange={(e) => setRound((p) => ({ ...p, noiDungThongBao: e.target.value }))}
              placeholder="Tóm tắt yêu cầu / thiếu sót từ thông báo Cục"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Tệp thông báo Cục</label>
            <input
              type="file"
              className="text-xs"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) {
                  readFileAsDataUrl(f, (dataUrl) =>
                    setRound((p) => ({ ...p, tenFileThongBao: f.name, linkFileThongBao: dataUrl }))
                  );
                }
              }}
            />
            {round.tenFileThongBao && (
              <span className="ml-2 text-xs text-emerald-700">✓ {round.tenFileThongBao}</span>
            )}
          </div>

          <div className="border-t pt-3 space-y-3">
            <div className="text-xs font-semibold text-gray-700 uppercase">
              Thông tin công ty trả lời Cục (điền khi đã nộp công văn trả lời)
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Ngày trả lời Cục</label>
                <DatePicker
                  className="w-full"
                  format="DD/MM/YYYY"
                  value={round.ngayTraLoi ? dayjs(round.ngayTraLoi) : null}
                  onChange={(d) =>
                    setRound((p) => ({ ...p, ngayTraLoi: d ? d.format("YYYY-MM-DD") : null }))
                  }
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Tệp công văn trả lời</label>
                <input
                  type="file"
                  className="text-xs"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      readFileAsDataUrl(f, (dataUrl) =>
                        setRound((p) => ({ ...p, tenFileTraLoi: f.name, linkFileTraLoi: dataUrl }))
                      );
                    }
                  }}
                />
                {round.tenFileTraLoi && (
                  <span className="block text-xs text-emerald-700 mt-0.5">✓ {round.tenFileTraLoi}</span>
                )}
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Nội dung trả lời</label>
              <Input.TextArea
                rows={2}
                value={round.noiDungTraLoi}
                onChange={(e) => setRound((p) => ({ ...p, noiDungTraLoi: e.target.value }))}
                placeholder="Tóm tắt nội dung đã giải trình / bổ sung với Cục"
              />
            </div>
          </div>

          {st === 2 && tuDongTuChoi && (
            <label className="flex items-center gap-2 p-2.5 rounded bg-amber-50 border border-amber-200 text-xs text-amber-900 cursor-pointer">
              <input
                type="checkbox"
                checked={reopenIfAutoRejected}
                onChange={(e) => setReopenIfAutoRejected(e.target.checked)}
              />
              <span>Mở lại trạng thái “Chưa chấp thuận” cho tờ khai đang bị tự động từ chối quá hạn</span>
            </label>
          )}
        </div>
      </Modal>
    </div>
  );
}

export default GcnFeedbackRoundsSection;
