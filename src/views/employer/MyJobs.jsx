import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import jobService from "services/jobService";
import applyingService from "services/applyingService";
import StatusBadge from "components/Shared/StatusBadge";
import AdminPagination from "components/common/AdminPagination";
import { JobDetailContent } from "views/employer/JobDetail";
import { getErrorMessage } from "utils/errorHandler";
import { Briefcase, Plus, Users, Edit3, Eye, EyeOff, Search } from "lucide-react";

// API wrappers return the page either bare or under data/result.
const pageOf = (res) => res?.data?.data || res?.data?.result || res?.data || res || {};

export default function MyJobs() {
  const { t, i18n } = useTranslation();
  const locale = (i18n.resolvedLanguage || "vi").startsWith("en") ? "en-GB" : "vi-VN";

  const [posts, setPosts] = useState([]);
  const [cvCount, setCvCount] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [keyword, setKeyword] = useState(""); // searchQuery, settled after typing stops
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [pagination, setPagination] = useState({ totalPages: 1, totalElements: 0 });
  const [openId, setOpenId] = useState(null); // post shown in the detail drawer

  useEffect(() => {
    const timer = setTimeout(() => {
      setKeyword(searchQuery.trim());
      setPage(0);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    jobService
      .getMyPosts(page, size, { status: activeTab === "ALL" ? "" : activeTab, keyword })
      .then((res) => {
        if (cancelled) return;
        const data = pageOf(res);
        const list = data.content || (Array.isArray(data) ? data : []);
        setPosts(list);
        setPagination({ totalPages: data.totalPages || 1, totalElements: data.totalElements ?? list.length });
      })
      .catch((error) => {
        if (cancelled) return;
        console.error("Could not load job posts:", error);
        toast.error(getErrorMessage(error, t, "my_jobs_load_error"));
      })
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
  }, [page, size, activeTab, keyword, t]);

  useEffect(() => {
    if (!openId) return;
    const onKey = (e) => e.key === "Escape" && setOpenId(null);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [openId]);

  useEffect(() => {
    // The job list API has no application count, so count the company's applications per post.
    // ponytail: only the latest 200 applications are counted; add a count to the job API when companies get more.
    applyingService
      .getAllEmployerApplications(0, 200)
      .then((res) => {
        const data = pageOf(res);
        const apps = data.content || (Array.isArray(data) ? data : []);
        setCvCount(apps.reduce((acc, a) => ({ ...acc, [a.jobPostId]: (acc[a.jobPostId] || 0) + 1 }), {}));
      })
      .catch(() => setCvCount({}));
  }, []);

  const markStatus = (job) => setPosts((prev) => prev.map((p) => (p.id === job.id ? { ...p, status: job.status } : p)));

  const handleToggleHidden = async (job) => {
    const hiding = job.status === "ACTIVE";
    const result = await Swal.fire({
      title: hiding ? t("my_jobs_hide_title", "Ẩn tin tuyển dụng?") : t("my_jobs_show_title", "Hiện lại tin tuyển dụng?"),
      text: hiding
        ? t("my_jobs_003", "Tin sẽ tạm thời bị ẩn khỏi danh sách tìm kiếm của ứng viên.")
        : t("my_jobs_show_text", "Tin sẽ hiển thị lại cho ứng viên tìm kiếm và ứng tuyển."),
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#00873d",
      confirmButtonText: t("my_jobs_005", "Xác nhận"),
      cancelButtonText: t("my_jobs_006", "Hủy"),
    });
    if (!result.isConfirmed) return;
    const status = hiding ? "HIDDEN" : "ACTIVE";
    try {
      await jobService.hidePost(job.id); // toggles ACTIVE <-> HIDDEN
      markStatus({ ...job, status });
      toast.success(hiding ? t("my_jobs_hidden", "Đã ẩn tin tuyển dụng.") : t("my_jobs_shown", "Đã hiện lại tin tuyển dụng."));
    } catch (error) {
      toast.error(getErrorMessage(error, t, "my_jobs_hide_error"));
    }
  };

  const tabs = [
    { key: "ALL", label: t("my_jobs_031", "Tất cả") },
    { key: "ACTIVE", label: t("my_jobs_014", "Đang tuyển") },
    { key: "HIDDEN", label: t("status_hidden", "Đã ẩn") },
    { key: "EXPIRED", label: t("my_jobs_017", "Đã hết hạn") },
    { key: "REJECTED", label: t("job_removed_by_admin_short", "Bị gỡ") },
  ];

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">{t("my_jobs_019", "Tin tuyển dụng")}</h1>
          <p className="mt-0.5 text-sm text-gray-500">
            {t("my_jobs_subtitle_short", "Bấm vào tiêu đề để xem chi tiết tin.")}
          </p>
        </div>
        <Link
          to="/employer/create-job"
          className="inline-flex flex-shrink-0 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
        >
          <Plus className="h-4 w-4" />
          {t("my_jobs_021", "Đăng tin mới")}
        </Link>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-gray-100 p-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-1 overflow-x-auto" role="tablist">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.key}
                onClick={() => { setActiveTab(tab.key); setPage(0); }}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                  activeTab === tab.key ? "bg-emerald-50 text-emerald-700" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <label className="relative w-full md:w-72">
            <span className="sr-only">{t("my_jobs_033", "Tìm kiếm theo tiêu đề tin...")}</span>
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t("my_jobs_033", "Tìm kiếm theo tiêu đề tin...")}
              className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-3 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </label>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-100 bg-gray-50 text-xs font-semibold text-gray-500">
              <tr>
                <th className="px-5 py-3">{t("my_jobs_034", "Chi tiết tin tuyển dụng")}</th>
                <th className="px-5 py-3">{t("my_jobs_035", "Trạng thái")}</th>
                <th className="px-5 py-3">{t("my_jobs_038", "Hồ sơ CV")}</th>
                <th className="px-5 py-3">{t("my_jobs_040", "Hạn nộp")}</th>
                <th className="px-5 py-3 text-right">{t("my_jobs_041", "Thao tác")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="5" className="py-16 text-center text-gray-500">
                    <i className="fas fa-circle-notch fa-spin mb-2 text-2xl text-emerald-600"></i>
                    <p className="text-sm">{t("my_jobs_042", "Đang tải danh sách tin tuyển dụng...")}</p>
                  </td>
                </tr>
              ) : posts.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-16 text-center text-gray-500">
                    <Briefcase className="mx-auto mb-2 h-8 w-8 opacity-40" />
                    <p className="text-sm font-semibold text-gray-700">{t("my_jobs_043", "Không tìm thấy tin tuyển dụng nào")}</p>
                    <p className="mt-1 text-xs">{t("my_jobs_044", "Hãy thử đổi bộ lọc hoặc tạo một bài đăng tuyển dụng mới.")}</p>
                  </td>
                </tr>
              ) : (
                posts.map((job) => (
                  <tr key={job.id} className={`hover:bg-gray-50 ${openId === job.id ? "bg-emerald-50/50" : ""}`}>
                    <td className="min-w-[200px] px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => setOpenId(job.id)}
                        className="text-left font-semibold text-gray-900 hover:text-emerald-700"
                      >
                        {job.title}
                      </button>
                      <span className="mt-0.5 block text-xs text-gray-500">
                        {[job.position !== job.title && job.position, job.level, job.workMode, job.location].filter(Boolean).join(" · ")}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      {job.status === "REJECTED" ? (
                        <span className="inline-flex rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700" title={job.removedReason || undefined}>
                          {t("job_removed_by_admin_short", "Bị gỡ")}
                        </span>
                      ) : (
                        <StatusBadge status={job.status} />
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <Link
                        to={`/employer/posts/${job.id}/applications`}
                        className="inline-flex items-center gap-1 rounded-md bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-700 tabular-nums hover:bg-emerald-50 hover:text-emerald-700 transition"
                        title={t("my_jobs_045", "Xem danh sách CV ứng tuyển cho tin này")}
                      >
                        {job.applicationCount ?? cvCount[job.id] ?? 0} CV
                      </Link>
                    </td>
                    <td className="px-5 py-3.5 text-gray-600 tabular-nums">
                      {job.deadline || job.expiredAt ? new Date(job.deadline || job.expiredAt).toLocaleDateString(locale) : t("my_jobs_046", "Không giới hạn")}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          to={`/employer/posts/${job.id}/applications`}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700 whitespace-nowrap"
                          title={t("my_jobs_view_applicants", "Xem danh sách ứng viên đã sắp xếp")}
                        >
                          <Users className="h-3.5 w-3.5" />
                          <span>{t("my_jobs_view_applicants_btn", "Xem ứng viên")}</span>
                        </Link>
                        <Link
                          to={`/employer/jobs/${job.id}/edit`}
                          className="rounded-lg p-2 text-gray-500 transition hover:bg-emerald-50 hover:text-emerald-700"
                          title={t("my_jobs_049", "Chỉnh sửa tin")}
                          aria-label={t("my_jobs_049", "Chỉnh sửa tin")}
                        >
                          <Edit3 className="h-4 w-4" />
                        </Link>
                        {(job.status === "ACTIVE" || job.status === "HIDDEN") && (
                          <button
                            type="button"
                            onClick={() => handleToggleHidden(job)}
                            className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
                            title={job.status === "ACTIVE" ? t("my_jobs_hide", "Ẩn tin") : t("my_jobs_show", "Hiện lại tin")}
                            aria-label={job.status === "ACTIVE" ? t("my_jobs_hide", "Ẩn tin") : t("my_jobs_show", "Hiện lại tin")}
                          >
                            {job.status === "ACTIVE" ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {!loading && pagination.totalElements > 0 && (
          <AdminPagination
            page={page + 1}
            totalPages={pagination.totalPages}
            totalItems={pagination.totalElements}
            visibleCount={posts.length}
            pageSize={size}
            onPageChange={(p) => setPage(p - 1)}
            onPageSizeChange={(n) => { setSize(n); setPage(0); }}
          />
        )}
      </div>

      {openId && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={t("my_jobs_034", "Chi tiết tin tuyển dụng")}>
          <button type="button" className="absolute inset-0 bg-gray-900/40" onClick={() => setOpenId(null)} aria-label={t("close", "Đóng")} tabIndex={-1} />
          <div className="relative h-full w-full max-w-3xl overflow-y-auto bg-white shadow-2xl">
            <JobDetailContent id={openId} onClose={() => setOpenId(null)} onChanged={markStatus} />
          </div>
        </div>
      )}
    </div>
  );
}
