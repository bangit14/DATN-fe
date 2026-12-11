import { setAccessToken } from "services/apiClient";
import React, { useState } from "react";
import { Link, useNavigate, Navigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { useAuth } from "context/AuthContext";
import authService from "services/authService";
import { getErrorMessage } from "utils/errorHandler";
import LanguageSwitcher from "components/LanguageSwitcher/LanguageSwitcher";

const ADMIN_ROLES = ["SUPER_ADMIN", "ADMIN", "SYSTEM_ADMIN"];

export default function AdminLogin() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user: currentUser, login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const currentRole = currentUser?.role?.toUpperCase();
  if (currentRole && ADMIN_ROLES.includes(currentRole)) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { user } = await authService.login(email.trim(), password);
      const userRole = user?.role?.toUpperCase();

      if (!ADMIN_ROLES.includes(userRole)) {
        setAccessToken(null);
        localStorage.removeItem("user");
        setError(t("admin_auth_access_denied", "Tài khoản này không có quyền truy cập khu vực quản trị."));
        toast.error(t("admin_auth_access_denied", "Tài khoản này không có quyền truy cập khu vực quản trị."));
        return;
      }

      login(user);
      toast.success(t("admin_login_success", "Đăng nhập quản trị thành công."));
      navigate("/admin/dashboard", { replace: true });
    } catch (err) {
      console.error("Admin login failed:", err);
      setError(getErrorMessage(err, t, "login_error"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen overflow-hidden bg-[#f7f8fc] text-slate-900">
      <div className="grid min-h-screen lg:grid-cols-[minmax(430px,0.9fr)_minmax(520px,1.1fr)]">
        <aside className="relative hidden overflow-hidden border-r border-indigo-100 bg-gradient-to-br from-[#eef2ff] via-white to-[#eafcf6] px-10 py-10 lg:flex lg:flex-col lg:justify-between xl:px-16">
          <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-indigo-200/50 blur-3xl" />
          <div className="absolute -bottom-44 -left-20 h-[28rem] w-[28rem] rounded-full bg-emerald-200/30 blur-3xl" />

          <div className="relative z-10 flex items-start justify-between">
            <Link to="/" className="inline-flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-xl font-black text-white shadow-lg shadow-indigo-600/20"><i className="fas fa-shield-halved" /></span>
              <span>
                <span className="block text-2xl font-extrabold tracking-tight text-slate-950">Viec<b className="text-indigo-600">Hub</b></span>
                <span className="block text-[10px] font-bold uppercase tracking-[0.3em] text-indigo-700/60">Admin console</span>
              </span>
            </Link>
          </div>

          <div className="relative z-10 max-w-xl pb-8">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white/80 px-3 py-1.5 text-xs font-bold text-indigo-800 shadow-sm">
              <i className="fas fa-lock text-indigo-600" /> {t("admin_auth_badge", "Khu vực quản trị hệ thống")}
            </div>
            <h1 className="text-4xl font-extrabold leading-tight text-slate-950 xl:text-5xl">{t("admin_auth_headline", "Điều hành ViecHub an toàn và hiệu quả.")}</h1>
            <p className="mt-5 max-w-lg text-sm leading-7 text-slate-600">{t("admin_auth_description", "Quản lý người dùng, việc làm, doanh nghiệp và toàn bộ hoạt động trên nền tảng.")}</p>

            <div className="mt-10 grid grid-cols-3 gap-3 border-t border-indigo-200/70 pt-6">
              <div><p className="text-xl font-extrabold text-indigo-700">24/7</p><p className="mt-1 text-[11px] text-slate-600">{t("admin_auth_stat_security", "Bảo mật")}</p></div>
              <div><p className="text-xl font-extrabold text-indigo-700">100%</p><p className="mt-1 text-[11px] text-slate-600">{t("admin_auth_stat_control", "Kiểm soát")}</p></div>
              <div><p className="text-xl font-extrabold text-indigo-700">VH</p><p className="mt-1 text-[11px] text-slate-600">{t("admin_auth_stat_platform", "Nền tảng")}</p></div>
            </div>
          </div>
        </aside>

        <main className="relative flex min-h-screen flex-col justify-center px-5 py-8 sm:px-10 lg:px-16 xl:px-24">
          <div className="absolute right-5 top-5 sm:right-10 sm:top-7 lg:right-16"><LanguageSwitcher variant="admin" /></div>
          <div className="mx-auto w-full max-w-md">
            <div className="mb-8 flex items-center justify-between lg:hidden">
              <Link to="/" className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-lg text-white shadow-md"><i className="fas fa-shield-halved" /></span>
                <span className="text-xl font-extrabold">Viec<b className="text-indigo-600">Hub</b></span>
              </Link>
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-700/70">Admin</span>
            </div>

            <section className="rounded-3xl border border-indigo-100 bg-white p-6 shadow-[0_24px_70px_rgba(63,81,181,0.12)] sm:p-9">
              <div className="mb-8">
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-xl text-indigo-700"><i className="fas fa-user-shield" /></div>
                <p className="mb-2 text-xs font-extrabold uppercase tracking-[0.18em] text-indigo-700">{t("admin_auth_label", "Admin console")}</p>
                <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">{t("admin_auth_title", "Đăng nhập quản trị")}</h1>
                <p className="mt-3 text-sm leading-6 text-slate-500">{t("admin_auth_subtitle", "Đăng nhập để quản lý và vận hành nền tảng ViecHub.")}</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                {error && <div className="flex gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium leading-5 text-red-700"><i className="fas fa-circle-exclamation mt-0.5" /><span>{error}</span></div>}

                <label className="block">
                  <span className="mb-2 block text-sm font-bold text-slate-700">{t("admin_auth_email", "Email quản trị")}</span>
                  <span className="relative block">
                    <i className="fas fa-at absolute left-4 top-1/2 -translate-y-1/2 text-sm text-slate-400" />
                    <input type="email" required autoFocus value={email} onChange={(event) => { setEmail(event.target.value); setError(""); }} placeholder={t("admin_auth_email_placeholder", "admin@itjob.vn")} className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10" />
                  </span>
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm font-bold text-slate-700">{t("admin_auth_password", "Mật khẩu quản trị")}</span>
                  <span className="relative block">
                    <i className="fas fa-key absolute left-4 top-1/2 -translate-y-1/2 text-sm text-slate-400" />
                    <input type={showPassword ? "text" : "password"} required value={password} onChange={(event) => { setPassword(event.target.value); setError(""); }} placeholder={t("admin_auth_password_placeholder", "Nhập mật khẩu quản trị")} className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-12 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10" />
                    <button type="button" aria-label={showPassword ? t("admin_auth_hide_password", "Ẩn mật khẩu") : t("admin_auth_show_password", "Hiện mật khẩu")} onClick={() => setShowPassword((value) => !value)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-indigo-700"><i className={`fas ${showPassword ? "fa-eye-slash" : "fa-eye"} text-sm`} /></button>
                  </span>
                </label>

                <button type="submit" disabled={loading} className="flex w-full items-center justify-center rounded-xl bg-indigo-600 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-70">
                  {loading ? <><i className="fas fa-spinner fa-spin mr-2" />{t("admin_auth_loading", "Đang xác thực...")}</> : <><i className="fas fa-arrow-right-to-bracket mr-2" />{t("admin_auth_submit", "Đăng nhập hệ thống")}</>}
                </button>
              </form>

              <div className="mt-7 border-t border-slate-100 pt-6 text-center text-xs leading-5 text-slate-500">
                {t("admin_auth_note", "Chỉ tài khoản có quyền quản trị mới có thể truy cập khu vực này.")}
                <div className="mt-2"><Link to="/" className="font-bold text-indigo-700 hover:underline">{t("admin_auth_back", "Quay lại trang chính")}</Link></div>
              </div>
            </section>

            <p className="mt-8 text-center text-xs text-slate-400">© {new Date().getFullYear()} ViecHub · {t("admin_auth_footer", "Admin console")}</p>
          </div>
        </main>
      </div>
    </div>
  );
}
