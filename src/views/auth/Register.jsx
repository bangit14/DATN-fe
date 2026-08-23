import React, { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import authService from "services/authService";
import { useAuth } from "context/AuthContext";
import googleIcon from "assets/img/google.svg"; 

export default function Register() {
  const { t } = useTranslation();
  const { login: loginContext } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Initial role from URL query param ?role=employer
  const queryRole = searchParams.get("role")?.toUpperCase() === "EMPLOYER" ? "EMPLOYER" : "STUDENT";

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

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    if (!agreeTerms) {
      setError("Vui lòng đồng ý với Điều khoản dịch vụ và Chính sách bảo mật.");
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
      if (loginContext) loginContext(user);

      if (user.role === "EMPLOYER") {
        navigate("/employer/dashboard");
      } else {
        navigate("/student/profile");
      }
    } catch (err) {
      console.error("Register failed:", err);
      setError(err.response?.data?.message || "Đăng ký không thành công. Vui lòng kiểm tra lại thông tin.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 sm:p-10">
        
        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center text-xl mx-auto mb-3 shadow-md shadow-emerald-600/30">
            <i className="fas fa-user-plus"></i>
          </div>
          <h2 className="text-2xl font-extrabold text-gray-900">
            Tạo tài khoản mới
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            Bắt đầu hành trình phát triển sự nghiệp cùng <span className="font-semibold text-emerald-600">Job_PTIT</span>
          </p>
        </div>

        {/* Role Toggle Tabs */}
        <div className="grid grid-cols-2 p-1 bg-gray-100 rounded-xl mb-6 text-xs font-bold">
          <button
            type="button"
            onClick={() => setRole("STUDENT")}
            className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
              role === "STUDENT"
                ? "bg-white text-emerald-700 shadow-sm"
                : "text-gray-500 hover:text-gray-900"
            }`}
          >
            <i className="fas fa-graduation-cap"></i>
            <span>Ứng viên / Sinh viên</span>
          </button>
          <button
            type="button"
            onClick={() => setRole("EMPLOYER")}
            className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
              role === "EMPLOYER"
                ? "bg-white text-emerald-700 shadow-sm"
                : "text-gray-500 hover:text-gray-900"
            }`}
          >
            <i className="fas fa-building"></i>
            <span>Nhà tuyển dụng</span>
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

          {/* Name */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
              {role === "EMPLOYER" ? "Tên công ty / Người liên hệ" : "Họ và Tên"}
            </label>
            <div className="relative flex items-center">
              <i className="fas fa-user absolute left-3.5 text-gray-400 text-xs"></i>
              <input
                type="text"
                className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
                placeholder={role === "EMPLOYER" ? "Tên đại diện hoặc công ty" : "Nguyễn Văn A"}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Email */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
              Email
            </label>
            <div className="relative flex items-center">
              <i className="fas fa-envelope absolute left-3.5 text-gray-400 text-xs"></i>
              <input
                type="email"
                className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
                placeholder="name@ptit.edu.vn"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
              Mật khẩu
            </label>
            <div className="relative flex items-center">
              <i className="fas fa-lock absolute left-3.5 text-gray-400 text-xs"></i>
              <input
                type={showPassword ? "text" : "password"}
                className="w-full pl-9 pr-10 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 text-gray-400 hover:text-gray-600 focus:outline-none"
              >
                <i className={`fas ${showPassword ? "fa-eye-slash" : "fa-eye"} text-xs`}></i>
              </button>
            </div>
          </div>

          {/* Terms Checkbox */}
          <div className="pt-1">
            <label className="flex items-start gap-2 cursor-pointer">
              <input
                type="checkbox"
                className="mt-0.5 accent-emerald-600 rounded"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
              />
              <span className="text-xs text-gray-600 leading-snug">
                Tôi đồng ý với{" "}
                <a href="#terms" className="text-emerald-600 font-semibold hover:underline">
                  Điều khoản dịch vụ
                </a>{" "}
                và{" "}
                <a href="#privacy" className="text-emerald-600 font-semibold hover:underline">
                  Chính sách bảo mật
                </a>
              </span>
            </label>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            style={{ backgroundColor: '#00b14f', color: '#ffffff' }}
            className={`w-full hover:bg-emerald-700 active:bg-emerald-800 font-bold text-xs uppercase tracking-wider py-3 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 mt-2 ${
              loading ? "opacity-70 cursor-not-allowed" : ""
            }`}
          >
            {loading ? (
              <span><i className="fas fa-spinner fa-spin mr-1"></i> Đang đăng ký...</span>
            ) : (
              <span className="text-white font-bold">Đăng ký tài khoản</span>
            )}
          </button>

          {/* Divider */}
          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200"></div>
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="px-3 bg-white text-gray-400 font-medium">hoặc</span>
            </div>
          </div>

          {/* Google Login */}
          <button
            type="button"
            className="w-full bg-white hover:bg-gray-50 border border-gray-200 text-gray-700 font-semibold text-xs py-2.5 px-4 rounded-xl shadow-sm transition-all flex items-center justify-center gap-2"
          >
            <img alt="Google" className="w-4 h-4" src={googleIcon} />
            <span>Đăng ký nhanh bằng Google</span>
          </button>

        </form>

        {/* Login link */}
        <div className="text-center mt-6 pt-6 border-t border-gray-100">
          <p className="text-xs text-gray-500">
            Đã có tài khoản?{" "}
            <Link to="/auth/login" className="font-bold text-emerald-600 hover:text-emerald-700">
              Đăng nhập ngay
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
}