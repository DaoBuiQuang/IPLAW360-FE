import React, { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  PieChart, Users, Briefcase, Handshake, Globe, UserCheck,
  FileText, Settings, Tag, ShoppingCart, LayoutDashboard,
  Key, User, ChevronDown, ChevronUp, DollarSign, Search, FileSignature, BarChart3, Stamp, Timer, Calendar,
  FolderKanban, Shield, ClipboardCheck, UploadCloud, Building2, Clock, XCircle, AlertCircle, BarChart3 as HistoryBarIcon
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { openPath, setOpenAtLevel } from "../features/uiSlice";
import { isTimesheetOnlyRole, isTraineeRole, isAdminRole, TIMESHEET_HOME } from "../features/accountRoles";
import callAPI from "../utils/api";
import { fetchAutoFillSettings } from "../containers/AutoFillImport/autoFillSettingsService";
import { ENABLE_SYSTEM_IMPORT } from "../containers/SystemImport/systemImportConfig";
import logoweb from "../assets/image/logo-web-big.jpg";

function MenuLeft() {
  const location = useLocation();
  const role = useSelector((state) => state.auth.role);
  const timesheetOnly = isTimesheetOnlyRole(role);
  const isTrainee = isTraineeRole(role);
  const isAdmin = isAdminRole(role);
  const [traineePendingCount, setTraineePendingCount] = useState(0);
  const [daiDienIncompleteCount, setDaiDienIncompleteCount] = useState(0);
  const { t } = useTranslation();

  // ✅ Dùng Redux thay cho useState
  const dispatch = useDispatch();
  const openMenu = useSelector((s) => s.ui.openMenu);
  const autoFillSettings = useSelector((s) => s.ui.autoFillSettings);
  const showImportApprovalMenus = Boolean(
    autoFillSettings?.loaded && autoFillSettings?.requireApproval
  );
  const pendingSystemApprovalCount = Number(
    autoFillSettings?.pendingSystemApprovalCount || 0
  );

  useEffect(() => {
    if (!timesheetOnly && !isTrainee && role && !autoFillSettings?.loaded) {
      fetchAutoFillSettings(dispatch);
    }
  }, [dispatch, timesheetOnly, isTrainee, role, autoFillSettings?.loaded]);
  useEffect(() => {
    if (timesheetOnly) dispatch(openPath({ path: [{ parent: "root", key: "timesheet" }] }));
  }, [dispatch, timesheetOnly]);

  useEffect(() => {
    if (!timesheetOnly && location.pathname.startsWith("/vn/import")) {
      dispatch(
        openPath({
          path: [
            { parent: "root", key: "vietnam" },
            { parent: "vietnam", key: "quanlynhaplieu_vn" },
          ],
        })
      );
    }
    if (!timesheetOnly && location.pathname.startsWith("/system/import")) {
      dispatch(
        openPath({
          path: [{ parent: "root", key: "system" }],
        })
      );
    }
  }, [dispatch, location.pathname, timesheetOnly]);

  useEffect(() => {
    if (!isAdmin) return;
    let active = true;
    const fetchPending = async () => {
      try {
        const res = await callAPI({ method: "get", endpoint: "/trainee-requests/pending-count" });
        if (active) setTraineePendingCount(Number(res?.pendingCount || 0));
      } catch {
        // Im lặng nếu BE chưa sẵn sàng
      }
      try {
        const ddRes = await callAPI({ method: "get", endpoint: "/dai-dien-shtt/incomplete-summary" });
        if (active) setDaiDienIncompleteCount(Number(ddRes?.totalIncomplete || 0));
      } catch {
        // Im lặng nếu BE chưa sẵn sàng
      }
    };
    fetchPending();
    const timer = setInterval(fetchPending, 60000);
    window.addEventListener("trainee:requests-updated", fetchPending);
    return () => {
      active = false;
      clearInterval(timer);
      window.removeEventListener("trainee:requests-updated", fetchPending);
    };
  }, [isAdmin]);

  const navLinkClass = ({ isActive }) =>
    `flex items-center space-x-2 p-2 rounded-lg w-full transition 
    ${isActive
      ? "border border-[#009999] text-[#009999] fill-[#009999]"
      : "hover:border hover:border-[#009999] hover:text-[#009999] hover:fill-[#009999]"}`;

  // Trạng thái mở menu con cấp 2 theo URL (tham khảo mô hình Timesheet)
  const isDonDangKyVNOpen =
    !location.pathname.includes("_kh") &&
    !location.pathname.includes("report") &&
    (location.pathname.startsWith("/applicationlist") ||
      location.pathname.startsWith("/applicationadd") ||
      location.pathname.startsWith("/applicationedit") ||
      location.pathname.startsWith("/applicationdetail") ||
      location.pathname.startsWith("/application_sd_nh_vn") ||
      location.pathname.startsWith("/application_td_nh_vn") ||
      location.pathname.startsWith("/application_cq_nh_vn"));

  const isGcnVNOpen =
    !location.pathname.includes("_cam") &&
    !location.pathname.includes("_kh") &&
    (location.pathname.startsWith("/gcn_nh") ||
      location.pathname.startsWith("/gcn_sd_nh_vn") ||
      location.pathname.startsWith("/gcn_cq_nh_vn") ||
      location.pathname.startsWith("/gcn_gh_nh_vn") ||
      location.pathname.startsWith("/gcn_cl_nh_vn") ||
      location.pathname.startsWith("/application_gh_nh_vn") ||
      location.pathname.startsWith("/application_sd_gcn_nh_vn") ||
      location.pathname.startsWith("/application_cl_gcn_nh_vn"));

  const isDonDangKyKHOpen =
    !location.pathname.includes("report") &&
    (location.pathname.startsWith("/applicationlist_kh") ||
      location.pathname.startsWith("/applicationadd_kh") ||
      location.pathname.startsWith("/applicationedit_kh") ||
      location.pathname.startsWith("/applicationdetail_kh") ||
      location.pathname.startsWith("/application_sd_nh_kh") ||
      location.pathname.startsWith("/application_td_nh_kh") ||
      location.pathname.startsWith("/application_cq_nh_kh"));

  const isGcnKHOpen =
    location.pathname.startsWith("/gcn_nh_cam") ||
    location.pathname.startsWith("/application_gh_nh_kh") ||
    location.pathname.startsWith("/application_sd_gcn_nh_kh") ||
    location.pathname.startsWith("/gcn_cq_nh_kh") ||
    location.pathname.startsWith("/gcn_lx_nh_kh") ||
    location.pathname.startsWith("/affidavit");

  // ✅ Duy nhất 1 renderMenuGroup dùng Redux openMenu + setOpenAtLevel
  const renderMenuGroup = (parentKey, key, title, iconRenderer, children, options = {}) => {
    if (timesheetOnly && parentKey === "root" && key !== "timesheet") return null;
    const isOpen = openMenu[parentKey] === key;
    const defaultClosed = "hover:border hover:border-[#009999] hover:text-[#009999]";
    const defaultOpen = "border border-[#009999] text-[#009999]";
    const btnCls = isOpen
      ? (options.openButtonClass || defaultOpen)
      : (options.buttonClass || defaultClosed);
    return (
      <li>
        <button
          onClick={() => dispatch(setOpenAtLevel({ parent: parentKey, key }))}
          className={`flex items-center justify-between p-2 rounded-lg w-full transition ${btnCls}`}
        >
          <div className="flex items-center space-x-2">
            {iconRenderer?.(isOpen)}
            <span>{title}</span>
          </div>
          {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>

        {isOpen && <ul className="ml-6 mt-1 space-y-1 text-sm">{children}</ul>}
      </li>
    );
  };

  return (
    <aside className="bg-white w-[280px] h-screen shadow-md flex flex-col overflow-y-auto">
      {/* Logo */}
      <NavLink
        to={timesheetOnly ? TIMESHEET_HOME : "/"}
        className="p-2 flex justify-center hover:opacity-80 transition-opacity"
      >
        <img src="https://ipac.vn/image/catalog/brands/LOGO-chuan-mau-2.png" alt="Logo" className="w-32" />
      </NavLink>

      <nav className="flex-1 px-4 py-4">
        <ul className="space-y-2 text-[#009999] text-sm font-bold">
          {/*{role === "admin" && <li><NavLink to="/email-test" className={navLinkClass}>Email thử</NavLink></li>}
          {/* ════════════════════════════════════
               TIMESHEET — menu tổng (mọi role đều thấy)
              ════════════════════════════════════ */}
          {renderMenuGroup(
            "root",
            "timesheet",
            "TIMESHEET",
            (open) => <Timer size={16} color={open ? "#009999" : undefined} />,
            <>
              {/* ── MYTIME — NavLink trực tiếp vào trang + ROUTINES sub ── */}
              <li>
                <NavLink to="/timesheet/mytime" className={navLinkClass}>
                  <User size={14} />
                  <span className="text-left w-full">MYTIME</span>
                </NavLink>
                {/* ROUTINES: hiện ra khi đang ở trang MYTIME hoặc các trang ROUTINES */}
                {location.pathname.startsWith("/timesheet/mytime") || location.pathname.startsWith("/dscongviec") ? (
                  <ul className="ml-5 mt-1 space-y-1 text-sm">
                    <li>
                      <NavLink to="/dscongviec_list" className={navLinkClass}>
                        <Briefcase size={13} />
                        <span className="text-left w-full">ROUTINES</span>
                      </NavLink>
                    </li>
                  </ul>
                ) : null}
              </li>

              {/* ── MYTEAM — Manager hoặc Admin xem ── */}
              {(role === "manager" || role === "admin" || role === "ceo") && (
                <li>
                  <NavLink to="/timesheet/myteam" className={navLinkClass}>
                    <Users size={14} />
                    <span className="text-left w-full">MYTEAM</span>
                  </NavLink>
                  {/* TEAMWORK: hiện khi đang ở MYTEAM hoặc TEAMWORK */}
                  {(location.pathname.startsWith("/timesheet/myteam") || location.pathname.startsWith("/timesheet/teamwork")) ? (
                    <ul className="ml-5 mt-1 space-y-1 text-sm">
                      <li>
                        <NavLink to="/timesheet/teamwork" className={navLinkClass}>
                          <FileText size={13} />
                          <span className="text-left w-full">TEAMWORK</span>
                        </NavLink>
                      </li>
                    </ul>
                  ) : null}
                </li>
              )}

              {/* ── QUẢN LÝ TEAM — Chỉ Admin/CEO ── */}
              {(role === "admin" || role === "ceo") && (
                <li>
                  <NavLink to="/teamlist" className={navLinkClass}>
                    <UserCheck size={14} />
                    <span className="text-left w-full">QUẢN LÝ TEAM</span>
                  </NavLink>
                </li>
              )}

              {/* ── MYOFFICE — chỉ CEO/Admin ── */}
              {(role === "admin" || role === "ceo") && (
                <li>
                  <NavLink to="/timesheet/myoffice" className={navLinkClass}>
                    <BarChart3 size={14} />
                    <span className="text-left w-full">MYOFFICE</span>
                  </NavLink>
                  {/* OFFICEWORK: hiện khi đang ở MYOFFICE hoặc OFFICEWORK */}
                  {(location.pathname.startsWith("/timesheet/myoffice") || location.pathname.startsWith("/timesheet/officework")) ? (
                    <ul className="ml-5 mt-1 space-y-1 text-sm">
                      <li>
                        <NavLink to="/timesheet/officework" className={navLinkClass}>
                          <FileText size={13} />
                          <span className="text-left w-full">OFFICEWORK</span>
                        </NavLink>
                      </li>
                    </ul>
                  ) : null}
                </li>
              )}

              {/* ── MATTER — Xem hồ sơ vụ việc của nhân sự (tất cả các role) ── */}
              <li>
                <NavLink to="/timesheet/matter" className={navLinkClass}>
                  <FolderKanban size={14} />
                  <span className="text-left w-full">MATTER</span>
                </NavLink>
              </li>
            </>
          )}



          {/* VIỆT NAM */}
          {renderMenuGroup(
            "root",
            "vietnam",
            "VIỆT NAM",
            (open) => <img
              src="https://flagcdn.com/w20/vn.png"
              alt="Vietnam flag"
              width={20}
              height={14}
              style={{ borderRadius: 2 }}
            />,
            <>
              {!isTrainee &&
                renderMenuGroup(
                  "vietnam",
                  "quanlynhaplieu_vn",
                  "Quản lý nhập liệu",
                  () => <UploadCloud size={16} color="#ea580c" />,
                  <>
                    <li>
                      <NavLink to="/vn/import/overview" className={navLinkClass}>
                        <LayoutDashboard size={14} />
                        <span className="text-left w-full">Tổng quan</span>
                      </NavLink>
                    </li>
                    <li>
                      <NavLink to="/vn/import/upload" className={navLinkClass}>
                        <UploadCloud size={14} />
                        <span className="text-left w-full">Tải tệp nhập liệu</span>
                      </NavLink>
                    </li>
                    {showImportApprovalMenus && (
                      <>
                        <li>
                          <NavLink to="/vn/import/queue/pending" className={navLinkClass}>
                            <Clock size={14} />
                            <span className="text-left w-full">Chờ phê duyệt</span>
                          </NavLink>
                        </li>
                        <li>
                          <NavLink to="/vn/import/queue/rejected" className={navLinkClass}>
                            <XCircle size={14} />
                            <span className="text-left w-full">Bị từ chối</span>
                          </NavLink>
                        </li>
                      </>
                    )}
                    <li>
                      <NavLink to="/vn/import/history" className={navLinkClass}>
                        <HistoryBarIcon size={14} />
                        <span className="text-left w-full">Lịch sử Import</span>
                      </NavLink>
                    </li>
                    <li>
                      <NavLink to="/vn/import/errors" className={navLinkClass}>
                        <AlertCircle size={14} />
                        <span className="text-left w-full">Báo cáo lỗi</span>
                      </NavLink>
                    </li>
                  </>,
                  {
                    buttonClass:
                      "text-orange-600 bg-orange-50/70 border border-orange-200 hover:border-orange-500 hover:bg-orange-100/70 font-bold",
                    openButtonClass:
                      "border border-orange-500 bg-orange-50 text-orange-700 font-bold",
                  }
                )}

              {renderMenuGroup(
                "vietnam",
                "nhanhieu",
                "Nhãn hiệu",
                (open) => <Tag size={16} color={open ? "#009999" : undefined} />,
                <>
                  {/* 1. Đơn đăng ký */}
                  <li>
                    <NavLink to="/applicationlist" className={navLinkClass}>
                      <FileText size={14} />
                      <span className="text-left w-full">Đơn đăng ký</span>
                    </NavLink>
                    {isDonDangKyVNOpen && (
                      <ul className="ml-5 mt-1 space-y-1">
                        <li>
                          <NavLink to="/application_sd_nh_vnlist" className={navLinkClass}>
                            <FileText size={14} />
                            <span className="text-left w-full">Đơn sửa đổi</span>
                          </NavLink>
                        </li>
                        <li>
                          <NavLink to="/application_td_nh_vnlist" className={navLinkClass}>
                            <FileText size={14} />
                            <span className="text-left w-full">Đơn tách</span>
                          </NavLink>
                        </li>
                        <li>
                          <NavLink to="/application_cq_nh_vnlist" className={navLinkClass}>
                            <FileText size={14} />
                            <span className="text-left w-full">Đơn chuyển quyền sở hữu</span>
                          </NavLink>
                        </li>
                      </ul>
                    )}
                  </li>

                  {/* 2. Giấy chứng nhận */}
                  <li>
                    <NavLink to="/gcn_nhlist" className={navLinkClass}>
                      <FileText size={14} />
                      <span className="text-left w-full">Giấy chứng nhận (Văn bằng)</span>
                    </NavLink>
                    {isGcnVNOpen && (
                      <ul className="ml-5 mt-1 space-y-1">
                        <li>
                          <NavLink to="/application_gh_nh_vn_list" className={navLinkClass}>
                            <FileText size={14} />
                            <span className="text-left w-full">Đơn gia hạn GCN</span>
                          </NavLink>
                        </li>
                        <li>
                          <NavLink to="/application_sd_gcn_nh_vnlist" className={navLinkClass}>
                            <FileText size={14} />
                            <span className="text-left w-full">Đơn sửa đổi GCN</span>
                          </NavLink>
                        </li>
                        <li>
                          <NavLink to="/gcn_cq_nh_vnlist" className={navLinkClass}>
                            <FileText size={14} />
                            <span className="text-left w-full">Đơn chuyển nhượng GCN</span>
                          </NavLink>
                        </li>
                        <li>
                          <NavLink to="/application_cl_gcn_nh_vnlist" className={navLinkClass}>
                            <FileText size={14} />
                            <span className="text-left w-full">Đơn cấp lại GCN</span>
                          </NavLink>
                        </li>
                      </ul>
                    )}
                  </li>

                  {/* 3. Tra cứu nhãn hiệu */}
                  <li>
                    <NavLink to="/brandlist" className={navLinkClass}>
                      <Search size={14} />
                      <span className="text-left w-full">Tra cứu nhãn hiệu</span>
                    </NavLink>
                  </li>
                </>
              )}

              {renderMenuGroup(
                "vietnam",
                "kieudang",
                "Kiểu dáng CN",
                (open) => <LayoutDashboard size={16} color={open ? "#009999" : undefined} />,
                <></>
              )}

              {renderMenuGroup(
                "vietnam",
                "sangche",
                "Sáng chế & GPHI",
                (open) => <Briefcase size={16} color={open ? "#009999" : undefined} />,
                <></>
              )}

              {renderMenuGroup(
                "vietnam",
                "banquyen",
                "Bản quyền",
                (open) => <FileText size={16} color={open ? "#009999" : undefined} />,
                <></>
              )}

              <NavLink to="/generaladvicelist_vn" className={navLinkClass}>
                <FileText size={14} />
                <span className="text-left w-full">Danh sách tư vấn chung</span>
              </NavLink>
              <li>
                <NavLink to="/caselist" className={navLinkClass}>
                  <FileText size={14} />
                  <span className="text-left w-full">Danh sách nghiệp vụ</span>
                </NavLink>
              </li>

              {renderMenuGroup(
                "vietnam",
                "billing",
                "Thanh toán",
                (open) => <DollarSign size={16} color={open ? "#009999" : undefined} />,
                <>
                  <li>
                    <NavLink to="/vuviec_bill" className={navLinkClass}>
                      <FileText size={14} />
                      <span className="text-left w-full">Nghiệp vụ yêu cầu thanh toán</span>
                    </NavLink>
                  </li>
                  <li>
                    <NavLink to="/vuviec_bill_chua_duyet" className={navLinkClass}>
                      <FileText size={14} />
                      <span className="text-left w-full">Nghiệp vụ yêu cầu thanh toán chưa duyệt</span>
                    </NavLink>
                  </li>
                  <li>
                    <NavLink to="/vuviec_bill_tu_choi" className={navLinkClass}>
                      <FileText size={14} />
                      <span className="text-left w-full">Nghiệp vụ bị từ chối yêu cầu thanh toán</span>
                    </NavLink>
                  </li>
                  <li>
                    <NavLink to="/vuviec_bill_da_duyet" className={navLinkClass}>
                      <FileText size={14} />
                      <span className="text-left w-full">Nghiệp vụ yêu cầu thanh toán đã duyệt</span>
                    </NavLink>
                  </li>
                  <li>
                    <NavLink to="/debitnote_list" className={navLinkClass}>
                      <FileText size={14} />
                      <span className="text-left w-full">Đề nghị thanh toán (DebitNote)</span>
                    </NavLink>
                  </li>
                </>
              )}

              {renderMenuGroup(
                "vietnam",
                "baocao",
                "Báo cáo - Thống kê",
                (open) => <PieChart size={16} color={open ? "#009999" : undefined} />,
                <></>
              )}
            </>
          )}

          {/* CAMPUCHIA */}
          {renderMenuGroup(
            "root",
            "cambodia",
            "CAMPUCHIA",
            (open) => <img
              src="https://flagcdn.com/w20/kh.png"
              alt="Cambodia flag"
              width={20}
              height={14}
              style={{ borderRadius: 2 }}
            />,
            <>
              {renderMenuGroup(
                "cambodia",
                "nhanhieu_kh",
                "Nhãn hiệu",
                (open) => <Tag size={16} color={open ? "#009999" : undefined} />,
                <>
                  {/* 1. Đơn đăng ký */}
                  <li>
                    <NavLink to="/applicationlist_kh" className={navLinkClass}>
                      <FileText size={14} />
                      <span className="text-left w-full">Đơn đăng ký</span>
                    </NavLink>
                    {isDonDangKyKHOpen && (
                      <ul className="ml-5 mt-1 space-y-1">
                        <li>
                          <NavLink to="/application_sd_nh_khlist" className={navLinkClass}>
                            <FileText size={14} />
                            <span className="text-left w-full">Đơn sửa đổi</span>
                          </NavLink>
                        </li>
                        <li>
                          <NavLink to="/application_td_nh_khlist" className={navLinkClass}>
                            <FileText size={14} />
                            <span className="text-left w-full">Đơn tách</span>
                          </NavLink>
                        </li>
                        <li>
                          <NavLink to="/application_cq_nh_khlist" className={navLinkClass}>
                            <FileText size={14} />
                            <span className="text-left w-full">Đơn chuyển quyền sở hữu</span>
                          </NavLink>
                        </li>
                      </ul>
                    )}
                  </li>

                  {/* 2. Giấy chứng nhận */}
                  <li>
                    <NavLink to="/gcn_nh_camlist" className={navLinkClass}>
                      <FileText size={14} />
                      <span className="text-left w-full">Giấy chứng nhận (Văn bằng)</span>
                    </NavLink>
                    {isGcnKHOpen && (
                      <ul className="ml-5 mt-1 space-y-1">
                        <li>
                          <NavLink to="/application_gh_nh_kh_list" className={navLinkClass}>
                            <FileText size={14} />
                            <span className="text-left w-full">Đơn gia hạn GCN</span>
                          </NavLink>
                        </li>
                        <li>
                          <NavLink to="/application_sd_gcn_nh_khlist" className={navLinkClass}>
                            <FileText size={14} />
                            <span className="text-left w-full">Đơn sửa đổi GCN</span>
                          </NavLink>
                        </li>
                        <li>
                          <NavLink to="/affidavitlist" className={navLinkClass}>
                            <FileText size={14} />
                            <span className="text-left w-full">Đơn nộp tuyên thệ sử dụng - Affidavit</span>
                          </NavLink>
                        </li>
                        <li>
                          <NavLink to="/gcn_cq_nh_kh_list" className={navLinkClass}>
                            <FileText size={14} />
                            <span className="text-left w-full">Chuyển nhượng văn bằng</span>
                          </NavLink>
                        </li>
                        <li>
                          <NavLink to="/gcn_lx_nh_kh_list" className={navLinkClass}>
                            <FileText size={14} />
                            <span className="text-left w-full">Hợp đồng Li-xăng</span>
                          </NavLink>
                        </li>
                      </ul>
                    )}
                  </li>

                  {/* 3. Tra cứu nhãn hiệu */}
                  <li>
                    <NavLink to="/brandlist" className={navLinkClass}>
                      <Search size={14} />
                      <span className="text-left w-full">Tra cứu nhãn hiệu</span>
                    </NavLink>
                  </li>
                </>
              )}

              {renderMenuGroup(
                "cambodia",
                "kieudang",
                "Kiểu dáng CN",
                (open) => <LayoutDashboard size={16} color={open ? "#009999" : undefined} />,
                <></>
              )}

              {renderMenuGroup(
                "cambodia",
                "sangche",
                "Sáng chế & GPHI",
                (open) => <Briefcase size={16} color={open ? "#009999" : undefined} />,
                <></>
              )}

              {renderMenuGroup(
                "cambodia",
                "banquyen",
                "Bản quyền",
                (open) => <FileText size={16} color={open ? "#009999" : undefined} />,
                <></>
              )}

              <NavLink to="/generaladvicelist_kh" className={navLinkClass}>
                <FileText size={14} />
                <span className="text-left w-full">Danh sách tư vấn chung</span>
              </NavLink>

              <li>
                <NavLink to="/case_khlist" className={navLinkClass}>
                  <FileText size={14} />
                  <span className="text-left w-full">Danh sách vụ việc</span>
                </NavLink>
              </li>

              {renderMenuGroup(
                "cambodia",
                "billing",
                "Thanh toán",
                (open) => <DollarSign size={16} color={open ? "#009999" : undefined} />,
                <>
                  <li>
                    <NavLink to="/vuviec_bill_kh" className={navLinkClass}>
                      <FileText size={14} />
                      <span className="text-left w-full">Nghiệp vụ yêu cầu thanh toán</span>
                    </NavLink>
                  </li>
                  <li>
                    <NavLink to="/vuviec_bill_kh_tu_choi" className={navLinkClass}>
                      <FileText size={14} />
                      <span className="text-left w-full">Nghiệp vụ yêu cầu thanh toán bị từ chối</span>
                    </NavLink>
                  </li>
                  <li>
                    <NavLink to="/vuviec_bill_kh_chua_duyet" className={navLinkClass}>
                      <FileText size={14} />
                      <span className="text-left w-full">Nghiệp vụ yêu cầu thanh toán chưa duyệt</span>
                    </NavLink>
                  </li>
                  <li>
                    <NavLink to="/vuviec_bill_kh_da_duyet" className={navLinkClass}>
                      <FileText size={14} />
                      <span className="text-left w-full">Nghiệp vụ yêu cầu thanh toán được duyệt</span>
                    </NavLink>
                  </li>
                  <li>
                    <NavLink to="/debitnote_kh_list" className={navLinkClass}>
                      <FileText size={14} />
                      <span className="text-left w-full">Đề nghị thanh toán (DebitNote)</span>
                    </NavLink>
                  </li>
                </>
              )}

              {renderMenuGroup(
                "cambodia",
                "baocao",
                "Báo cáo - Thống kê",
                (open) => <PieChart size={16} color={open ? "#009999" : undefined} />,
                <></>
              )}
            </>
          )}

          {/* TÌM KIẾM */}
          {renderMenuGroup(
            "root",
            "timkiem",
            "Tìm kiếm",
            (open) => <Search size={16} color={open ? "#009999" : undefined} />,
            <>
              <li>
                <NavLink to="/vuviec_bill_full_all" className={navLinkClass}>
                  <FileText size={14} />
                  <span className="text-left w-full">Danh sách nghiệp vụ đã yêu cầu thanh toán</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/vuviec_bill_chua_duyet_all" className={navLinkClass}>
                  <FileText size={14} />
                  <span className="text-left w-full">Danh sách nghiệp vụ chưa duyệt</span>
                </NavLink>
              </li>
                <li>
                <NavLink to="/vuviec_bill_da_duyet_all" className={navLinkClass}>
                  <FileText size={14} />
                  <span className="text-left w-full">Danh sách nghiệp vụ đã duyệt</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/debitnote_list_all" className={navLinkClass}>
                  <FileText size={14} />
                  <span className="text-left w-full">Đề nghị thanh toán (DebitNote)</span>
                </NavLink>
              </li>
            </>
          )}

          {/* HỆ THỐNG — Quản lý nhân sự & Quản lý team bên trong chỉ dành cho Admin/CEO */}
          {renderMenuGroup(
            "root",
            "system",
            "Hệ thống",
            (open) => <Settings size={16} color={open ? "#009999" : undefined} />,
            <>
              {ENABLE_SYSTEM_IMPORT && !isTrainee && (
                <li className="mb-1">
                  <NavLink
                    to="/system/import"
                    className={({ isActive }) =>
                      `flex items-center space-x-2 p-2 rounded-lg w-full transition font-semibold border ${
                        isActive
                          ? "bg-orange-600 text-white border-orange-600 shadow-sm"
                          : "bg-orange-50 text-orange-700 border-orange-300 hover:bg-orange-100 hover:border-orange-500"
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <UploadCloud size={14} className="shrink-0" />
                        <span className="text-left w-full">Nhập dữ liệu (Excel)</span>
                        {isAdmin && showImportApprovalMenus && pendingSystemApprovalCount > 0 && (
                          <span
                            className={`ml-auto px-1.5 py-0.5 text-[10px] font-bold rounded-full ${
                              isActive ? "bg-white text-orange-600" : "bg-orange-600 text-white"
                            }`}
                          >
                            {pendingSystemApprovalCount}
                          </span>
                        )}
                      </>
                    )}
                  </NavLink>
                </li>
              )}
              <li>
                <NavLink to="/customerlist" className={navLinkClass}>
                  <Users size={14} />
                  <span className="text-left w-full">{t("khachHang")}</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/power-of-attorneylist" className={navLinkClass}>
                  <FileSignature size={14} />
                  <span className="text-left w-full">{t("Giấy ủy quyền")}</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/partnerlist" className={navLinkClass}>
                  <Handshake size={14} />
                  <span className="text-left w-full">{t("doiTac")}</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/dai-dien-shtt-list" className={navLinkClass}>
                  <Building2 size={14} />
                  <span className="text-left w-full">Đại diện SHCN</span>
                  {isAdmin && daiDienIncompleteCount > 0 && (
                    <span className="ml-auto px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-amber-500 text-white">
                      {daiDienIncompleteCount}
                    </span>
                  )}
                </NavLink>
              </li>
              <li>
                <NavLink to="/brandlist" className={navLinkClass}>
                  <Tag size={14} />
                  <span className="text-left w-full">{t("nhanHieu")}</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/grouplist" className={navLinkClass}>
                  <Users size={14} />
                  <span className="text-left w-full">{"Nhóm khách hàng"}</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/contactpersonlist" className={navLinkClass}>
                  <Users size={14} />
                  <span className="text-left w-full">{"Người liên hệ"}</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/joblist" className={navLinkClass}>
                  <Briefcase size={14} />
                  <span className="text-left w-full">{t("nganhNghe")}</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/countrylist" className={navLinkClass}>
                  <Globe size={14} />
                  <span className="text-left w-full">{t("quocGia")}</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/productandserviceslist" className={navLinkClass}>
                  <ShoppingCart size={14} />
                  <span className="text-left w-full">{t("sanPhamDichVu")}</span>
                </NavLink>
              </li>
              {(role === "admin" || role === "ceo") && (
                <>
                  <li>
                    <NavLink to="/employeelist" className={navLinkClass}>
                      <UserCheck size={14} />
                      <span className="text-left w-full">Nhân viên</span>
                    </NavLink>
                  </li>
                  <li>
                    <NavLink to="/teamlist" className={navLinkClass}>
                      <Users size={14} />
                      <span className="text-left w-full">Quản lý Team</span>
                    </NavLink>
                  </li>
                  <li>
                    <NavLink to="/stafflist" className={navLinkClass}>
                      <Shield size={14} />
                      <span className="text-left w-full">Tài khoản</span>
                    </NavLink>
                  </li>
                  <li>
                    <NavLink to="/trainee-management" className={navLinkClass}>
                      <ClipboardCheck size={14} />
                      <span className="text-left w-full flex items-center justify-between">
                        <span>Quản lý TTS</span>
                        {traineePendingCount > 0 && (
                          <span className="ml-2 px-1.5 py-0.5 text-[11px] font-bold bg-red-500 text-white rounded-full leading-none">
                            {traineePendingCount}
                          </span>
                        )}
                      </span>
                    </NavLink>
                  </li>
                </>
              )}
            </>
          )}

          {/* QUẢN TRỊ */}
          {renderMenuGroup(
            "root",
            "settings",
            "Quản trị",
            (open) => <User size={16} color={open ? "#009999" : undefined} />,
            <>
              {isTrainee && (
                <li>
                  <NavLink to="/trainee/my-requests" className={navLinkClass}>
                    <ClipboardCheck size={14} />
                    <span className="text-left w-full">Yêu cầu của tôi</span>
                  </NavLink>
                </li>
              )}
              <li>
                <NavLink to="/changepassword" className={navLinkClass}>
                  <Key size={14} />
                  <span className="text-left w-full">{t("doiMatKhau")}</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/profile" className={navLinkClass}>
                  <User size={14} />
                  <span className="text-left w-full">{t("thongTinTaiKhoan")}</span>
                </NavLink>
              </li>
            </>
          )}

          {/* BÁO CÁO THỐNG KÊ — Chỉ Admin/CEO */}
          {(role === "admin" || role === "ceo") &&
            renderMenuGroup(
              "root",
              "reports",
              "Báo cáo thống kê",
              (open) => <BarChart3 size={16} color={open ? "#009999" : undefined} />,
              <>
                <li>
                  <NavLink to="/applicationlist_vn_report" className={navLinkClass}>
                    <Stamp size={14} />
                    <span className="text-left w-full">
                      {t("Báo cáo về đơn đăng ký nhãn hiệu Việt Nam")}
                    </span>
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/applicationlist_kh_report" className={navLinkClass}>
                    <Stamp size={14} />
                    <span className="text-left w-full">
                      {t("Báo cáo về đơn đăng ký nhãn hiệu Campuchia")}
                    </span>
                  </NavLink>
                </li>
              </>
            )}

        </ul>
      </nav>
    </aside>
  );
}

export default MenuLeft;
