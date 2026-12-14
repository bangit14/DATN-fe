import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import jobService from "services/jobService";
import skillService from "services/skillService";
import { getErrorMessage } from "utils/errorHandler";
import { 
  Briefcase, 
  DollarSign, 
  MapPin, 
  Calendar, 
  Sparkles, 
  CheckCircle2, 
  Plus, 
  X, 
  FileText, 
  Save, 
  ArrowLeft,
  Trash2
} from "lucide-react";

const TOGGLABLE = ["ACTIVE", "HIDDEN"]; // the statuses an employer can switch between

export default function JobEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [savedStatus, setSavedStatus] = useState("ACTIVE"); // status in the DB: a change is sent as hide/show
  const [jdText, setJdText] = useState(null); // set when the post was created from a JD file

  // Form State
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

  const [skillSearchTerm, setSkillSearchTerm] = useState("");
  const [skillResults, setSkillResults] = useState([]);
  const [showSkillDropdown, setShowSkillDropdown] = useState(false);
  const [selectedImportance, setSelectedImportance] = useState("HIGH");
  const [isMustHave, setIsMustHave] = useState(true);
  const searchTimeoutRef = useRef(null);
  const wrapperRef = useRef(null);

  const popularSkills = [
    "Java", "Spring Boot", "React.js", "Node.js", "TypeScript", 
    "Python", "Docker", "Kubernetes", "AWS", "SQL", "PostgreSQL", "Git"
  ];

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

  useEffect(() => {
    if (!skillSearchTerm.trim()) {
      setSkillResults([]);
      setShowSkillDropdown(false);
      return;
    }

    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);

    searchTimeoutRef.current = setTimeout(async () => {
      try {
        const res = await skillService.searchSkills(skillSearchTerm.trim());
        const list = res.data?.items || res.items || (Array.isArray(res) ? res : []);
        setSkillResults(list);
        setShowSkillDropdown(true);
      } catch (err) {
        const localMatches = popularSkills
          .filter(s => s.toLowerCase().includes(skillSearchTerm.toLowerCase()))
          .map((s, idx) => ({ id: `skill-${idx}`, name: s }));
        setSkillResults(localMatches);
        setShowSkillDropdown(true);
      }
    }, 300);

    return () => clearTimeout(searchTimeoutRef.current);
  }, [skillSearchTerm]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setShowSkillDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [wrapperRef]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const handleSelectSkill = (skill) => {
    if (formData.skills.some((s) => s.skillId === skill.id || s.skillName === skill.name)) {
      toast.info(t("job_edit_006", "Kỹ năng này đã có trong danh sách."));
      return;
    }

    setFormData(prev => ({
      ...prev,
      skills: [
        ...prev.skills,
        {
          skillId: skill.id || `custom-${Date.now()}`,
          skillName: skill.name,
          importanceLevel: selectedImportance,
          isMustHave: isMustHave
        }
      ]
    }));

    setSkillSearchTerm("");
    setShowSkillDropdown(false);
  };

  const handleRemoveSkill = (skillId) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter(s => s.skillId !== skillId)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      toast.error(t("job_edit_007", "Vui lòng nhập tiêu đề tin tuyển dụng."));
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

  const inputClass = `w-full px-4 py-2.5 text-sm rounded-xl bg-gray-50 text-gray-900 border border-gray-200 hover:border-gray-300 focus:bg-white focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 transition`;

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="text-center text-gray-500">
          <i className="fas fa-circle-notch fa-spin text-3xl text-emerald-600 mb-2"></i>
          <p className="text-sm">{t("job_edit_010", "Đang tải thông tin chỉnh sửa...")}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-20">
      
      {/* Top Header Card */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <Link
            to="/employer/my-jobs"
            className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1.5 mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t("job_edit_011", "Quay lại danh sách tin đăng")}</span>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
            {t("job_edit_012", "Chỉnh sửa tin tuyển dụng")}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {t("job_edit_013", "Cập nhật chi tiết yêu cầu, mức lương, cấp bậc và trạng thái hiển thị")}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/employer/my-jobs"
            className="px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 font-bold text-xs transition"
          >
            {t("job_edit_014", "Hủy")}
          </Link>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/30 transition flex items-center gap-2 disabled:opacity-50"
          >
            {submitting ? <i className="fas fa-spinner fa-spin"></i> : <Save className="w-4 h-4" />}
            <span>{t("job_edit_015", "Lưu thay đổi")}</span>
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Section 1: Thông tin cơ bản & Trạng thái */}
        <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-emerald-600" />
              {t("job_edit_016", "1. Thông tin vị trí & Trạng thái tin")}
            </h2>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-gray-600 uppercase">{t("job_edit_017", "Trạng thái tin:")}</span>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                disabled={!TOGGLABLE.includes(savedStatus)}
                aria-label={t("job_edit_017", "Trạng thái tin:")}
                className="px-3 py-1 bg-gray-50 border border-gray-300 rounded-lg text-xs font-bold text-emerald-700 focus:outline-none disabled:text-gray-500"
              >
                <option value="ACTIVE">{t("job_edit_018", "Đang tuyển")}</option>
                <option value="HIDDEN">{t("job_edit_020", "Tạm dừng (ẩn khỏi tìm kiếm)")}</option>
                {!TOGGLABLE.includes(savedStatus) && (
                  <option value={savedStatus}>
                    {{ EXPIRED: t("status_expired", "Hết hạn"), REJECTED: t("job_removed_by_admin", "Bị quản trị viên gỡ"), PENDING: t("status_pending", "Chờ duyệt") }[savedStatus] || savedStatus}
                  </option>
                )}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                {t("job_edit_022", "Tiêu đề tin tuyển dụng")} <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                {t("job_edit_023", "Chức danh vị trí")} <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="position"
                value={formData.position}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                {t("job_edit_024", "Cấp bậc (Level)")}
              </label>
              <select name="level" value={formData.level} onChange={handleChange} className={inputClass}>
                <option value="Intern">{t("job_edit_025", "Intern / Thực tập sinh")}</option>
                <option value="Fresher">{t("job_edit_026", "Fresher / Mới tốt nghiệp")}</option>
                <option value="Junior">{t("job_edit_027", "Junior (1-2 năm kinh nghiệm)")}</option>
                <option value="Middle">{t("job_edit_028", "Middle (2-4 năm kinh nghiệm)")}</option>
                <option value="Senior">{t("job_edit_029", "Senior (4+ năm kinh nghiệm)")}</option>
                <option value="Lead">Team Lead / Technical Lead</option>
                <option value="Manager">{t("job_edit_030", "Manager / Giám đốc kỹ thuật")}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                {t("job_edit_031", "Danh mục việc làm")}
              </label>
              <select name="category" value={formData.category} onChange={handleChange} className={inputClass}>
                <option value="Software Development">{t("job_edit_032", "Software Development / Kỹ sư phần mềm")}</option>
                <option value="Frontend Development">Frontend Development (React, Vue, Angular)</option>
                <option value="Backend Development">Backend Development (Java, Go, Node, .NET)</option>
                <option value="Mobile App">Mobile Development (iOS, Android, Flutter)</option>
                <option value="Cloud / DevOps">Cloud / DevOps / SRE</option>
                <option value="Data / AI / ML">Data Engineering / AI / Machine Learning</option>
                <option value="QA / QC / Testing">QA / QC / Software Testing</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                {t("job_edit_033", "Lĩnh vực doanh nghiệp")}
              </label>
              <select name="industry" value={formData.industry} onChange={handleChange} className={inputClass}>
                <option value="Công nghệ thông tin / Phần mềm">{t("job_edit_001", "Công nghệ thông tin / Phần mềm")}</option>
                <option value="Tài chính / Fintech / Banking">{t("job_edit_034", "Tài chính / Fintech / Banking")}</option>
                <option value="Thương mại điện tử (E-commerce)">{t("job_edit_035", "Thương mại điện tử (E-commerce)")}</option>
                <option value="Viễn thông (Telecommunications)">{t("job_edit_036", "Viễn thông (Telecommunications)")}</option>
                <option value="Trí tuệ nhân tạo (AI & Data)">{t("job_edit_037", "Trí tuệ nhân tạo (AI & Data)")}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                {t("job_edit_038", "Loại hình làm việc")}
              </label>
              <select name="workMode" value={formData.workMode} onChange={handleChange} className={inputClass}>
                <option value="ONSITE">{t("job_edit_039", "On-site (Tại văn phòng)")}</option>
                <option value="HYBRID">{t("job_edit_040", "Hybrid (Linh hoạt)")}</option>
                <option value="REMOTE">{t("job_edit_041", "Remote (100% từ xa)")}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                {t("job_edit_042", "Khu vực làm việc")}
              </label>
              <select name="location" value={formData.location} onChange={handleChange} className={inputClass}>
                <option value="Hà Nội">{t("job_edit_002", "Hà Nội")}</option>
                <option value="TP. Hồ Chí Minh">{t("job_edit_043", "TP. Hồ Chí Minh")}</option>
                <option value="Đà Nẵng">{t("job_edit_044", "Đà Nẵng")}</option>
                <option value="Cần Thơ">{t("job_edit_045", "Cần Thơ")}</option>
                <option value="Toàn quốc / Remote">{t("job_edit_046", "Toàn quốc / Remote")}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                {t("job_edit_047", "Số lượng cần tuyển")}
              </label>
              <input
                type="number"
                min="1"
                max="100"
                name="vacancies"
                value={formData.vacancies}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                {t("job_edit_048", "Hạn chót nhận hồ sơ")}
              </label>
              <input
                type="date"
                name="deadline"
                value={formData.deadline}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
          </div>
        </div>

        {/* Section 2: Lương */}
        <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-sm space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-emerald-600" />
              {t("job_edit_049", "2. Cấu hình mức lương")}
            </h2>
            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-gray-700">
              <input
                type="checkbox"
                name="salaryNegotiable"
                checked={formData.salaryNegotiable}
                onChange={handleChange}
                className="h-4 w-4 rounded text-emerald-600 focus:ring-emerald-500 border-gray-300"
              />
              <span>{t("job_edit_050", "Lương thỏa thuận (Negotiable)")}</span>
            </label>
          </div>

          {!formData.salaryNegotiable ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  {t("job_edit_051", "Lương tối thiểu (Min)")}
                </label>
                <input
                  type="number"
                  name="minSalary"
                  value={formData.minSalary}
                  onChange={handleChange}
                  step="500000"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  {t("job_edit_052", "Lương tối đa (Max)")}
                </label>
                <input
                  type="number"
                  name="maxSalary"
                  value={formData.maxSalary}
                  onChange={handleChange}
                  step="500000"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  {t("job_edit_053", "Đơn vị tiền tệ")}
                </label>
                <select name="currency" value={formData.currency} onChange={handleChange} className={inputClass}>
                  <option value="VND">{t("job_edit_054", "VNĐ (Việt Nam Đồng)")}</option>
                  <option value="USD">{t("job_edit_055", "USD (Đô la Mỹ)")}</option>
                </select>
              </div>
            </div>
          ) : (
            <div className="p-4 bg-gray-50 rounded-2xl text-xs text-gray-600">
              {t("job_edit_056", "Tin tuyển dụng hiển thị nhãn \"Mức lương thỏa thuận\".")}
            </div>
          )}
        </div>

        {/* Section 3: Kỹ năng */}
        <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-sm space-y-5" ref={wrapperRef}>
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-emerald-600" />
              {t("job_edit_057", "3. Kỹ năng yêu cầu")}
            </h2>
            <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2.5 py-1 rounded-full">
              {formData.skills.length} {t("job_edit_058", "kỹ năng")}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <input
                type="text"
                value={skillSearchTerm}
                onChange={(e) => setSkillSearchTerm(e.target.value)}
                placeholder={t("job_edit_059", "Tìm thêm kỹ năng công nghệ...")}
                className={inputClass}
              />
              {showSkillDropdown && skillResults.length > 0 && (
                <ul className="absolute z-50 left-0 right-0 bg-white border border-gray-200 rounded-2xl shadow-xl mt-1 max-h-56 overflow-y-auto divide-y divide-gray-100">
                  {skillResults.map(skill => (
                    <li
                      key={skill.id}
                      onMouseDown={() => handleSelectSkill(skill)}
                      className="px-4 py-2.5 hover:bg-emerald-50 cursor-pointer text-sm font-semibold text-gray-800 flex items-center justify-between transition"
                    >
                      <span>{skill.name}</span>
                      <span className="text-xs text-emerald-600 font-bold">{t("job_edit_060", "+ Thêm")}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="w-full sm:w-44">
              <select
                value={selectedImportance}
                onChange={(e) => setSelectedImportance(e.target.value)}
                className={inputClass}
              >
                <option value="HIGH">{t("job_edit_061", "Rất quan trọng")}</option>
                <option value="MEDIUM">{t("job_edit_062", "Trung bình")}</option>
                <option value="LOW">{t("job_edit_063", "Cơ bản")}</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-2">
            {formData.skills.map((skill) => (
              <div
                key={skill.skillId}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-300 shadow-sm"
              >
                <span>{skill.skillName}</span>
                <span className="text-xs font-normal opacity-75">
                  ({skill.isMustHave ? "Must-have" : "Nice-to-have"} • {skill.importanceLevel})
                </span>
                <button
                  type="button"
                  onClick={() => handleRemoveSkill(skill.skillId)}
                  className="text-gray-400 hover:text-red-500 ml-1 transition"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Section 4: Mô tả */}
        <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-sm space-y-5">
          <h2 className="text-base font-bold text-gray-900 flex items-center gap-2 pb-3 border-b border-gray-100">
            <FileText className="w-5 h-5 text-emerald-600" />
            {t("job_edit_064", "4. Mô tả chi tiết")}
          </h2>

          <div className="space-y-4">
            {jdText ? (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                {t("job_edit_jd_file", "Nội dung JD từ file (ứng viên đọc và AI dùng để chấm CV)")}
              </label>
              <div className={`${inputClass} whitespace-pre-line max-h-96 overflow-y-auto`}>{jdText}</div>
              <p className="mt-1.5 text-xs text-gray-500">{t("job_edit_jd_file_hint", "Tin này tạo từ file JD nên phần mô tả và yêu cầu lấy theo file. Muốn đổi nội dung, hãy tạo tin mới với file JD mới.")}</p>
            </div>
            ) : (<>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                {t("job_edit_065", "Mô tả công việc (Job Description)")} <span className="text-red-500">*</span>
              </label>
              <textarea
                name="description"
                rows={5}
                value={formData.description}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                {t("job_edit_066", "Yêu cầu ứng viên (Requirements)")}
              </label>
              <textarea
                name="requirements"
                rows={5}
                value={formData.requirements}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
            </>)}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                {t("job_edit_067", "Quyền lợi & Đãi ngộ (Benefits)")}
              </label>
              <textarea
                name="benefits"
                rows={4}
                value={formData.benefits}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="flex items-center justify-end gap-3">
          <Link
            to="/employer/my-jobs"
            className="px-5 py-3 rounded-2xl border border-gray-200 text-gray-700 hover:bg-gray-100 font-bold text-xs transition"
          >
            {t("job_edit_068", "Hủy bỏ")}
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="px-8 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-lg shadow-emerald-600/30 transition flex items-center gap-2 disabled:opacity-50"
          >
            {submitting ? <i className="fas fa-spinner fa-spin"></i> : <Save className="w-4 h-4" />}
            <span>{t("job_edit_069", "Lưu tất cả thay đổi")}</span>
          </button>
        </div>

      </form>
    </div>
  );
}