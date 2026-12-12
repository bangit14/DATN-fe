import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "context/AuthContext";
import authService from "services/authService";
import GoogleAuthButton from "components/common/GoogleAuthButton";
import { getErrorMessage } from "utils/errorHandler";

export default function Login() {
  const { t } = useTranslation();
  const { login: loginContext } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSuccessfulAuth = (user) => {
    if (loginContext) loginContext(user);

    const redirectPath = searchParams.get("redirect");
    // "//host" and "/\\host" are protocol-relative / backslash tricks, not in-app paths
    if (redirectPath && /^\/(?![\/\\])/.test(redirectPath)) {
      navigate(redirectPath);
      return;
    }

    const role = user.role?.toUpperCase() || "";
    if (role === "ADMIN" || role === "SYSTEM_ADMIN" || role === "SUPER_ADMIN") {
      navigate("/admin/dashboard");
    } else if (role === "EMPLOYER") {
      navigate("/employer/dashboard");
    } else {
      navigate("/profile");
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { user } = await authService.login(email, password, "CANDIDATE");
      handleSuccessfulAuth(user);
    } catch (err) {
      console.error("Login failed:", err);
      setError(getErrorMessage(err, t, "login_error"));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async (idToken) => {
    setError("");
    setLoading(true);

    try {
      const { user } = await authService.googleLogin(idToken, "CANDIDATE");
      handleSuccessfulAuth(user);
    } catch (err) {
      console.error("Google Auth failed:", err);
      setError(getErrorMessage(err, t, "google_auth_error"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-lg mx-auto">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 sm:p-10">
        
        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="flex items-center justify-center gap-2 mb-2 text-sm text-gray-500 font-medium">
            <span>{t("welcome_to", "Chào mừng bạn đến với")}</span>
            <span className="font-bold text-gray-900 flex items-center gap-1">
              <span className="w-6 h-6 rounded-lg bg-emerald-600 text-white flex items-center justify-center text-xs">
                <i className="fas fa-terminal"></i>
              </span>
              Viec<span className="text-emerald-600">Hub</span>
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            {t("login_welcome_title", "Đăng nhập tài khoản")}
          </h1>
        </div>

        {/* Single Google Login Button */}
        <div className="mb-6">
          <GoogleAuthButton
            onGoogleToken={handleGoogleAuth}
            loading={loading}
            text={t("login_with_google", "Đăng nhập bằng Google")}
          />
        </div>

        {/* Divider */}
        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-200"></div>
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="px-4 bg-white text-gray-400 font-bold uppercase tracking-wider">
              {t("or", "HOẶC")}
            </span>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          {error && (
            <div className="flex items-center gap-2 text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-xl p-3">
              <i className="fas fa-exclamation-circle text-sm flex-shrink-0"></i>
              <span>{error}</span>
            </div>
          )}

          {/* Email */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
              {t("email_label", "Email")} <span className="text-red-500">*</span>
            </label>
            <div className="relative flex items-center">
              <i className="fas fa-envelope absolute left-3.5 text-gray-400 text-xs"></i>
              <input
                type="email"
                className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
                placeholder={t("email_placeholder", "Nhập email")}
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError(""); }}
                required
                autoFocus
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
                {t("password_label", "Mật khẩu")} <span className="text-red-500">*</span>
              </label>
              <Link to="/auth/forgotpassword" className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 hover:underline">
                {t("forgot_password", "Quên mật khẩu?")}
              </Link>
            </div>
            <div className="relative flex items-center">
              <i className="fas fa-lock absolute left-3.5 text-gray-400 text-xs"></i>
              <input
                type={showPassword ? "text" : "password"}
                className="w-full pl-9 pr-10 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
                placeholder={t("password_placeholder", "Nhập mật khẩu")}
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(""); }}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 text-gray-400 hover:text-gray-600 focus:outline-none cursor-pointer"
              >
                <i className={`fas ${showPassword ? "fa-eye-slash" : "fa-eye"} text-xs`}></i>
              </button>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            style={{ backgroundColor: '#00873d', color: '#ffffff' }}
            className={`w-full hover:bg-emerald-700 active:bg-emerald-800 font-bold text-sm py-3 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 mt-4 cursor-pointer ${
              loading ? "opacity-70 cursor-not-allowed" : ""
            }`}
          >
            {loading ? (
              <span><i className="fas fa-spinner fa-spin mr-1"></i> {t("logging_in", "Đang đăng nhập...")}</span>
            ) : (
              <span className="text-white font-bold">{t("login_button", "Đăng nhập bằng Email")}</span>
            )}
          </button>

        </form>

        {/* Register link */}
        <div className="text-center mt-6 pt-6 border-t border-gray-100">
          <p className="text-xs sm:text-sm text-gray-600">
            {t("no_account_yet", "Chưa có tài khoản?")}{" "}
            <Link to="/auth/register" className="font-bold text-emerald-600 hover:text-emerald-700 hover:underline">
              {t("register_now", "Đăng ký ngay")}
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
}
