import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import jobService from "services/jobService";
import skillService from "services/skillService";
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

export default function JobEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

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

        setFormData({
          title: data.title || "",
          position: data.position || "",
          category: data.category || "Software Development",
          industry: data.industry || "Công nghệ thông tin / Phần mềm",
          level: data.level || "Middle",
          workMode: data.workMode || "ONSITE",
          location: data.location || "Hà Nội",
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
          duration: data.duration || "Toàn thời gian (Full-time)",

          skills: currentSkills.map(s => ({
            skillId: s.skillId,
            skillName: s.skillName || s.name || "Kỹ năng",
            importanceLevel: s.importanceLevel || "MEDIUM",
            isMustHave: s.note === "MUST_HAVE" || s.isMustHave || true
          }))
        });

      } catch (error) {
        toast.error("Không thể tải thông tin tin tuyển dụng.");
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
      toast.info("Kỹ năng này đã có trong danh sách.");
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
      toast.error("Vui lòng nhập tiêu đề tin tuyển dụng.");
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
        deadline: formData.deadline,
        status: formData.status,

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
      toast.success("Cập nhật tin tuyển dụng thành công!");
      navigate("/employer/my-jobs");
    } catch (error) {
      toast.error("Lỗi cập nhật tin tuyển dụng.");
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
          <p className="text-sm">Đang tải thông tin chỉnh sửa...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-20">
      
      {/* Top Header Card */}
      <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            to="/employer/my-jobs"
            className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1.5 mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Quay lại danh sách tin đăng</span>
          </Link>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">
            Chỉnh sửa tin tuyển dụng
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Cập nhật chi tiết yêu cầu, mức lương, cấp bậc và trạng thái hiển thị
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/employer/my-jobs"
            className="px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 font-bold text-xs transition"
          >
            Hủy
          </Link>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/30 transition flex items-center gap-2 disabled:opacity-50"
          >
            {submitting ? <i className="fas fa-spinner fa-spin"></i> : <Save className="w-4 h-4" />}
            <span>Lưu thay đổi</span>
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Section 1: Thông tin cơ bản & Trạng thái */}
        <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-emerald-600" />
              1. Thông tin vị trí & Trạng thái tin
            </h2>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-gray-600 uppercase">Trạng thái tin:</span>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="px-3 py-1 bg-gray-50 border border-gray-300 rounded-lg text-xs font-bold text-emerald-700 focus:outline-none"
              >
                <option value="ACTIVE">Đang tuyển (ACTIVE)</option>
                <option value="DRAFT">Bản nháp (DRAFT)</option>
                <option value="PAUSED">Tạm dừng (PAUSED)</option>
                <option value="EXPIRED">Đã đóng / Hết hạn (EXPIRED)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                Tiêu đề tin tuyển dụng <span className="text-red-500">*</span>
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
                Chức danh vị trí <span className="text-red-500">*</span>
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
                Cấp bậc (Level)
              </label>
              <select name="level" value={formData.level} onChange={handleChange} className={inputClass}>
                <option value="Intern">Intern / Thực tập sinh</option>
                <option value="Fresher">Fresher / Mới tốt nghiệp</option>
                <option value="Junior">Junior (1-2 năm kinh nghiệm)</option>
                <option value="Middle">Middle (2-4 năm kinh nghiệm)</option>
                <option value="Senior">Senior (4+ năm kinh nghiệm)</option>
                <option value="Lead">Team Lead / Technical Lead</option>
                <option value="Manager">Manager / Giám đốc kỹ thuật</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                Danh mục việc làm
              </label>
              <select name="category" value={formData.category} onChange={handleChange} className={inputClass}>
                <option value="Software Development">Software Development / Kỹ sư phần mềm</option>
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
                Lĩnh vực doanh nghiệp
              </label>
              <select name="industry" value={formData.industry} onChange={handleChange} className={inputClass}>
                <option value="Công nghệ thông tin / Phần mềm">Công nghệ thông tin / Phần mềm</option>
                <option value="Tài chính / Fintech / Banking">Tài chính / Fintech / Banking</option>
                <option value="Thương mại điện tử (E-commerce)">Thương mại điện tử (E-commerce)</option>
                <option value="Viễn thông (Telecommunications)">Viễn thông (Telecommunications)</option>
                <option value="Trí tuệ nhân tạo (AI & Data)">Trí tuệ nhân tạo (AI & Data)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                Loại hình làm việc
              </label>
              <select name="workMode" value={formData.workMode} onChange={handleChange} className={inputClass}>
                <option value="ONSITE">On-site (Tại văn phòng)</option>
                <option value="HYBRID">Hybrid (Linh hoạt)</option>
                <option value="REMOTE">Remote (100% từ xa)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                Khu vực làm việc
              </label>
              <select name="location" value={formData.location} onChange={handleChange} className={inputClass}>
                <option value="Hà Nội">Hà Nội</option>
                <option value="TP. Hồ Chí Minh">TP. Hồ Chí Minh</option>
                <option value="Đà Nẵng">Đà Nẵng</option>
                <option value="Cần Thơ">Cần Thơ</option>
                <option value="Toàn quốc / Remote">Toàn quốc / Remote</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                Số lượng cần tuyển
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
                Hạn chót nhận hồ sơ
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
              2. Cấu hình mức lương
            </h2>
            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-gray-700">
              <input
                type="checkbox"
                name="salaryNegotiable"
                checked={formData.salaryNegotiable}
                onChange={handleChange}
                className="h-4 w-4 rounded text-emerald-600 focus:ring-emerald-500 border-gray-300"
              />
              <span>Lương thỏa thuận (Negotiable)</span>
            </label>
          </div>

          {!formData.salaryNegotiable ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  Lương tối thiểu (Min)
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
                  Lương tối đa (Max)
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
                  Đơn vị tiền tệ
                </label>
                <select name="currency" value={formData.currency} onChange={handleChange} className={inputClass}>
                  <option value="VND">VNĐ (Việt Nam Đồng)</option>
                  <option value="USD">USD (Đô la Mỹ)</option>
                </select>
              </div>
            </div>
          ) : (
            <div className="p-4 bg-gray-50 rounded-2xl text-xs text-gray-600">
              Tin tuyển dụng hiển thị nhãn "Mức lương thỏa thuận".
            </div>
          )}
        </div>

        {/* Section 3: Kỹ năng */}
        <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-sm space-y-5" ref={wrapperRef}>
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-emerald-600" />
              3. Kỹ năng yêu cầu
            </h2>
            <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2.5 py-1 rounded-full">
              {formData.skills.length} kỹ năng
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <input
                type="text"
                value={skillSearchTerm}
                onChange={(e) => setSkillSearchTerm(e.target.value)}
                placeholder="Tìm thêm kỹ năng công nghệ..."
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
                      <span className="text-xs text-emerald-600 font-bold">+ Thêm</span>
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
                <option value="HIGH">Rất quan trọng</option>
                <option value="MEDIUM">Trung bình</option>
                <option value="LOW">Cơ bản</option>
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
                <span className="text-[10px] font-normal opacity-75">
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
            4. Mô tả chi tiết
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                Mô tả công việc (Job Description)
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
                Yêu cầu ứng viên (Requirements)
              </label>
              <textarea
                name="requirements"
                rows={5}
                value={formData.requirements}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                Quyền lợi & Đãi ngộ (Benefits)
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
            Hủy bỏ
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="px-8 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-lg shadow-emerald-600/30 transition flex items-center gap-2 disabled:opacity-50"
          >
            {submitting ? <i className="fas fa-spinner fa-spin"></i> : <Save className="w-4 h-4" />}
            <span>Lưu tất cả thay đổi</span>
          </button>
        </div>

      </form>
    </div>
  );
}