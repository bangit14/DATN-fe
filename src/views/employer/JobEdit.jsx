import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { ArrowLeft } from "lucide-react";
import jobService from "services/jobService";
import skillService from "services/skillService";
import { getErrorMessage } from "utils/errorHandler";
import JobPostForm, { buttonClass, Segmented } from "components/employer/JobPostForm";

const TOGGLABLE = ["ACTIVE", "HIDDEN"]; // the statuses an employer can switch between

export default function JobEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [savedStatus, setSavedStatus] = useState("ACTIVE"); // status in the DB: a change is sent as hide/show
  const [jdText, setJdText] = useState(null); // set when the post was created from a JD file

  const [formData, setFormData] = useState({
    title: "",
    position: "",
    category: "Software Development",
    industry: "Công nghệ thông tin / Phần mềm",
    level: "Middle",
    workMode: "ONSITE",
    location: "Hà Nội",
    vacancies: 1,
    deadline: "",
    status: "ACTIVE",
    salaryNegotiable: false,
    minSalary: 15000000,
    maxSalary: 30000000,
    currency: "VND",
    description: "",
    requirements: "",
    benefits: "",
    duration: "Toàn thời gian (Full-time)",
    skills: []
  });

  useEffect(() => {
    async function fetchJob() {
      try {
        setLoading(true);
        const data = await jobService.getEmployerJobDetail(id);

        let currentSkills = data.skills || [];
        if (currentSkills.length > 0 && currentSkills.some(s => !s.skillName && !s.name)) {
          try {
            const skillIds = currentSkills.map(s => s.skillId);
            const skillInfos = await skillService.getSkillsBatch(skillIds);
            currentSkills = currentSkills.map(s => {
              const found = skillInfos.find(info => info.id === s.skillId);
              return found ? { ...s, skillName: found.name } : s;
            });
          } catch (err) {
            // silent fallback
          }
        }

        setSavedStatus(data.status || "ACTIVE");
        setJdText(data.jdText || null);
        setFormData({
          title: data.title || "",
          position: data.position || "",
          category: data.category || "Software Development",
          industry: data.industry || t("job_edit_001", "Công nghệ thông tin / Phần mềm"),
          level: data.level || "Middle",
          workMode: data.workMode || "ONSITE",
          location: data.location || t("job_edit_002", "Hà Nội"),
          vacancies: data.vacancies || 1,
          deadline: data.deadline ? data.deadline.split("T")[0] : "",
          status: data.status || "ACTIVE",

          salaryNegotiable: data.salaryNegotiable || false,
          minSalary: data.minSalary || 15000000,
          maxSalary: data.maxSalary || 30000000,
          currency: data.currency || "VND",

          description: data.description || "",
          requirements: data.requirements || "",
          benefits: data.benefits || "",
          duration: data.duration || t("job_edit_003", "Toàn thời gian (Full-time)"),

          skills: currentSkills.map(s => ({
            skillId: s.skillId,
            skillName: s.skillName || s.name || t("job_edit_004", "Kỹ năng"),
            importanceLevel: s.importanceLevel || "MEDIUM",
            isMustHave: s.note ? s.note === "MUST_HAVE" : s.importanceLevel === "HIGH"
          }))
        });

      } catch (error) {
        toast.error(t("job_edit_005", "Không thể tải thông tin tin tuyển dụng."));
        navigate("/employer/my-jobs");
      } finally {
        setLoading(false);
      }
    }

    if (id) fetchJob();
  }, [id, navigate]);

  const handleSubmit = async () => {
    if (!formData.title.trim()) {
      toast.error(t("job_edit_007", "Vui lòng nhập tiêu đề tin tuyển dụng."));
      return;
    }

    if (!formData.salaryNegotiable && Number(formData.minSalary) > Number(formData.maxSalary)) {
      toast.error(t("job_form_salary_error", "Mức \"Từ\" đang lớn hơn mức \"Đến\"."));
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        title: formData.title,
        position: formData.position,
        category: formData.category,
        industry: formData.industry,
        level: formData.level,
        workMode: formData.workMode,
        location: formData.location,
        vacancies: parseInt(formData.vacancies, 10) || 1,
        deadline: formData.deadline || null,

        salaryNegotiable: formData.salaryNegotiable,
        minSalary: formData.salaryNegotiable ? null : parseFloat(formData.minSalary),
        maxSalary: formData.salaryNegotiable ? null : parseFloat(formData.maxSalary),
        currency: formData.currency,

        description: formData.description,
        requirements: formData.requirements,
        benefits: formData.benefits,
        duration: formData.duration,

        skills: formData.skills.map(s => ({
          skillId: s.skillId,
          importanceLevel: s.importanceLevel,
          note: s.isMustHave ? "MUST_HAVE" : "NICE_TO_HAVE"
        }))
      };

      await jobService.updateJob(id, payload);
      // Pausing is hiding: the hide endpoint toggles ACTIVE <-> HIDDEN.
      if (formData.status !== savedStatus && TOGGLABLE.includes(formData.status) && TOGGLABLE.includes(savedStatus)) {
        await jobService.hidePost(id);
      }
      toast.success(t("job_edit_008", "Cập nhật tin tuyển dụng thành công!"));
      navigate("/employer/my-jobs");
    } catch (error) {
      toast.error(getErrorMessage(error, t, "job_edit_009"));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="text-center text-gray-500">
          <i className="fas fa-circle-notch fa-spin text-3xl text-gray-500 mb-2"></i>
          <p className="text-sm">{t("job_edit_010", "Đang tải thông tin chỉnh sửa...")}</p>
        </div>
      </div>
    );
  }

  const canToggle = TOGGLABLE.includes(savedStatus);

  return (
    <div className="mx-auto max-w-6xl pb-16">
      <div className="mb-6">
        <Link to="/employer/my-jobs" className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-gray-900">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t("job_edit_011", "Quay lại danh sách tin đăng")}
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight text-gray-900">{t("job_edit_012", "Chỉnh sửa tin tuyển dụng")}</h1>
        <p className="mt-1 text-sm text-gray-600">{t("job_edit_013", "Cập nhật chi tiết yêu cầu, mức lương, cấp bậc và trạng thái hiển thị")}</p>
      </div>

      <JobPostForm
        formData={formData}
        setFormData={setFormData}
        jdText={jdText}
        actions={
          <>
            <div className="pb-3">
              <p className="mb-2 text-sm font-medium text-gray-800">{t("job_form_visibility", "Hiển thị")}</p>
              {canToggle ? (
                <Segmented name="status" label={t("job_form_visibility", "Hiển thị")} value={formData.status}
                  options={[{ value: "ACTIVE", label: t("job_form_hiring", "Đang tuyển") }, { value: "HIDDEN", label: t("job_form_paused", "Tạm ẩn") }]}
                  onChange={(v) => setFormData((prev) => ({ ...prev, status: v }))} />
              ) : (
                <p className="text-sm text-gray-700">
                  {{ EXPIRED: t("status_expired", "Hết hạn"), REJECTED: t("job_removed_by_admin", "Bị quản trị viên gỡ"), PENDING: t("status_pending", "Chờ duyệt") }[savedStatus] || savedStatus}
                </p>
              )}
            </div>
            <button type="button" onClick={handleSubmit} disabled={submitting} className={`${buttonClass.primary} w-full`}>
              {submitting && <i className="fas fa-spinner fa-spin" aria-hidden="true"></i>}
              {t("job_edit_015", "Lưu thay đổi")}
            </button>
            <Link to="/employer/my-jobs" className={`${buttonClass.secondary} w-full`}>{t("job_edit_014", "Hủy")}</Link>
          </>
        }
      />
    </div>
  );
}
