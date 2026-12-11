import React from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

// A job-board close: the name and what it is, then link columns for candidates and employers, then one quiet line.
export default function MainFooter() {
  const { t } = useTranslation();
  const link = "text-gray-700 hover:text-emerald-600 focus-visible:text-emerald-600 transition-colors";
  const head = "text-[15px] font-semibold text-gray-900 mb-4";

  return (
    <footer className="bg-white text-[15px]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1.4fr]">
          <div>
            <p aria-hidden="true" className="text-[40px] font-bold tracking-[-0.04em] leading-none text-emerald-600">viechub</p>
            <p className="mt-4 max-w-[34ch] text-gray-700">
              {t("footer_brand_desc", "Nền tảng việc làm và thực tập cho mọi ngành nghề tại Việt Nam.")}
            </p>
          </div>

          <nav aria-label={t("footer_candidates", "Dành cho ứng viên")}>
            <p className={head}>{t("footer_candidates", "Dành cho ứng viên")}</p>
            <ul className="space-y-3">
              <li><Link to="/jobs" className={link}>{t("jobs_nav", "Việc làm")}</Link></li>
              <li><Link to="/companies" className={link}>{t("companies_nav", "Công ty")}</Link></li>
              <li><Link to="/cv-templates" className={link}>{t("footer_cv_templates", "Mẫu CV")}</Link></li>
            </ul>
          </nav>

          <nav aria-label={t("for_employer", "Dành cho nhà tuyển dụng")}>
            <p className={head}>{t("for_employer", "Dành cho nhà tuyển dụng")}</p>
            <ul className="space-y-3">
              <li><Link to="/employer/login" className={link}>{t("post_job", "Đăng tin tuyển dụng")}</Link></li>
              <li><Link to="/employer/login" className={link}>{t("login_nav", "Đăng nhập")}</Link></li>
            </ul>
          </nav>

          <div>
            <p className={head}>{t("footer_contact", "Liên hệ")}</p>
            <p className="text-gray-700">{t("footer_address_ptit", "Học viện Công nghệ Bưu chính Viễn thông (PTIT), Hà Nội")}</p>
          </div>
        </div>

        <p className="mt-14 text-sm text-gray-600">
          © {new Date().getFullYear()} ViecHub
        </p>
      </div>
    </footer>
  );
}
