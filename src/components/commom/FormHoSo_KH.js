import React, { useState, useEffect, useRef } from "react";
import callAPI from "../../utils/api";
import Select from "react-select";
import { DatePicker } from "antd";
import dayjs from "dayjs";
import "dayjs/locale/vi";
import { validatePriority6Months } from "../../constants/gcnCamConstants";

function FormHoSo_KH({
  soDon,
  setSoDon,
  ngayNopDon,
  setNgayNopDon,
  maHoSoVuViec,
  setMaHoSoVuViec,
  idKhachHang,
  setIdKhachHang,
  setMaKhachHang,
  idDoiTac,
  setIdDoiTac,
  setMaDoiTac,
  clientsRef,
  setClientsRef,
  ngayTiepNhan,
  setNgayTiepNhan,
  trangThaiVuViec,
  setTrangThaiVuViec,
  ngayDongHS,
  setNgayDongHS,
  ngayRutHS,
  setNgayRutHS,
  loaiDon,
  setLoaiDon,
  daiDienSHTT,
  setDaiDienSHTT,
  coQuyenUuTien,
  setCoQuyenUuTien,
  soDonUuTien,
  setSoDonUuTien,
  ngayUuTien,
  setNgayUuTien,
  maQuocGiaUuTien,
  setMaQuocGiaUuTien,
  nguoiXuLyChinh,
  setNguoiXuLyChinh,
  nguoiXuLyPhu,
  setNguoiXuLyPhu,
  laDonTiepNhan = false,
}) {
  const [customers, setCustomers] = useState([]);
  const [partners, setPartners] = useState([]);
  const [staffs, setStaffs] = useState([]);
  const [countries, setCountries] = useState([]);
  const [errors, setErrors] = useState({});
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const maHoSoRef = useRef(null);
  const listRef = useRef(null);

  const statusOptions = [
    { value: "1", label: "Đang giải quyết" },
    { value: "2", label: "Cấp bằng" },
    { value: "3", label: "Từ chối" },
    { value: "4", label: "Rút đơn" },
    { value: "6", label: "Không theo đuổi" },
    { value: "5", label: "Đóng đơn" },
  ];

  const loaiDonOptions = [
    { value: 1, label: "Đơn gốc" },
    { value: 2, label: "Đơn sửa đổi" },
    { value: 3, label: "Đơn tách" },
    { value: 4, label: "Đơn chuyển quyền sở hữu" },
  ];

  const priorityValidation = coQuyenUuTien
    ? validatePriority6Months(ngayUuTien, ngayNopDon)
    : { valid: true };

  const validateField = (field, value) => {
    let error = "";
    const isEmpty = !value || (typeof value === "string" && !value.trim());
    if (isEmpty) {
      if (field === "maKhachHang" && !laDonTiepNhan) {
        error = "Khách hàng không được để trống";
      }
      if (field === "soDon" && laDonTiepNhan) {
        error = "Số đơn không được để trống";
      }
    }
    setErrors((prev) => ({ ...prev, [field]: error }));
  };

  useEffect(() => {
    if (laDonTiepNhan) {
      setErrors((prev) => ({
        ...prev,
        maHoSoVuViec: "",
        maKhachHang: "",
        idKhachHang: "",
      }));
    } else {
      setErrors((prev) => ({
        ...prev,
        soDon: "",
      }));
    }
  }, [laDonTiepNhan]);

  const formatOptions = (data, idKey, valueKey, labelKey) =>
    (data || []).map((item) => ({
      id: item[idKey],
      value: valueKey ? item[valueKey] : item[idKey],
      label: labelKey ? item[labelKey] : item[idKey],
    }));

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [pRes, cRes, sRes, ctrRes] = await Promise.allSettled([
          callAPI({ method: "post", endpoint: "/partner/all", data: {} }),
          callAPI({ method: "post", endpoint: "/customers/by-name", data: {} }),
          callAPI({ method: "post", endpoint: "/staff/basiclist", data: {} }),
          callAPI({ method: "post", endpoint: "/country/list", data: {} }),
        ]);
        if (pRes.status === "fulfilled") setPartners(pRes.value || []);
        if (cRes.status === "fulfilled") setCustomers(cRes.value || []);
        if (sRes.status === "fulfilled") setStaffs(sRes.value || []);
        if (ctrRes.status === "fulfilled") setCountries(ctrRes.value || []);
      } catch (err) {
        console.error(err);
      }
    };
    fetchAll();
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (maHoSoRef.current && !maHoSoRef.current.contains(e.target)) {
        setShowSuggestions(false);
        setHighlightedIndex(-1);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (highlightedIndex >= 0 && listRef.current) {
      const activeItem = listRef.current.children[highlightedIndex];
      if (activeItem) activeItem.scrollIntoView({ block: "nearest" });
    }
  }, [highlightedIndex]);

  const handleMaKhachHangChange = async (selectedOption) => {
    if (selectedOption) {
      setMaKhachHang?.({ id: selectedOption.id, ma: selectedOption.value });
      setIdKhachHang(selectedOption.id);
      validateField("maKhachHang", selectedOption.value);

      const rawCustomer = customers.find((c) => c.id === selectedOption.id);
      if (rawCustomer?.idDoiTac) {
        setIdDoiTac(rawCustomer.idDoiTac);
        setMaDoiTac?.({ id: rawCustomer.idDoiTac, ma: rawCustomer.maDoiTac });
      } else {
        setIdDoiTac(null);
        setMaDoiTac?.(null);
      }

      try {
        const response = await callAPI({
          method: "post",
          endpoint: "/case/generate-code-case",
          data: { maKhachHang: selectedOption.value },
        });
        setMaHoSoVuViec(response.maHoSoVuViec);
      } catch (error) {
        console.error(error);
      }
    } else {
      setMaKhachHang?.(null);
      setIdKhachHang(null);
      setMaHoSoVuViec("");
      setIdDoiTac(null);
      setMaDoiTac?.(null);
      validateField("maKhachHang", "");
    }
  };

  const handleMaDoiTacChange = (selectedOption) => {
    if (selectedOption) {
      setMaDoiTac?.({ id: selectedOption.id, ma: selectedOption.value });
      setIdDoiTac(selectedOption.id);
    } else {
      setMaDoiTac?.(null);
      setIdDoiTac(null);
    }
  };

  const filterCustomers = (prefix) => {
    if (!prefix || prefix.length < 1) return [];
    const lower = prefix.toLowerCase();
    return formatOptions(customers, "id", "maKhachHang", "tenKhachHang")
      .filter((opt) => opt.value.toLowerCase().startsWith(lower))
      .slice(0, 10);
  };

  const handleMaHoSoInputChange = (e) => {
    const val = e.target.value;
    setMaHoSoVuViec(val);
    validateField("maHoSoVuViec", val);
    setHighlightedIndex(-1);
    if (val.length >= 1) {
      const filtered = filterCustomers(val);
      setSuggestions(filtered);
      setShowSuggestions(filtered.length > 0);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const handleMaHoSoKeyDown = (e) => {
    if (!showSuggestions || suggestions.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
    } else if (e.key === "Enter" && highlightedIndex >= 0) {
      e.preventDefault();
      handleSuggestionSelect(suggestions[highlightedIndex]);
    } else if (e.key === "Escape") {
      setShowSuggestions(false);
      setHighlightedIndex(-1);
    }
  };

  const handleSuggestionSelect = async (selectedOption) => {
    setShowSuggestions(false);
    setSuggestions([]);
    setHighlightedIndex(-1);
    setIdKhachHang(selectedOption.id);
    setMaKhachHang?.({ id: selectedOption.id, ma: selectedOption.value });
    const rawCustomer = customers.find((c) => c.id === selectedOption.id);
    if (rawCustomer?.idDoiTac) {
      setIdDoiTac(rawCustomer.idDoiTac);
      setMaDoiTac?.({ id: rawCustomer.idDoiTac, ma: rawCustomer.maDoiTac });
    } else {
      setIdDoiTac(null);
      setMaDoiTac?.(null);
    }
    try {
      const response = await callAPI({
        method: "post",
        endpoint: "/case/generate-code-case",
        data: { maKhachHang: selectedOption.value },
      });
      setMaHoSoVuViec(response.maHoSoVuViec);
      validateField("maHoSoVuViec", response.maHoSoVuViec);
    } catch {
      setMaHoSoVuViec(selectedOption.value + "-");
    }
  };

  const staffOptions = formatOptions(staffs, "maNhanSu", "maNhanSu", "hoTen");
  const countryOptions = (countries || []).map((c) => ({
    value: c.maQuocGia,
    label: `${c.tenQuocGia} (${c.maQuocGia})`,
  }));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4">
        <div className="flex-1 relative" ref={maHoSoRef}>
          <label className="block text-gray-700 text-left">
            Mã hồ sơ {!laDonTiepNhan && <span className="text-red-500">*</span>}
          </label>
          <input
            type="text"
            value={maHoSoVuViec || ""}
            onChange={handleMaHoSoInputChange}
            onKeyDown={handleMaHoSoKeyDown}
            placeholder="Nhập mã KH để tìm, hoặc chọn KH bên dưới"
            className="w-full p-2 mt-1 border rounded-lg text-input h-10"
            autoComplete="off"
          />
          {showSuggestions && suggestions.length > 0 && (
            <ul
              ref={listRef}
              className="absolute z-50 w-full bg-white border border-gray-300 rounded-lg shadow-xl mt-1 max-h-48 overflow-y-auto"
            >
              {suggestions.map((s, index) => (
                <li
                  key={s.id}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleSuggestionSelect(s);
                  }}
                  onMouseEnter={() => setHighlightedIndex(index)}
                  className={`px-3 py-2 cursor-pointer text-sm text-left border-b last:border-b-0 flex items-center gap-2 transition-colors ${
                    highlightedIndex === index
                      ? "bg-blue-100 text-blue-900 font-medium"
                      : "hover:bg-blue-50 text-gray-700"
                  }`}
                >
                  <span className="font-mono font-semibold text-blue-700 shrink-0">{s.value}</span>
                  <span className="text-gray-500 truncate">– {s.label}</span>
                </li>
              ))}
            </ul>
          )}
          {errors.maHoSoVuViec && (
            <p className="text-red-500 text-xs mt-1 text-left">{errors.maHoSoVuViec}</p>
          )}
        </div>

        <div>
          <label className="block text-gray-700 text-left">
            Loại đơn {!laDonTiepNhan && <span className="text-red-500">*</span>}
          </label>
          <Select
            options={loaiDonOptions}
            value={loaiDon ? loaiDonOptions.find((opt) => opt.value === loaiDon) : null}
            onChange={(selectedOption) => setLoaiDon(selectedOption?.value)}
            placeholder="Chọn loại đơn"
            className="w-full mt-1 rounded-lg text-left"
            isClearable
            isDisabled
          />
        </div>

        <div>
          <label className="block text-gray-700 text-left">Client's Ref</label>
          <input
            type="text"
            value={clientsRef || ""}
            onChange={(e) => setClientsRef(e.target.value)}
            placeholder="Nhập Client's Ref"
            className="w-full p-2 mt-1 border rounded-lg text-input h-10"
          />
        </div>

        <div>
          <label className="block text-gray-700 text-left">
            Số đơn {laDonTiepNhan && <span className="text-red-500">*</span>}
          </label>
          <input
            type="text"
            value={soDon || ""}
            placeholder="VD: KH/T/2023/109588"
            onChange={(e) => {
              setSoDon(e.target.value);
              validateField("soDon", e.target.value);
            }}
            className="w-full p-2 mt-1 border rounded-lg text-input h-10"
          />
          {errors.soDon && (
            <p className="text-red-500 text-xs mt-1 text-left">{errors.soDon}</p>
          )}
        </div>

        <div className="flex-1">
          <label className="block text-gray-700 text-left">
            Khách hàng (Chủ đơn) {!laDonTiepNhan && <span className="text-red-500">*</span>}
          </label>
          <Select
            options={formatOptions(customers, "id", "maKhachHang", "tenKhachHang")}
            value={
              idKhachHang
                ? formatOptions(customers, "id", "maKhachHang", "tenKhachHang").find(
                    (opt) => opt.id === idKhachHang
                  ) || null
                : null
            }
            onChange={handleMaKhachHangChange}
            placeholder="Chọn khách hàng"
            className="w-full mt-1 rounded-lg h-10 text-left"
            isClearable
          />
          {errors.idKhachHang && (
            <p className="text-red-500 text-xs mt-1 text-left">{errors.idKhachHang}</p>
          )}
        </div>

        <div>
          <label className="block text-gray-700 text-left">Ngày nộp đơn</label>
          <DatePicker
            value={ngayNopDon ? dayjs(ngayNopDon) : null}
            onChange={(date) => {
              setNgayNopDon(
                dayjs.isDayjs(date) && date.isValid() ? date.format("YYYY-MM-DD") : null
              );
            }}
            format="DD/MM/YYYY"
            placeholder="Chọn ngày nộp đơn"
            className="mt-1 w-full"
          />
        </div>

        <div>
          <label className="block text-gray-700 text-left">Đại diện SHTT</label>
          <input
            type="text"
            value={daiDienSHTT || ""}
            onChange={(e) => setDaiDienSHTT(e.target.value)}
            placeholder="Nhập đại diện SHTT"
            className="w-full p-2 mt-1 border rounded-lg text-input h-10"
          />
        </div>

        <div>
          <label className="block text-gray-700 text-left">Đối tác (Đại diện tại Campuchia)</label>
          <Select
            options={formatOptions(partners, "id", "maDoiTac", "tenDoiTac")}
            value={
              idDoiTac
                ? formatOptions(partners, "id", "maDoiTac", "tenDoiTac").find(
                    (opt) => String(opt.id) === String(idDoiTac)
                  ) || null
                : null
            }
            onChange={handleMaDoiTacChange}
            placeholder="Chọn đối tác"
            className="w-full mt-1 rounded-lg text-left"
            isClearable
          />
        </div>

        <div>
          <label className="block text-gray-700 text-left">Ngày tiếp nhận</label>
          <DatePicker
            value={ngayTiepNhan ? dayjs(ngayTiepNhan) : null}
            onChange={(date) => {
              setNgayTiepNhan(
                dayjs.isDayjs(date) && date.isValid() ? date.format("YYYY-MM-DD") : null
              );
            }}
            format="DD/MM/YYYY"
            placeholder="Chọn ngày tiếp nhận"
            className="mt-1 w-full"
            disabledDate={(current) => current && current > dayjs().endOf("day")}
          />
        </div>

        <div>
          <label className="block text-gray-700 text-left">
            Trạng thái vụ việc {!laDonTiepNhan && <span className="text-red-500">*</span>}
          </label>
          <Select
            options={statusOptions}
            value={statusOptions.find((opt) => opt.value === String(trangThaiVuViec)) || null}
            onChange={(option) => setTrangThaiVuViec(option?.value || "1")}
            placeholder="Chọn trạng thái"
            isClearable
            className="w-full mt-1 rounded-lg text-left"
            formatOptionLabel={(option) => (
              <span style={{ color: option.value === "5" ? "red" : "inherit" }}>
                {option.label}
              </span>
            )}
          />
        </div>

        <div>
          <label className="block text-gray-700 text-left">Người xử lý chính</label>
          <Select
            options={staffOptions}
            value={staffOptions.find((opt) => opt.value === nguoiXuLyChinh) || null}
            onChange={(selectedOption) => setNguoiXuLyChinh(selectedOption?.value || null)}
            placeholder="Chọn người xử lý chính"
            className="w-full mt-1 rounded-lg text-left"
            isClearable
          />
        </div>

        <div>
          <label className="block text-gray-700 text-left">Người xử lý phụ</label>
          <Select
            options={staffOptions.filter((opt) => opt.value !== nguoiXuLyChinh)}
            value={staffOptions.find((opt) => opt.value === nguoiXuLyPhu) || null}
            onChange={(selectedOption) => setNguoiXuLyPhu(selectedOption?.value || null)}
            placeholder="Chọn người xử lý phụ"
            className="w-full mt-1 rounded-lg text-left"
            isClearable
          />
        </div>
      </div>

      {/* Quyền ưu tiên (tùy chọn) */}
      <div className="p-3 rounded-lg border border-gray-200 bg-gray-50/70 space-y-3">
        <label className="flex items-center gap-2 text-sm font-medium text-gray-800 cursor-pointer">
          <input
            type="checkbox"
            checked={Boolean(coQuyenUuTien)}
            onChange={(e) => setCoQuyenUuTien?.(e.target.checked)}
            className="h-4 w-4 accent-[#009999]"
          />
          Yêu cầu hưởng quyền ưu tiên
        </label>

        {coQuyenUuTien && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
            <div>
              <label className="block text-gray-700 text-left text-xs font-medium">
                Số đơn gốc ưu tiên
              </label>
              <input
                type="text"
                value={soDonUuTien || ""}
                onChange={(e) => setSoDonUuTien?.(e.target.value)}
                placeholder="Số đơn đầu tiên"
                className="w-full p-2 mt-1 border rounded-lg text-input h-10 bg-white"
              />
            </div>

            <div>
              <label className="block text-gray-700 text-left text-xs font-medium">
                Ngày ưu tiên
              </label>
              <DatePicker
                value={ngayUuTien ? dayjs(ngayUuTien) : null}
                onChange={(date) =>
                  setNgayUuTien?.(
                    dayjs.isDayjs(date) && date.isValid() ? date.format("YYYY-MM-DD") : null
                  )
                }
                format="DD/MM/YYYY"
                placeholder="Chọn ngày ưu tiên"
                className="mt-1 w-full"
              />
            </div>

            <div>
              <label className="block text-gray-700 text-left text-xs font-medium">
                Quốc gia nộp đơn đầu tiên
              </label>
              <Select
                options={countryOptions}
                value={countryOptions.find((o) => o.value === maQuocGiaUuTien) || null}
                onChange={(opt) => setMaQuocGiaUuTien?.(opt ? opt.value : null)}
                placeholder="Chọn quốc gia"
                isClearable
                className="mt-1 text-left"
              />
            </div>

            {!priorityValidation.valid && (
              <div className="md:col-span-3 p-2 rounded border border-red-300 bg-red-50 text-red-700 text-xs text-left">
                🚨 {priorityValidation.reason}
              </div>
            )}
          </div>
        )}
      </div>

      {trangThaiVuViec === "5" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-gray-700 text-left">Ngày đóng hồ sơ</label>
            <DatePicker
              value={ngayDongHS ? dayjs(ngayDongHS) : null}
              onChange={(date) =>
                setNgayDongHS(
                  dayjs.isDayjs(date) && date.isValid() ? date.format("YYYY-MM-DD") : null
                )
              }
              format="DD/MM/YYYY"
              className="mt-1 w-full"
            />
          </div>
          <div>
            <label className="block text-gray-700 text-left">Ngày rút hồ sơ</label>
            <DatePicker
              value={ngayRutHS ? dayjs(ngayRutHS) : null}
              onChange={(date) =>
                setNgayRutHS(
                  dayjs.isDayjs(date) && date.isValid() ? date.format("YYYY-MM-DD") : null
                )
              }
              format="DD/MM/YYYY"
              className="mt-1 w-full"
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default FormHoSo_KH;
