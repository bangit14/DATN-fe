import React from "react";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";

export default function AdminPostViewModal({ isOpen, onClose, post }) {
  const { t } = useTranslation();

  if (!isOpen || !post) return null;

  const formatDate = (iso) => {
    if (!iso) return "-";
    try {
      return new Date(iso).toLocaleDateString("vi-VN");
    } catch {
      return "-";
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="my-4 flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <i className="fas fa-eye" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                {t("view_job_detail", "Chi tiết tin tuyển dụng")}
              </h3>
              <p className="text-xs text-slate-500">{t("admin_post_view_modal_001", "Mã tin #")}{post.id}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-lg text-slate-400 transition hover:bg-slate-200 hover:text-slate-700"
          >
            &times;
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left Info */}
            <div className="space-y-5 lg:col-span-8">
              <div>
                <h4 className="text-xl font-extrabold text-slate-900">{post.title}</h4>
                <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                    <i className="fas fa-building text-emerald-600" />
                    {post.companyName || t("unknown_company", "Doanh nghiệp")}
                  </span>
                  {post.location && (
                    <span className="inline-flex items-center gap-1">
                      <i className="fas fa-map-marker-alt text-slate-400" />
                      {post.location}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {post.workMode && (
                  <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                    {post.workMode}
                  </span>
                )}
                {post.position && (
                  <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                    {post.position}
                  </span>
                )}
                {post.level && (
                  <span className="rounded-full border border-purple-200 bg-purple-50 px-3 py-1 text-xs font-bold text-purple-700">
                    {post.level}
                  </span>
                )}
              </div>

              <div>
                <h5 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                  {t("job_description", "Mô tả công việc")}
                </h5>
                <div className="max-h-72 overflow-y-auto rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm leading-relaxed text-slate-700 whitespace-pre-line break-words">
                  {post.description || t("admin_post_view_modal_002", "Chưa có mô tả")}
                </div>
              </div>

              {post.requirements && (
                <div>
                  <h5 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                    {t("admin_post_view_modal_003", "Yêu cầu ứng viên")}
                  </h5>
                  <div className="max-h-56 overflow-y-auto rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm leading-relaxed text-slate-700 whitespace-pre-line break-words">
                    {post.requirements}
                  </div>
                </div>
              )}
            </div>

            {/* Right Sidebar */}
            <div className="space-y-4 lg:col-span-4">
              <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                <h5 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                  {t("required_skills", "Kỹ năng yêu cầu")}
                </h5>
                <div className="flex flex-col gap-2">
                  {post.skills && post.skills.length > 0 ? (
                    post.skills.map((s, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white px-3 py-2"
                      >
                        <span className="text-xs font-bold text-slate-800">{s.skillName}</span>
                        <span
                          className={`rounded-md px-2 py-0.5 text-xs font-bold uppercase ${
                            s.importanceLevel === "MANDATORY"
                              ? "bg-red-50 text-red-600"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {s.importanceLevel || "OPTIONAL"}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs italic text-slate-400">
                      {t("no_skills_required", "Chưa gắn kỹ năng cụ thể")}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2.5 rounded-2xl border border-slate-100 bg-slate-50 p-4 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span className="text-slate-400">{t("post_id", "Mã bài đăng")}:</span>
                  <span className="font-mono font-bold text-slate-800">#{post.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">{t("created_at", "Ngày tạo")}:</span>
                  <span className="font-semibold text-slate-800">{formatDate(post.createdAt)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">{t("admin_post_view_modal_004", "Hạn nộp:")}</span>
                  <span className="font-semibold text-slate-800">{formatDate(post.expiredAt)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">{t("current_status", "Trạng thái")}:</span>
                  <span className="font-extrabold uppercase text-emerald-700">{post.status}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-slate-100 bg-slate-50/70 px-6 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-slate-800 px-5 py-2 text-xs font-bold text-white transition hover:bg-slate-900"
          >
            {t("close", "Đóng")}
          </button>
        </div>
      </div>
    </div>
  );
}

AdminPostViewModal.propTypes = {
  isOpen: PropTypes.bool,
  onClose: PropTypes.func,
  post: PropTypes.object,
};
