import React, { useState } from "react";
import { Link, useNavigate, Navigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { useAuth } from "context/AuthContext";
import authService from "services/authService";
import { getErrorMessage } from "utils/errorHandler";
import LanguageSwitcher from "components/LanguageSwitcher/LanguageSwitcher";

export default function AdminLogin() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user: currentUser, login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // If already logged in as Admin, redirect to Dashboard
  const currentRole = currentUser?.role?.toUpperCase();
  if (currentRole && ["SUPER_ADMIN", "ADMIN", "SYSTEM_ADMIN"].includes(currentRole)) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { user } = await authService.login(email, password);

      const userRole = user?.role?.toUpperCase();
      const isAdmin = userRole === "SUPER_ADMIN" || userRole === "ADMIN" || userRole === "SYSTEM_ADMIN";

      if (!isAdmin) {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        localStorage.removeItem("user");

        setError(
          t(
            "admin_access_denied",
            "Từ chối truy cập: Tài khoản của bạn không có quyền Quản trị viên (Super Admin / Admin)."
          )
        );
        toast.error("Từ chối truy cập: Quyền hạn không hợp lệ.");
        return;
      }

      login(user);
      toast.success(
        t("admin_login_success", `Xác thực thành công! Chào mừng Quản trị viên ${user.fullName || user.email}`)
      );
      navigate("/admin/dashboard");
    } catch (err) {
      console.error("Admin Login Failed:", err);
      setError(getErrorMessage(err, t, "login_error"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center px-4 py-12 selection:bg-emerald-500 selection:text-white">

      {/* Outer Container */}
      <div className="w-full max-w-md">

        {/* Top bar with Back button and Language Switcher */}
        <div className="flex items-center justify-between mb-6 px-1">
          <Link
            to="/"
            className="text-xs font-semibold text-gray-500 hover:text-emerald-600 transition-colors flex items-center gap-1.5"
          >
            <i className="fas fa-arrow-left text-[11px]"></i>
            <span>Về trang chủ</span>
          </Link>

          <div>
            <LanguageSwitcher />
          </div>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/60 border border-gray-100 p-8 sm:p-10">

          {/* Brand Header */}
          <div className="text-center mb-6">
            <Link to="/" className="inline-flex items-center gap-2.5 group mb-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-white shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform">
                <i className="fas fa-terminal text-lg"></i>
              </div>
              <div className="flex flex-col text-left">
                <span className="text-xl font-bold tracking-tight text-gray-900 leading-none">
                  IT<span className="text-emerald-600"> Job</span>
                </span>
                <span className="text-[10px] text-gray-400 font-semibold tracking-wider uppercase mt-0.5">
                  IT Careers
                </span>
              </div>
            </Link>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight mt-1">
              Đăng nhập Super Admin
            </h1>
          </div>

          {/* Form */}
          <form onSubmit={handleAdminLogin} className="space-y-4">
            {error && (
              <div className="flex items-start gap-2.5 text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-xl p-3.5 leading-relaxed">
                <i className="fas fa-exclamation-circle text-sm mt-0.5 flex-shrink-0"></i>
                <span>{error}</span>
              </div>
            )}

            {/* Email Input */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
                Email<span className="text-red-500">*</span>
              </label>
              <div className="relative flex items-center">
                <i className="fas fa-shield-alt absolute left-3.5 text-gray-400 text-xs"></i>
                <input
                  type="email"
                  className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
                  placeholder="Nhập email quản trị (admin@ptit.edu.vn)"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError(""); }}
                  required
                  autoFocus
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
                Mật khẩu<span className="text-red-500">*</span>
              </label>
              <div className="relative flex items-center">
                <i className="fas fa-lock absolute left-3.5 text-gray-400 text-xs"></i>
                <input
                  type={showPassword ? "text" : "password"}
                  className="w-full pl-9 pr-10 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
                  placeholder="Nhập mật khẩu quản trị"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(""); }}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 text-gray-400 hover:text-gray-600 focus:outline-none cursor-pointer"
                  title={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                >
                  <i className={`fas ${showPassword ? "fa-eye-slash" : "fa-eye"} text-xs`}></i>
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              style={{ backgroundColor: '#00b14f', color: '#ffffff' }}
              className={`w-full hover:bg-emerald-700 active:bg-emerald-800 font-bold text-sm py-3 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 mt-5 cursor-pointer ${loading ? "opacity-70 cursor-not-allowed" : ""
                }`}
            >
              {loading ? (
                <span><i className="fas fa-spinner fa-spin mr-1"></i> Đang xác thực...</span>
              ) : (
                <span className="text-white font-bold flex items-center gap-2">
                  <i className="fas fa-sign-in-alt text-xs"></i>
                  Đăng nhập
                </span>
              )}
            </button>
          </form>

        </div>

        {/* Small version watermark at bottom */}
        <div className="text-center mt-6 text-[11px] text-gray-400 font-medium">
          IT Job Portal Administration System
        </div>

      </div>

    </div>
  );
}
