import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "context/AuthContext";

export default function CandidateAccountSidebar() {
  const { t } = useTranslation();
  const location = useLocation();
  const { user } = useAuth();
  const [allowSearch, setAllowSearch] = useState(true);

  const menuItems = [
    {
      name: t("overview_tab", "Tổng quan"),
      path: "/candidate/dashboard",
      aliasPaths: ["/candidate/overview", "/candidate"],
      icon: "fas fa-th-large",
    },
    {
      name: t("attached_cv_tab", "Hồ sơ đính kèm"),
      path: "/candidate/cv-management",
      icon: "fas fa-file-pdf",
    },
    {
      name: t("it_job_profile_tab", "Hồ sơ IT Job"),
      path: "/profile",
      aliasPaths: ["/candidate/profile"],
      icon: "fas fa-user",
    },
    {
      name: t("my_jobs_tab", "Việc làm của tôi"),
      path: "/candidate/my-applications",
      icon: "fas fa-briefcase",
    },
    {
      name: t("job_invitations_tab", "Lời mời công việc"),
      path: "/candidate/job-invitations",
      icon: "fas fa-envelope",
      badge: 0,
    },
    {
      name: t("email_subscription_tab", "Đăng ký nhận email"),
      path: "/candidate/email-subscriptions",
      icon: "fas fa-paper-plane",
    },
    {
      name: t("notifications_tab", "Thông báo"),
      path: "/candidate/notifications",
      icon: "fas fa-bell",
    },
    {
      name: t("settings_tab", "Cài đặt"),
      path: "/candidate/settings",
      icon: "fas fa-cog",
    },
  ];

  const isActive = (item) => {
    if (location.pathname === item.path) return true;
    if (item.aliasPaths && item.aliasPaths.includes(location.pathname)) return true;
    return false;
  };

  return (
    <aside className="w-full bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 shadow-xs space-y-4">
      {/* Top Greeting Header */}
      <div className="space-y-3 pb-3 border-b border-gray-100">
        <div>
          <span className="text-[11px] text-gray-500 flex items-center gap-1">
            <i className="fas fa-sparkles text-red-500"></i>
            {t("hello_greeting", "Xin chào")}
          </span>
          <h2 className="text-sm font-black text-gray-900 truncate">
            {user?.fullName || user?.name || "Nguyễn Duy Đăng Bảng"}
          </h2>
        </div>

        {/* Toggle Search Status */}
        <div className="flex items-center justify-between bg-blue-50/70 p-2.5 rounded-xl border border-blue-100">
          <span className="text-[11px] font-semibold text-gray-700">{t("allow_cv_search", "Cho phép tìm kiếm CV")}</span>
          <button
            type="button"
            onClick={() => setAllowSearch(!allowSearch)}
            className={`text-[10px] font-bold px-2.5 py-0.5 rounded-md transition-all cursor-pointer ${
              allowSearch ? "bg-blue-600 text-white shadow-xs" : "bg-gray-200 text-gray-600"
            }`}
          >
            {allowSearch ? t("toggle_on", "Bật") : t("toggle_off", "Tắt")}
          </button>
        </div>

        {/* Stat Badge: Nhà tuyển dụng xem CV */}
        <div className="flex items-center justify-between bg-emerald-50/70 px-2.5 py-2 rounded-xl border border-emerald-100 text-[11px]">
          <span className="font-semibold text-gray-700">{t("employer_views_cv", "Nhà tuyển dụng xem CV")}</span>
          <span className="w-5 h-5 rounded-full bg-emerald-600 text-white text-[10px] font-black flex items-center justify-center">
            0
          </span>
        </div>
      </div>

      {/* Nav Menu */}
      <nav className="space-y-1 text-xs">
        {menuItems.map((item) => {
          const active = isActive(item);
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center justify-between px-3 py-2.5 rounded-xl font-bold transition-all ${
                active
                  ? "bg-red-50 text-red-600 border border-red-100 shadow-2xs"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <i className={`${item.icon} text-xs ${active ? "text-red-600" : "text-gray-400"}`}></i>
                <span>{item.name}</span>
              </div>
              {item.badge !== undefined && (
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                  active ? "bg-red-600 text-white" : "bg-gray-100 text-gray-600"
                }`}>
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
