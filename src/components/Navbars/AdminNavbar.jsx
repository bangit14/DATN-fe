import React from "react";
import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import UserDropdown from "components/Dropdowns/UserDropdown";
import LanguageSwitcher from "components/LanguageSwitcher/LanguageSwitcher";

export default function AdminNavbar() {
  const { t } = useTranslation();
  const location = useLocation();

  const path = location.pathname;
  const isEmployer = path.startsWith("/employer");
  const EMPLOYER_TITLES = [
    ["/employer/dashboard", t("dashboard", "Tổng quan")],
    ["/employer/create-job", t("post_new_job", "Đăng tin")],
    ["/employer/my-jobs", t("manage_my_jobs", "Tin tuyển dụng")],
    ["/employer/jobs", t("manage_my_jobs", "Tin tuyển dụng")],
    ["/employer/posts", t("candidates_management_006", "CV ứng tuyển")],
    ["/employer/talent-pool", t("employer_sidebar_003", "Kho tài năng")],
    ["/employer/analytics", t("employer_sidebar_004", "Báo cáo")],
    ["/employer/company-settings", t("employer_sidebar_001", "Hồ sơ công ty")],
  ];

  const getPageTitle = () => {
    if (isEmployer) return (EMPLOYER_TITLES.find(([prefix]) => path.startsWith(prefix)) || [])[1] || t("employer_portal", "Cổng nhà tuyển dụng");
    if (path.includes("/admin/dashboard")) return t("admin_dashboard_title", "Tổng quan hệ thống");
    if (path.includes("/admin/users")) return t("admin_users_title", "Quản lý Người dùng");
    if (path.includes("/admin/job-posts")) return t("admin_job_posts_title", "Quản lý Tin tuyển dụng");
    if (path.includes("/admin/job-hidden")) return t("admin_job_hidden_title", "Tin ẩn & Bị từ chối");
    if (path.includes("/admin/skills")) return t("admin_skills_title", "Quản lý Kỹ năng");
    if (path.includes("/admin/settings")) return t("admin_settings_title", "Cấu hình Hệ thống");
    return t("admin_portal", "Quản trị Hệ thống");
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-gray-200 px-6 py-3.5 shadow-sm">
      <div className="flex items-center justify-between">
        
        {/* Left: Compact Breadcrumb (avoids duplicating page <h1>) */}
        <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-gray-500">
          {isEmployer ? (
            <>
              <span className="text-gray-400">{t("employer_portal", "Nhà tuyển dụng")}</span>
              <span className="text-gray-300">/</span>
              <span className="text-gray-800 font-bold">{getPageTitle()}</span>
            </>
          ) : (
            <div className="flex flex-col">
              <div className="flex items-center gap-2 text-xs font-semibold text-gray-400">
                <span>ADMIN</span>
                <span>/</span>
                <span className="text-emerald-600 font-bold uppercase">{location.pathname.split("/").pop()}</span>
              </div>
              <h1 className="text-base sm:text-lg font-bold text-gray-900 tracking-tight leading-none mt-0.5">
                {getPageTitle()}
              </h1>
            </div>
          )}
        </div>

        {/* Right: Controls */}
        <div className="flex items-center gap-4">
          <LanguageSwitcher />
          <UserDropdown />
        </div>

      </div>
    </header>
  );
}