import React from "react";
import { Link, useLocation } from "react-router-dom";
import UserDropdown from "components/Dropdowns/UserDropdown";
import { useTranslation } from "react-i18next";

export default function Sidebar() {
  const [collapseShow, setCollapseShow] = React.useState("hidden");
  const { t } = useTranslation();
  const location = useLocation();

  const isActive = (path) => {
    if (path === "/admin/dashboard") {
      return location.pathname === "/admin/dashboard" || location.pathname === "/admin";
    }
    return location.pathname.startsWith(path);
  };

  const navItems = [
    {
      name: t("dashboard", "Tổng quan"),
      path: "/admin/dashboard",
      icon: "fas fa-tv",
    },
    {
      name: t("manage_users", "Quản lý Người dùng"),
      path: "/admin/users",
      icon: "fas fa-users",
    },
    {
      name: t("manage_job_posts", "Quản lý Tin tuyển dụng"),
      path: "/admin/job-posts",
      icon: "fas fa-briefcase",
    },
    {
      name: t("manage_job_posts_hidden", "Tin ẩn & Từ chối"),
      path: "/admin/job-hidden",
      icon: "fas fa-eye-slash",
    },
    {
      name: t("approve_job_posts", "Phê duyệt Bài đăng"),
      path: "/admin/job-approval",
      icon: "fas fa-check-circle",
    },
    {
      name: t("manage_skills", "Quản lý Kỹ năng"),
      path: "/admin/skills",
      icon: "fas fa-laptop-code",
    },
  ];

  return (
    <>
      <nav className="md:left-0 md:block md:fixed md:top-0 md:bottom-0 md:overflow-y-auto md:flex-row md:flex-nowrap md:overflow-hidden bg-white border-r border-gray-200 flex flex-wrap items-center justify-between relative md:w-64 z-40 py-5 px-5 shadow-sm">
        <div className="md:flex-col md:items-stretch md:min-h-full md:flex-nowrap px-0 flex flex-wrap items-center justify-between w-full mx-auto">
          
          {/* Mobile Toggler */}
          <button
            className="cursor-pointer text-gray-600 md:hidden px-3 py-1 text-xl leading-none bg-transparent rounded"
            type="button"
            onClick={() => setCollapseShow("bg-white m-2 py-3 px-6 shadow-2xl")}
          >
            <i className="fas fa-bars"></i>
          </button>
          
          {/* Brand Logo */}
          <Link
            className="flex items-center gap-2.5 py-2 group"
            to="/admin/dashboard"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-white shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform flex-shrink-0">
              <i className="fas fa-terminal text-sm"></i>
            </div>
            <div className="flex flex-col text-left">
              <span className="text-base font-bold tracking-tight text-gray-900 leading-none">
                IT<span className="text-emerald-600"> Job</span>
              </span>
              <span className="text-[9px] text-emerald-600 font-bold tracking-wider uppercase mt-1">
                Admin Portal
              </span>
            </div>
          </Link>

          {/* User Profile for Mobile */}
          <ul className="md:hidden items-center flex flex-wrap list-none">
            <li className="inline-block relative">
              <UserDropdown />
            </li>
          </ul>

          {/* Collapse Menu */}
          <div
            className={
              "md:flex md:flex-col md:items-stretch md:opacity-100 md:relative md:mt-4 md:shadow-none shadow absolute top-0 left-0 right-0 z-40 overflow-y-auto overflow-x-hidden h-auto items-center flex-1 rounded " +
              collapseShow
            }
          >
            {/* Collapse header for Mobile */}
            <div className="md:min-w-full md:hidden block pb-4 mb-4 border-b border-gray-200">
              <div className="flex flex-wrap items-center justify-between">
                <Link
                  className="flex items-center gap-2"
                  to="/admin/dashboard"
                >
                  <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white text-xs">
                    <i className="fas fa-terminal"></i>
                  </div>
                  <span className="text-sm font-bold text-gray-900">
                    IT<span className="text-emerald-600"> Job</span>
                  </span>
                </Link>
                <button
                  type="button"
                  className="cursor-pointer text-gray-600 md:hidden px-3 py-1 text-xl leading-none bg-transparent"
                  onClick={() => setCollapseShow("hidden")}
                >
                  <i className="fas fa-times"></i>
                </button>
              </div>
            </div>

            {/* Divider */}
            <hr className="my-4 md:min-w-full border-gray-200" />
            
            {/* Section: Quản trị viên */}
            <h6 className="md:min-w-full text-gray-400 text-[11px] uppercase font-bold tracking-wider block pt-1 pb-3 no-underline">
              {t("admin_section", "Quản trị viên")}
            </h6>

            {/* Navigation List */}
            <ul className="md:flex-col md:min-w-full flex flex-col list-none space-y-1">
              {navItems.map((item) => {
                const active = isActive(item.path);
                return (
                  <li key={item.path} className="items-center">
                    <Link
                      to={item.path}
                      onClick={() => setCollapseShow("hidden")}
                      className={`text-xs uppercase py-2.5 px-3 rounded-xl font-bold flex items-center gap-2.5 transition-all ${
                        active
                          ? "bg-emerald-50 text-emerald-700 shadow-sm"
                          : "text-gray-600 hover:text-emerald-600 hover:bg-gray-50"
                      }`}
                    >
                      <i
                        className={`${item.icon} text-sm w-4 text-center ${
                          active ? "text-emerald-600" : "text-gray-400"
                        }`}
                      ></i>
                      <span className="truncate">{item.name}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            {/* Section: Cấu hình */}
            <hr className="my-4 md:min-w-full border-gray-200" />
            
            <h6 className="md:min-w-full text-gray-400 text-[11px] uppercase font-bold tracking-wider block pt-1 pb-3 no-underline">
              {t("settings_section", "Hệ thống")}
            </h6>

            <ul className="md:flex-col md:min-w-full flex flex-col list-none md:mb-4">
              <li className="items-center">
                <Link
                  to="/admin/settings"
                  onClick={() => setCollapseShow("hidden")}
                  className={`text-xs uppercase py-2.5 px-3 rounded-xl font-bold flex items-center gap-2.5 transition-all ${
                    isActive("/admin/settings")
                      ? "bg-emerald-50 text-emerald-700 shadow-sm"
                      : "text-gray-600 hover:text-emerald-600 hover:bg-gray-50"
                  }`}
                >
                  <i
                    className={`fas fa-cogs text-sm w-4 text-center ${
                      isActive("/admin/settings") ? "text-emerald-600" : "text-gray-400"
                    }`}
                  ></i>
                  <span className="truncate">{t("settings", "Cài đặt")}</span>
                </Link>
              </li>
            </ul>

          </div>
        </div>
      </nav>
    </>
  );
}