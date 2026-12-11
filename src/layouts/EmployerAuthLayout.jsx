import React from "react";
import { Link, Outlet } from "react-router-dom";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "components/LanguageSwitcher/LanguageSwitcher";

export default function EmployerAuthLayout() {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen overflow-hidden bg-[#f8fcfa] text-slate-900">
      <div className="grid min-h-screen lg:grid-cols-[minmax(420px,0.9fr)_minmax(520px,1.1fr)]">
        <aside className="relative hidden overflow-hidden border-r border-emerald-100 bg-gradient-to-br from-[#effcf5] via-[#e5f8ef] to-[#d9f2e8] px-10 py-10 text-slate-800 lg:flex lg:flex-col lg:justify-between xl:px-16">
          <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-emerald-300/30 blur-3xl" />
          <div className="absolute -bottom-44 -left-20 h-[28rem] w-[28rem] rounded-full bg-teal-300/20 blur-3xl" />

          <div className="relative z-10">
            <Link to="/" className="inline-flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500 text-xl font-black shadow-lg shadow-emerald-950/30">
                <i className="fas fa-terminal" />
              </span>
              <span>
                <span className="block text-2xl font-extrabold tracking-tight">Viec<b className="text-emerald-300">Hub</b></span>
                <span className="block text-[10px] font-bold uppercase tracking-[0.3em] text-emerald-700/60">Business portal</span>
              </span>
            </Link>
          </div>

          <div className="relative z-10 max-w-xl pb-8">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/70 px-3 py-1.5 text-xs font-bold text-emerald-800 shadow-sm">
              <i className="fas fa-building text-emerald-600" /> {t("employer_auth_company_portal", "Cổng thông tin doanh nghiệp")}
            </div>
            <h1 className="text-4xl font-extrabold leading-tight xl:text-5xl">
              {t("employer_auth_headline", "Kết nối đúng người cho mọi vị trí.")}
            </h1>
            <p className="mt-5 max-w-lg text-sm leading-7 text-slate-600">
              {t("employer_auth_description", "Quản lý tin tuyển dụng, tiếp cận ứng viên chất lượng và xây dựng đội ngũ công nghệ cùng ViecHub.")}
            </p>

            <div className="mt-10 grid grid-cols-3 gap-3 border-t border-emerald-200/70 pt-6">
              <div><p className="text-xl font-extrabold text-emerald-700">01</p><p className="mt-1 text-[11px] text-slate-600">{t("employer_auth_stat_post", "Đăng tin nhanh")}</p></div>
              <div><p className="text-xl font-extrabold text-emerald-700">24/7</p><p className="mt-1 text-[11px] text-slate-600">{t("employer_auth_stat_track", "Theo dõi ứng viên")}</p></div>
              <div><p className="text-xl font-extrabold text-emerald-700">JD</p><p className="mt-1 text-[11px] text-slate-600">{t("employer_auth_stat_focus", "Mọi ngành nghề")}</p></div>
            </div>
          </div>
        </aside>

        <main className="relative flex min-h-screen flex-col justify-center px-5 py-8 sm:px-10 lg:px-16 xl:px-24">
          <div className="absolute right-5 top-5 sm:right-10 sm:top-7 lg:right-16">
            <LanguageSwitcher variant="employer" />
          </div>
          <div className="mx-auto w-full max-w-md">
            <div className="mb-8 flex items-center justify-between lg:hidden">
              <Link to="/" className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-lg text-white shadow-md"><i className="fas fa-terminal" /></span>
                <span className="text-xl font-extrabold">Viec<b className="text-emerald-600">Hub</b></span>
              </Link>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700/70">Business</span>
            </div>

            <Outlet />

            <p className="mt-8 text-center text-xs text-slate-400">
              © {new Date().getFullYear()} ViecHub · {t("employer_auth_footer", "Dành riêng cho nhà tuyển dụng")}
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
