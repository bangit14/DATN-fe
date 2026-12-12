import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import jobService from "services/jobService";
import applyingService from "services/applyingService";
import StatusBadge from "components/Shared/StatusBadge";
import { buildReport, inRange, toCsv } from "./analyticsReport";
import { Download, ArrowUpRight } from "lucide-react";

// API wrappers return the page either bare or under data/result.
const listOf = (res) => {
  const data = res?.data?.data || res?.data?.result || res?.data || res;
  return data?.content || (Array.isArray(data) ? data : []);
};

export default function EmployerAnalytics() {
  const { t, i18n } = useTranslation();
  const locale = (i18n.resolvedLanguage || "vi").startsWith("en") ? "en-GB" : "vi-VN";
  const [range, setRange] = useState("ALL");
  const [posts, setPosts] = useState([]);
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        // ponytail: reads the latest 100 posts and 500 applications; move the report to a backend endpoint when companies outgrow that.
        const [postRes, appRes] = await Promise.all([
          jobService.getMyPosts(0, 100),
          applyingService.getAllEmployerApplications(0, 500),
        ]);
        if (cancelled) return;
        setPosts(listOf(postRes));
        setApps(listOf(appRes));
      } catch (error) {
        console.error("Could not load the hiring report:", error);
        if (!cancelled) setFailed(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const report = useMemo(() => buildReport(posts, inRange(apps, range)), [posts, apps, range]);

  const ranges = [
    { key: "7_DAYS", label: t("employer_analytics_006", "7 ngày") },
    { key: "30_DAYS", label: t("employer_analytics_007", "30 ngày qua") },
    { key: "90_DAYS", label: t("hr_rep_90_days", "90 ngày") },
    { key: "ALL", label: t("hr_rep_all_time", "Tất cả") },
  ];

  const funnelLabels = [
    t("hr_rep_stage_applied", "Nộp hồ sơ"),
    t("hr_rep_stage_reviewed", "Đã xem hồ sơ"),
    t("hr_rep_stage_shortlisted", "Sơ tuyển"),
    t("hr_rep_stage_interviewed", "Phỏng vấn"),
    t("hr_rep_stage_offered", "Gửi offer"),
    t("hr_rep_stage_hired", "Nhận việc"),
  ];

  const kpis = [
    { label: t("hr_rep_received", "Hồ sơ nhận được"), value: report.total, note: t("hr_rep_active_posts", "{{n}} tin đang tuyển", { n: report.activePosts }) },
    { label: t("hr_rep_interviewed", "Vào vòng phỏng vấn"), value: report.interviewed, note: t("hr_rep_rejected", "{{n}} hồ sơ bị loại", { n: report.rejected }) },
    { label: t("hr_rep_hired", "Tuyển thành công"), value: report.hired, note: t("hr_rep_hired_note", "ứng viên đã nhận việc") },
    { label: t("hr_rep_hire_rate", "Tỷ lệ tuyển"), value: `${report.hireRate}%`, note: t("hr_rep_hire_rate_note", "số người nhận việc / số hồ sơ") },
  ];

  const formatDate = (value) => (value ? new Date(value).toLocaleDateString(locale) : "—");

  const handleExport = () => {
    const header = [
      t("employer_analytics_037", "Tiêu đề tin"),
      t("employer_analytics_044", "Trạng thái"),
      t("hr_rep_posted", "Ngày đăng"),
      t("employer_analytics_041", "CV ứng tuyển"),
      t("hr_rep_stage_interviewed", "Phỏng vấn"),
      t("employer_analytics_043", "Trúng tuyển"),
      t("hr_rep_hire_rate", "Tỷ lệ tuyển"),
    ];
    const rows = report.rows.map((r) => [r.title, t(`status_${String(r.status).toLowerCase()}`, r.status), formatDate(r.createdAt), r.applications, r.interviewed, r.hired, `${r.hireRate}%`]);
    const url = URL.createObjectURL(new Blob([toCsv(header, rows)], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `bao-cao-tuyen-dung-${range.toLowerCase()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success(t("employer_analytics_003", "Đã xuất báo cáo tuyển dụng dạng CSV thành công!"));
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">{t("employer_analytics_004", "Báo cáo & Phân tích hiệu quả tuyển dụng")}</h1>
          <p className="mt-1 text-sm text-gray-500">{t("hr_rep_subtitle", "Số hồ sơ, tiến trình tuyển dụng và kết quả của từng tin đăng.")}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 rounded-lg border border-gray-200 bg-white p-1" role="group" aria-label={t("hr_rep_period", "Khoảng thời gian")}>
            {ranges.map((r) => (
              <button
                key={r.key}
                type="button"
                aria-pressed={range === r.key}
                onClick={() => setRange(r.key)}
                className={`whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-semibold transition ${
                  range === r.key ? "bg-emerald-50 text-emerald-700" : "text-gray-600 hover:text-gray-900"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={handleExport}
            disabled={loading || report.rows.length === 0}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            {t("employer_analytics_009", "Xuất báo cáo (CSV)")}
          </button>
        </div>
      </div>

      {failed && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {t("hr_rep_load_error", "Không tải được dữ liệu báo cáo. Vui lòng thử lại sau.")}
        </p>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.label} className="rounded-xl border border-gray-200 bg-white p-5">
            <span className="text-sm font-semibold text-gray-600">{k.label}</span>
            <div className="mt-2 text-3xl font-bold tabular-nums text-gray-900">{loading ? "–" : k.value}</div>
            <p className="mt-1 text-xs text-gray-500">{k.note}</p>
          </div>
        ))}
      </div>

      <section className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
        <h2 className="text-base font-bold text-gray-900">{t("hr_rep_funnel", "Tiến trình tuyển dụng")}</h2>
        <p className="mt-0.5 text-sm text-gray-500">{t("hr_rep_funnel_note", "Số hồ sơ đã đi tới từng vòng, tính theo trạng thái hiện tại của hồ sơ.")}</p>
        {report.total === 0 && !loading ? (
          <p className="py-10 text-center text-sm text-gray-500">{t("hr_rep_no_apps", "Chưa có hồ sơ nào trong khoảng thời gian này.")}</p>
        ) : (
          <ol className="mt-5 space-y-3">
            {report.funnel.map((step) => (
              <li key={step.stage} className="grid grid-cols-[8rem_1fr_7rem] items-center gap-3 text-sm sm:grid-cols-[10rem_1fr_8rem]">
                <span className="font-semibold text-gray-700">{funnelLabels[step.stage]}</span>
                <span className="h-3 overflow-hidden rounded-full bg-gray-100" aria-hidden="true">
                  <span className="block h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${step.share}%` }} />
                </span>
                <span className="text-right tabular-nums text-gray-600">
                  <strong className="text-gray-900">{step.count}</strong> ({step.share}%)
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <h2 className="text-base font-bold text-gray-900">{t("hr_rep_by_post", "Kết quả theo từng tin đăng")}</h2>
          <Link to="/employer/my-jobs" className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:text-emerald-800">
            {t("employer_analytics_036", "Quản lý tin đăng")}
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-100 bg-gray-50 text-xs font-semibold text-gray-500">
              <tr>
                <th className="px-5 py-3">{t("employer_analytics_037", "Tiêu đề tin")}</th>
                <th className="px-5 py-3">{t("employer_analytics_044", "Trạng thái")}</th>
                <th className="px-5 py-3 text-right">{t("employer_analytics_041", "CV ứng tuyển")}</th>
                <th className="px-5 py-3 text-right">{t("hr_rep_stage_interviewed", "Phỏng vấn")}</th>
                <th className="px-5 py-3 text-right">{t("employer_analytics_043", "Trúng tuyển")}</th>
                <th className="px-5 py-3 text-right">{t("hr_rep_hire_rate", "Tỷ lệ tuyển")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {!loading && report.rows.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-5 py-12 text-center text-gray-500">{t("dashboard_030", "Chưa có tin tuyển dụng nào được tạo")}</td>
                </tr>
              )}
              {report.rows.map((row) => (
                <tr key={row.id} className="hover:bg-gray-50">
                  <td className="min-w-[200px] px-5 py-3.5">
                    <Link to={`/employer/jobs/${row.id}`} className="font-semibold text-gray-900 hover:text-emerald-700">{row.title}</Link>
                    <span className="mt-0.5 block text-xs text-gray-500">{t("employer_analytics_045", "Đăng ngày:")} {formatDate(row.createdAt)}</span>
                  </td>
                  <td className="px-5 py-3.5"><StatusBadge status={row.status} /></td>
                  <td className="px-5 py-3.5 text-right tabular-nums">
                    <Link to={`/employer/posts/${row.id}/applications`} className="font-semibold text-emerald-700 hover:text-emerald-800">{row.applications}</Link>
                  </td>
                  <td className="px-5 py-3.5 text-right tabular-nums text-gray-700">{row.interviewed}</td>
                  <td className="px-5 py-3.5 text-right tabular-nums font-semibold text-gray-900">{row.hired}</td>
                  <td className="px-5 py-3.5 text-right tabular-nums text-gray-700">{row.hireRate}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
