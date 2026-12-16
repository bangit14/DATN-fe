import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { Check, Search, X } from "lucide-react";
import skillService from "services/skillService";

// Shared by CreateJob and JobEdit: the job post fields, a live preview of the post and a pre-publish checklist.
// The page owns formData, loading and submit; `actions` (buttons, status) is rendered at the foot of the side rail.

export const inputClass =
  "h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 placeholder:text-gray-500 transition hover:border-gray-400 focus:border-emerald-600 focus:outline-none focus:ring-4 focus:ring-emerald-600/10 disabled:bg-gray-50 disabled:text-gray-600";
const textareaClass = inputClass.replace("h-10", "min-h-[132px] resize-y py-2.5 leading-6");

export const buttonClass = {
  primary:
    "inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white transition hover:bg-emerald-700 active:bg-emerald-800 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-600/25 disabled:cursor-not-allowed disabled:opacity-60",
  secondary:
    "inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 text-sm font-semibold text-gray-800 transition hover:border-gray-400 hover:bg-gray-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-gray-400/25",
};

export function Section({ title, description, aside, children }) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white">
      <header className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5 sm:px-6">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-gray-900">{title}</h2>
          {description && <p className="mt-1 text-sm text-gray-600">{description}</p>}
        </div>
        {aside}
      </header>
      <div className="px-5 pb-6 pt-5 sm:px-6">{children}</div>
    </section>
  );
}

export function Field({ id, label, required, hint, className = "", children }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-gray-800">
        {label}
        {required && <span className="text-red-600" aria-hidden="true"> *</span>}
      </label>
      {children}
      {hint && <p id={`${id}-hint`} className="mt-1.5 text-xs text-gray-600">{hint}</p>}
    </div>
  );
}

/** Native radios styled as a segmented control: arrow keys and screen readers work as for any radio group. */
export function Segmented({ name, value, options, onChange, label }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex max-w-full flex-wrap gap-1 rounded-lg bg-gray-100 p-1">
      {options.map((o) => (
        <label key={o.value} className="cursor-pointer">
          <input
            type="radio"
            name={name}
            value={o.value}
            checked={value === o.value}
            onChange={() => onChange(o.value)}
            className="peer sr-only"
          />
          <span className="inline-flex h-8 items-center rounded-md px-3 text-sm font-medium text-gray-600 transition hover:text-gray-900 peer-checked:bg-white peer-checked:text-gray-900 peer-checked:ring-1 peer-checked:ring-gray-300 peer-focus-visible:ring-2 peer-focus-visible:ring-emerald-600">
            {o.label}
          </span>
        </label>
      ))}
    </div>
  );
}

function Switch({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="inline-flex h-10 items-center gap-2.5 rounded-lg px-1 text-sm font-medium text-gray-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
    >
      <span className={`relative h-5 w-9 rounded-full transition ${checked ? "bg-emerald-600" : "bg-gray-300"}`}>
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${checked ? "left-[18px]" : "left-0.5"}`} />
      </span>
      {label}
    </button>
  );
}

const QUICK_SKILLS = [
  "Microsoft Excel", "Tiếng Anh", "Giao tiếp", "Bán hàng", "Chăm sóc khách hàng", "Kế toán tổng hợp",
  "Digital Marketing", "Thiết kế đồ hoạ", "AutoCAD", "Xuất nhập khẩu", "Quản lý kho", "Java",
];

export default function JobPostForm({ formData, setFormData, jdText, jdName, onClearJd, top, actions }) {
  const { t, i18n } = useTranslation();
  const set = (name, value) => setFormData((prev) => ({ ...prev, [name]: value }));
  const handleChange = (e) => set(e.target.name, e.target.type === "checkbox" ? e.target.checked : e.target.value);

  // --- skills: search, importance, must-have ---
  const [term, setTerm] = useState("");
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const [importance, setImportance] = useState("HIGH");
  const [mustHave, setMustHave] = useState(true);
  const boxRef = useRef(null);

  useEffect(() => {
    const q = term.trim();
    if (!q) { setResults([]); setOpen(false); return; }
    const timer = setTimeout(async () => {
      setResults(await findSkills(q));
      setOpen(true);
    }, 300);
    return () => clearTimeout(timer);
  }, [term]);

  useEffect(() => {
    const close = (e) => { if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  // Only skills from the catalogue: the backend needs a real skill id.
  const findSkills = async (q) => {
    try {
      const res = await skillService.searchSkills(q);
      return res?.items || (Array.isArray(res) ? res : []);
    } catch {
      return [];
    }
  };
  const addQuickSkill = async (name) => {
    const match = (await findSkills(name)).find((s) => s.name.toLowerCase() === name.toLowerCase());
    if (match) addSkill(match);
    else toast.warning(t("job_form_skill_missing", "Chưa có kỹ năng \"{{name}}\" trong danh mục.", { name }));
  };

  const hasSkill = (name) => formData.skills.some((s) => s.skillName?.toLowerCase() === name.toLowerCase());
  const addSkill = (skill) => {
    if (formData.skills.some((s) => s.skillId === skill.id) || hasSkill(skill.name)) {
      toast.info(t("create_job_001", "Kỹ năng này đã được gắn vào bài đăng."));
      return;
    }
    set("skills", [...formData.skills, { skillId: skill.id || `custom-${Date.now()}`, skillName: skill.name, importanceLevel: importance, isMustHave: mustHave }]);
    setTerm("");
    setOpen(false);
  };
  const removeSkill = (skillId) => set("skills", formData.skills.filter((s) => s.skillId !== skillId));

  // --- labels ---
  const importanceLabel = { HIGH: t("job_form_high", "Cao"), MEDIUM: t("job_form_medium", "Vừa"), LOW: t("job_form_low", "Thấp") };
  const workModes = [
    { value: "ONSITE", label: t("job_form_onsite", "Tại văn phòng") },
    { value: "HYBRID", label: t("job_form_hybrid", "Linh hoạt") },
    { value: "REMOTE", label: t("job_form_remote", "Từ xa") },
  ];
  const levelOptions = [
    ["Intern", t("create_job_029", "Intern / Thực tập sinh")],
    ["Fresher", t("create_job_030", "Fresher / Mới tốt nghiệp")],
    ["Junior", t("create_job_031", "Junior (1-2 năm kinh nghiệm)")],
    ["Middle", t("create_job_032", "Middle (2-4 năm kinh nghiệm)")],
    ["Senior", t("create_job_033", "Senior (4+ năm kinh nghiệm)")],
    ["Lead", "Team Lead / Technical Lead"],
    ["Manager", t("create_job_034", "Manager / Giám đốc kỹ thuật")],
  ];
  const locationOptions = [
    ["Hà Nội", t("create_job_051", "Hà Nội")],
    ["TP. Hồ Chí Minh", t("create_job_052", "TP. Hồ Chí Minh")],
    ["Đà Nẵng", t("create_job_053", "Đà Nẵng")],
    ["Cần Thơ", t("create_job_054", "Cần Thơ")],
    ["Toàn quốc / Remote", t("create_job_055", "Toàn quốc / Remote")],
  ];
  const levelText = levelOptions.find(([v]) => v === formData.level)?.[1].split(" (")[0];
  const locationText = locationOptions.find(([v]) => v === formData.location)?.[1] || formData.location;

  // --- salary ---
  const fmt = (n) => new Intl.NumberFormat(i18n.language === "en" ? "en-US" : "vi-VN").format(Number(n) || 0);
  const salaryInvalid = !formData.salaryNegotiable && Number(formData.minSalary) > Number(formData.maxSalary);
  const salaryText = formData.salaryNegotiable
    ? t("create_job_059", "Mức lương thỏa thuận")
    : `${fmt(formData.minSalary)} – ${fmt(formData.maxSalary)} ${formData.currency}`;
  const deadlineText = formData.deadline
    ? new Date(`${formData.deadline}T00:00:00`).toLocaleDateString(i18n.language === "en" ? "en-GB" : "vi-VN")
    : "—";

  const must = formData.skills.filter((s) => s.isMustHave);
  const nice = formData.skills.filter((s) => !s.isMustHave);
  const checklist = [
    [t("job_form_check_title", "Tiêu đề và chức danh"), formData.title.trim() && formData.position.trim()],
    [t("job_form_check_skills", "Ít nhất một kỹ năng"), formData.skills.length > 0],
    [t("job_form_check_description", "Mô tả công việc"), Boolean(jdText || formData.description.trim())],
    [t("job_form_check_salary", "Mức lương hợp lệ"), !salaryInvalid],
  ];

  const skillChip = (s) => (
    <li
      key={s.skillId}
      className={`inline-flex h-8 items-center gap-1.5 rounded-full pl-3 pr-1 text-sm ${s.isMustHave ? "bg-emerald-50 text-emerald-900" : "bg-gray-100 text-gray-800"}`}
    >
      <span className="font-medium">{s.skillName}</span>
      <span className="text-xs opacity-80">· {importanceLabel[s.importanceLevel] || s.importanceLevel}</span>
      <button
        type="button"
        onClick={() => removeSkill(s.skillId)}
        aria-label={t("job_form_remove_skill", "Bỏ kỹ năng {{name}}", { name: s.skillName })}
        className="grid h-6 w-6 place-items-center rounded-full text-current opacity-70 transition hover:bg-black/5 hover:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </li>
  );

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-4">
        {top}

        <Section title={t("job_form_basics", "Vị trí tuyển dụng")} description={t("job_form_basics_desc", "Tiêu đề và chức danh là thứ ứng viên thấy đầu tiên khi tìm việc.")}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="title" label={t("create_job_024", "Tiêu đề tin tuyển dụng")} required className="sm:col-span-2">
              <input id="title" name="title" value={formData.title} onChange={handleChange} required className={inputClass}
                placeholder={t("create_job_025", "Ví dụ: Nhân viên kinh doanh khu vực Hà Nội")} />
            </Field>
            <Field id="position" label={t("create_job_026", "Chức danh vị trí")} required>
              <input id="position" name="position" value={formData.position} onChange={handleChange} required className={inputClass}
                placeholder={t("create_job_027", "Ví dụ: Backend Developer, Data Engineer...")} />
            </Field>
            <Field id="level" label={t("job_form_level", "Cấp bậc")}>
              <select id="level" name="level" value={formData.level} onChange={handleChange} className={inputClass}>
                {levelOptions.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </Field>
            <Field id="category" label={t("job_form_category", "Danh mục việc làm")}>
              <select id="category" name="category" value={formData.category} onChange={handleChange} className={inputClass}>
                <option value="Software Development">{t("create_job_036", "Software Development / Kỹ sư phần mềm")}</option>
                <option value="Frontend Development">Frontend Development (React, Vue, Angular)</option>
                <option value="Backend Development">Backend Development (Java, Go, Node, .NET)</option>
                <option value="Mobile App">Mobile Development (iOS, Android, Flutter)</option>
                <option value="Cloud / DevOps">Cloud / DevOps / SRE</option>
                <option value="Data / AI / ML">Data Engineering / AI / Machine Learning</option>
                <option value="QA / QC / Testing">QA / QC / Software Testing</option>
                <option value="Security / Network">{t("create_job_037", "An toàn thông tin / Bảo mật hệ thống")}</option>
                <option value="UI/UX Product Design">UI/UX & Product Design</option>
              </select>
            </Field>
            <Field id="industry" label={t("job_form_industry", "Lĩnh vực doanh nghiệp")}>
              <select id="industry" name="industry" value={formData.industry} onChange={handleChange} className={inputClass}>
                <option value="Công nghệ thông tin / Phần mềm">{t("create_job_039", "Công nghệ thông tin / Phần mềm")}</option>
                <option value="Tài chính / Fintech / Banking">{t("create_job_040", "Tài chính / Fintech / Banking")}</option>
                <option value="Thương mại điện tử (E-commerce)">{t("create_job_041", "Thương mại điện tử (E-commerce)")}</option>
                <option value="Viễn thông (Telecommunications)">{t("create_job_042", "Viễn thông (Telecommunications)")}</option>
                <option value="Trí tuệ nhân tạo (AI & Data)">{t("create_job_043", "Trí tuệ nhân tạo (AI & Data)")}</option>
                <option value="Logistics & Chuỗi cung ứng">{t("create_job_044", "Logistics & Chuỗi cung ứng")}</option>
                <option value="Trò chơi điện tử (Game Development)">{t("create_job_045", "Trò chơi điện tử (Game Development)")}</option>
              </select>
            </Field>
          </div>
        </Section>

        <Section title={t("job_form_place", "Nơi làm việc và thời hạn")}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <p className="mb-2 text-sm font-medium text-gray-800">{t("job_form_work_mode", "Hình thức làm việc")}</p>
              <Segmented name="workMode" label={t("job_form_work_mode", "Hình thức làm việc")} value={formData.workMode}
                options={workModes} onChange={(v) => set("workMode", v)} />
            </div>
            <Field id="location" label={t("create_job_050", "Khu vực làm việc")}>
              <select id="location" name="location" value={formData.location} onChange={handleChange} className={inputClass}>
                {!locationOptions.some(([v]) => v === formData.location) && <option value={formData.location}>{formData.location}</option>}
                {locationOptions.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field id="vacancies" label={t("job_form_vacancies", "Số lượng tuyển")}>
                <input id="vacancies" type="number" min="1" max="100" name="vacancies" value={formData.vacancies} onChange={handleChange} className={inputClass} />
              </Field>
              <Field id="deadline" label={t("job_form_deadline", "Hạn nộp hồ sơ")}>
                <input id="deadline" type="date" name="deadline" value={formData.deadline} onChange={handleChange} className={inputClass} />
              </Field>
            </div>
          </div>
        </Section>

        <Section
          title={t("job_form_salary", "Mức lương")}
          description={t("job_form_salary_desc", "Tin có ghi rõ mức lương thường nhận được nhiều hồ sơ hơn.")}
          aside={
            <Segmented name="salaryMode" label={t("job_form_salary", "Mức lương")}
              value={formData.salaryNegotiable ? "NEGOTIABLE" : "RANGE"}
              options={[{ value: "RANGE", label: t("job_form_salary_range", "Khoảng lương") }, { value: "NEGOTIABLE", label: t("job_form_negotiable", "Thỏa thuận") }]}
              onChange={(v) => set("salaryNegotiable", v === "NEGOTIABLE")} />
          }
        >
          {formData.salaryNegotiable ? (
            <p className="rounded-xl bg-gray-50 px-4 py-3 text-sm text-gray-700">
              {t("job_form_negotiable_note", "Tin sẽ hiện \"Thỏa thuận\". Bạn trao đổi mức lương cụ thể với ứng viên khi phỏng vấn.")}
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-[1fr_1fr_140px]">
              {[["minSalary", t("job_form_from", "Từ")], ["maxSalary", t("job_form_to", "Đến")]].map(([name, label]) => (
                <Field key={name} id={name} label={label}>
                  <div className="relative">
                    <input id={name} type="text" inputMode="numeric" name={name}
                      value={formData[name] === "" || formData[name] == null ? "" : fmt(formData[name])}
                      onChange={(e) => { const digits = e.target.value.replace(/\D/g, ""); set(name, digits === "" ? "" : Number(digits)); }}
                      aria-invalid={salaryInvalid} aria-describedby={salaryInvalid ? "salary-error" : undefined}
                      className={`${inputClass} pr-14 tabular-nums ${salaryInvalid ? "border-red-500 focus:border-red-600 focus:ring-red-600/10" : ""}`} />
                    <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-gray-600">{formData.currency}</span>
                  </div>
                </Field>
              ))}
              <Field id="currency" label={t("create_job_062", "Đơn vị tiền tệ")}>
                <select id="currency" name="currency" value={formData.currency} onChange={handleChange} className={inputClass}>
                  <option value="VND">VND</option>
                  <option value="USD">USD</option>
                </select>
              </Field>
              {salaryInvalid && (
                <p id="salary-error" className="text-sm text-red-700 sm:col-span-3">
                  {t("job_form_salary_error", "Mức \"Từ\" đang lớn hơn mức \"Đến\".")}
                </p>
              )}
            </div>
          )}
        </Section>

        <Section
          title={<>{t("job_form_skills", "Kỹ năng yêu cầu")}<span className="text-red-600" aria-hidden="true"> *</span></>}
          description={t("create_job_070", "Hệ thống AI sẽ đối chiếu các kỹ năng này để chấm điểm Matching % với CV của ứng viên")}
        >
          <div ref={boxRef} className="space-y-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" aria-hidden="true" />
                <input
                  type="search"
                  value={term}
                  onChange={(e) => setTerm(e.target.value)}
                  onFocus={() => results.length > 0 && setOpen(true)}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (results[0]) addSkill(results[0]); } if (e.key === "Escape") setOpen(false); }}
                  role="combobox"
                  aria-expanded={open}
                  aria-controls="skill-results"
                  aria-label={t("job_form_skill_search", "Tìm kỹ năng")}
                  placeholder={t("job_form_skill_placeholder", "Tìm kỹ năng, ví dụ: Excel, Java, Bán hàng")}
                  className={`${inputClass} pl-9`}
                />
                {open && results.length > 0 && (
                  <ul id="skill-results" role="listbox" className="absolute left-0 right-0 z-30 mt-1 max-h-60 overflow-y-auto rounded-xl border border-gray-200 bg-white py-1 shadow-lg">
                    {results.map((skill) => (
                      <li key={skill.id} role="option" aria-selected="false" onMouseDown={() => addSkill(skill)}
                        className="flex cursor-pointer items-center justify-between px-3 py-2 text-sm text-gray-900 hover:bg-gray-50">
                        <span>{skill.name}</span>
                        {hasSkill(skill.name) && <Check className="h-4 w-4 text-emerald-600" aria-label={t("job_form_added", "Đã thêm")} />}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Segmented name="importance" label={t("job_form_importance", "Mức độ quan trọng")} value={importance}
                  options={["HIGH", "MEDIUM", "LOW"].map((v) => ({ value: v, label: importanceLabel[v] }))} onChange={setImportance} />
                <Switch checked={mustHave} onChange={setMustHave} label={t("create_job_002", "Bắt buộc")} />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-gray-600">{t("job_form_suggestions", "Gợi ý:")}</span>
              {QUICK_SKILLS.filter((s) => !hasSkill(s)).map((s) => (
                <button key={s} type="button" onClick={() => addQuickSkill(s)}
                  className="h-7 rounded-full border border-gray-300 px-3 text-xs font-medium text-gray-700 transition hover:border-emerald-600 hover:text-emerald-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600">
                  + {s}
                </button>
              ))}
            </div>

            {formData.skills.length === 0 ? (
              <p className="rounded-xl bg-gray-50 px-4 py-3 text-sm text-gray-600">
                {t("create_job_080", "Chưa có kỹ năng nào được gắn. Vui lòng chọn hoặc tìm kiếm ở trên.")}
              </p>
            ) : (
              <div className="grid gap-4 rounded-xl bg-gray-50 p-4 sm:grid-cols-2">
                {[[t("create_job_002", "Bắt buộc"), must], [t("create_job_003", "Ưu tiên"), nice]].map(([label, list]) => (
                  <div key={label}>
                    <h3 className="mb-2 text-sm font-medium text-gray-800">{label} <span className="font-normal text-gray-600">({list.length})</span></h3>
                    {list.length ? <ul className="flex flex-wrap gap-2">{list.map(skillChip)}</ul> : <p className="text-sm text-gray-600">—</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </Section>

        <Section title={t("job_form_description", "Mô tả công việc")}>
          <div className="space-y-4">
            {jdText ? (
              <div>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-medium text-gray-800">
                    {jdName ? t("job_form_jd_from", "Nội dung từ file {{name}}", { name: jdName }) : t("job_form_jd_text", "Nội dung JD")}
                  </p>
                  {onClearJd && (
                    <button type="button" onClick={onClearJd} className="text-sm font-medium text-red-700 hover:underline">
                      {t("create_job_083", "Bỏ file, tự nhập mô tả")}
                    </button>
                  )}
                </div>
                <div className="max-h-96 overflow-y-auto whitespace-pre-line rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm leading-6 text-gray-900">{jdText}</div>
              </div>
            ) : (
              <>
                <Field id="description" label={t("job_form_tasks", "Công việc chính")} required>
                  <textarea id="description" name="description" rows={6} value={formData.description} onChange={handleChange} required className={textareaClass}
                    placeholder={t("create_job_085", "Mô tả các đầu việc chính, dự án tham gia, trách nhiệm hàng ngày...")} />
                </Field>
                <Field id="requirements" label={t("job_form_requirements", "Yêu cầu ứng viên")}>
                  <textarea id="requirements" name="requirements" rows={5} value={formData.requirements} onChange={handleChange} className={textareaClass}
                    placeholder={t("create_job_087", "Yêu cầu về số năm kinh nghiệm, tư duy lập trình, khả năng làm việc nhóm, tiếng Anh...")} />
                </Field>
              </>
            )}
            <Field id="benefits" label={t("job_form_benefits", "Quyền lợi")}>
              <textarea id="benefits" name="benefits" rows={4} value={formData.benefits} onChange={handleChange} className={textareaClass}
                placeholder={t("create_job_089", "Thưởng dự án, bảo hiểm sức khỏe VIP, laptop, du lịch hàng năm, lộ trình thăng tiến...")} />
            </Field>
          </div>
        </Section>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-6">
        <section className="rounded-2xl border border-gray-200 bg-white p-5" aria-labelledby="preview-heading">
          <h2 id="preview-heading" className="text-sm font-medium text-gray-600">{t("job_form_preview", "Ứng viên sẽ thấy")}</h2>
          <p className={`mt-3 text-lg font-semibold leading-snug ${formData.title.trim() ? "text-gray-900" : "text-gray-500"}`}>
            {formData.title.trim() || t("job_form_title_placeholder", "Tiêu đề tin tuyển dụng")}
          </p>
          <p className="mt-1 text-sm font-semibold text-emerald-700 tabular-nums">{salaryText}</p>
          <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
            <dt className="text-gray-600">{t("job_form_where", "Nơi làm")}</dt>
            <dd className="text-gray-900">{locationText} · {workModes.find((w) => w.value === formData.workMode)?.label}</dd>
            <dt className="text-gray-600">{t("job_form_level", "Cấp bậc")}</dt>
            <dd className="text-gray-900">{levelText}</dd>
            <dt className="text-gray-600">{t("job_form_vacancies", "Số lượng tuyển")}</dt>
            <dd className="text-gray-900 tabular-nums">{formData.vacancies || 1}</dd>
            <dt className="text-gray-600">{t("job_form_deadline", "Hạn nộp hồ sơ")}</dt>
            <dd className="text-gray-900 tabular-nums">{deadlineText}</dd>
          </dl>
          {must.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-1.5">
              {must.slice(0, 6).map((s) => (
                <li key={s.skillId} className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-800">{s.skillName}</li>
              ))}
              {must.length > 6 && <li className="px-1 py-1 text-xs text-gray-600">+{must.length - 6}</li>}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white p-5" aria-labelledby="checklist-heading">
          <h2 id="checklist-heading" className="text-sm font-medium text-gray-600">{t("job_form_checklist", "Trước khi đăng")}</h2>
          <ul className="mt-3 space-y-2.5">
            {checklist.map(([label, ok]) => (
              <li key={label} className="flex items-center gap-2.5 text-sm">
                <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full ${ok ? "bg-emerald-600 text-white" : "border border-gray-300 bg-white"}`}>
                  {ok && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                </span>
                <span className={ok ? "text-gray-900" : "text-gray-600"}>{label}</span>
                <span className="sr-only">{ok ? t("job_form_done", "đã xong") : t("job_form_todo", "chưa xong")}</span>
              </li>
            ))}
          </ul>
          {actions && <div className="mt-5 space-y-2 border-t border-gray-100 pt-5">{actions}</div>}
        </section>
      </aside>
    </div>
  );
}
