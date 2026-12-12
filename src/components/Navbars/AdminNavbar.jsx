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
    ["/employer/create-job", t("post_new_job", "Đăng tin tuyển dụng")],
    ["/employer/my-jobs", t("manage_my_jobs", "Quản lý tin đăng")],
    ["/employer/jobs", t("manage_my_jobs", "Quản lý tin đăng")],
    ["/employer/candidates", t("employer_sidebar_002", "Hồ sơ ứng viên (ATS)")],
    ["/employer/posts", t("employer_sidebar_002", "Hồ sơ ứng viên (ATS)")],
    ["/employer/talent-pool", t("employer_sidebar_003", "Kho tài năng & Sourcing")],
    ["/employer/analytics", t("employer_sidebar_004", "Báo cáo & Phân tích")],
    ["/employer/company-settings", t("employer_sidebar_001", "Hồ sơ & Phân quyền HR")],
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
        
        {/* Left: Breadcrumbs / Title */}
        <div className="flex items-center gap-3">
          <div className="flex flex-col">
            <div className="flex items-center gap-2 text-xs font-semibold text-gray-400">
              {isEmployer ? (
                <span>{t("employer_portal", "Cổng nhà tuyển dụng")}</span>
              ) : (
                <>
                  <span>ADMIN</span>
                  <span>/</span>
                  <span className="text-emerald-600 font-bold uppercase">{location.pathname.split("/").pop()}</span>
                </>
              )}
            </div>
            <h1 className="text-base sm:text-lg font-bold text-gray-900 tracking-tight leading-none mt-0.5">
              {getPageTitle()}
            </h1>
          </div>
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