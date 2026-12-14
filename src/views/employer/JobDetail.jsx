import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import jobService from "services/jobService";
import skillService from "services/skillService";
import StatusBadge from "components/Shared/StatusBadge";
import { getErrorMessage } from "utils/errorHandler";
import {
  ArrowLeft, Banknote, BarChart3, Briefcase, CalendarClock, CalendarPlus, Clock, Edit3, Eye, EyeOff, FileText, MapPin, Users, X,
} from "lucide-react";

const WORK_MODE = { ONSITE: ["work_mode_onsite", "Tại văn phòng"], REMOTE: ["work_mode_remote", "Từ xa"], HYBRID: ["work_mode_hybrid", "Linh hoạt"] };

/** Text from the form or a JD file: "-", "•", "*" lines become a list, the rest paragraphs. */
function RichText({ text }) {
  const blocks = [];
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    const bullet = /^[-•*+●▪➢]\s*/.exec(line);
    const last = blocks[blocks.length - 1];
    if (bullet) {
      const item = line.slice(bullet[0].length);
      if (last?.list) last.items.push(item);
      else blocks.push({ list: true, items: [item] });
    } else {
      blocks.push({ list: false, text: line });
    }
  }
  return (
    <div className="space-y-2 text-sm leading-relaxed text-gray-700">
      {blocks.map((b, i) =>
        b.list ? (
          <ul key={i} className="space-y-1.5">
            {b.items.map((item, j) => (
              <li key={j} className="flex gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-emerald-500" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p key={i}>{b.text}</p>
        )
      )}
    </div>
  );
}

function Section({ title, children }) {
  return (
    <section className="space-y-3">
      <h3 className="text-sm font-bold text-gray-900">{title}</h3>
      {children}
    </section>
  );
}

/**
 * An employer's own job post: summary, salary, skills and the JD text. Used in the drawer on the job list and on
 * the /employer/jobs/:id page. onClose shows a close button; onChanged runs after the post is hidden.
 */
export function JobDetailContent({ id, onClose, onChanged }) {
  const { t, i18n } = useTranslation();
  const locale = (i18n.resolvedLanguage || "vi").startsWith("en") ? "en-GB" : "vi-VN";
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showJd, setShowJd] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setShowJd(false);
    (async () => {
      try {
        const data = await jobService.getEmployerJobDetail(id);
        // Older posts may come without skill names.
        if (data?.skills?.some((s) => !s.skillName)) {
          try {
            const infos = await skillService.getSkillsBatch(data.skills.map((s) => s.skillId));
            data.skills = data.skills.map((s) => ({ ...s, skillName: s.skillName || infos.find((x) => x.id === s.skillId)?.name }));
          } catch {
            // names stay missing; the ids are still shown
          }
        }
        if (!cancelled) setJob(data);
      } catch (error) {
        if (!cancelled) {
          setJob(null);
          toast.error(getErrorMessage(error, t, "load_job_error"));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [id, t]);

  const handleToggleHidden = async () => {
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
      setJob((prev) => ({ ...prev, status }));
      toast.success(hiding ? t("my_jobs_hidden", "Đã ẩn tin tuyển dụng.") : t("my_jobs_shown", "Đã hiện lại tin tuyển dụng."));
      onChanged?.({ ...job, status });
    } catch (error) {
      toast.error(getErrorMessage(error, t, "my_jobs_hide_error"));
    }
  };

  const closeButton = onClose && (
    <button
      type="button"
      onClick={onClose}
      className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
      aria-label={t("close", "Đóng")}
    >
      <X className="h-5 w-5" />
    </button>
  );

  if (loading || !job) {
    return (
      <div className="flex h-full flex-col">
        {closeButton && <div className="flex justify-end p-3">{closeButton}</div>}
        <div className="flex flex-1 flex-col items-center justify-center gap-2 py-24 text-sm text-gray-500">
          {loading ? (
            <i className="fas fa-circle-notch fa-spin text-2xl text-emerald-600" />
          ) : (
            <p className="font-semibold text-gray-700">{t("post_not_found", "Không tìm thấy tin tuyển dụng")}</p>
          )}
        </div>
      </div>
    );
  }

  const fmtDate = (d) => (d ? new Date(d).toLocaleDateString(locale) : null);
  const money = (v) => Number(v).toLocaleString(locale);
  const salary = job.salaryNegotiable || (job.minSalary == null && job.maxSalary == null)
    ? t("negotiable", "Thỏa thuận")
    : job.minSalary != null && job.maxSalary != null
      ? `${money(job.minSalary)} – ${money(job.maxSalary)} ${job.currency || ""}`
      : job.maxSalary != null
        ? `${t("up_to", "Tới")} ${money(job.maxSalary)} ${job.currency || ""}`
        : `${t("from", "Từ")} ${money(job.minSalary)} ${job.currency || ""}`;
  const mode = WORK_MODE[job.workMode];
  const deadline = job.deadline || job.expiredAt;

  const facts = [
    { icon: Banknote, label: t("salary", "Mức lương"), value: salary },
    { icon: BarChart3, label: t("level", "Cấp bậc"), value: job.level },
    { icon: Briefcase, label: t("work_mode_label", "Hình thức"), value: mode && t(mode[0], mode[1]) },
    { icon: MapPin, label: t("location", "Địa điểm"), value: job.location },
    { icon: Users, label: t("vacancies", "Số lượng tuyển"), value: job.vacancies ? `${job.vacancies}` : null },
    { icon: Clock, label: t("duration_label", "Thời gian làm việc"), value: job.duration },
    { icon: CalendarClock, label: t("my_jobs_040", "Hạn nộp"), value: fmtDate(deadline) || t("my_jobs_046", "Không giới hạn") },
    { icon: CalendarPlus, label: t("created_at", "Ngày đăng"), value: fmtDate(job.createdAt) },
  ].filter((f) => f.value);

  const skills = job.skills || [];
  const must = skills.filter((s) => s.importanceLevel === "HIGH");
  const nice = skills.filter((s) => s.importanceLevel !== "HIGH");
  const hasForm = job.description || job.requirements || job.benefits;

  return (
    <div className="flex h-full flex-col">
      <header className="sticky top-0 z-10 border-b border-gray-100 bg-white px-6 py-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={job.status} />
              <span className="text-xs text-gray-400">#{job.id}</span>
            </div>
            <h2 className="mt-1.5 text-xl font-bold leading-snug text-gray-900">{job.title}</h2>
            {job.position && job.position !== job.title && <p className="mt-0.5 text-sm text-gray-500">{job.position}</p>}
          </div>
          {closeButton}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            to={`/employer/posts/${job.id}/applications`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            <Users className="h-4 w-4" />
            {t("view_candidates", "Xem hồ sơ ứng tuyển")}
          </Link>
          {job.status !== "EXPIRED" && (
            <Link
              to={`/employer/jobs/${job.id}/edit`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
            >
              <Edit3 className="h-4 w-4" />
              {t("edit_post", "Chỉnh sửa")}
            </Link>
          )}
          {(job.status === "ACTIVE" || job.status === "HIDDEN") && (
            <button
              type="button"
              onClick={handleToggleHidden}
              className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-sm font-semibold text-gray-700 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
            >
              {job.status === "ACTIVE" ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              {job.status === "ACTIVE" ? t("hide_post", "Ẩn tin") : t("my_jobs_show", "Hiện lại tin")}
            </button>
          )}
        </div>
      </header>

      <div className="flex-1 space-y-7 px-6 py-6">
        {(job.status === "REJECTED" || job.status === "HIDDEN" || job.status === "EXPIRED") && (
          <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            {job.status === "REJECTED"
              ? <>
                  {t("job_detail_removed", "Tin đã bị quản trị viên gỡ và không hiển thị với ứng viên. Bạn không thể tự hiện lại tin này; hãy liên hệ quản trị viên nếu cần.")}
                  {job.removedReason && <><br /><b>{t("job_detail_removed_reason", "Lý do:")}</b> {job.removedReason}</>}
                </>
              : job.status === "HIDDEN"
                ? t("job_detail_hidden", "Tin đang ẩn, ứng viên không tìm thấy tin này.")
                : t("job_detail_expired", "Tin đã hết hạn nhận hồ sơ.")}
          </p>
        )}

        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-gray-200 bg-gray-200 sm:grid-cols-4">
          {facts.map(({ icon: Icon, label, value }) => (
            <div key={label} className="bg-white p-3.5">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {label}
              </dt>
              <dd className="mt-1 text-sm font-semibold text-gray-900 break-words">{value}</dd>
            </div>
          ))}
        </dl>

        <Section title={t("skill_requirements", "Kỹ năng yêu cầu")}>
          {skills.length === 0 ? (
            <p className="text-sm italic text-gray-500">{t("no_specific_skills", "Chưa gắn kỹ năng cụ thể.")}</p>
          ) : (
            <div className="space-y-2.5">
              {[[must, t("skill_must", "Bắt buộc"), "border-emerald-200 bg-emerald-50 text-emerald-800"],
                [nice, t("skill_nice", "Ưu tiên"), "border-gray-200 bg-gray-50 text-gray-700"]]
                .filter(([list]) => list.length)
                .map(([list, label, cls]) => (
                  <div key={label} className="flex flex-wrap items-center gap-2">
                    <span className="w-16 flex-shrink-0 text-xs font-medium text-gray-500">{label}</span>
                    {list.map((s) => (
                      <span key={s.id || s.skillId} className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${cls}`} title={s.note || undefined}>
                        {s.skillName || `#${s.skillId}`}
                      </span>
                    ))}
                  </div>
                ))}
            </div>
          )}
        </Section>

        {job.description && <Section title={t("job_description", "Mô tả công việc")}><RichText text={job.description} /></Section>}
        {job.requirements && <Section title={t("job_requirements", "Yêu cầu ứng viên")}><RichText text={job.requirements} /></Section>}
        {job.benefits && <Section title={t("job_benefits", "Quyền lợi")}><RichText text={job.benefits} /></Section>}

        {job.jdText && (
          hasForm ? (
            <section className="rounded-xl border border-gray-200">
              <button
                type="button"
                onClick={() => setShowJd((v) => !v)}
                aria-expanded={showJd}
                className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left text-sm font-semibold text-gray-700 hover:bg-gray-50"
              >
                <span className="flex items-center gap-2"><FileText className="h-4 w-4 text-gray-400" />{t("job_detail_jd_file", "Nội dung JD gốc (ứng viên đọc và AI dùng để chấm CV)")}</span>
                <span className="text-xs text-emerald-700">{showJd ? t("hide", "Thu gọn") : t("show", "Xem")}</span>
              </button>
              {showJd && <div className="border-t border-gray-100 px-4 py-4"><RichText text={job.jdText} /></div>}
            </section>
          ) : (
            <Section title={t("job_detail_jd_file", "Nội dung JD gốc (ứng viên đọc và AI dùng để chấm CV)")}><RichText text={job.jdText} /></Section>
          )
        )}

        {!hasForm && !job.jdText && <p className="text-sm italic text-gray-500">{t("no_desc", "Chưa có mô tả.")}</p>}
      </div>
    </div>
  );
}

/** /employer/jobs/:id, linked from the dashboard and analytics. */
export default function JobDetail() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  return (
    <div className="space-y-4 pb-10">
      <button type="button" onClick={() => navigate(-1)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-500 hover:text-gray-900">
        <ArrowLeft className="h-4 w-4" />
        {t("back_to_list", "Quay lại")}
      </button>
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <JobDetailContent id={id} />
      </div>
    </div>
  );
}
