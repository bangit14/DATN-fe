import React, { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import authService from "services/authService";
import { useAuth } from "context/AuthContext";
import { validatePassword } from "utils/passwordValidator";
import PasswordValidationGuide from "components/common/PasswordValidationGuide";
import GoogleAuthButton from "components/common/GoogleAuthButton";
import { getErrorMessage } from "utils/errorHandler";

export default function Register() {
  const { t } = useTranslation();
  const { login: loginContext } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Initial role from URL query param ?role=employer
  const queryRole = searchParams.get("role")?.toUpperCase() === "EMPLOYER" ? "EMPLOYER" : "CANDIDATE";

  // State
  const [role, setRole] = useState(queryRole);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  // State UI
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(true);

  useEffect(() => {
    if (searchParams.get("role")?.toUpperCase() === "EMPLOYER") {
      setRole("EMPLOYER");
    }
  }, [searchParams]);

  const handleSuccessfulAuth = (user) => {
    if (loginContext) loginContext(user);

    const userRole = user.role?.toUpperCase() || "";
    if (userRole === "EMPLOYER") {
      navigate("/employer/dashboard");
    } else {
      navigate("/");
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    // 1. Password security criteria validation
    const { isValid } = validatePassword(password);
    if (!isValid) {
      setError(t("pwd_validation_error", "Mật khẩu phải có ít nhất 8 ký tự, 1 chữ HOA, 1 chữ thường, 1 số và 1 ký tự đặc biệt."));
      return;
    }

    // 2. Terms agreement validation
    if (!agreeTerms) {
      setError(t("agree_terms_error", "Vui lòng đồng ý với Điều khoản dịch vụ và Chính sách quyền riêng tư."));
      return;
    }

    setLoading(true);

    try {
      const registerData = {
        fullName: name,
        email: email,
        password: password,
        role: role,
      };

      const { user } = await authService.register(registerData);
      handleSuccessfulAuth(user);
    } catch (err) {
      console.error("Register failed:", err);
      setError(getErrorMessage(err, t, "register_error"));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async (idToken) => {
    setError("");
    setLoading(true);

    try {
      const { user } = await authService.googleLogin(idToken, role);
      handleSuccessfulAuth(user);
    } catch (err) {
      console.error("Google Registration failed:", err);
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
            <span>Chào mừng bạn đến với</span>
            <span className="font-bold text-gray-900 flex items-center gap-1">
              <span className="w-6 h-6 rounded-lg bg-emerald-600 text-white flex items-center justify-center text-xs">
                <i className="fas fa-terminal"></i>
              </span>
              IT<span className="text-emerald-600"> Job</span>
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            {t("create_account", "Đăng ký tài khoản")}
          </h1>
        </div>

        {/* Top Google Notice */}
        <p className="text-[12px] text-gray-500 text-center mb-3 leading-relaxed">
          Bằng việc đăng ký bằng tài khoản Google, bạn đồng ý với các{" "}
          <a href="#" className="text-emerald-600 font-semibold hover:underline">
            Điều khoản dịch vụ
          </a>{" "}
          và{" "}
          <a href="#" className="text-emerald-600 font-semibold hover:underline">
            Chính sách quyền riêng tư
          </a>{" "}
          của IT Job liên quan đến thông tin riêng tư của bạn.
        </p>

        {/* Single Google Register Button */}
        <div className="mb-6">
          <GoogleAuthButton
            onGoogleToken={handleGoogleAuth}
            loading={loading}
            role={role}
            text="Đăng ký bằng Google"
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

        {/* Role Toggle Tabs */}
        <div className="grid grid-cols-2 p-1 bg-gray-100 rounded-xl mb-5 text-xs font-bold">
          <button
            type="button"
            onClick={() => setRole("CANDIDATE")}
            className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              role === "CANDIDATE" || role === "STUDENT"
                ? "bg-white text-emerald-700 shadow-sm"
                : "text-gray-500 hover:text-gray-900"
            }`}
          >
            <i className="fas fa-user-graduate"></i>
            <span>{t("role_candidate", "Ứng viên tìm việc")}</span>
          </button>

          <button
            type="button"
            onClick={() => setRole("EMPLOYER")}
            className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              role === "EMPLOYER"
                ? "bg-white text-emerald-700 shadow-sm"
                : "text-gray-500 hover:text-gray-900"
            }`}
          >
            <i className="fas fa-building"></i>
            <span>{t("role_employer", "Nhà tuyển dụng")}</span>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleRegister} className="space-y-4">
          {error && (
            <div className="flex items-center gap-2 text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-xl p-3">
              <i className="fas fa-exclamation-circle text-sm flex-shrink-0"></i>
              <span>{error}</span>
            </div>
          )}

          {/* Full Name */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
              {role === "EMPLOYER" ? t("company_or_recruiter_name", "Tên doanh nghiệp / Người đại diện") : t("name_label", "Họ và Tên")}{" "}
              <span className="text-red-500">*</span>
            </label>
            <div className="relative flex items-center">
              <i className="fas fa-user absolute left-3.5 text-gray-400 text-xs"></i>
              <input
                type="text"
                className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
                placeholder={role === "EMPLOYER" ? "FPT Software / HR Manager" : t("name_placeholder", "Nhập họ và tên")}
                value={name}
                onChange={(e) => { setName(e.target.value); setError(""); }}
                required
              />
            </div>
          </div>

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
                placeholder={role === "EMPLOYER" ? "hr@company.com" : t("email_placeholder", "Nhập email")}
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError(""); }}
                required
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
              {t("password_label", "Mật khẩu")} <span className="text-red-500">*</span>
            </label>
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

            {/* Real-time Password Criteria Guide */}
            <PasswordValidationGuide password={password} />
          </div>

          {/* Terms checkbox */}
          <div className="flex items-start gap-2 pt-2">
            <input
              type="checkbox"
              id="terms"
              checked={agreeTerms}
              onChange={(e) => setAgreeTerms(e.target.checked)}
              className="w-4 h-4 mt-0.5 text-emerald-600 rounded border-gray-300 focus:ring-emerald-500 accent-emerald-600 cursor-pointer"
            />
            <label htmlFor="terms" className="text-[12px] text-gray-600 cursor-pointer select-none leading-tight">
              Tôi đã đọc và đồng ý với các{" "}
              <a href="#" className="font-semibold text-emerald-600 hover:underline">
                Điều khoản dịch vụ
              </a>{" "}
              và{" "}
              <a href="#" className="font-semibold text-emerald-600 hover:underline">
                Chính sách quyền riêng tư
              </a>{" "}
              của IT Job liên quan đến thông tin riêng tư của tôi.
            </label>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            style={{ backgroundColor: '#00b14f', color: '#ffffff' }}
            className={`w-full hover:bg-emerald-700 active:bg-emerald-800 font-bold text-sm py-3 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 mt-4 cursor-pointer ${
              loading ? "opacity-70 cursor-not-allowed" : ""
            }`}
          >
            {loading ? (
              <span><i className="fas fa-spinner fa-spin mr-1"></i> {t("registering", "Đang đăng ký...")}</span>
            ) : (
              <span className="text-white font-bold">{t("register_button", "Đăng ký bằng Email")}</span>
            )}
          </button>

        </form>

        {/* Login link */}
        <div className="text-center mt-6 pt-6 border-t border-gray-100">
          <p className="text-xs sm:text-sm text-gray-600">
            {t("already_have_account", "Bạn đã có tài khoản?")}{" "}
            <Link to="/auth/login" className="font-bold text-emerald-600 hover:text-emerald-700 hover:underline">
              {t("login_now", "Đăng nhập ngay!")}
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
}