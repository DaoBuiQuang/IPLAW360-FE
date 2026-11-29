import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import dayjs from "dayjs";
import { Spin, Radio, DatePicker, Input, Collapse } from "antd";
import "dayjs/locale/vi";
import callAPI from "../../utils/api";
import { showSuccess, showError } from "../../components/commom/Notification";
import DocumentSection from "../../components/UpdateDocument/DocumentSection";

const SUGGESTED_GH_DOCS = [
  "Tờ khai duy trì, gia hạn hiệu lực VBBH (Mẫu 01)",
  "Bản gốc văn bằng bảo hộ",
  "Văn bản ủy quyền",
  "Bản dịch tiếng Việt văn bản ủy quyền",
  "Chứng từ nộp phí, lệ phí",
  "Tài liệu khác",
];

function Application_GH_NH_VNEdit() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [origStatus, setOrigStatus] = useState(0);
  const [gcnData, setGcnData] = useState(null);
  const [idGCN_NH, setIdGCN_NH] = useState(null);

  const [soDon, setSoDon] = useState("");
  const [ngayNopYCGiaHan, setNgayNopYCGiaHan] = useState(null);
  const [lanGiaHan, setLanGiaHan] = useState("");
  const [phamViGiaHan, setPhamViGiaHan] = useState("TOAN_BO");
  const [noiDungGiaHanMotPhan, setNoiDungGiaHanMotPhan] = useState("");
  const [ghiChu, setGhiChu] = useState("");

  const [trangThaiDuyet, setTrangThaiDuyet] = useState(0);
  const [ngayQuyetDinhGiaHan, setNgayQuyetDinhGiaHan] = useState(null);
  const [soQuyetDinh, setSoQuyetDinh] = useState("");
  const [ngayQuyetDinh, setNgayQuyetDinh] = useState(null);
  const [ngayDangBa, setNgayDangBa] = useState(null);
  const [ngayHetHanMoi, setNgayHetHanMoi] = useState(null);
  const [hanGiaHanMoi, setHanGiaHanMoi] = useState(null);
  const [ngayTuChoi, setNgayTuChoi] = useState(null);
  const [lyDoTuChoi, setLyDoTuChoi] = useState("");

  const [ngayKQThamDinh_DuKien, setNgayKQThamDinh_DuKien] = useState(null);
  const [ngayQuyetDinhGiaHan_DuKien, setNgayQuyetDinhGiaHan_DuKien] = useState(null);

  const [taiLieuList, setTaiLieuList] = useState([]);
  const [giayUyQuyenGoc, setGiayUyQuyenGoc] = useState(true);
  const [maUyQuyen, setMaUyQuyen] = useState(null);
  const [idGUQ, setIdGUQ] = useState(null);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        setLoading(true);
        const res = await callAPI({
          method: "post",
          endpoint: "/application_gh_nh_vn/detail",
          data: { id: Number(id), maDonGiaHan: id },
        });
        const detail = res?.data || res;
        if (!detail) throw new Error("Không có dữ liệu trả về");

        const st = Number(detail.trangThaiDuyet ?? (detail.ngayQuyetDinhGiaHan || detail.ngayDangBa ? 1 : 0));
        setOrigStatus(st);
        setTrangThaiDuyet(st);
        setGcnData(detail.gcn || null);
        setIdGCN_NH(detail.idGCN_NH || detail.gcn?.id || null);

        setSoDon(detail.soDon || "");
        setNgayNopYCGiaHan(detail.ngayNopYCGiaHan || null);
        setLanGiaHan(detail.lanGiaHan || "");
        setPhamViGiaHan(detail.phamViGiaHan || "TOAN_BO");
        setNoiDungGiaHanMotPhan(detail.noiDungGiaHanMotPhan || "");
        setGhiChu(detail.ghiChu || "");

        setNgayQuyetDinhGiaHan(detail.ngayQuyetDinhGiaHan || detail.ngayChapThuan || null);
        setSoQuyetDinh(detail.soQuyetDinh || "");
        setNgayQuyetDinh(detail.ngayQuyetDinh || null);
        setNgayDangBa(detail.ngayDangBa || null);
        setNgayHetHanMoi(detail.ngayHetHanMoi || null);
        setHanGiaHanMoi(detail.hanGiaHanMoi || null);
        setNgayTuChoi(detail.ngayTuChoi || detail.ngayQuyetDinhTuChoiGiaHan || null);
        setLyDoTuChoi(detail.lyDoTuChoi || "");

        setNgayKQThamDinh_DuKien(detail.ngayKQThamDinh_DuKien || null);
        setNgayQuyetDinhGiaHan_DuKien(detail.ngayQuyetDinhGiaHan_DuKien || null);

        setTaiLieuList(detail.taiLieus || detail.TaiLieuGH_NH_VN || []);
        setGiayUyQuyenGoc(detail.giayUyQuyenGoc ?? true);
        setMaUyQuyen(detail.maUyQuyen ?? null);
        setIdGUQ(detail.idGUQ ?? null);
      } catch (error) {
        console.error("Lỗi khi tải chi tiết đơn gia hạn:", error);
        showError("Thất bại", "Không thể tải thông tin đơn gia hạn!", error);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchDetail();
  }, [id]);

  const locked = origStatus === 1;

  const addSuggestedDoc = (tenTaiLieu) => {
    setTaiLieuList((prev) => [
      ...prev,
      { tenTaiLieu, trangThai: "Chưa nộp", linkTaiLieu: "" },
    ]);
  };

  const handleSubmit = async () => {
    if (!locked && phamViGiaHan === "MOT_PHAN" && !noiDungGiaHanMotPhan.trim()) {
      showError("Thiếu thông tin!", "Vui lòng nhập nhóm hoặc hàng hóa/dịch vụ gia hạn một phần.");
      return;
    }

    const st = Number(trangThaiDuyet);
    setSubmitting(true);
    try {
      const payload = {
        id: Number(id),
        idGCN_NH,
        soDon: st === 2 ? null : (soDon?.trim() || null),
        ngayNopYCGiaHan: ngayNopYCGiaHan || null,
        ghiChu: ghiChu?.trim() || null,
        taiLieus: taiLieuList,
        taiLieuList,
      };

      if (!locked) {
        Object.assign(payload, {
          lanGiaHan: lanGiaHan ? Number(lanGiaHan) : undefined,
          donGoc: true,
          phamViGiaHan,
          noiDungGiaHanMotPhan: phamViGiaHan === "MOT_PHAN" ? noiDungGiaHanMotPhan.trim() : null,
          ngayKQThamDinh_DuKien: ngayKQThamDinh_DuKien || null,
          ngayQuyetDinhGiaHan_DuKien: ngayQuyetDinhGiaHan_DuKien || null,
          giayUyQuyenGoc,
          maUyQuyen,
          idGUQ,
        });
      }

      if (st !== origStatus) {
        Object.assign(payload, {
          trangThaiDuyet: st,
          ngayChapThuan: st === 1 ? (ngayQuyetDinhGiaHan || dayjs().format("YYYY-MM-DD")) : null,
          ngayQuyetDinhGiaHan: st === 1 ? (ngayQuyetDinhGiaHan || null) : null,
          ngayDangBa: st === 1 ? (ngayDangBa || null) : null,
          ngayHetHanMoi: st === 1 ? (ngayHetHanMoi || null) : null,
          hanGiaHanMoi: st === 1 ? (hanGiaHanMoi || null) : null,
          ngayTuChoi: st === 2 ? (ngayTuChoi || dayjs().format("YYYY-MM-DD")) : null,
          lyDoTuChoi: st === 2 ? (lyDoTuChoi?.trim() || null) : null,
          soQuyetDinh: st === 0 ? null : (soQuyetDinh?.trim() || null),
          ngayQuyetDinh: st === 0 ? null : (ngayQuyetDinh || null),
        });
      } else if (locked) {
        payload.ngayQuyetDinhGiaHan = ngayQuyetDinhGiaHan || null;
        payload.ngayDangBa = ngayDangBa || null;
        payload.soQuyetDinh = soQuyetDinh?.trim() || null;
        payload.ngayQuyetDinh = ngayQuyetDinh || null;
        payload.ngayHetHanMoi = ngayHetHanMoi || null;
        payload.hanGiaHanMoi = hanGiaHanMoi || null;
      } else if (st === 2) {
        payload.soQuyetDinh = soQuyetDinh?.trim() || null;
        payload.ngayQuyetDinh = ngayQuyetDinh || null;
        payload.ngayTuChoi = ngayTuChoi || null;
        payload.lyDoTuChoi = lyDoTuChoi?.trim() || null;
      }

      await callAPI({
        method: "put",
        endpoint: "/application_gh_nh_vn/update",
        data: payload,
      });

      await showSuccess("Thành công!", "Cập nhật tờ khai gia hạn thành công!");
      navigate(`/application_gh_nh_vn_detail/${id}`);
    } catch (error) {
      console.error("Lỗi khi cập nhật đơn gia hạn:", error);
      showError("Thất bại!", "Đã xảy ra lỗi khi cập nhật đơn gia hạn.", error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-4 bg-gray-100 min-h-screen flex justify-center">
      <div className="bg-white p-6 md:p-8 rounded-xl shadow-md w-full max-w-5xl">
        <div className="flex justify-between items-center mb-4 border-b pb-3">
          <h2 className="text-2xl font-bold text-gray-800 uppercase">
            📝 Chỉnh sửa Tờ khai Gia hạn Giấy chứng nhận
          </h2>
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/2/21/Flag_of_Vietnam.svg"
            alt="Cờ Việt Nam"
            className="w-16 h-11 rounded shadow-sm object-cover"
          />
        </div>

        {gcnData && (
          <div className="text-left text-sm mb-4 p-3.5 bg-gray-50 rounded border flex flex-wrap gap-6">
            <div>
              Số bằng:{" "}
              <b
                className="text-indigo-600 cursor-pointer hover:underline"
                onClick={() => gcnData.id && navigate(`/gcn_nhdetail/${gcnData.id}`)}
              >
                {gcnData.soBang || "—"}
              </b>
            </div>
            <div>
              Mã hồ sơ: <b>{gcnData.maHoSo || "—"}</b>
            </div>
            <div>
              Chủ bằng: <b>{gcnData.tenKhachHang || gcnData.KhachHangCuoi?.tenKhachHang || "—"}</b>
            </div>
            <div>
              Nhãn hiệu: <b>{gcnData.tenNhanHieu || gcnData.NhanHieu?.tenNhanHieu || "—"}</b>
            </div>
          </div>
        )}

        {locked && (
          <div className="mb-4 p-3 rounded border border-emerald-300 bg-emerald-50 text-emerald-800 text-sm text-left">
            Tờ khai gia hạn đã được chấp thuận nên phần phạm vi & văn bằng cốt lõi đang được khóa để đảm bảo toàn vẹn thời hạn. Nếu cần sửa lại phạm vi, hãy chuyển trạng thái về “Chưa chấp thuận” trước.
          </div>
        )}

        <Spin spinning={loading} tip="Đang tải..." size="large">
          <div className="bg-white p-5 rounded-lg border border-gray-200 space-y-4 text-left">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-gray-700 text-sm font-medium mb-1">
                  Số đơn gia hạn
                </label>
                <Input
                  value={soDon}
                  onChange={(e) => setSoDon(e.target.value)}
                  placeholder="Nhập số đơn gia hạn"
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm font-medium mb-1">
                  Ngày nộp yêu cầu gia hạn
                </label>
                <DatePicker
                  value={ngayNopYCGiaHan ? dayjs(ngayNopYCGiaHan) : null}
                  onChange={(d) => setNgayNopYCGiaHan(d ? d.format("YYYY-MM-DD") : null)}
                  format="DD/MM/YYYY"
                  className="w-full"
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm font-medium mb-1">
                  Lần gia hạn
                </label>
                <Input
                  type="number"
                  min={1}
                  disabled={locked}
                  value={lanGiaHan}
                  onChange={(e) => setLanGiaHan(e.target.value)}
                />
              </div>
            </div>

            <div className="p-3.5 rounded-lg bg-gray-50 border space-y-2">
              <label className="block text-gray-700 text-sm font-medium">
                Phạm vi gia hạn danh mục hàng hóa, dịch vụ
              </label>
              <Radio.Group
                disabled={locked}
                value={phamViGiaHan}
                onChange={(e) => setPhamViGiaHan(e.target.value)}
                className="flex flex-wrap gap-4"
              >
                <Radio value="TOAN_BO">Gia hạn toàn bộ danh mục hàng hóa, dịch vụ</Radio>
                <Radio value="MOT_PHAN">Gia hạn một phần danh mục hàng hóa, dịch vụ</Radio>
              </Radio.Group>
              {phamViGiaHan === "MOT_PHAN" && (
                <Input.TextArea
                  rows={2}
                  disabled={locked}
                  value={noiDungGiaHanMotPhan}
                  onChange={(e) => setNoiDungGiaHanMotPhan(e.target.value)}
                  placeholder="Nêu nhóm hoặc hàng hóa, dịch vụ cụ thể..."
                />
              )}
            </div>

            {/* Trạng thái xét duyệt */}
            <div className="p-4 rounded-lg border border-blue-200 bg-blue-50/40 space-y-3">
              <label className="block font-semibold text-gray-800 text-sm">
                Trạng thái xét duyệt tờ khai gia hạn của Cục SHTT
              </label>
              <Radio.Group
                disabled={locked}
                value={Number(trangThaiDuyet)}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setTrangThaiDuyet(val);
                  if (val === 2) setSoDon("");
                }}
                className="flex flex-wrap gap-4"
              >
                <Radio value={0}>⏳ Chưa chấp thuận</Radio>
                <Radio value={1}>✅ Được chấp thuận</Radio>
                <Radio value={2}>❌ Từ chối cuối cùng</Radio>
              </Radio.Group>

              {Number(trangThaiDuyet) === 1 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                  <div>
                    <label className="block text-gray-700 text-sm mb-1">Ngày quyết định gia hạn</label>
                    <DatePicker
                      value={ngayQuyetDinhGiaHan ? dayjs(ngayQuyetDinhGiaHan) : null}
                      onChange={(d) => setNgayQuyetDinhGiaHan(d ? d.format("YYYY-MM-DD") : null)}
                      format="DD/MM/YYYY"
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 text-sm mb-1">Số quyết định</label>
                    <Input
                      value={soQuyetDinh}
                      onChange={(e) => setSoQuyetDinh(e.target.value)}
                      placeholder="Nhập số quyết định"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 text-sm mb-1">Ngày quyết định</label>
                    <DatePicker
                      value={ngayQuyetDinh ? dayjs(ngayQuyetDinh) : null}
                      onChange={(d) => setNgayQuyetDinh(d ? d.format("YYYY-MM-DD") : null)}
                      format="DD/MM/YYYY"
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 text-sm mb-1">Ngày đăng bạ</label>
                    <DatePicker
                      value={ngayDangBa ? dayjs(ngayDangBa) : null}
                      onChange={(d) => setNgayDangBa(d ? d.format("YYYY-MM-DD") : null)}
                      format="DD/MM/YYYY"
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 text-sm mb-1">Ngày hết hạn mới</label>
                    <DatePicker
                      value={ngayHetHanMoi ? dayjs(ngayHetHanMoi) : null}
                      onChange={(d) => setNgayHetHanMoi(d ? d.format("YYYY-MM-DD") : null)}
                      format="DD/MM/YYYY"
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 text-sm mb-1">Hạn gia hạn kế tiếp</label>
                    <DatePicker
                      value={hanGiaHanMoi ? dayjs(hanGiaHanMoi) : null}
                      onChange={(d) => setHanGiaHanMoi(d ? d.format("YYYY-MM-DD") : null)}
                      format="DD/MM/YYYY"
                      className="w-full"
                    />
                  </div>
                </div>
              )}

              {Number(trangThaiDuyet) === 2 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="block text-gray-700 text-sm mb-1">Số quyết định</label>
                    <Input
                      value={soQuyetDinh}
                      onChange={(e) => setSoQuyetDinh(e.target.value)}
                      placeholder="Nhập số quyết định"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 text-sm mb-1">Ngày quyết định</label>
                    <DatePicker
                      value={ngayQuyetDinh ? dayjs(ngayQuyetDinh) : null}
                      onChange={(d) => setNgayQuyetDinh(d ? d.format("YYYY-MM-DD") : null)}
                      format="DD/MM/YYYY"
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 text-sm mb-1">Ngày từ chối cuối cùng</label>
                    <DatePicker
                      value={ngayTuChoi ? dayjs(ngayTuChoi) : null}
                      onChange={(d) => setNgayTuChoi(d ? d.format("YYYY-MM-DD") : null)}
                      format="DD/MM/YYYY"
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 text-sm mb-1">Lý do từ chối cuối cùng</label>
                    <Input
                      value={lyDoTuChoi}
                      onChange={(e) => setLyDoTuChoi(e.target.value)}
                      placeholder="Nhập lý do từ chối"
                    />
                  </div>
                </div>
              )}
            </div>

            <Collapse
              ghost
              size="small"
              items={[
                {
                  key: "extra_dates",
                  label: (
                    <span className="text-xs font-medium text-blue-600">
                      + Ngày dự kiến theo dõi nội bộ (tùy chọn)
                    </span>
                  ),
                  children: (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 p-3 rounded border">
                      <div>
                        <label className="block text-xs text-gray-600 mb-1">
                          Ngày kết quả thẩm định dự kiến
                        </label>
                        <DatePicker
                          disabled={locked}
                          value={ngayKQThamDinh_DuKien ? dayjs(ngayKQThamDinh_DuKien) : null}
                          onChange={(d) =>
                            setNgayKQThamDinh_DuKien(d ? d.format("YYYY-MM-DD") : null)
                          }
                          format="DD/MM/YYYY"
                          className="w-full"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-600 mb-1">
                          Ngày quyết định gia hạn dự kiến
                        </label>
                        <DatePicker
                          disabled={locked}
                          value={ngayQuyetDinhGiaHan_DuKien ? dayjs(ngayQuyetDinhGiaHan_DuKien) : null}
                          onChange={(d) =>
                            setNgayQuyetDinhGiaHan_DuKien(d ? d.format("YYYY-MM-DD") : null)
                          }
                          format="DD/MM/YYYY"
                          className="w-full"
                        />
                      </div>
                    </div>
                  ),
                },
              ]}
            />

            <div>
              <label className="block text-gray-700 text-sm font-medium mb-1">Ghi chú</label>
              <Input.TextArea
                rows={3}
                value={ghiChu}
                onChange={(e) => setGhiChu(e.target.value)}
                placeholder="Nhập ghi chú..."
              />
            </div>
          </div>

          <div className="mt-6 p-5 rounded-lg border border-gray-200 bg-white">
            {!locked && (
              <div className="flex flex-wrap gap-1.5 mb-2">
                {SUGGESTED_GH_DOCS.map((doc) => (
                  <button
                    key={doc}
                    type="button"
                    onClick={() => addSuggestedDoc(doc)}
                    className="px-2.5 py-0.5 text-xs rounded-full border border-teal-300 bg-teal-50 text-teal-800 hover:bg-teal-100"
                  >
                    + {doc}
                  </button>
                ))}
              </div>
            )}
            <DocumentSection
              onTaiLieuChange={setTaiLieuList}
              initialTaiLieus={taiLieuList}
              giayUyQuyenGoc={giayUyQuyenGoc}
              setGiayUyQuyenGoc={setGiayUyQuyenGoc}
              maUyQuyen={maUyQuyen}
              setMaUyQuyen={setMaUyQuyen}
              idGUQ={idGUQ}
              setIdGUQ={setIdGUQ}
              idKhachHang={gcnData?.idKhachHang}
              isViewOnly={locked}
            />
          </div>
        </Spin>

        <div className="flex justify-center gap-4 mt-8">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="bg-gray-300 hover:bg-gray-400 px-5 py-2.5 rounded-lg text-sm font-medium"
          >
            Quay lại
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={handleSubmit}
            className="bg-[#009999] hover:bg-[#007a7a] text-white px-6 py-2.5 rounded-lg text-sm font-medium disabled:opacity-50"
          >
            {submitting ? "Đang lưu..." : "Lưu thay đổi"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Application_GH_NH_VNEdit;
