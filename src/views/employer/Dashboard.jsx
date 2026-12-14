import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import jobService from "services/jobService";
import applyingService from "services/applyingService";
import StatusBadge from "components/Shared/StatusBadge";
import { Briefcase, Users, FileText, PlusCircle, ArrowRight } from "lucide-react";

// API wrappers return the page either bare or under data/result.
const pageOf = (res) => {
  const data = res?.data?.data || res?.data?.result || res?.data || res;
  return { list: data?.content || (Array.isArray(data) ? data : []), total: data?.totalElements };
};

const formatDate = (value, lang) => (value ? new Date(value).toLocaleDateString(lang === "en" ? "en-GB" : "vi-VN") : "—");

export default function EmployerDashboard() {
  const { t, i18n } = useTranslation();
  const lang = (i18n.resolvedLanguage || "vi").startsWith("en") ? "en" : "vi";
  const [posts, setPosts] = useState([]);
  const [postTotal, setPostTotal] = useState(0);
  const [apps, setApps] = useState([]);
  const [appTotal, setAppTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      // ponytail: counts per post come from the latest 100 applications; add a per-post count to the API when companies get more.
      const [postRes, appRes] = await Promise.all([
        jobService.getMyPosts(0, 100).catch(() => null),
        applyingService.getAllEmployerApplications(0, 100).catch(() => null),
      ]);
      if (cancelled) return;
      const p = pageOf(postRes);
      const a = pageOf(appRes);
      setPosts(p.list);
      setPostTotal(p.total ?? p.list.length);
      setApps(a.list);
      setAppTotal(a.total ?? a.list.length);
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, []);

  const activeCount = posts.filter((p) => p.status === "ACTIVE").length;
  const newApps = apps.filter((a) => a.status === "SUBMITTED");
  const cvCount = apps.reduce((acc, a) => ({ ...acc, [a.jobPostId]: (acc[a.jobPostId] || 0) + 1 }), {});
  const recentPosts = [...posts].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)).slice(0, 6);
  const latestApps = [...apps].sort((a, b) => new Date(b.appliedAt || 0) - new Date(a.appliedAt || 0)).slice(0, 5);

  const stats = [
    { label: t("hr_dash_active", "Tin đang tuyển"), value: activeCount, note: t("hr_dash_of_total", "trên {{n}} tin đã đăng", { n: postTotal }), icon: Briefcase, to: "/employer/my-jobs" },
    { label: t("hr_dash_received", "Hồ sơ đã nhận"), value: appTotal, note: t("hr_dash_received_note", "từ tất cả tin đăng"), icon: FileText, to: "/employer/candidates" },
    { label: t("hr_dash_new", "Hồ sơ mới chưa xem"), value: newApps.length, note: t("hr_dash_new_note", "cần xem và phản hồi"), icon: Users, to: "/employer/candidates", highlight: newApps.length > 0 },
  ];

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">{t("hr_dash_title", "Tổng quan tuyển dụng")}</h1>
          <p className="mt-1 text-sm text-gray-500">{t("hr_dash_subtitle", "Tin đăng và hồ sơ ứng viên của công ty bạn.")}</p>
        </div>
        <Link
          to="/employer/create-job"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
        >
          <PlusCircle className="h-4 w-4" />
          {t("dashboard_005", "Đăng tin mới")}
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map(({ label, value, note, icon: Icon, to, highlight }) => (
          <Link
            key={label}
            to={to}
            className={`rounded-xl border bg-white p-5 transition hover:border-emerald-300 hover:shadow-sm ${highlight ? "border-emerald-200" : "border-gray-200"}`}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-gray-600">{label}</span>
              <Icon className={`h-4 w-4 ${highlight ? "text-emerald-600" : "text-gray-400"}`} />
            </div>
            <div className={`mt-2 text-3xl font-bold tabular-nums ${highlight ? "text-emerald-700" : "text-gray-900"}`}>
              {loading ? "–" : value.toLocaleString()}
            </div>
            <p className="mt-1 text-xs text-gray-500">{note}</p>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
        <section className="overflow-hidden rounded-xl border border-gray-200 bg-white lg:col-span-2">
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
            <h2 className="text-base font-bold text-gray-900">{t("hr_dash_recent_posts", "Tin đăng gần đây")}</h2>
            <Link to="/employer/my-jobs" className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:text-emerald-800">
              {t("hr_dash_view_all", "Xem tất cả")}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-100 bg-gray-50 text-xs font-semibold text-gray-500">
                <tr>
                  <th className="px-5 py-3">{t("dashboard_025", "Tiêu đề tin")}</th>
                  <th className="px-5 py-3">{t("hr_dash_status", "Trạng thái")}</th>
                  <th className="px-5 py-3">{t("hr_dash_deadline", "Hạn nộp")}</th>
                  <th className="px-5 py-3 text-right">{t("dashboard_028", "CV đã nộp")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {!loading && recentPosts.length === 0 && (
                  <tr>
                    <td colSpan="4" className="px-5 py-12 text-center text-gray-500">
                      {t("dashboard_030", "Chưa có tin tuyển dụng nào được tạo")}
                    </td>
                  </tr>
                )}
                {recentPosts.map((job) => (
                  <tr key={job.id} className="hover:bg-gray-50">
                    <td className="min-w-[200px] px-5 py-3.5">
                      <Link to={`/employer/jobs/${job.id}`} className="font-semibold text-gray-900 hover:text-emerald-700">
                        {job.title}
                      </Link>
                      <span className="mt-0.5 block text-xs text-gray-500">{[job.location, job.level].filter(Boolean).join(" · ")}</span>
                    </td>
                    <td className="px-5 py-3.5"><StatusBadge status={job.status} /></td>
                    <td className="px-5 py-3.5 text-gray-600 tabular-nums">{formatDate(job.expiredAt || job.deadline, lang)}</td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        to={`/employer/posts/${job.id}/applications`}
                        className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700 tabular-nums hover:bg-emerald-100"
                      >
                        {cvCount[job.id] || 0} CV
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-xl border border-gray-200 bg-white">
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
            <h2 className="text-base font-bold text-gray-900">{t("hr_dash_latest_apps", "Hồ sơ mới nhất")}</h2>
            <Link to="/employer/candidates" className="text-sm font-semibold text-emerald-700 hover:text-emerald-800">
              {t("hr_dash_view_all", "Xem tất cả")}
            </Link>
          </div>
          {!loading && latestApps.length === 0 ? (
            <p className="px-5 py-12 text-center text-sm text-gray-500">{t("hr_dash_no_apps", "Chưa có hồ sơ nào.")}</p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {latestApps.map((app) => (
                <li key={app.id}>
                  <Link to={`/employer/candidates/${app.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-gray-50">
                    <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-emerald-50 text-sm font-bold text-emerald-700">
                      {(app.candidateName || "?").trim().split(" ").pop()?.[0] || "?"}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-gray-900">{app.candidateName}</span>
                      <span className="block truncate text-xs text-gray-500">{app.jobTitle}</span>
                    </span>
                    <span className="flex-shrink-0 text-xs text-gray-400 tabular-nums">{formatDate(app.appliedAt, lang)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
