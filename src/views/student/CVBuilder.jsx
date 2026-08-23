import React, { useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "context/AuthContext";

export default function CVBuilder() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const templateId = searchParams.get("template") || "modern-tech";

  // CV Form State
  const [cvTitle, setCvTitle] = useState("CV Fresher Developer 2026");
  const [themeColor, setThemeColor] = useState("#00b14f");

  const [personalInfo, setPersonalInfo] = useState({
    fullName: user?.fullName || "Nguyễn Văn A",
    title: "Fresher Java / Fullstack Developer",
    email: user?.email || "student@ptit.edu.vn",
    phone: "0987 654 321",
    github: "github.com/nguyenvana",
    linkedin: "linkedin.com/in/nguyenvana",
    address: "Hà Đông, Hà Nội",
    summary: "Sinh viên năm cuối chuyên ngành CNTT tại Học viện Công nghệ Bưu chính Viễn thông (PTIT). Có đam mê xây dựng hệ thống web phân tán với Spring Boot và ReactJS. Mong muốn tìm kiếm cơ hội thực tập và phát triển thành kỹ sư phần mềm chuyên nghiệp.",
  });

  const [skills, setSkills] = useState([
    "Java", "Spring Boot", "ReactJS", "PostgreSQL", "Docker", "Git", "RESTful API", "Tailwind CSS"
  ]);
  const [newSkill, setNewSkill] = useState("");

  const [experiences, setExperiences] = useState([
    {
      id: 1,
      role: "Thực tập sinh Backend Java",
      company: "FPT Software",
      duration: "03/2026 - 06/2026",
      desc: "Tham gia phát triển các API microservices bằng Spring Boot, tối ưu hóa truy vấn SQL trên cơ sở dữ liệu PostgreSQL.",
    }
  ]);

  const [educations, setEducations] = useState([
    {
      id: 1,
      school: "Học viện Công nghệ Bưu chính Viễn thông (PTIT)",
      major: "Kỹ thuật Công nghệ Thông tin",
      duration: "2021 - 2026",
      gpa: "GPA: 3.45 / 4.0",
    }
  ]);

  const [projects, setProjects] = useState([
    {
      id: 1,
      name: "Job Portal PTIT - Nền tảng tuyển dụng IT",
      tech: "Spring Boot, ReactJS, PostgreSQL, Vite",
      desc: "Hệ thống kết nối việc làm với tính năng gợi ý CV thông minh, chat thời gian thực qua WebSocket.",
    }
  ]);

  const handleAddSkill = (e) => {
    e.preventDefault();
    if (!newSkill.trim()) return;
    setSkills([...skills, newSkill.trim()]);
    setNewSkill("");
  };

  const handleRemoveSkill = (skill) => {
    setSkills(skills.filter(s => s !== skill));
  };

  const handleSaveCV = () => {
    toast.success("Đã lưu bản CV vào hệ thống thành công!");
    navigate("/student/my-cvs");
  };

  const handleDownloadPDF = () => {
    toast.info("Đang xuất file PDF chất lượng cao...");
    setTimeout(() => {
      window.print();
    }, 500);
  };

  return (
    <div className="bg-slate-100 min-h-screen pt-16 pb-16">
      
      {/* Top Builder Navbar */}
      <div className="fixed top-16 left-0 right-0 z-30 bg-white border-b border-gray-200 px-4 sm:px-8 py-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <Link to="/student/cv-templates" className="text-gray-500 hover:text-gray-900 text-xs font-semibold flex items-center gap-1">
            <i className="fas fa-arrow-left"></i> Đổi mẫu
          </Link>
          <span className="text-gray-300">|</span>
          <input
            type="text"
            value={cvTitle}
            onChange={(e) => setCvTitle(e.target.value)}
            className="font-bold text-sm text-gray-900 bg-gray-50 px-3 py-1 rounded-lg border border-gray-200 focus:bg-white focus:border-emerald-500 outline-none"
          />
        </div>

        {/* Color picker & Actions */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 bg-gray-50 px-2.5 py-1 rounded-xl border border-gray-200">
            <span className="text-[11px] text-gray-500 font-semibold mr-1">Tông màu:</span>
            {["#00b14f", "#2e6be6", "#f5a623", "#7c3aed", "#111827"].map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => setThemeColor(color)}
                style={{ backgroundColor: color }}
                className={`w-5 h-5 rounded-full transition-transform ${
                  themeColor === color ? "ring-2 ring-offset-1 ring-gray-600 scale-110" : "hover:scale-105"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={handleSaveCV}
            className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-xs px-4 py-2 rounded-xl transition-all flex items-center gap-1.5"
          >
            <i className="fas fa-save"></i>
            <span>Lưu CV</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPDF}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2 rounded-xl shadow transition-all flex items-center gap-1.5"
          >
            <i className="fas fa-file-pdf"></i>
            <span>Tải file PDF</span>
          </button>
        </div>
      </div>

      {/* Main Builder Grid: Left Editor + Right Live Preview */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Form Editor Panel */}
          <div className="lg:col-span-5 space-y-6 max-h-[85vh] overflow-y-auto pr-2">
            
            {/* Personal Info */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-3">
              <h3 className="text-sm font-bold text-gray-900 pb-2 border-b border-gray-100 flex items-center gap-2">
                <i className="fas fa-user-circle text-emerald-600"></i>
                Thông tin cá nhân
              </h3>

              <div className="space-y-2.5 text-xs">
                <div>
                  <label className="text-gray-500 font-semibold block mb-1">Họ và Tên</label>
                  <input
                    type="text"
                    value={personalInfo.fullName}
                    onChange={(e) => setPersonalInfo({ ...personalInfo, fullName: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:bg-white focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="text-gray-500 font-semibold block mb-1">Vị trí ứng tuyển</label>
                  <input
                    type="text"
                    value={personalInfo.title}
                    onChange={(e) => setPersonalInfo({ ...personalInfo, title: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:bg-white focus:border-emerald-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-gray-500 font-semibold block mb-1">Email</label>
                    <input
                      type="email"
                      value={personalInfo.email}
                      onChange={(e) => setPersonalInfo({ ...personalInfo, email: e.target.value })}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:bg-white focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-gray-500 font-semibold block mb-1">Số điện thoại</label>
                    <input
                      type="text"
                      value={personalInfo.phone}
                      onChange={(e) => setPersonalInfo({ ...personalInfo, phone: e.target.value })}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:bg-white focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-gray-500 font-semibold block mb-1">Địa chỉ</label>
                  <input
                    type="text"
                    value={personalInfo.address}
                    onChange={(e) => setPersonalInfo({ ...personalInfo, address: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:bg-white focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="text-gray-500 font-semibold block mb-1">Mục tiêu & Tóm tắt bản thân</label>
                  <textarea
                    rows="3"
                    value={personalInfo.summary}
                    onChange={(e) => setPersonalInfo({ ...personalInfo, summary: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:bg-white focus:border-emerald-500 leading-relaxed"
                  />
                </div>
              </div>
            </div>

            {/* Technical Skills */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-3">
              <h3 className="text-sm font-bold text-gray-900 pb-2 border-b border-gray-100 flex items-center gap-2">
                <i className="fas fa-code text-emerald-600"></i>
                Kỹ năng chuyên môn
              </h3>

              <form onSubmit={handleAddSkill} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Thêm kỹ năng (VD: Java, Docker)..."
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs outline-none focus:bg-white focus:border-emerald-500"
                />
                <button type="submit" className="bg-emerald-600 text-white font-bold text-xs px-3 py-2 rounded-lg">
                  Thêm
                </button>
              </form>

              <div className="flex flex-wrap gap-1.5 pt-2">
                {skills.map((skill) => (
                  <span key={skill} className="inline-flex items-center gap-1.5 bg-gray-100 text-gray-800 text-xs px-2.5 py-1 rounded-md">
                    <span>{skill}</span>
                    <button type="button" onClick={() => handleRemoveSkill(skill)} className="text-gray-400 hover:text-red-500">
                      &times;
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Education & Experience */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-3">
              <h3 className="text-sm font-bold text-gray-900 pb-2 border-b border-gray-100 flex items-center gap-2">
                <i className="fas fa-graduation-cap text-emerald-600"></i>
                Học vấn & Đào tạo
              </h3>
              {educations.map((edu) => (
                <div key={edu.id} className="bg-gray-50 p-3 rounded-xl space-y-1 text-xs">
                  <p className="font-bold text-gray-900">{edu.school}</p>
                  <p className="text-gray-600">{edu.major} • {edu.gpa}</p>
                  <p className="text-gray-400 text-[10px]">{edu.duration}</p>
                </div>
              ))}
            </div>

          </div>

          {/* Right Live Preview (A4 Sheet Presentation) */}
          <div className="lg:col-span-7 flex justify-center sticky top-28">
            <div 
              id="cv-printable-area"
              className="bg-white rounded-xl shadow-2xl border border-gray-200 w-full max-w-[595px] min-h-[842px] p-8 text-gray-800 flex flex-col justify-between"
            >
              <div>
                {/* CV Header */}
                <div className="pb-4 border-b-2" style={{ borderColor: themeColor }}>
                  <h1 className="text-2xl font-extrabold tracking-tight uppercase" style={{ color: themeColor }}>
                    {personalInfo.fullName || "HỌ VÀ TÊN"}
                  </h1>
                  <p className="text-sm font-bold text-gray-700 mt-0.5">
                    {personalInfo.title}
                  </p>
                  
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-gray-500 mt-2">
                    <span><i className="fas fa-envelope mr-1"></i> {personalInfo.email}</span>
                    <span><i className="fas fa-phone mr-1"></i> {personalInfo.phone}</span>
                    <span><i className="fas fa-map-marker-alt mr-1"></i> {personalInfo.address}</span>
                  </div>
                </div>

                {/* Objective */}
                <div className="mt-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider mb-1" style={{ color: themeColor }}>
                    Tóm tắt mục tiêu nghề nghiệp
                  </h3>
                  <p className="text-xs text-gray-600 leading-relaxed text-justify">
                    {personalInfo.summary}
                  </p>
                </div>

                {/* Skills */}
                <div className="mt-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: themeColor }}>
                    Kỹ năng công nghệ
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {skills.map((skill) => (
                      <span key={skill} className="text-[10px] font-semibold bg-gray-100 text-gray-700 px-2 py-0.5 rounded">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Experience */}
                <div className="mt-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: themeColor }}>
                    Kinh nghiệm làm việc & Thực tập
                  </h3>
                  <div className="space-y-2.5">
                    {experiences.map((exp) => (
                      <div key={exp.id} className="text-xs">
                        <div className="flex justify-between font-bold text-gray-800">
                          <span>{exp.role} - <span className="text-gray-600 font-normal">{exp.company}</span></span>
                          <span className="text-[10px] text-gray-400">{exp.duration}</span>
                        </div>
                        <p className="text-gray-600 mt-0.5 text-[11px] leading-relaxed">
                          {exp.desc}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Projects */}
                <div className="mt-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: themeColor }}>
                    Dự án tiêu biểu
                  </h3>
                  <div className="space-y-2.5">
                    {projects.map((proj) => (
                      <div key={proj.id} className="text-xs">
                        <div className="flex justify-between font-bold text-gray-800">
                          <span>{proj.name}</span>
                        </div>
                        <p className="text-[10px] font-semibold text-emerald-700">Công nghệ: {proj.tech}</p>
                        <p className="text-gray-600 mt-0.5 text-[11px] leading-relaxed">
                          {proj.desc}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Education */}
                <div className="mt-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: themeColor }}>
                    Học vấn
                  </h3>
                  {educations.map((edu) => (
                    <div key={edu.id} className="text-xs flex justify-between">
                      <div>
                        <p className="font-bold text-gray-800">{edu.school}</p>
                        <p className="text-gray-600 text-[11px]">{edu.major} • {edu.gpa}</p>
                      </div>
                      <span className="text-[10px] text-gray-400">{edu.duration}</span>
                    </div>
                  ))}
                </div>

              </div>

              {/* Watermark Footer */}
              <div className="pt-4 border-t border-gray-100 text-center text-[9px] text-gray-400">
                Tạo bởi Job_PTIT Career Portal • {new Date().getFullYear()}
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
