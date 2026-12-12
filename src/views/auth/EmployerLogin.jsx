import { setAccessToken } from "services/apiClient";
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "context/AuthContext";
import authService from "services/authService";
import { getErrorMessage } from "utils/errorHandler";

export default function EmployerLogin() {
  const { t } = useTranslation();
  const { login: loginContext } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { user } = await authService.login(email.trim(), password, "EMPLOYER");
      if (user?.role?.toUpperCase() !== "EMPLOYER") {
        setAccessToken(null);
        localStorage.removeItem("user");
        setError(t("employer_auth_role_error", "Tài khoản này không có quyền truy cập khu vực nhà tuyển dụng."));
        return;
      }

      loginContext?.(user);
      navigate("/employer/dashboard", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, t, "login_error"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-[0_24px_70px_rgba(16,125,85,0.12)] sm:p-9">
      <div className="mb-8">
        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-xl text-emerald-700">
          <i className="fas fa-building" />
        </div>
        <p className="mb-2 text-xs font-extrabold uppercase tracking-[0.18em] text-emerald-700">{t("employer_auth_label", "Employer workspace")}</p>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">{t("employer_auth_title", "Đăng nhập doanh nghiệp")}</h1>
        <p className="mt-3 text-sm leading-6 text-slate-500">{t("employer_auth_subtitle", "Truy cập không gian quản lý tuyển dụng của công ty bạn.")}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="flex gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium leading-5 text-red-700">
            <i className="fas fa-circle-exclamation mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <label className="block">
          <span className="mb-2 block text-sm font-bold text-slate-700">{t("employer_auth_email", "Email doanh nghiệp")}</span>
          <span className="relative block">
            <i className="fas fa-envelope absolute left-4 top-1/2 -translate-y-1/2 text-sm text-slate-400" />
            <input type="email" required autoFocus value={email} onChange={(event) => setEmail(event.target.value)} placeholder={t("employer_auth_email_placeholder", "tenban@congty.vn")} className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10" />
          </span>
        </label>

        <label className="block">
          <span className="mb-2 flex items-center justify-between text-sm font-bold text-slate-700">
            <span>{t("password_label", "Mật khẩu")}</span>
            <Link to="/auth/forgotpassword" className="text-xs font-bold text-emerald-700 hover:text-emerald-800 hover:underline">{t("forgot_password", "Quên mật khẩu?")}</Link>
          </span>
          <span className="relative block">
            <i className="fas fa-lock absolute left-4 top-1/2 -translate-y-1/2 text-sm text-slate-400" />
            <input type={showPassword ? "text" : "password"} required value={password} onChange={(event) => setPassword(event.target.value)} placeholder={t("password_placeholder", "Nhập mật khẩu")} className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-12 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10" />
            <button type="button" aria-label={showPassword ? t("employer_auth_hide_password", "Ẩn mật khẩu") : t("employer_auth_show_password", "Hiện mật khẩu")} onClick={() => setShowPassword((value) => !value)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-emerald-700">
              <i className={`fas ${showPassword ? "fa-eye-slash" : "fa-eye"} text-sm`} />
            </button>
          </span>
        </label>

        <button type="submit" disabled={loading} className="flex w-full items-center justify-center rounded-xl bg-emerald-600 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-70">
          {loading ? <><i className="fas fa-spinner fa-spin mr-2" />{t("employer_auth_loading", "Đang xác thực...")}</> : t("employer_auth_submit", "Đăng nhập workspace")}
        </button>
      </form>

      <div className="mt-7 border-t border-slate-100 pt-6 text-center text-xs leading-5 text-slate-500">
        {t("employer_auth_admin_note", "Tài khoản nhà tuyển dụng được cấp bởi quản trị viên hệ thống.")}
        <div className="mt-2"><Link to="/auth/login" className="font-bold text-emerald-700 hover:underline">{t("employer_auth_candidate_login", "Đăng nhập với tư cách ứng viên")}</Link></div>
      </div>
    </section>
  );
}
