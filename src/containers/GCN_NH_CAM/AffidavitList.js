import { useNavigate } from "react-router-dom";
import React, { useState, useEffect } from "react";
import callAPI from "../../utils/api";
import Select from "react-select";
import { useSelector } from 'react-redux';
import { useTranslation } from "react-i18next";
import { Modal, Pagination } from "antd";
import SearchCreatableSelect from "../../components/commom/SearchCreatableSelect";
import CreateFollowUpGcnModal_KH from "../../components/commom/CreateFollowUpGcnModal_KH";
import { fetchSharedFilterOptions } from "../../utils/filterOptionsHelper";
import {
    getAffidavitTypeLabel,
    getAffidavitStatusLabel,
    getAffidavitStatusBadgeClass,
} from "../../constants/gcnCamConstants";

function AffidavitList() {
    const { t } = useTranslation();
    const role = useSelector((state) => state.auth.role);
    const [affidavits, setAffidavits] = useState([]);
    const [countries, setCountries] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCountry, setSelectedCountry] = useState("");
    const [customerName, setCustomerName] = useState("");
    const [partnerName, setPartnerName] = useState("");
    const [brandName, setBrandName] = useState("");
    const [customerOptions, setCustomerOptions] = useState([]);
    const [partnerOptions, setPartnerOptions] = useState([]);
    const [brandOptions, setBrandOptions] = useState([]);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [partnerToDelete, setPartnerToDelete] = useState(null);
    const [pageIndex, setPageIndex] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [totalItems, setTotalItems] = useState(0);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const navigate = useNavigate();

    const searchOptions = React.useMemo(() => {
        const list = [];
        const seen = new Set();
        (affidavits || []).forEach((item) => {
            if (item.soAffidavit && !seen.has(`soAff_${item.soAffidavit}`)) {
                seen.add(`soAff_${item.soAffidavit}`);
                list.push({
                    value: item.soAffidavit,
                    label: `Số Affidavit: ${item.soAffidavit}${item.gcn?.NhanHieu?.tenNhanHieu ? ` - ${item.gcn.NhanHieu.tenNhanHieu}` : ""}`,
                });
            }
            if (item.gcn?.soBang && !seen.has(`soBang_${item.gcn.soBang}`)) {
                seen.add(`soBang_${item.gcn.soBang}`);
                list.push({
                    value: item.gcn.soBang,
                    label: `Số bằng: ${item.gcn.soBang}${item.gcn?.NhanHieu?.tenNhanHieu ? ` - ${item.gcn.NhanHieu.tenNhanHieu}` : ""}`,
                });
            }
            if (item.gcn?.soDon && !seen.has(`soDon_${item.gcn.soDon}`)) {
                seen.add(`soDon_${item.gcn.soDon}`);
                list.push({
                    value: item.gcn.soDon,
                    label: `Số đơn: ${item.gcn.soDon}`,
                });
            }
            if (item.gcn?.maHoSo && !seen.has(`maHoSo_${item.gcn.maHoSo}`)) {
                seen.add(`maHoSo_${item.gcn.maHoSo}`);
                list.push({
                    value: item.gcn.maHoSo,
                    label: `Mã hồ sơ: ${item.gcn.maHoSo}`,
                });
            }
        });
        return list;
    }, [affidavits]);

    const fetchGCNs = async (searchValue, countryCode, page = 1, size = 10, overrides = {}) => {
        try {
            localStorage.setItem("partnerListPage", page);
            const cn = overrides.customerName !== undefined ? overrides.customerName : customerName;
            const pn = overrides.partnerName !== undefined ? overrides.partnerName : partnerName;
            const bn = overrides.brandName !== undefined ? overrides.brandName : brandName;
            const response = await callAPI({
                method: "post",
                endpoint: "/affidavit/list",
                data: {
                    soBang: searchValue,
                    customerName: cn,
                    partnerName: pn,
                    brandName: bn,
                    pageSize: size,
                    pageIndex: page,
                },
            });
            setAffidavits(response.data || []);
            setTotalItems(response.pagination?.totalItems || 0);
            setPageIndex(response.pagination?.pageIndex || 1);
            setPageSize(response.pagination?.pageSize || 10);
        } catch (error) {
            console.error("Lỗi khi lấy dữ liệu Affidavit:", error);
        }
    };

    const fetchCountries = async () => {
        try {
            const response = await callAPI({
                method: "post",
                endpoint: "/country/list",
                data: {},
            });
            setCountries(response);
        } catch (error) {
            console.error("Lỗi khi lấy dữ liệu quốc gia:", error);
        }
    };

    useEffect(() => {
        const savedPage = parseInt(localStorage.getItem("partnerListPage") || "1", 10);
        fetchCountries();
        fetchSharedFilterOptions().then((opts) => {
            setCustomerOptions(opts.customerOptions);
            setPartnerOptions(opts.partnerOptions);
            setBrandOptions(opts.brandOptions);
        });

        fetchGCNs("", "", savedPage, pageSize);
        localStorage.setItem("partnerListPage", "1");
    }, []);

    const handleClearFilters = () => {
        setSearchTerm("");
        setCustomerName("");
        setPartnerName("");
        setBrandName("");
        setPageIndex(1);
        fetchGCNs("", "", 1, pageSize, { customerName: "", partnerName: "", brandName: "" });
    };

    // Hàm xử lý xóa đối tác
    const handleDeletePartner = async () => {
        try {
            await callAPI({
                method: "post",
                endpoint: "/affidavit/delete",
                data: { id: partnerToDelete },
            });
            setShowDeleteModal(false);
            setPartnerToDelete(null);
            fetchGCNs(searchTerm, selectedCountry);
        } catch (error) {
            console.error("Lỗi khi xóa tờ khai Affidavit:", error);
        }
    };
    const formatOptions = (data, valueKey, labelKey) => {
        return data.map(item => ({
            value: item[valueKey],
            label: item[labelKey]
        }));
    };
    return (
        <div className="p-1 bg-gray-100 min-h-screen">
            <div className="bg-white p-4 rounded-lg shadow-md">
                <h2 className="text-2xl font-semibold text-gray-700 mb-4">📌 Danh sách đơn nộp tuyên thệ sử dụng - Affidavit</h2>
                <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-4">
                    <div className="w-full md:w-1/3">
                        <SearchCreatableSelect
                            value={searchTerm}
                            onChange={(val) => setSearchTerm(val)}
                            onSearch={(keyword) =>
                                fetchGCNs(keyword !== undefined ? keyword : searchTerm, selectedCountry, 1, pageSize)
                            }
                            options={searchOptions}
                            placeholder="🔍 Nhập số Affidavit, số bằng, số đơn hoặc mã hồ sơ"
                        />
                    </div>

                    <div className="flex gap-3 flex-wrap">
                        <button
                            onClick={() => fetchGCNs(searchTerm, selectedCountry, 1, pageSize)}
                            className="bg-[#009999] hover:bg-[#007a7a] text-white px-5 py-3 rounded-lg shadow-md transition"
                        >
                            Tìm kiếm
                        </button>
                        <button
                            onClick={() => setShowCreateModal(true)}
                            className="bg-[#009999] hover:bg-[#007a7a] text-white px-5 py-3 rounded-lg shadow-md transition"
                        >
                            + Thêm mới
                        </button>
                        <button
                            onClick={handleClearFilters}
                            className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-5 py-3 rounded-lg shadow-md transition"
                        >
                            Xóa lọc
                        </button>
                    </div>
                </div>
                <div className="flex flex-wrap gap-3">
                    <div className="w-full md:w-1/4">
                        <label className="block text-sm font-medium text-gray-700 mb-1 text-left">Chủ bằng</label>
                        <SearchCreatableSelect
                            value={customerName}
                            onChange={(val) => setCustomerName(val)}
                            onSearch={(keyword) =>
                                fetchGCNs(searchTerm, selectedCountry, 1, pageSize, {
                                    customerName: keyword !== undefined ? keyword : customerName,
                                })
                            }
                            options={customerOptions}
                            placeholder="Nhập tên chủ bằng"
                        />
                    </div>
                    <div className="w-full md:w-1/4">
                        <label className="block text-sm font-medium text-gray-700 mb-1 text-left">Đại diện SHCN</label>
                        <SearchCreatableSelect
                            value={partnerName}
                            onChange={(val) => setPartnerName(val)}
                            onSearch={(keyword) =>
                                fetchGCNs(searchTerm, selectedCountry, 1, pageSize, {
                                    partnerName: keyword !== undefined ? keyword : partnerName,
                                })
                            }
                            options={partnerOptions}
                            placeholder="Nhập tên đại diện SHCN"
                        />
                    </div>
                    <div className="w-full md:w-1/4">
                        <label className="block text-sm font-medium text-gray-700 mb-1 text-left">Nhãn hiệu</label>
                        <SearchCreatableSelect
                            value={brandName}
                            onChange={(val) => setBrandName(val)}
                            onSearch={(keyword) =>
                                fetchGCNs(searchTerm, selectedCountry, 1, pageSize, {
                                    brandName: keyword !== undefined ? keyword : brandName,
                                })
                            }
                            options={brandOptions}
                            placeholder="Nhập tên nhãn hiệu"
                        />
                    </div>
                </div>
            </div>
            <div className="mb-2 text-left text-gray-600 text-xl">
                {t("Tìm thấy")} <b className="text-blue-600">{totalItems}</b> {t("kết quả")}
            </div>
            <div className="overflow-x-auto mt-4 rounded-lg border shadow">
              <table className="w-full border-collapse bg-white text-sm overflow-hidden rounded-lg border shadow">
                <thead>
                    <tr className=" text-[#667085] text-center font-normal">
                        <th className="p-2 text-table">STT</th>
                        <th className="p-2 text-table">Số Affidavit</th>
                        <th className="p-2 text-table">Lần / Chu kỳ GH</th>
                        <th className="p-2 text-table">Loại tuyên thệ</th>
                        <th className="p-2 text-table">Trạng thái Affidavit</th>
                        <th className="p-2 text-table">Ngày nộp</th>
                        <th className="p-2 text-table">Ngày ghi nhận</th>
                        <th className="p-2 text-table">Số TB ghi nhận</th>
                        <th className="p-2 text-table">Ghi chú</th>

                        <th className="p-2 text-table">Số bằng</th>
                        <th className="p-2 text-table">Số đơn</th>
                        <th className="p-2 text-table">Mã hồ sơ</th>
                        <th className="p-2 text-table">Tên chủ bằng</th>
                        <th className="p-2 text-table">Đại diện SHCN</th>
                        <th className="p-2 text-table">Tên nhãn hiệu</th>
                        <th className="p-2 text-table">Hạn chót tuyên thệ</th>
                        <th className="p-2 text-table">Nhóm SPDV</th>
                        <th className="p-2 text-table">Ngày nộp đơn</th>
                        <th className="p-2 text-table">Ngày cấp bằng</th>
                        <th className="p-2 text-center text-table"></th>
                    </tr>
                </thead>
                <tbody>
                    {affidavits.map((affidavit, index) => (
                        <tr key={affidavit.id || index} className="group hover:bg-gray-100 text-center border-b relative">
                            <td className="p-2 text-table">{index + 1}</td>
                            <td
                                className="p-2 text-table text-blue-500 cursor-pointer hover:underline"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    navigate(`/affidavitedit/${affidavit.id}`);
                                }}
                            >
                                {affidavit.soAffidavit || `#${affidavit.id}`}
                            </td>
                            <td className="p-2 text-table">
                                Lần {affidavit.lanNop || 1} (Chu kỳ {affidavit.chuKyGiaHan ?? 0})
                            </td>
                            <td className="p-2 text-table">{getAffidavitTypeLabel(affidavit.loaiTuyenThe)}</td>
                            <td className="p-2 text-table">
                                <span className={`inline-block px-2 py-0.5 text-xs font-medium rounded-full border ${getAffidavitStatusBadgeClass(affidavit.trangThaiAffidavit)}`}>
                                    {getAffidavitStatusLabel(affidavit.trangThaiAffidavit)}
                                </span>
                            </td>
                            <td className="p-2 text-table">{affidavit.ngayNop}</td>
                            <td className="p-2 text-table">{affidavit.ngayGhiNhan}</td>
                            <td className="p-2 text-table">{affidavit.soThongBaoGhiNhan || "—"}</td>
                            <td className="p-2 text-table">{affidavit.ghiChu}</td>
                        
                            <td className="p-2 text-table">{affidavit.gcn?.soBang}</td>
                            <td className="p-2 text-table">{affidavit.gcn?.soDon}</td>
                            <td className="p-2 text-table">{affidavit.gcn?.maHoSo}</td>
                            <td className="p-2 text-table">{affidavit.gcn?.KhachHangCuoi?.tenKhachHang}</td>
                            <td className="p-2 text-table">{affidavit.gcn?.DoiTac?.tenDoiTac}</td>
                            <td className="p-2 text-table">{affidavit.gcn?.NhanHieu?.tenNhanHieu}</td>
                            <td className="p-2 text-table">{affidavit.gcn?.hanChotNopTuyenThe || affidavit.gcn?.hanNopTuyenThe}</td>
                            <td className="p-2 text-table">{affidavit.gcn?.dsNhomSPDV}</td>
                            <td className="p-2 text-table">{affidavit.gcn?.ngayNopDon}</td>
                            <td className="p-2 text-table">{affidavit.gcn?.ngayCapBang}</td>
                       
                         
                            <td className="p-2 relative">
                                {(role === "admin" || role === "staff") && (
                                    <div className="hidden group-hover:flex gap-2 absolute right-2 top-1/2 -translate-y-1/2 bg-white p-1 rounded shadow-md z-10">
                                        <button
                      className="px-3 py-1 bg-gray-200 rounded-md hover:bg-gray-300"
                      onClick={() => navigate(`/affidavitedit/${affidavit.id}`)}
                    >
                      📝
                    </button>
                    <button
                      className="px-3 py-1 bg-red-200 text-red-600 rounded-md hover:bg-red-300"
                      onClick={() => {
                        setPartnerToDelete(affidavit.id);
                        setShowDeleteModal(true);
                      }}
                    >
                      🗑️
                    </button>
                                    </div>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>

            </table>
      </div>
            <div className="mt-4 flex flex-col items-center space-y-2">
                {totalItems > 0 && (
                    <div className="text-sm text-gray-500 text-center ">
                        <span className="mr-1"></span>
                        <span className="font-medium text-gray-800">
                            {(pageIndex - 1) * pageSize + 1} - {Math.min(pageIndex * pageSize, totalItems)}
                        </span>
                        <span className="mx-1"> / </span>
                        <span className="font-medium text-gray-800">{totalItems}</span>
                        <span className="ml-1"></span>
                    </div>
                )}
                <Pagination
                    current={pageIndex}
                    total={totalItems}
                    pageSize={pageSize}
                    onChange={(page, size) => {
                        setPageIndex(page);
                        setPageSize(size);
                        fetchGCNs(searchTerm, selectedCountry, page, size)
                    }}
                    showSizeChanger
                    pageSizeOptions={['5', '10', '20', '50']}
                    locale={{ items_per_page: t("bản ghi") }}
                />
            </div>
            <Modal
                title="Xác nhận xóa"
                open={showDeleteModal}
                onOk={handleDeletePartner}
                onCancel={() => setShowDeleteModal(false)}
                okText="Xác nhận xóa"
                cancelText="Hủy"
                okButtonProps={{
                    className: "bg-red-500 hover:bg-red-600 text-white",
                }}
            >
                <p>Bạn có chắc chắn muốn xóa bản ghi Affidavit này không?</p>
            </Modal>

            <CreateFollowUpGcnModal_KH
                open={showCreateModal}
                onClose={() => setShowCreateModal(false)}
                flowType="AFF"
            />
        </div>
    );
}

export default AffidavitList;
