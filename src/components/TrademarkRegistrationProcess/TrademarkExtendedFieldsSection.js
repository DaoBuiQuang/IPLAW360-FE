import React, { useState, useEffect } from "react";
import { ChevronDown, ChevronUp, Plus, Trash2 } from "lucide-react";
import { DatePicker, Input, Select, Switch, Button, Tag } from "antd";
import dayjs from "dayjs";
import callAPI from "../../utils/api";

const KENH_NOP_OPTIONS = [
  { value: "QUOC_GIA", label: "Đơn quốc gia (Việt Nam)" },
  { value: "MADRID", label: "Đơn quốc tế (Madrid chỉ định VN)" },
];

const LOAI_NHAN_HIEU_OPTIONS = [
  { value: "THONG_THUONG", label: "Nhãn hiệu thông thường" },
  { value: "TAP_THE", label: "Nhãn hiệu tập thể" },
  { value: "CHUNG_NHAN", label: "Nhãn hiệu chứng nhận" },
  { value: "LIEN_KET", label: "Nhãn hiệu liên kết" },
  { value: "BA_CHIEU", label: "Nhãn hiệu ba chiều" },
  { value: "AM_THANH", label: "Nhãn hiệu âm thanh" },
];

const LOAI_DAU_HIEU_OPTIONS = [
  { value: "KET_HOP", label: "Kết hợp (Chữ & Hình)" },
  { value: "CHU", label: "Chữ" },
  { value: "HINH", label: "Hình" },
  { value: "MAU_SAC", label: "Màu sắc" },
  { value: "BA_CHIEU", label: "Ba chiều" },
  { value: "AM_THANH", label: "Âm thanh" },
];

const CO_SO_UU_TIEN_OPTIONS = [
  { value: "CONG_UOC_PARIS", label: "Công ước Paris" },
  { value: "THOA_THUAN_KHAC", label: "Thỏa thuận song phương / khác" },
  { value: "TRIEN_LAM", label: "Triển lãm quốc tế" },
];

const GIAI_DOAN_PHI_OPTIONS = [
  { value: "NOP_DON", label: "Nộp đơn" },
  { value: "CAP_BANG", label: "Cấp bằng" },
  { value: "SUA_DOI", label: "Sửa đổi" },
  { value: "GIA_HAN", label: "Gia hạn" },
  { value: "KHAC", label: "Khác" },
];

const parseDateVal = (v) => (v ? dayjs(v) : null);

function TrademarkExtendedFieldsSection({
  // Nhóm A: Tờ khai & Nhãn hiệu mở rộng
  maHoSoTTHC,
  setMaHoSoTTHC,
  maThamChieuToKhai,
  setMaThamChieuToKhai,
  kenhNopDon,
  setKenhNopDon,
  soDangKyQuocTe,
  setSoDangKyQuocTe,
  loaiNhanHieu,
  setLoaiNhanHieu,
  loaiDauHieu,
  setLoaiDauHieu,
  mauSacYeuCauBaoHo,
  setMauSacYeuCauBaoHo,
  moTaNhanHieu,
  setMoTaNhanHieu,
  tuyenBoLoaiTruBaoHo,
  setTuyenBoLoaiTruBaoHo,
  phienAm,
  setPhienAm,
  dichNghia,
  setDichNghia,
  maPhanLoaiVienna,
  setMaPhanLoaiVienna,
  laNhanHinhThuanTuy,
  setLaNhanHinhThuanTuy,
  phanChuNhanHieu,
  setPhanChuNhanHieu,
  tongLePhiToKhai,
  setTongLePhiToKhai,
  ngayKyToKhai,
  setNgayKyToKhai,
  // Đại diện SHCN chuẩn hóa
  idDaiDienSHTT,
  setIdDaiDienSHTT,
  daiDienSHTT,
  setDaiDienSHTT,
  // Nhóm B: Đồng chủ đơn
  dongChuDon = [],
  setDongChuDon,
  customers = [],
  // Nhóm C: Chi tiết SP/DV Nice
  maSPDVList = [],
  spdvDetails = [],
  setSpdvDetails,
  // Nhóm D: Đa quyền ưu tiên
  quyenUuTiens = [],
  setQuyenUuTiens,
  // Nhóm E: Chi tiết phí tờ khai
  chiTietPhis = [],
  setChiTietPhis,
}) {
  const [expanded, setExpanded] = useState(false);
  const [daiDienOptions, setDaiDienOptions] = useState([]);
  const [localCustomers, setLocalCustomers] = useState([]);
  const customerList = customers.length > 0 ? customers : localCustomers;

  useEffect(() => {
    if (!expanded || customers.length > 0 || localCustomers.length > 0) return;
    let active = true;
    callAPI({ method: "post", endpoint: "/customers/by-name", data: {} })
      .then((res) => {
        if (active && Array.isArray(res)) setLocalCustomers(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [expanded, customers.length, localCustomers.length]);

  useEffect(() => {
    let active = true;
    const loadShortlist = async () => {
      try {
        const res = await callAPI({
          method: "post",
          endpoint: "/dai-dien-shtt/shortlist",
          data: { maQuocGia: "VN" },
        });
        const list = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : [];
        if (active) setDaiDienOptions(list);
      } catch {
        // Im lặng nếu chưa có danh mục
      }
    };
    loadShortlist();
    return () => {
      active = false;
    };
  }, []);

  // Tự đồng bộ danh sách nhóm SPDV đang chọn vào bảng chi tiết SPDV
  useEffect(() => {
    if (!Array.isArray(maSPDVList) || typeof setSpdvDetails !== "function") return;
    setSpdvDetails((prev = []) => {
      const byCode = new Map(prev.map((item) => [String(item.maSPDV), item]));
      const next = maSPDVList.map((code) => {
        const key = String(code);
        return (
          byCode.get(key) || {
            maSPDV: key,
            danhMucChiTietSPDV: "",
            danhMucSPDV_EN: "",
            soLuongSPDV: null,
          }
        );
      });
      if (
        next.length === prev.length &&
        next.every((it, idx) => String(it.maSPDV) === String(prev[idx]?.maSPDV))
      ) {
        return prev;
      }
      return next;
    });
  }, [maSPDVList, setSpdvDetails]);

  const handleUpdateSpdvDetail = (idx, field, value) => {
    setSpdvDetails((prev = []) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item))
    );
  };

  const handleAddDongChuDon = () => {
    setDongChuDon((prev = []) => [
      ...prev,
      {
        thuTu: prev.length + 2,
        laChuDonChinh: false,
        idKhachHang: null,
        tenChuDonTrenDon: "",
        diaChiTrenDon: "",
        maQuocGiaTrenDon: "VN",
        loaiChuDon: "TO_CHUC",
        maSoThueTrenDon: "",
      },
    ]);
  };

  const handleUpdateDongChuDon = (idx, patch) => {
    setDongChuDon((prev = []) =>
      prev.map((item, i) => (i === idx ? { ...item, ...patch } : item))
    );
  };

  const handleAddQuyenUuTien = () => {
    setQuyenUuTiens((prev = []) => [
      ...prev,
      {
        thuTu: prev.length + 1,
        soDonUuTien: "",
        ngayUuTien: null,
        maQuocGiaUuTien: "",
        coSoUuTien: "CONG_UOC_PARIS",
        hanNopTaiLieuUuTien: null,
        daNopTaiLieuUuTien: false,
        ngayNopTaiLieuUuTien: null,
        ghiChu: "",
      },
    ]);
  };

  const handleUpdateQuyenUuTien = (idx, patch) => {
    setQuyenUuTiens((prev = []) =>
      prev.map((item, i) => (i === idx ? { ...item, ...patch } : item))
    );
  };

  const handleAddPhi = () => {
    setChiTietPhis((prev = []) => [
      ...prev,
      {
        giaiDoanPhi: "NOP_DON",
        tenKhoanPhi: "",
        donViTinh: "Đơn",
        soLuong: 1,
        mucThu: 0,
        soTien: 0,
        loaiTienTe: "VND",
        nguonDuLieu: "NHAP_TAY",
      },
    ]);
  };

  const handleUpdatePhi = (idx, patch) => {
    setChiTietPhis((prev = []) =>
      prev.map((item, i) => {
        if (i !== idx) return item;
        const merged = { ...item, ...patch };
        if (patch.soLuong !== undefined || patch.mucThu !== undefined) {
          const qty = Number(merged.soLuong || 0);
          const rate = Number(merged.mucThu || 0);
          if (qty > 0 && rate > 0) merged.soTien = qty * rate;
        }
        return merged;
      })
    );
  };

  const sumChiTietPhi = (chiTietPhis || []).reduce(
    (acc, it) => acc + (Number(it.soTien) || 0),
    0
  );

  return (
    <div className="col-span-2 border border-teal-200 rounded-xl bg-teal-50/30 overflow-hidden my-2">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-teal-50 hover:bg-teal-100/70 transition text-left"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-[#009999] text-sm">
            Thông tin chi tiết Tờ khai, Đặc điểm nhãn hiệu &amp; Phí (Mẫu Cục SHTT)
          </span>
          {dongChuDon.length > 0 && (
            <Tag color="blue">{dongChuDon.length} đồng chủ đơn</Tag>
          )}
          {quyenUuTiens.length > 0 && (
            <Tag color="purple">{quyenUuTiens.length} quyền ưu tiên</Tag>
          )}
          {chiTietPhis.length > 0 && (
            <Tag color="green">{chiTietPhis.length} khoản phí</Tag>
          )}
        </div>
        <span className="text-xs text-[#009999] flex items-center gap-1 font-medium">
          {expanded ? "Thu gọn" : "Mở rộng"}
          {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </span>
      </button>

      {expanded && (
        <div className="p-4 space-y-5 bg-white text-xs text-left">
          {/* NHÓM A: TỜ KHAI & ĐẶC ĐIỂM NHÃN HIỆU */}
          <div>
            <h4 className="font-bold text-slate-700 mb-2 border-b pb-1">
              1. Thông tin tờ khai &amp; Mô tả đặc điểm nhãn hiệu
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-600 mb-1">Đại diện SHCN (Chuẩn hóa)</label>
                <Select
                  showSearch
                  allowClear
                  optionFilterProp="label"
                  className="w-full"
                  placeholder="Chọn đại diện SHCN..."
                  value={idDaiDienSHTT || undefined}
                  options={daiDienOptions.map((dd) => ({
                    value: dd.id,
                    label: `${dd.maSoDaiDien ? `[${dd.maSoDaiDien}] ` : ""}${dd.tenDaiDien}`,
                  }))}
                  onChange={(val) => {
                    setIdDaiDienSHTT(val || null);
                    const found = daiDienOptions.find((x) => x.id === val);
                    if (found && setDaiDienSHTT) setDaiDienSHTT(found.tenDaiDien);
                  }}
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Mã hồ sơ TTHC (eFiling)</label>
                <Input
                  value={maHoSoTTHC || ""}
                  onChange={(e) => setMaHoSoTTHC(e.target.value)}
                  placeholder="VD: 000.00.19.G06-261105-0934"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Mã tham chiếu trên tờ khai</label>
                <Input
                  value={maThamChieuToKhai || ""}
                  onChange={(e) => setMaThamChieuToKhai(e.target.value)}
                  placeholder="Số ref in trên tờ khai"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1">Kênh nộp đơn</label>
                <Select
                  className="w-full"
                  value={kenhNopDon || "QUOC_GIA"}
                  options={KENH_NOP_OPTIONS}
                  onChange={(v) => setKenhNopDon(v)}
                />
              </div>
              {kenhNopDon === "MADRID" && (
                <div>
                  <label className="block text-slate-600 mb-1">Số đăng ký quốc tế Madrid</label>
                  <Input
                    value={soDangKyQuocTe || ""}
                    onChange={(e) => setSoDangKyQuocTe(e.target.value)}
                    placeholder="Số ĐKQT"
                  />
                </div>
              )}
              <div>
                <label className="block text-slate-600 mb-1">Loại nhãn hiệu</label>
                <Select
                  className="w-full"
                  value={loaiNhanHieu || "THONG_THUONG"}
                  options={LOAI_NHAN_HIEU_OPTIONS}
                  onChange={(v) => setLoaiNhanHieu(v)}
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Loại dấu hiệu</label>
                <Select
                  allowClear
                  className="w-full"
                  placeholder="Chọn loại dấu hiệu"
                  value={loaiDauHieu || undefined}
                  options={LOAI_DAU_HIEU_OPTIONS}
                  onChange={(v) => setLoaiDauHieu(v || "")}
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1">Màu sắc yêu cầu bảo hộ</label>
                <Input
                  value={mauSacYeuCauBaoHo || ""}
                  onChange={(e) => setMauSacYeuCauBaoHo(e.target.value)}
                  placeholder="VD: Đen, trắng, xanh dương"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Mã phân loại hình Vienna (531)</label>
                <Input
                  value={maPhanLoaiVienna || ""}
                  onChange={(e) => setMaPhanLoaiVienna(e.target.value)}
                  placeholder="VD: 26.01.01; 27.05.01"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Phiên âm</label>
                <Input
                  value={phienAm || ""}
                  onChange={(e) => setPhienAm(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Dịch nghĩa</label>
                <Input
                  value={dichNghia || ""}
                  onChange={(e) => setDichNghia(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Phần chữ của nhãn hiệu</label>
                <Input
                  value={phanChuNhanHieu || ""}
                  onChange={(e) => setPhanChuNhanHieu(e.target.value)}
                  disabled={Boolean(laNhanHinhThuanTuy)}
                  placeholder="Để trống nếu là nhãn hình thuần túy"
                />
              </div>
              <div className="flex items-center gap-2 pt-5">
                <Switch
                  size="small"
                  checked={Boolean(laNhanHinhThuanTuy)}
                  onChange={(checked) => setLaNhanHinhThuanTuy(checked)}
                />
                <span className="text-slate-700">Nhãn hình thuần túy (không có chữ)</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
              <div>
                <label className="block text-slate-600 mb-1">Mô tả chi tiết nhãn hiệu</label>
                <Input.TextArea
                  rows={2}
                  value={moTaNhanHieu || ""}
                  onChange={(e) => setMoTaNhanHieu(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Yếu tố loại trừ bảo hộ (Disclaimer)</label>
                <Input.TextArea
                  rows={2}
                  value={tuyenBoLoaiTruBaoHo || ""}
                  onChange={(e) => setTuyenBoLoaiTruBaoHo(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
              <div>
                <label className="block text-slate-600 mb-1">Ngày ký trên tờ khai</label>
                <DatePicker
                  className="w-full"
                  format="DD/MM/YYYY"
                  value={parseDateVal(ngayKyToKhai)}
                  onChange={(d) => setNgayKyToKhai(d ? d.format("YYYY-MM-DD") : "")}
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Tổng lệ phí ghi trên tờ khai (VNĐ)</label>
                <Input
                  type="number"
                  value={tongLePhiToKhai ?? ""}
                  onChange={(e) => setTongLePhiToKhai(e.target.value)}
                  placeholder="VD: 1850000"
                />
              </div>
            </div>
          </div>

          {/* NHÓM B: ĐỒNG CHỦ ĐƠN */}
          <div>
            <div className="flex items-center justify-between border-b pb-1 mb-2">
              <h4 className="font-bold text-slate-700 m-0">
                2. Đồng chủ đơn (ngoài chủ đơn chính ở trên)
              </h4>
              <Button size="small" icon={<Plus size={13} />} onClick={handleAddDongChuDon}>
                Thêm đồng chủ đơn
              </Button>
            </div>
            {dongChuDon.length === 0 ? (
              <p className="text-slate-400 italic m-0">Không có đồng chủ đơn.</p>
            ) : (
              <div className="space-y-2">
                {dongChuDon.map((cd, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 md:grid-cols-5 gap-2 p-2.5 rounded-lg border bg-slate-50 items-center"
                  >
                    <Select
                      showSearch
                      allowClear
                      size="small"
                      optionFilterProp="label"
                      placeholder="Chọn từ CRM (nếu có)"
                      value={cd.idKhachHang || undefined}
                      options={customerList.map((c) => ({
                        value: c.id,
                        label: c.tenKhachHang,
                      }))}
                      onChange={(val) => {
                        const found = customerList.find((c) => c.id === val);
                        handleUpdateDongChuDon(idx, {
                          idKhachHang: val || null,
                          tenChuDonTrenDon: found?.tenKhachHang || cd.tenChuDonTrenDon,
                          diaChiTrenDon: found?.diaChi || cd.diaChiTrenDon,
                          maQuocGiaTrenDon: found?.maQuocGia || cd.maQuocGiaTrenDon,
                        });
                      }}
                    />
                    <Input
                      size="small"
                      placeholder="Tên đồng chủ đơn trên tờ khai"
                      value={cd.tenChuDonTrenDon || ""}
                      onChange={(e) =>
                        handleUpdateDongChuDon(idx, { tenChuDonTrenDon: e.target.value })
                      }
                    />
                    <Input
                      size="small"
                      placeholder="Địa chỉ trên đơn"
                      value={cd.diaChiTrenDon || ""}
                      onChange={(e) =>
                        handleUpdateDongChuDon(idx, { diaChiTrenDon: e.target.value })
                      }
                    />
                    <Select
                      size="small"
                      value={cd.loaiChuDon || "TO_CHUC"}
                      options={[
                        { value: "TO_CHUC", label: "Tổ chức" },
                        { value: "CA_NHAN", label: "Cá nhân" },
                      ]}
                      onChange={(val) => handleUpdateDongChuDon(idx, { loaiChuDon: val })}
                    />
                    <div className="flex justify-end">
                      <Button
                        size="small"
                        danger
                        icon={<Trash2 size={13} />}
                        onClick={() =>
                          setDongChuDon((prev) => prev.filter((_, i) => i !== idx))
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* NHÓM C: CHI TIẾT SPDV PER NHÓM NICE */}
          {Array.isArray(spdvDetails) && spdvDetails.length > 0 && (
            <div>
              <h4 className="font-bold text-slate-700 mb-2 border-b pb-1">
                3. Chi tiết danh mục hàng hóa / dịch vụ theo nhóm Nice
              </h4>
              <div className="space-y-2">
                {spdvDetails.map((sp, idx) => (
                  <div
                    key={sp.maSPDV || idx}
                    className="grid grid-cols-1 md:grid-cols-12 gap-2 p-2.5 rounded-lg border bg-slate-50 items-start"
                  >
                    <div className="md:col-span-2 font-semibold text-[#009999] pt-1">
                      Nhóm {sp.maSPDV}
                    </div>
                    <div className="md:col-span-4">
                      <Input.TextArea
                        rows={2}
                        size="small"
                        placeholder="Danh mục chi tiết (Tiếng Việt)"
                        value={sp.danhMucChiTietSPDV || ""}
                        onChange={(e) =>
                          handleUpdateSpdvDetail(idx, "danhMucChiTietSPDV", e.target.value)
                        }
                      />
                    </div>
                    <div className="md:col-span-4">
                      <Input.TextArea
                        rows={2}
                        size="small"
                        placeholder="Danh mục chi tiết (Tiếng Anh)"
                        value={sp.danhMucSPDV_EN || ""}
                        onChange={(e) =>
                          handleUpdateSpdvDetail(idx, "danhMucSPDV_EN", e.target.value)
                        }
                      />
                    </div>
                    <div className="md:col-span-2">
                      <Input
                        type="number"
                        size="small"
                        placeholder="Số lượng SP"
                        value={sp.soLuongSPDV ?? ""}
                        onChange={(e) =>
                          handleUpdateSpdvDetail(
                            idx,
                            "soLuongSPDV",
                            e.target.value ? Number(e.target.value) : null
                          )
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* NHÓM D: ĐA QUYỀN ƯU TIÊN */}
          <div>
            <div className="flex items-center justify-between border-b pb-1 mb-2">
              <h4 className="font-bold text-slate-700 m-0">
                4. Quyền ưu tiên (Hỗ trợ nhiều đơn ưu tiên)
              </h4>
              <Button size="small" icon={<Plus size={13} />} onClick={handleAddQuyenUuTien}>
                Thêm quyền ưu tiên
              </Button>
            </div>
            {quyenUuTiens.length === 0 ? (
              <p className="text-slate-400 italic m-0">Không yêu cầu quyền ưu tiên.</p>
            ) : (
              <div className="space-y-2">
                {quyenUuTiens.map((qt, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 md:grid-cols-6 gap-2 p-2.5 rounded-lg border bg-slate-50 items-center"
                  >
                    <Input
                      size="small"
                      placeholder="Số đơn ưu tiên"
                      value={qt.soDonUuTien || ""}
                      onChange={(e) =>
                        handleUpdateQuyenUuTien(idx, { soDonUuTien: e.target.value })
                      }
                    />
                    <DatePicker
                      size="small"
                      format="DD/MM/YYYY"
                      placeholder="Ngày ưu tiên"
                      value={parseDateVal(qt.ngayUuTien)}
                      onChange={(d) =>
                        handleUpdateQuyenUuTien(idx, {
                          ngayUuTien: d ? d.format("YYYY-MM-DD") : null,
                        })
                      }
                    />
                    <Input
                      size="small"
                      placeholder="Mã QG (US, JP, EU...)"
                      value={qt.maQuocGiaUuTien || ""}
                      onChange={(e) =>
                        handleUpdateQuyenUuTien(idx, {
                          maQuocGiaUuTien: e.target.value.toUpperCase(),
                        })
                      }
                    />
                    <Select
                      size="small"
                      value={qt.coSoUuTien || "CONG_UOC_PARIS"}
                      options={CO_SO_UU_TIEN_OPTIONS}
                      onChange={(v) => handleUpdateQuyenUuTien(idx, { coSoUuTien: v })}
                    />
                    <DatePicker
                      size="small"
                      format="DD/MM/YYYY"
                      placeholder="Hạn nộp TLUT"
                      value={parseDateVal(qt.hanNopTaiLieuUuTien)}
                      onChange={(d) =>
                        handleUpdateQuyenUuTien(idx, {
                          hanNopTaiLieuUuTien: d ? d.format("YYYY-MM-DD") : null,
                        })
                      }
                    />
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        size="small"
                        danger
                        icon={<Trash2 size={13} />}
                        onClick={() =>
                          setQuyenUuTiens((prev) => prev.filter((_, i) => i !== idx))
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* NHÓM E: CHI TIẾT PHÍ TỜ KHAI */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-1 mb-2">
              <h4 className="font-bold text-slate-700 m-0">
                5. Chi tiết các khoản phí / lệ phí theo tờ khai
              </h4>
              <div className="flex items-center gap-2">
                {sumChiTietPhi > 0 && (
                  <Button
                    size="small"
                    onClick={() => setTongLePhiToKhai(String(sumChiTietPhi))}
                  >
                    Cộng tổng ({sumChiTietPhi.toLocaleString("vi-VN")} đ)
                  </Button>
                )}
                <Button size="small" icon={<Plus size={13} />} onClick={handleAddPhi}>
                  Thêm khoản phí
                </Button>
              </div>
            </div>
            {chiTietPhis.length === 0 ? (
              <p className="text-slate-400 italic m-0">Chưa kê chi tiết khoản phí.</p>
            ) : (
              <div className="space-y-2">
                {chiTietPhis.map((p, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 md:grid-cols-6 gap-2 p-2.5 rounded-lg border bg-slate-50 items-center"
                  >
                    <Select
                      size="small"
                      value={p.giaiDoanPhi || "NOP_DON"}
                      options={GIAI_DOAN_PHI_OPTIONS}
                      onChange={(v) => handleUpdatePhi(idx, { giaiDoanPhi: v })}
                    />
                    <Input
                      size="small"
                      placeholder="Tên khoản phí"
                      value={p.tenKhoanPhi || ""}
                      onChange={(e) => handleUpdatePhi(idx, { tenKhoanPhi: e.target.value })}
                    />
                    <Input
                      type="number"
                      size="small"
                      placeholder="Số lượng"
                      value={p.soLuong ?? 1}
                      onChange={(e) => handleUpdatePhi(idx, { soLuong: Number(e.target.value) })}
                    />
                    <Input
                      type="number"
                      size="small"
                      placeholder="Mức thu"
                      value={p.mucThu ?? 0}
                      onChange={(e) => handleUpdatePhi(idx, { mucThu: Number(e.target.value) })}
                    />
                    <Input
                      type="number"
                      size="small"
                      placeholder="Thành tiền"
                      value={p.soTien ?? 0}
                      onChange={(e) => handleUpdatePhi(idx, { soTien: Number(e.target.value) })}
                    />
                    <div className="flex justify-end">
                      <Button
                        size="small"
                        danger
                        icon={<Trash2 size={13} />}
                        onClick={() =>
                          setChiTietPhis((prev) => prev.filter((_, i) => i !== idx))
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default TrademarkExtendedFieldsSection;
