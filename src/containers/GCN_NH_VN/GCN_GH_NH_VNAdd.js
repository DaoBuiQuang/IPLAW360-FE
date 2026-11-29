import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import dayjs from "dayjs";
import { Spin, message, Radio, DatePicker, Input, Collapse } from "antd";
import "dayjs/locale/vi";
import callAPI from "../../utils/api.js";
import { showSuccess, showError } from "../../components/commom/Notification.js";
import DocumentSection from "../../components/UpdateDocument/DocumentSection.js";

const SUGGESTED_GH_DOCS = [
  "Tờ khai duy trì, gia hạn hiệu lực VBBH (Mẫu 01)",
  "Bản gốc văn bằng bảo hộ",
  "Văn bản ủy quyền",
  "Bản dịch tiếng Việt văn bản ủy quyền",
  "Chứng từ nộp phí, lệ phí",
  "Tài liệu khác",
];

function GCN_GH_NH_VNAdd() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [gcnDetail, setGcnDetail] = useState(null);

  // Thông tin tờ khai Gia hạn GCN (tinh gọn theo Mẫu 01)
  const [soDon, setSoDon] = useState("");
  const [ngayNopYCGiaHan, setNgayNopYCGiaHan] = useState(dayjs().format("YYYY-MM-DD"));
  const [lanGiaHan, setLanGiaHan] = useState("");
  const [phamViGiaHan, setPhamViGiaHan] = useState("TOAN_BO");
  const [noiDungGiaHanMotPhan, setNoiDungGiaHanMotPhan] = useState("");
  const [ghiChu, setGhiChu] = useState("");

  // Trạng thái xét duyệt của Cục SHTT
  const [trangThaiDuyet, setTrangThaiDuyet] = useState(0);
  const [ngayQuyetDinhGiaHan, setNgayQuyetDinhGiaHan] = useState(null);
  const [soQuyetDinh, setSoQuyetDinh] = useState("");
  const [ngayQuyetDinh, setNgayQuyetDinh] = useState(null);
  const [ngayDangBa, setNgayDangBa] = useState(null);
  const [ngayHetHanMoi, setNgayHetHanMoi] = useState(null);
  const [hanGiaHanMoi, setHanGiaHanMoi] = useState(null);
  const [ngayTuChoi, setNgayTuChoi] = useState(null);
  const [lyDoTuChoi, setLyDoTuChoi] = useState("");

  // Thông tin bổ sung (tùy chọn)
  const [ngayKQThamDinh_DuKien, setNgayKQThamDinh_DuKien] = useState(null);
  const [ngayQuyetDinhGiaHan_DuKien, setNgayQuyetDinhGiaHan_DuKien] = useState(null);

  // GUQ & Tài liệu
  const [taiLieuList, setTaiLieuList] = useState([]);
  const [giayUyQuyenGoc, setGiayUyQuyenGoc] = useState(true);
  const [maUyQuyen, setMaUyQuyen] = useState(null);
  const [idGUQ, setIdGUQ] = useState(null);

  useEffect(() => {
    if (id) {
      fetchGcnDetail();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchGcnDetail = async () => {
    setLoading(true);
    try {
      const res = await callAPI({
        method: "post",
        endpoint: "/gcn_nh/detail",
        data: { id },
      });
      if (res) {
        setGcnDetail(res);
        if (res.idGUQ) setIdGUQ(res.idGUQ);
        if (res.ngayHetHanBang && dayjs(res.ngayHetHanBang).isValid()) {
          const nextExp = dayjs(res.ngayHetHanBang).add(10, "year");
          setNgayHetHanMoi(nextExp.format("YYYY-MM-DD"));
          setHanGiaHanMoi(nextExp.subtract(6, "month").format("YYYY-MM-DD"));
        }
      }
    } catch (error) {
      console.error("Lỗi khi tải chi tiết GCN:", error);
      message.error("Không thể tải thông tin Giấy chứng nhận.");
    } finally {
      setLoading(false);
    }
  };

  const addSuggestedDoc = (tenTaiLieu) => {
    setTaiLieuList((prev) => [
      ...prev,
      { tenTaiLieu, trangThai: "Chưa nộp", linkTaiLieu: "" },
    ]);
  };

  const handleSubmit = async () => {
    if (phamViGiaHan === "MOT_PHAN" && !noiDungGiaHanMotPhan.trim()) {
      message.error("Vui lòng nhập nhóm hoặc hàng hóa/dịch vụ gia hạn một phần.");
      return;
    }

    const st = Number(trangThaiDuyet);
    const cleanSoDon = st === 2 ? null : (soDon?.trim() || null);

    setSubmitting(true);
    try {
      const payload = {
        idGCN_NH: Number(id),
        maHoSo: gcnDetail?.maHoSo || "",
        soDon: cleanSoDon,
        ngayNopYCGiaHan: ngayNopYCGiaHan || null,
        lanGiaHan: lanGiaHan ? Number(lanGiaHan) : undefined,
        donGoc: true,
        phamViGiaHan,
        noiDungGiaHanMotPhan: phamViGiaHan === "MOT_PHAN" ? noiDungGiaHanMotPhan.trim() : null,
        trangThaiDuyet: st,
        ngayChapThuan: st === 1 ? (ngayQuyetDinhGiaHan || dayjs().format("YYYY-MM-DD")) : null,
        ngayQuyetDinhGiaHan: st === 1 ? (ngayQuyetDinhGiaHan || null) : null,
        soQuyetDinh: st === 0 ? null : (soQuyetDinh?.trim() || null),
        ngayQuyetDinh: st === 0 ? null : (ngayQuyetDinh || null),
        ngayDangBa: st === 1 ? (ngayDangBa || null) : null,
        ngayHetHanMoi: st === 1 ? (ngayHetHanMoi || null) : null,
        hanGiaHanMoi: st === 1 ? (hanGiaHanMoi || null) : null,
        ngayTuChoi: st === 2 ? (ngayTuChoi || dayjs().format("YYYY-MM-DD")) : null,
        lyDoTuChoi: st === 2 ? (lyDoTuChoi?.trim() || null) : null,
        ngayKQThamDinh_DuKien: ngayKQThamDinh_DuKien || null,
        ngayQuyetDinhGiaHan_DuKien: ngayQuyetDinhGiaHan_DuKien || null,
        giayUyQuyenGoc,
        maUyQuyen,
        idGUQ,
        ghiChu: ghiChu?.trim() || null,
        taiLieus: taiLieuList,
        taiLieuList,
      };

      await callAPI({
        method: "post",
        endpoint: "/application_gh_nh_vn/add",
        data: payload,
      });

      await showSuccess("Thành công!", "Thêm đơn gia hạn giấy chứng nhận thành công!");
      navigate("/application_gh_nh_vn_list");
    } catch (error) {
      console.error("Lỗi khi thêm đơn gia hạn:", error);
      showError("Thất bại!", "Đã xảy ra lỗi khi thêm đơn gia hạn.", error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-4 bg-gray-100 flex justify-center min-h-screen">
      <div className="bg-white p-6 md:p-8 rounded-xl shadow-md w-full max-w-5xl">
        <div className="flex justify-between items-center mb-4 border-b pb-3">
          <h2 className="text-2xl font-bold text-gray-800 uppercase">
            📌 Thêm mới Đơn gia hạn Giấy chứng nhận
          </h2>
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/2/21/Flag_of_Vietnam.svg"
            alt="Cờ Việt Nam"
            className="w-16 h-11 rounded shadow-sm object-cover"
          />
        </div>

        <Spin spinning={loading}>
          {/* Tóm tắt GCN gốc */}
          <div className="bg-gray-50 p-5 rounded-lg border border-gray-200 mb-6 text-left">
            <h3 className="text-base font-semibold text-[#009999] uppercase mb-3 border-b pb-1.5">
              Thông tin Văn bằng bảo hộ yêu cầu gia hạn
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2 text-sm">
              <div>
                <span className="text-gray-500 font-medium">Số bằng: </span>
                <span className="font-semibold text-gray-900">{gcnDetail?.soBang || "—"}</span>
              </div>
              <div>
                <span className="text-gray-500 font-medium">Số đơn gốc: </span>
                <span className="font-semibold text-gray-900">{gcnDetail?.soDon || "—"}</span>
              </div>
              <div>
                <span className="text-gray-500 font-medium">Mã hồ sơ: </span>
                <span className="font-semibold text-gray-900">{gcnDetail?.maHoSo || "—"}</span>
              </div>
              <div>
                <span className="text-gray-500 font-medium">Chủ bằng: </span>
                <span className="font-semibold text-gray-900">{gcnDetail?.tenKhachHang || "—"}</span>
              </div>
              <div>
                <span className="text-gray-500 font-medium">Đại diện SHCN: </span>
                <span className="font-semibold text-gray-900">{gcnDetail?.tenDoiTac || "—"}</span>
              </div>
              <div>
                <span className="text-gray-500 font-medium">Tên nhãn hiệu: </span>
                <span className="font-semibold text-gray-900">{gcnDetail?.tenNhanHieu || "—"}</span>
              </div>
              <div>
                <span className="text-gray-500 font-medium">Nhóm SPDV: </span>
                <span className="font-semibold text-gray-900">{gcnDetail?.dsNhomSPDV || "—"}</span>
              </div>
              <div>
                <span className="text-gray-500 font-medium">Ngày cấp bằng: </span>
                <span className="font-semibold text-gray-900">
                  {gcnDetail?.ngayCapBang ? dayjs(gcnDetail.ngayCapBang).format("DD/MM/YYYY") : "—"}
                </span>
              </div>
              <div>
                <span className="text-gray-500 font-medium">Ngày hết hạn hiện tại: </span>
                <span className="font-semibold text-red-700">
                  {gcnDetail?.ngayHetHanBang ? dayjs(gcnDetail.ngayHetHanBang).format("DD/MM/YYYY") : "—"}
                </span>
              </div>
              <div>
                <span className="text-gray-500 font-medium">Hạn nộp gia hạn: </span>
                <span className="font-semibold text-amber-700">
                  {gcnDetail?.hanGiaHan ? dayjs(gcnDetail.hanGiaHan).format("DD/MM/YYYY") : "—"}
                </span>
              </div>
            </div>
          </div>

          {/* Form thông tin Đơn gia hạn (Mẫu 01 tinh gọn) */}
          <div className="bg-white p-5 rounded-lg border border-gray-200 space-y-4 text-left">
            <h3 className="text-base font-semibold text-[#009999] uppercase border-b pb-1.5">
              Nội dung Tờ khai Gia hạn Văn bằng
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-gray-700 text-sm font-medium mb-1">
                  Số đơn gia hạn
                </label>
                <Input
                  value={soDon}
                  onChange={(e) => setSoDon(e.target.value)}
                  placeholder="Nhập số đơn gia hạn (nếu có)"
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm font-medium mb-1">
                  Ngày nộp yêu cầu gia hạn
                </label>
                <DatePicker
                  value={ngayNopYCGiaHan ? dayjs(ngayNopYCGiaHan) : null}
                  onChange={(date) =>
                    setNgayNopYCGiaHan(date && date.isValid() ? date.format("YYYY-MM-DD") : null)
                  }
                  format="DD/MM/YYYY"
                  placeholder="Chọn ngày nộp"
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
                  value={lanGiaHan}
                  onChange={(e) => setLanGiaHan(e.target.value)}
                  placeholder="Để trống để tự động tính"
                />
              </div>
            </div>

            {/* Phạm vi gia hạn (Mục II Mẫu 01) */}
            <div className="p-3.5 rounded-lg bg-gray-50 border space-y-2">
              <label className="block text-gray-700 text-sm font-medium">
                Phạm vi gia hạn danh mục hàng hóa, dịch vụ
              </label>
              <Radio.Group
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
                  value={noiDungGiaHanMotPhan}
                  onChange={(e) => setNoiDungGiaHanMotPhan(e.target.value)}
                  placeholder="Nêu nhóm hoặc hàng hóa, dịch vụ cụ thể yêu cầu gia hạn..."
                />
              )}
            </div>

            {/* Trạng thái xét duyệt của Cục SHTT */}
            <div className="p-4 rounded-lg border border-blue-200 bg-blue-50/40 space-y-3">
              <label className="block font-semibold text-gray-800 text-sm">
                Trạng thái xét duyệt tờ khai gia hạn của Cục SHTT
              </label>
              <Radio.Group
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
                    <label className="block text-gray-700 text-sm mb-1">
                      Ngày quyết định gia hạn
                    </label>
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
                    <label className="block text-gray-700 text-sm mb-1">
                      Ngày hết hạn mới (+10 năm)
                    </label>
                    <DatePicker
                      value={ngayHetHanMoi ? dayjs(ngayHetHanMoi) : null}
                      onChange={(d) => {
                        const fmt = d ? d.format("YYYY-MM-DD") : null;
                        setNgayHetHanMoi(fmt);
                        if (d && !hanGiaHanMoi) {
                          setHanGiaHanMoi(d.subtract(6, "month").format("YYYY-MM-DD"));
                        }
                      }}
                      format="DD/MM/YYYY"
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 text-sm mb-1">
                      Hạn gia hạn kế tiếp
                    </label>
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
                    <label className="block text-gray-700 text-sm mb-1">
                      Ngày từ chối cuối cùng
                    </label>
                    <DatePicker
                      value={ngayTuChoi ? dayjs(ngayTuChoi) : null}
                      onChange={(d) => setNgayTuChoi(d ? d.format("YYYY-MM-DD") : null)}
                      format="DD/MM/YYYY"
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 text-sm mb-1">
                      Lý do từ chối cuối cùng
                    </label>
                    <Input
                      value={lyDoTuChoi}
                      onChange={(e) => setLyDoTuChoi(e.target.value)}
                      placeholder="Nhập lý do từ chối cuối cùng"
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
                placeholder="Nhập ghi chú về đơn gia hạn..."
              />
            </div>
          </div>

          {/* Giấy ủy quyền & Danh mục tài liệu */}
          <div className="mt-6 p-5 rounded-lg border border-gray-200 bg-white">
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
            <DocumentSection
              onTaiLieuChange={setTaiLieuList}
              initialTaiLieus={taiLieuList}
              giayUyQuyenGoc={giayUyQuyenGoc}
              setGiayUyQuyenGoc={setGiayUyQuyenGoc}
              maUyQuyen={maUyQuyen}
              setMaUyQuyen={setMaUyQuyen}
              idGUQ={idGUQ}
              setIdGUQ={setIdGUQ}
              idKhachHang={gcnDetail?.idKhachHang}
            />
          </div>
        </Spin>

        {/* Hàng nút bấm */}
        <div className="flex justify-center gap-4 mt-8">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="bg-gray-400 hover:bg-gray-500 text-white font-medium px-6 py-2.5 rounded-lg shadow transition"
          >
            Quay lại
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={handleSubmit}
            className="bg-[#009999] hover:bg-[#007a7a] text-white font-medium px-6 py-2.5 rounded-lg shadow transition disabled:opacity-50"
          >
            {submitting ? "Đang lưu..." : "Lưu Đơn Gia Hạn"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default GCN_GH_NH_VNAdd;
