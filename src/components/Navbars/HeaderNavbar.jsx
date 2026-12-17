import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "context/AuthContext";

// Components con
import UserDropdown from "components/Dropdowns/UserDropdown";
import LanguageSwitcher from "components/LanguageSwitcher/LanguageSwitcher";
import JobMegaMenu from "components/Dropdowns/JobMegaMenu";

export default function HeaderNavbar() {
  const { t } = useTranslation();
  const location = useLocation();
  const { isLoggedIn, user } = useAuth();
  const [navbarOpen, setNavbarOpen] = useState(false);

  const getLinkClass = (path) => {
    const isActive = location.pathname === path || (path !== "/" && location.pathname.startsWith(path));
    return `px-3 py-2 rounded-md text-[15px] font-semibold transition-colors duration-200 flex items-center ${
      isActive ? "text-emerald-600" : "text-gray-900 hover:text-emerald-600"
    }`;
  };

  return (
    <nav className="top-0 fixed z-50 w-full bg-white">
      {/* Full width: logo and menu hug the left edge, language and account actions the right. */}
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-6 h-16">
          
          {/* Logo Brand: TopJob */}
          <div className="flex items-center gap-8">
            <Link
              to="/"
              className="flex items-center gap-2 group" aria-label={t("home_aria", "TopJob, trang chủ")}
            >
              <img src="/favicon.svg" alt="" className="h-7 w-auto" />
              <span className="text-[26px] font-bold tracking-[-0.04em] text-emerald-600 leading-none group-hover:text-emerald-700 transition-colors">
                TopJob
              </span>
            </Link>

            {/* Desktop Navigation Links */}
            <div className="hidden lg:flex items-center gap-1">
              <JobMegaMenu />
              
              <Link to="/companies" className={getLinkClass("/companies")}>
                {t("companies_nav", "Công ty")}
              </Link>

              <Link to="/cv-templates" className={getLinkClass("/cv-templates")}>
                {t("cv_templates_nav", "Mẫu CV")}
              </Link>

            </div>
          </div>

          {/* Right Action Items */}
          <div className="hidden lg:flex items-center gap-3">
            <LanguageSwitcher />

            {isLoggedIn ? (
              <div className="flex items-center gap-3 pl-2">
                {user?.role === "EMPLOYER" && (
                  <Link 
                    to="/employer/create-job"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium px-4 py-2 rounded-full transition-colors flex items-center gap-1.5"
                  >
                    <i className="fas fa-plus-circle"></i>
                    {t("post_job", "Đăng tin tuyển dụng")}
                  </Link>
                )}
                <UserDropdown />
              </div>
            ) : (
              <div className="flex items-center gap-2 pl-2">
                <Link 
                  to="/auth/login" 
                  className="text-emerald-600 border border-emerald-600 hover:bg-emerald-50 font-semibold text-sm px-4 py-2 whitespace-nowrap rounded-full transition-colors"
                >
                  {t("login_nav", "Đăng nhập")}
                </Link>
                <Link 
                  to="/auth/register" 
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm px-4 py-2 whitespace-nowrap rounded-full transition-colors"
                >
                  {t("register_nav", "Đăng ký")}
                </Link>
                <Link 
                  to="/employer/login" 
                  className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-semibold text-sm px-4 py-2 whitespace-nowrap rounded-full transition-colors"
                >
                  {t("for_employer", "Dành cho nhà tuyển dụng")}
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center gap-2 lg:hidden">
            <LanguageSwitcher />
            <button
              onClick={() => setNavbarOpen(!navbarOpen)}
              className="p-2 rounded-lg text-gray-700 hover:text-gray-900 hover:bg-gray-100"
              type="button"
              aria-label={navbarOpen ? t("menu_close", "Đóng menu") : t("menu_open", "Mở menu")}
              aria-expanded={navbarOpen}
            >
              <i className={navbarOpen ? "fas fa-times text-xl" : "fas fa-bars text-xl"}></i>
            </button>
          </div>

        </div>

        {/* Mobile Dropdown Menu */}
        {navbarOpen && (
          <div className="lg:hidden py-4 space-y-2 animate-fadeIn">
            <Link 
              to="/jobs" 
              onClick={() => setNavbarOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-emerald-50 hover:text-emerald-600"
            >
              <i className="fas fa-briefcase mr-2 text-emerald-600"></i>
              {t("jobs_nav", "Việc làm")}
            </Link>
            <Link 
              to="/companies" 
              onClick={() => setNavbarOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-emerald-50 hover:text-emerald-600"
            >
              <i className="fas fa-building mr-2 text-emerald-600"></i>
              {t("companies_nav", "Công ty")}
            </Link>
            <Link 
              to="/cv-templates" 
              onClick={() => setNavbarOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-emerald-50 hover:text-emerald-600"
            >
              <i className="fas fa-file-invoice mr-2 text-emerald-600"></i>
              {t("cv_templates_nav", "Mẫu CV")}
            </Link>

            <div className="pt-3 flex flex-col gap-2">
              {isLoggedIn ? (
                <UserDropdown />
              ) : (
                <>
                  <Link 
                    to="/auth/login" 
                    onClick={() => setNavbarOpen(false)}
                    className="w-full text-center py-2 rounded-lg text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200"
                  >
                    {t("login_nav", "Đăng nhập")}
                  </Link>
                  <Link 
                    to="/auth/register" 
                    onClick={() => setNavbarOpen(false)}
                    className="w-full text-center py-2 rounded-lg text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700"
                  >
                    {t("register_nav", "Đăng ký")}
                  </Link>
                  <Link
                    to="/employer/login"
                    onClick={() => setNavbarOpen(false)}
                    className="w-full text-center py-2 rounded-lg text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700"
                  >
                    <i className="fas fa-building mr-2"></i>{t("for_employer", "Dành cho nhà tuyển dụng")}
                  </Link>
                </>
              )}
            </div>
          </div>
        )}

      </div>
    </nav>
  );
}
