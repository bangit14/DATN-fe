import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "context/AuthContext";

export default function CandidateAccountSidebar() {
  const location = useLocation();
  const { user, logout } = useAuth();
  const [allowSearch, setAllowSearch] = useState(true);

  const menuItems = [
    {
      name: "Tổng quan hồ sơ",
      path: "/student/profile",
      icon: "fas fa-user-circle",
    },
    {
      name: "Hồ sơ đính kèm (CV)",
      path: "/student/cv-management",
      icon: "fas fa-file-pdf",
    },
    {
      name: "CV trực tuyến của tôi",
      path: "/student/my-cvs",
      icon: "fas fa-file-alt",
    },
    {
      name: "Khám phá mẫu CV",
      path: "/student/cv-templates",
      icon: "fas fa-file-invoice",
    },
    {
      name: "Việc làm của tôi",
      path: "/student/my-applications",
      icon: "fas fa-briefcase",
    },
    {
      name: "Lời mời công việc",
      path: "/student/job-invitations",
      icon: "fas fa-envelope-open-text",
      badge: "Mới",
    },
    {
      name: "Luyện tập phỏng vấn",
      path: "/interview-practice",
      icon: "fas fa-comments",
    },
    {
      name: "Cài đặt tài khoản",
      path: "/student/settings",
      icon: "fas fa-cog",
    },
  ];

  const getInitials = (name) => {
    if (!name) return "SV";
    const parts = name.trim().split(" ");
    return parts[parts.length - 1].substring(0, 2).toUpperCase();
  };

  return (
    <aside className="w-full lg:w-72 bg-white rounded-2xl border border-gray-200 p-5 shadow-sm space-y-5 h-fit sticky top-24">
      {/* Profile Header */}
      <div className="flex items-center gap-3.5 pb-4 border-b border-gray-100">
        <div className="w-14 h-14 rounded-full bg-emerald-600 text-white font-bold text-lg flex items-center justify-center shadow-md shadow-emerald-600/20 overflow-hidden flex-shrink-0">
          {user?.avatarUrl ? (
            <img src={user.avatarUrl} alt={user.fullName || "User"} className="w-full h-full object-cover" />
          ) : (
            getInitials(user?.fullName || user?.email)
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h4 className="text-sm font-bold text-gray-900 truncate" title={user?.fullName || "Sinh viên"}>
            {user?.fullName || "Sinh viên PTIT"}
          </h4>
          <p className="text-xs text-gray-400 truncate" title={user?.email}>
            {user?.email || "student@ptit.edu.vn"}
          </p>
          <span className="inline-block mt-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
            Ứng viên IT
          </span>
        </div>
      </div>

      {/* CV Visibility Switch */}
      <div className="bg-gray-50 p-3.5 rounded-xl border border-gray-100 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-xs font-semibold text-gray-800">Cho phép tìm kiếm CV</span>
            <span className="text-[10px] text-gray-400">Nhà tuyển dụng có thể xem</span>
          </div>
          <button 
            type="button"
            onClick={() => setAllowSearch(!allowSearch)}
            className={`w-10 h-6 flex items-center rounded-full p-1 duration-300 cursor-pointer ${
              allowSearch ? "bg-emerald-600 justify-end" : "bg-gray-300 justify-start"
            }`}
          >
            <div className="bg-white w-4 h-4 rounded-full shadow-md transform transition-transform"></div>
          </button>
        </div>

        <div className="pt-2 border-t border-gray-200/60 flex items-center justify-between text-xs text-gray-600">
          <span>Lượt NTD xem CV:</span>
          <span className="font-bold text-emerald-600 bg-white px-2 py-0.5 rounded border border-gray-200">
            18 lượt
          </span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="space-y-1">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 ${
                isActive
                  ? "bg-emerald-50 text-emerald-700 border-l-4 border-emerald-600 pl-3 font-bold"
                  : "text-gray-600 hover:bg-gray-50 hover:text-emerald-600"
              }`}
            >
              <div className="flex items-center gap-3">
                <i className={`${item.icon} text-sm w-4 text-center ${isActive ? "text-emerald-600" : "text-gray-400"}`}></i>
                <span>{item.name}</span>
              </div>
              {item.badge && (
                <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded-full">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Logout Button */}
      <div className="pt-3 border-t border-gray-100">
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors"
        >
          <i className="fas fa-sign-out-alt text-sm w-4 text-center"></i>
          <span>Đăng xuất</span>
        </button>
      </div>
    </aside>
  );
}
