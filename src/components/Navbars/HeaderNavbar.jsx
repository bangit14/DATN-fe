import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "context/AuthContext";

// Components con
import UserDropdown from "components/Dropdowns/UserDropdown";
import LanguageSwitcher from "components/LanguageSwitcher/LanguageSwitcher";

export default function HeaderNavbar() {
  const { t } = useTranslation();
  const location = useLocation();
  const { isLoggedIn, user } = useAuth();
  const [navbarOpen, setNavbarOpen] = useState(false);

  const getLinkClass = (path) => {
    const isActive = location.pathname === path || (path !== "/" && location.pathname.startsWith(path));
    return `px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-1.5 ${
      isActive 
        ? "text-emerald-600 bg-emerald-50 font-semibold" 
        : "text-gray-600 hover:text-emerald-600 hover:bg-gray-50"
    }`;
  };

  return (
    <nav className="top-0 fixed z-50 w-full bg-white/90 backdrop-blur-md border-b border-gray-100 shadow-sm transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo Brand */}
          <div className="flex items-center gap-8">
            <Link
              to="/"
              className="flex items-center gap-2.5 group"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-white shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform">
                <i className="fas fa-terminal text-lg"></i>
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-bold tracking-tight text-gray-900 leading-none">
                  Job<span className="text-emerald-600">_PTIT</span>
                </span>
                <span className="text-[10px] text-gray-400 font-semibold tracking-wider uppercase mt-0.5">
                  IT Careers
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <div className="hidden lg:flex items-center gap-1">
              <Link to="/student/jobs" className={getLinkClass("/student/jobs")}>
                <i className="fas fa-briefcase text-xs opacity-70"></i>
                {t("jobs_nav", "Việc làm IT")}
              </Link>
              
              <Link to="/companies" className={getLinkClass("/companies")}>
                <i className="fas fa-building text-xs opacity-70"></i>
                {t("companies_nav", "Công ty IT")}
              </Link>

              <Link to="/student/cv-templates" className={getLinkClass("/student/cv-templates")}>
                <i className="fas fa-file-invoice text-xs opacity-70"></i>
                {t("cv_templates_nav", "Mẫu CV")}
              </Link>

              <Link to="/interview-practice" className={getLinkClass("/interview-practice")}>
                <i className="fas fa-comments text-xs opacity-70"></i>
                {t("interview_nav", "Luyện phỏng vấn")}
              </Link>
            </div>
          </div>

          {/* Right Action Items */}
          <div className="hidden lg:flex items-center gap-3">
            <LanguageSwitcher />

            {isLoggedIn ? (
              <div className="flex items-center gap-3 pl-2 border-l border-gray-200">
                {user?.role === "EMPLOYER" && (
                  <Link 
                    to="/employer/create-job"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-4 py-2 rounded-lg shadow-sm hover:shadow transition-all flex items-center gap-1.5"
                  >
                    <i className="fas fa-plus-circle"></i>
                    {t("post_job", "Đăng tin tuyển dụng")}
                  </Link>
                )}
                <UserDropdown />
              </div>
            ) : (
              <div className="flex items-center gap-2 pl-2 border-l border-gray-200">
                <Link 
                  to="/auth/login" 
                  className="text-gray-700 hover:text-emerald-600 font-semibold text-xs px-3.5 py-2 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  {t("login_button", "Đăng nhập")}
                </Link>
                <Link 
                  to="/auth/register" 
                  className="bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold text-xs px-3.5 py-2 rounded-lg transition-colors"
                >
                  {t("register_button", "Đăng ký")}
                </Link>
                <Link 
                  to="/auth/register?role=employer" 
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs px-4 py-2 rounded-lg shadow-sm hover:shadow-md transition-all flex items-center gap-1.5"
                >
                  <i className="fas fa-bullhorn text-xs"></i>
                  {t("for_employer", "Đăng tuyển ngay")}
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center gap-2 lg:hidden">
            <LanguageSwitcher />
            <button
              onClick={() => setNavbarOpen(!navbarOpen)}
              className="p-2 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 focus:outline-none"
              type="button"
            >
              <i className={navbarOpen ? "fas fa-times text-xl" : "fas fa-bars text-xl"}></i>
            </button>
          </div>

        </div>

        {/* Mobile Dropdown Menu */}
        {navbarOpen && (
          <div className="lg:hidden py-4 border-t border-gray-100 space-y-2 animate-fadeIn">
            <Link 
              to="/student/jobs" 
              onClick={() => setNavbarOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-emerald-50 hover:text-emerald-600"
            >
              <i className="fas fa-briefcase mr-2 text-emerald-600"></i>
              {t("jobs_nav", "Việc làm IT")}
            </Link>
            <Link 
              to="/companies" 
              onClick={() => setNavbarOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-emerald-50 hover:text-emerald-600"
            >
              <i className="fas fa-building mr-2 text-emerald-600"></i>
              {t("companies_nav", "Công ty IT")}
            </Link>
            <Link 
              to="/student/cv-templates" 
              onClick={() => setNavbarOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-emerald-50 hover:text-emerald-600"
            >
              <i className="fas fa-file-invoice mr-2 text-emerald-600"></i>
              {t("cv_templates_nav", "Mẫu CV")}
            </Link>
            <Link 
              to="/interview-practice" 
              onClick={() => setNavbarOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-emerald-50 hover:text-emerald-600"
            >
              <i className="fas fa-comments mr-2 text-emerald-600"></i>
              {t("interview_nav", "Luyện phỏng vấn")}
            </Link>

            <div className="pt-3 border-t border-gray-100 flex flex-col gap-2">
              {isLoggedIn ? (
                <UserDropdown />
              ) : (
                <>
                  <Link 
                    to="/auth/login" 
                    onClick={() => setNavbarOpen(false)}
                    className="w-full text-center py-2 rounded-lg text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200"
                  >
                    {t("login_button", "Đăng nhập")}
                  </Link>
                  <Link 
                    to="/auth/register" 
                    onClick={() => setNavbarOpen(false)}
                    className="w-full text-center py-2 rounded-lg text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700"
                  >
                    {t("register_button", "Đăng ký")}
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