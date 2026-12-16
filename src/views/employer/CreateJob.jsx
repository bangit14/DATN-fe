import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { FileText, Upload } from "lucide-react";
import jobService from "services/jobService";
import { getErrorMessage } from "utils/errorHandler";
import JobPostForm, { buttonClass } from "components/employer/JobPostForm";

export default function CreateJob() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [jdFile, setJdFile] = useState(null); // { name, text }: file JD đã tải, là nội dung ứng viên đọc và AI dùng để chấm CV
  const [readingJd, setReadingJd] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    position: "",
    category: "Software Development",
    industry: "Công nghệ thông tin / Phần mềm",
    level: "Middle",
    workMode: "ONSITE",
    location: "Hà Nội",
    vacancies: 1,
    deadline: new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0],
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

  const handleJdFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      setReadingJd(true);
      const d = await jobService.readJdFile(file);
      setJdFile({ name: file.name, text: d.jdText });
      // A field the file states replaces the form's; one it does not (null) keeps what the form has.
      const hasPay = d.minSalary != null || d.maxSalary != null;
      setFormData(prev => ({
        ...prev,
        title: d.title || prev.title,
        position: d.title || prev.position,
        level: d.level || prev.level,
        workMode: d.workMode || prev.workMode,
        location: d.location || prev.location,
        vacancies: d.vacancies || prev.vacancies,
        deadline: d.deadline || prev.deadline,
        description: d.description || prev.description,
        requirements: d.requirements || prev.requirements,
        benefits: d.benefits || prev.benefits,
        salaryNegotiable: hasPay ? false : d.salaryNegotiable ?? prev.salaryNegotiable,
        minSalary: hasPay ? d.minSalary ?? "" : prev.minSalary,
        maxSalary: hasPay ? d.maxSalary ?? "" : prev.maxSalary,
        currency: d.currency || prev.currency,
        skills: [
          ...prev.skills,
          ...(d.skills || []).filter(s => !prev.skills.some(p => p.skillId === s.skillId))
        ]
      }));
      toast.success(t("create_job_004", "Đã đọc file JD. Kiểm tra lại thông tin rồi đăng tin."));
    } catch (error) {
      toast.error(getErrorMessage(error, t, t("create_job_005", "Không đọc được file JD.")));
    } finally {
      setReadingJd(false);
    }
  };

  const handleSubmit = async () => {
    if (!formData.title.trim()) {
      toast.error(t("create_job_006", "Vui lòng nhập tiêu đề tin tuyển dụng."));
      return;
    }
    if (!formData.position.trim()) {
      toast.error(t("create_job_007", "Vui lòng nhập vị trí công việc."));
      return;
    }
    if (!formData.salaryNegotiable && Number(formData.minSalary) > Number(formData.maxSalary)) {
      toast.error(t("job_form_salary_error", "Mức \"Từ\" đang lớn hơn mức \"Đến\"."));
      return;
    }
    if (formData.skills.length === 0) {
      toast.warning(t("create_job_008", "Vui lòng gắn ít nhất một kỹ năng yêu cầu."));
      return;
    }

    try {
      setLoading(true);

      const payload = {
        title: formData.title,
        position: formData.position,
        category: formData.category,
        industry: formData.industry,
        level: formData.level,
        workMode: formData.workMode,
        location: formData.location,
        vacancies: parseInt(formData.vacancies, 10) || 1,
        deadline: formData.deadline,
        
        salaryNegotiable: formData.salaryNegotiable,
        minSalary: formData.salaryNegotiable ? null : parseFloat(formData.minSalary),
        maxSalary: formData.salaryNegotiable ? null : parseFloat(formData.maxSalary),
        currency: formData.currency,

        description: formData.description,
        requirements: formData.requirements,
        benefits: formData.benefits,
        jdText: jdFile?.text || null,
        duration: formData.duration,

        skills: formData.skills.map(s => ({
          skillId: s.skillId,
          importanceLevel: s.importanceLevel || "MEDIUM",
          note: s.isMustHave ? "MUST_HAVE" : "NICE_TO_HAVE"
        }))
      };

      await jobService.createJob(payload);
      toast.success(t("create_job_010", "Đăng tin tuyển dụng thành công!"));
      navigate("/employer/my-jobs");

    } catch (error) {
      toast.error(getErrorMessage(error, t, t("create_job_011", "Không thể tạo bài đăng tuyển dụng.")));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl pb-16">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-gray-900">{t("create_job_012", "Đăng tin tuyển dụng")}</h1>
      </div>

      <JobPostForm
        formData={formData}
        setFormData={setFormData}
        jdText={jdFile?.text}
        jdName={jdFile?.name}
        onClearJd={() => setJdFile(null)}
        top={
          <div className="flex flex-col gap-4 rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="flex items-start gap-3">
              <FileText className="mt-0.5 h-5 w-5 shrink-0 text-gray-500" aria-hidden="true" />
              <div>
                <h2 className="text-base font-semibold text-gray-900">{t("create_job_017", "Đã có sẵn file JD?")}</h2>
                <p className="mt-1 text-sm text-gray-600">
                  {jdFile
                    ? t("create_job_018", "Đang dùng: {{v0}}. Ứng viên sẽ đọc đúng nội dung file này và AI dùng nó để chấm CV.", { v0: jdFile.name })
                    : t("create_job_019", "Tải lên file PDF, Word (.docx) hoặc .txt: hệ thống tự điền tiêu đề, cấp bậc, yêu cầu và kỹ năng.")}
                </p>
              </div>
            </div>
            <label className={`${buttonClass.secondary} shrink-0 cursor-pointer focus-within:ring-4 focus-within:ring-gray-400/25 ${readingJd ? "pointer-events-none opacity-60" : ""}`}>
              {readingJd ? <i className="fas fa-spinner fa-spin" aria-hidden="true"></i> : <Upload className="h-4 w-4" aria-hidden="true" />}
              <span>{readingJd ? t("create_job_020", "AI đang đọc file...") : jdFile ? t("create_job_021", "Tải file khác") : t("create_job_022", "Tải file JD")}</span>
              <input type="file" accept=".pdf,.docx,.txt" className="sr-only" onChange={handleJdFile} disabled={readingJd} />
            </label>
          </div>
        }
        actions={
          <>
            <button type="button" disabled={loading} onClick={handleSubmit} className={`${buttonClass.primary} w-full`}>
              {loading && <i className="fas fa-spinner fa-spin" aria-hidden="true"></i>}
              {t("create_job_016", "Đăng tin ngay")}
            </button>
            <Link to="/employer/my-jobs" className={`${buttonClass.secondary} w-full`}>{t("create_job_014", "Hủy bỏ")}</Link>
          </>
        }
      />
    </div>
  );
}
