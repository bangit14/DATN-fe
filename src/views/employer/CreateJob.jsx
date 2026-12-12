import React, { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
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
  Users, 
  Sparkles, 
  CheckCircle2, 
  Plus, 
  X, 
  FileText, 
  Layers, 
  Award,
  Globe,
  Save,
  Send,
  HelpCircle
} from "lucide-react";

export default function CreateJob() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [submittingStatus, setSubmittingStatus] = useState(""); // "ACTIVE" | "DRAFT"
  const [jdFile, setJdFile] = useState(null); // { name, text }: file JD đã tải, là nội dung ứng viên đọc và AI dùng để chấm CV
  const [readingJd, setReadingJd] = useState(false);

  // Form State with all required fields
  const [formData, setFormData] = useState({
    title: "",
    position: "",
    category: "Software Development",
    industry: "Công nghệ thông tin / Phần mềm",
    level: "Middle",
    workMode: "ONSITE",
    location: "Hà Nội",
    specificAddress: "",
    vacancies: 1,
    deadline: new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0],
    
    // Salary configuration
    salaryNegotiable: false,
    minSalary: 15000000,
    maxSalary: 30000000,
    currency: "VND",
    showSalaryPublicly: true,

    // Descriptions
    description: "",
    requirements: "",
    benefits: "",
    duration: "Toàn thời gian (Full-time)",

    // Skills
    skills: []
  });

  // Skills search autocomplete
  const [skillSearchTerm, setSkillSearchTerm] = useState("");
  const [skillResults, setSkillResults] = useState([]);
  const [showSkillDropdown, setShowSkillDropdown] = useState(false);
  const [selectedImportance, setSelectedImportance] = useState("HIGH");
  const [isMustHave, setIsMustHave] = useState(true);
  const searchTimeoutRef = useRef(null);
  const wrapperRef = useRef(null);

  // Quick-suggested skills from several industries
  const popularSkills = [
    "Microsoft Excel", "Tiếng Anh", "Giao tiếp", "Bán hàng", "Chăm sóc khách hàng", "Kế toán tổng hợp",
    "Digital Marketing", "Thiết kế đồ hoạ", "AutoCAD", "Xuất nhập khẩu", "Quản lý kho", "Java"
  ];

  // Debounced search for skills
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
        // Fallback local match
        const localMatches = popularSkills
          .filter(s => s.toLowerCase().includes(skillSearchTerm.toLowerCase()))
          .map((s, idx) => ({ id: `skill-${idx}`, name: s }));
        setSkillResults(localMatches);
        setShowSkillDropdown(true);
      }
    }, 300);

    return () => clearTimeout(searchTimeoutRef.current);
  }, [skillSearchTerm]);

  // Click outside to dismiss dropdown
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
      toast.info(t("create_job_001", "Kỹ năng này đã được gắn vào bài đăng."));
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
          isMustHave: isMustHave,
          note: isMustHave ? t("create_job_002", "Bắt buộc") : t("create_job_003", "Ưu tiên")
        }
      ]
    }));

    setSkillSearchTerm("");
    setShowSkillDropdown(false);
  };

  const handleAddQuickSkill = (skillName) => {
    handleSelectSkill({ id: `quick-${skillName}`, name: skillName });
  };

  const handleRemoveSkill = (skillId) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter(s => s.skillId !== skillId)
    }));
  };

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
            .map(s => ({ ...s, note: s.isMustHave ? t("create_job_002", "Bắt buộc") : t("create_job_003", "Ưu tiên") }))
        ]
      }));
      toast.success(t("create_job_004", "Đã đọc file JD. Kiểm tra lại thông tin rồi đăng tin."));
    } catch (error) {
      toast.error(getErrorMessage(error, t, t("create_job_005", "Không đọc được file JD.")));
    } finally {
      setReadingJd(false);
    }
  };

  const handleSubmit = async (statusToSet = "ACTIVE") => {
    if (!formData.title.trim()) {
      toast.error(t("create_job_006", "Vui lòng nhập tiêu đề tin tuyển dụng."));
      return;
    }
    if (!formData.position.trim()) {
      toast.error(t("create_job_007", "Vui lòng nhập vị trí công việc."));
      return;
    }
    if (formData.skills.length === 0) {
      toast.warning(t("create_job_008", "Vui lòng gắn ít nhất một kỹ năng yêu cầu."));
      return;
    }

    try {
      setLoading(true);
      setSubmittingStatus(statusToSet);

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
        status: statusToSet,

        skills: formData.skills.map(s => ({
          skillId: s.skillId,
          importanceLevel: s.importanceLevel || "MEDIUM",
          note: s.isMustHave ? "MUST_HAVE" : "NICE_TO_HAVE"
        }))
      };

      await jobService.createJob(payload);
      toast.success(statusToSet === "DRAFT" ? t("create_job_009", "Đã lưu bản nháp tin tuyển dụng!") : t("create_job_010", "Đăng tin tuyển dụng thành công!"));
      navigate("/employer/my-jobs");

    } catch (error) {
      toast.error(getErrorMessage(error, t, t("create_job_011", "Không thể tạo bài đăng tuyển dụng.")));
    } finally {
      setLoading(false);
      setSubmittingStatus("");
    }
  };

  const inputClass = `w-full px-4 py-2.5 text-sm rounded-xl bg-gray-50 text-gray-900 border border-gray-200 hover:border-gray-300 focus:bg-white focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 transition`;

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-20">
      
      {/* Top Header Card */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
            {t("create_job_012", "Đăng tin tuyển dụng mới")}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {t("create_job_013", "Tiếp cận ứng viên ở mọi ngành nghề trên ViecHub")}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/employer/my-jobs"
            className="px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 font-bold text-xs transition"
          >
            {t("create_job_014", "Hủy bỏ")}
          </Link>
          <button
            type="button"
            disabled={loading}
            onClick={() => handleSubmit("DRAFT")}
            className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition flex items-center gap-1.5 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{t("create_job_015", "Lưu nháp")}</span>
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => handleSubmit("ACTIVE")}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/30 transition flex items-center gap-1.5 disabled:opacity-50"
          >
            {loading && submittingStatus === "ACTIVE" ? (
              <i className="fas fa-spinner fa-spin"></i>
            ) : (
              <Send className="w-4 h-4" />
            )}
            <span>{t("create_job_016", "Đăng tin ngay")}</span>
          </button>
        </div>
      </div>

      {/* Main Content Form */}
      <div className="space-y-6">

        {/* Tải file JD */}
        <div className="bg-white rounded-3xl border border-dashed border-emerald-300 p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <FileText className="w-5 h-5 text-emerald-600" />
              {t("create_job_017", "Đã có sẵn file JD?")}
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              {jdFile
                ? t("create_job_018", "Đang dùng: {{v0}}. Ứng viên sẽ đọc đúng nội dung file này và AI dùng nó để chấm CV.", { v0: jdFile.name })
                : t("create_job_019", "Tải lên file PDF, Word (.docx) hoặc .txt: hệ thống tự điền tiêu đề, cấp bậc, yêu cầu và kỹ năng.")}
            </p>
          </div>
          <label className={`px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition flex items-center gap-1.5 cursor-pointer flex-shrink-0 ${readingJd ? "opacity-50 pointer-events-none" : ""}`}>
            {readingJd ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-upload"></i>}
            <span>{readingJd ? t("create_job_020", "AI đang đọc file...") : jdFile ? t("create_job_021", "Tải file khác") : t("create_job_022", "Tải file JD")}</span>
            <input type="file" accept=".pdf,.docx,.txt" className="hidden" onChange={handleJdFile} disabled={readingJd} />
          </label>
        </div>
        
        {/* Section 1: Thông tin cơ bản & Phân loại */}
        <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-sm space-y-6">
          <h2 className="text-base font-bold text-gray-900 flex items-center gap-2 pb-3 border-b border-gray-100">
            <Briefcase className="w-5 h-5 text-emerald-600" />
            {t("create_job_023", "1. Vị trí & Phân loại chuyên môn")}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Tiêu đề tin */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                {t("create_job_024", "Tiêu đề tin tuyển dụng")} <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder={t("create_job_025", "Ví dụ: Nhân viên kinh doanh khu vực Hà Nội")}
                required
                className={inputClass}
              />
            </div>

            {/* Vị trí / Role */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                {t("create_job_026", "Chức danh vị trí")} <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="position"
                value={formData.position}
                onChange={handleChange}
                placeholder={t("create_job_027", "Ví dụ: Backend Developer, Data Engineer...")}
                required
                className={inputClass}
              />
            </div>

            {/* Cấp bậc */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                {t("create_job_028", "Cấp bậc (Level)")}
              </label>
              <select name="level" value={formData.level} onChange={handleChange} className={inputClass}>
                <option value="Intern">{t("create_job_029", "Intern / Thực tập sinh")}</option>
                <option value="Fresher">{t("create_job_030", "Fresher / Mới tốt nghiệp")}</option>
                <option value="Junior">{t("create_job_031", "Junior (1-2 năm kinh nghiệm)")}</option>
                <option value="Middle">{t("create_job_032", "Middle (2-4 năm kinh nghiệm)")}</option>
                <option value="Senior">{t("create_job_033", "Senior (4+ năm kinh nghiệm)")}</option>
                <option value="Lead">Team Lead / Technical Lead</option>
                <option value="Manager">{t("create_job_034", "Manager / Giám đốc kỹ thuật")}</option>
              </select>
            </div>

            {/* Danh mục (Category) */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                {t("create_job_035", "Danh mục việc làm (Category)")}
              </label>
              <select name="category" value={formData.category} onChange={handleChange} className={inputClass}>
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
            </div>

            {/* Ngành nghề (Industry) */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                {t("create_job_038", "Lĩnh vực doanh nghiệp (Industry)")}
              </label>
              <select name="industry" value={formData.industry} onChange={handleChange} className={inputClass}>
                <option value="Công nghệ thông tin / Phần mềm">{t("create_job_039", "Công nghệ thông tin / Phần mềm")}</option>
                <option value="Tài chính / Fintech / Banking">{t("create_job_040", "Tài chính / Fintech / Banking")}</option>
                <option value="Thương mại điện tử (E-commerce)">{t("create_job_041", "Thương mại điện tử (E-commerce)")}</option>
                <option value="Viễn thông (Telecommunications)">{t("create_job_042", "Viễn thông (Telecommunications)")}</option>
                <option value="Trí tuệ nhân tạo (AI & Data)">{t("create_job_043", "Trí tuệ nhân tạo (AI & Data)")}</option>
                <option value="Logistics & Chuỗi cung ứng">{t("create_job_044", "Logistics & Chuỗi cung ứng")}</option>
                <option value="Trò chơi điện tử (Game Development)">{t("create_job_045", "Trò chơi điện tử (Game Development)")}</option>
              </select>
            </div>

            {/* Hình thức làm việc */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                {t("create_job_046", "Loại hình làm việc (Work Mode)")}
              </label>
              <select name="workMode" value={formData.workMode} onChange={handleChange} className={inputClass}>
                <option value="ONSITE">{t("create_job_047", "On-site (Làm việc tại văn phòng)")}</option>
                <option value="HYBRID">{t("create_job_048", "Hybrid (Linh hoạt văn phòng & từ xa)")}</option>
                <option value="REMOTE">{t("create_job_049", "Remote (100% làm việc từ xa)")}</option>
              </select>
            </div>

            {/* Địa điểm */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                {t("create_job_050", "Khu vực làm việc")}
              </label>
              <select name="location" value={formData.location} onChange={handleChange} className={inputClass}>
                <option value="Hà Nội">{t("create_job_051", "Hà Nội")}</option>
                <option value="TP. Hồ Chí Minh">{t("create_job_052", "TP. Hồ Chí Minh")}</option>
                <option value="Đà Nẵng">{t("create_job_053", "Đà Nẵng")}</option>
                <option value="Cần Thơ">{t("create_job_054", "Cần Thơ")}</option>
                <option value="Toàn quốc / Remote">{t("create_job_055", "Toàn quốc / Remote")}</option>
              </select>
            </div>

            {/* Số lượng tuyển & Hạn nộp */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                {t("create_job_056", "Số lượng cần tuyển (Vacancies)")}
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
                {t("create_job_057", "Hạn chót nhận hồ sơ (Deadline)")}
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

        {/* Section 2: Cấu hình mức lương (Salary Package) */}
        <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-sm space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-emerald-600" />
              {t("create_job_058", "2. Cấu hình mức lương & Đãi ngộ")}
            </h2>
            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-gray-700">
              <input
                type="checkbox"
                name="salaryNegotiable"
                checked={formData.salaryNegotiable}
                onChange={handleChange}
                className="h-4 w-4 rounded text-emerald-600 focus:ring-emerald-500 border-gray-300"
              />
              <span>{t("create_job_059", "Mức lương thỏa thuận (Negotiable)")}</span>
            </label>
          </div>

          {!formData.salaryNegotiable ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 items-center">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  {t("create_job_060", "Lương tối thiểu (Min)")}
                </label>
                <div className="relative">
                  <input
                    type="number"
                    name="minSalary"
                    value={formData.minSalary}
                    onChange={handleChange}
                    step="500000"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  {t("create_job_061", "Lương tối đa (Max)")}
                </label>
                <div className="relative">
                  <input
                    type="number"
                    name="maxSalary"
                    value={formData.maxSalary}
                    onChange={handleChange}
                    step="500000"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  {t("create_job_062", "Đơn vị tiền tệ")}
                </label>
                <select name="currency" value={formData.currency} onChange={handleChange} className={inputClass}>
                  <option value="VND">{t("create_job_063", "VNĐ (Việt Nam Đồng)")}</option>
                  <option value="USD">{t("create_job_064", "USD (Đô la Mỹ)")}</option>
                </select>
              </div>

              <div className="sm:col-span-3 pt-1">
                <span className="text-xs text-gray-500 bg-emerald-50 text-emerald-800 px-3 py-1.5 rounded-lg inline-flex items-center gap-1 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  {t("create_job_065", "Dải lương hiển thị:")} {Number(formData.minSalary).toLocaleString()} - {Number(formData.maxSalary).toLocaleString()} {formData.currency}
                </span>
              </div>
            </div>
          ) : (
            <div className="p-4 bg-gray-50 rounded-2xl text-xs text-gray-600">
              {t("create_job_066", "Tin tuyển dụng sẽ hiển thị nhãn")} <b>{t("create_job_067", "\"Mức lương thỏa thuận\"")}</b>{t("create_job_068", ". Bạn có thể trao đổi mức lương chính xác dựa trên năng lực của ứng viên trong buổi phỏng vấn.")}
            </div>
          )}
        </div>

        {/* Section 3: Gắn Kỹ năng (Must-have & Nice-to-have) */}
        <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-sm space-y-5" ref={wrapperRef}>
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <div>
              <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-emerald-600" />
                {t("create_job_069", "3. Kỹ năng chuyên môn yêu cầu")} <span className="text-red-500">*</span>
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                {t("create_job_070", "Hệ thống AI sẽ đối chiếu các kỹ năng này để chấm điểm Matching % với CV của ứng viên")}
              </p>
            </div>
            <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2.5 py-1 rounded-full">
              {t("create_job_071", "Đã chọn:")} {formData.skills.length} {t("create_job_072", "kỹ năng")}
            </span>
          </div>

          {/* Autocomplete Input */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1 relative">
                <input
                  type="text"
                  value={skillSearchTerm}
                  onChange={(e) => setSkillSearchTerm(e.target.value)}
                  onFocus={() => { if (skillResults.length > 0) setShowSkillDropdown(true); }}
                  placeholder={t("create_job_073", "Gõ tên kỹ năng công nghệ (Java, React, Docker, Spring...)")}
                  className={inputClass}
                />

                {/* Suggestions Dropdown */}
                {showSkillDropdown && skillResults.length > 0 && (
                  <ul className="absolute z-50 left-0 right-0 bg-white border border-gray-200 rounded-2xl shadow-xl mt-1 max-h-56 overflow-y-auto divide-y divide-gray-100">
                    {skillResults.map(skill => (
                      <li
                        key={skill.id}
                        onMouseDown={() => handleSelectSkill(skill)}
                        className="px-4 py-2.5 hover:bg-emerald-50 cursor-pointer text-sm font-semibold text-gray-800 flex items-center justify-between transition"
                      >
                        <span>{skill.name}</span>
                        <span className="text-xs text-emerald-600 font-bold flex items-center gap-1">
                          <Plus className="w-3.5 h-3.5" /> {t("create_job_074", "Gắn vào tin")}
                        </span>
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
                  <option value="HIGH">{t("create_job_075", "Rất quan trọng (High)")}</option>
                  <option value="MEDIUM">{t("create_job_076", "Trung bình (Medium)")}</option>
                  <option value="LOW">{t("create_job_077", "Cơ bản (Low)")}</option>
                </select>
              </div>

              <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-gray-700">
                  <input
                    type="checkbox"
                    checked={isMustHave}
                    onChange={(e) => setIsMustHave(e.target.checked)}
                    className="h-4 w-4 rounded text-emerald-600 focus:ring-emerald-500 border-gray-300"
                  />
                  <span>{t("create_job_078", "Bắt buộc (Must-have)")}</span>
                </label>
              </div>
            </div>

            {/* Quick Skills Suggestion Chips */}
            <div className="flex items-center gap-2 flex-wrap pt-1">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">{t("create_job_079", "Gợi ý nhanh:")}</span>
              {popularSkills.map(skill => (
                <button
                  key={skill}
                  type="button"
                  onClick={() => handleAddQuickSkill(skill)}
                  className="bg-gray-100 hover:bg-emerald-50 hover:text-emerald-700 text-gray-700 text-xs px-2.5 py-1 rounded-lg font-medium transition"
                >
                  + {skill}
                </button>
              ))}
            </div>

            {/* Selected Skills Badges List */}
            <div className="pt-3 min-h-[60px]">
              {formData.skills.length > 0 ? (
                <div className="flex flex-wrap gap-2.5">
                  {formData.skills.map((skill) => (
                    <div
                      key={skill.skillId}
                      className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold border transition shadow-sm ${
                        skill.isMustHave
                          ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                          : "bg-blue-50 text-blue-800 border-blue-200"
                      }`}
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
              ) : (
                <div className="border border-dashed border-gray-300 rounded-2xl p-4 text-center text-xs text-gray-400">
                  {t("create_job_080", "Chưa có kỹ năng nào được gắn. Vui lòng chọn hoặc tìm kiếm ở trên.")}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Section 4: Mô tả công việc, Yêu cầu, Quyền lợi */}
        <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-sm space-y-6">
          <h2 className="text-base font-bold text-gray-900 flex items-center gap-2 pb-3 border-b border-gray-100">
            <FileText className="w-5 h-5 text-emerald-600" />
            {t("create_job_081", "4. Mô tả chi tiết & Yêu cầu công việc")}
          </h2>

          <div className="space-y-5">
            {jdFile ? (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
                  {t("create_job_082", "Nội dung JD từ file (")}{jdFile.name})
                </label>
                <button type="button" onClick={() => setJdFile(null)} className="text-xs font-semibold text-red-600 hover:text-red-700">
                  {t("create_job_083", "Bỏ file, tự nhập mô tả")}
                </button>
              </div>
              <div className={`${inputClass} whitespace-pre-line max-h-96 overflow-y-auto`}>{jdFile.text}</div>
            </div>
            ) : (<>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                {t("create_job_084", "Mô tả công việc (Job Description)")} <span className="text-red-500">*</span>
              </label>
              <textarea
                name="description"
                rows={5}
                value={formData.description}
                onChange={handleChange}
                placeholder={t("create_job_085", "Mô tả các đầu việc chính, dự án tham gia, trách nhiệm hàng ngày...")}
                required
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                {t("create_job_086", "Yêu cầu ứng viên (Requirements)")}
              </label>
              <textarea
                name="requirements"
                rows={5}
                value={formData.requirements}
                onChange={handleChange}
                placeholder={t("create_job_087", "Yêu cầu về số năm kinh nghiệm, tư duy lập trình, khả năng làm việc nhóm, tiếng Anh...")}
                className={inputClass}
              />
            </div>
            </>)}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                {t("create_job_088", "Quyền lợi & Đãi ngộ (Benefits)")}
              </label>
              <textarea
                name="benefits"
                rows={4}
                value={formData.benefits}
                onChange={handleChange}
                placeholder={t("create_job_089", "Thưởng dự án, bảo hiểm sức khỏe VIP, laptop, du lịch hàng năm, lộ trình thăng tiến...")}
                className={inputClass}
              />
            </div>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Link
            to="/employer/my-jobs"
            className="px-5 py-3 rounded-2xl border border-gray-200 text-gray-700 hover:bg-gray-100 font-bold text-xs transition"
          >
            {t("create_job_014", "Hủy bỏ")}
          </Link>
          <button
            type="button"
            disabled={loading}
            onClick={() => handleSubmit("DRAFT")}
            className="px-6 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition flex items-center gap-2 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{t("create_job_090", "Lưu dạng bản nháp")}</span>
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => handleSubmit("ACTIVE")}
            className="px-8 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-lg shadow-emerald-600/30 transition flex items-center gap-2 disabled:opacity-50"
          >
            {loading && submittingStatus === "ACTIVE" ? (
              <i className="fas fa-spinner fa-spin"></i>
            ) : (
              <Send className="w-4 h-4" />
            )}
            <span>{t("create_job_091", "Đăng tin tuyển dụng ngay")}</span>
          </button>
        </div>

      </div>

    </div>
  );
}