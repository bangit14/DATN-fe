import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "context/AuthContext";

const UserDropdown = () => {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  if (!user) {
    return null;
  }

  const displayName = user.fullName || user.name || user.email?.split("@")[0] || t("user_default", "Người dùng");
  const userInitial = displayName.charAt(0).toUpperCase();
  const userEmail = user.email || "";
  const role = user.role?.toUpperCase() || "CANDIDATE";

  let roleLabel = t("candidate", "Ứng viên");
  let profileLink = "/profile";

  if (role === "EMPLOYER") {
    roleLabel = t("employer", "Nhà tuyển dụng");
    profileLink = "/employer/dashboard";
  } else if (role === "SUPER_ADMIN" || role === "ADMIN" || role === "SYSTEM_ADMIN") {
    roleLabel = t("admin", "Quản trị viên");
    profileLink = "/admin/dashboard";
  }

  const handleLogout = () => {
    const isAdmin = role === "SUPER_ADMIN" || role === "ADMIN" || role === "SYSTEM_ADMIN";
    logout();
    setDropdownOpen(false);
    navigate(isAdmin ? "/admin/login" : "/auth/login");
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setDropdownOpen(!dropdownOpen)}
        className="flex items-center gap-2.5 p-1.5 sm:px-3 sm:py-1.5 rounded-full sm:rounded-xl hover:bg-gray-100/80 transition-all border border-gray-200/60 bg-white shadow-sm cursor-pointer group"
      >
        {/* Avatar */}
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 text-white font-bold flex items-center justify-center text-sm shadow-sm overflow-hidden flex-shrink-0">
          {user.avatar ? (
            <img src={user.avatar} alt={displayName} className="w-full h-full object-cover" />
          ) : (
            <span>{userInitial}</span>
          )}
        </div>

        {/* User text (Desktop) */}
        <div className="hidden sm:flex flex-col text-left">
          <span className="text-xs font-bold text-gray-800 group-hover:text-emerald-600 transition-colors line-clamp-1 max-w-[120px]">
            {displayName}
          </span>
          <span className="text-[10px] text-gray-400 font-medium leading-none">
            {roleLabel}
          </span>
        </div>

        <i className={`fas fa-chevron-down text-[10px] text-gray-400 group-hover:text-gray-600 transition-transform duration-200 ${dropdownOpen ? "rotate-180" : ""}`}></i>
      </button>

      {/* Popover Dropdown Menu */}
      {dropdownOpen && (
        <div className="absolute top-full right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
          
          {/* User Header Summary */}
          <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center text-base flex-shrink-0">
              {userInitial}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-gray-900 truncate">
                {displayName}
              </p>
              {userEmail && (
                <p className="text-[11px] text-gray-400 truncate">
                  {userEmail}
                </p>
              )}
              <span className="inline-block mt-1 px-2 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded-md">
                {roleLabel}
              </span>
            </div>
          </div>

          {/* Links */}
          <div className="py-1">
            <Link
              to={profileLink}
              className="flex items-center gap-3 px-4 py-2.5 text-xs font-medium text-gray-700 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
              onClick={() => setDropdownOpen(false)}
            >
              <i className="fas fa-user-circle text-gray-400 w-4 text-center"></i>
              <span>{t("my_profile", "Hồ sơ của tôi")}</span>
            </Link>

            {(role === "CANDIDATE" || role === "STUDENT") && (
              <>
                <Link
                  to="/candidate/cv-management"
                  className="flex items-center gap-3 px-4 py-2.5 text-xs font-medium text-gray-700 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
                  onClick={() => setDropdownOpen(false)}
                >
                  <i className="fas fa-file-alt text-gray-400 w-4 text-center"></i>
                  <span>{t("cv_management", "Quản lý CV")}</span>
                </Link>

                <Link
                  to="/candidate/job-invitations"
                  className="flex items-center gap-3 px-4 py-2.5 text-xs font-medium text-gray-700 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
                  onClick={() => setDropdownOpen(false)}
                >
                  <i className="fas fa-envelope-open-text text-gray-400 w-4 text-center"></i>
                  <span>{t("job_invitations", "Lời mời việc làm")}</span>
                </Link>

                <Link
                  to="/candidate/settings"
                  className="flex items-center gap-3 px-4 py-2.5 text-xs font-medium text-gray-700 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
                  onClick={() => setDropdownOpen(false)}
                >
                  <i className="fas fa-cog text-gray-400 w-4 text-center"></i>
                  <span>{t("account_settings", "Cài đặt tài khoản")}</span>
                </Link>
              </>
            )}

            {role === "EMPLOYER" && (
              <>
                <Link
                  to="/employer/jobs"
                  className="flex items-center gap-3 px-4 py-2.5 text-xs font-medium text-gray-700 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
                  onClick={() => setDropdownOpen(false)}
                >
                  <i className="fas fa-briefcase text-gray-400 w-4 text-center"></i>
                  <span>{t("manage_jobs", "Quản lý tin đăng")}</span>
                </Link>

                <Link
                  to="/employer/candidates"
                  className="flex items-center gap-3 px-4 py-2.5 text-xs font-medium text-gray-700 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
                  onClick={() => setDropdownOpen(false)}
                >
                  <i className="fas fa-users text-gray-400 w-4 text-center"></i>
                  <span>{t("manage_candidates", "Quản lý ứng viên")}</span>
                </Link>
              </>
            )}
          </div>

          {/* Divider */}
          <div className="border-t border-gray-100 my-1"></div>

          {/* Logout Button */}
          <div className="px-1 py-0.5">
            <button
              type="button"
              className="flex items-center gap-3 w-full px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
              onClick={handleLogout}
            >
              <i className="fas fa-sign-out-alt w-4 text-center"></i>
              <span>{t("logout_button", "Đăng xuất")}</span>
            </button>
          </div>

        </div>
      )}
    </div>
  );
};

export default UserDropdown;