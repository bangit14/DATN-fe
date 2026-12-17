import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useAuth } from "context/AuthContext";
import profileService from "services/profileService";
import cvService from "services/cvService";
import { buildCvPdfHtml } from "utils/cvPdfHtml";
import TemplateFormal from "components/CVTemplates/TemplateFormal";
import TemplateFresh from "components/CVTemplates/TemplateFresh";
import TemplateModernBanner from "components/CVTemplates/TemplateModernBanner";
import TemplateCleanATS from "components/CVTemplates/TemplateCleanATS";
import { SAMPLE_CV_DATA } from "components/CVTemplates/cvSampleData";
import { displayDuration } from "components/CVTemplates/cvPeriod";

const STUDIO_TEMPLATES = [
  {
    id: "formal",
    name: "Formal",
    badge: "Chuẩn ITviec Pro",
    accentColor: "#00873d",
    component: TemplateFormal,
    description: "Cấu trúc 2 cột Side-Header kinh điển, phân tách đề mục rõ ràng, tối ưu trải nghiệm đọc của HR."
  },
  {
    id: "fresh",
    name: "Fresh",
    badge: "Hiện đại & Năng động",
    accentColor: "#059669",
    component: TemplateFresh,
    description: "Thiết kế trẻ trung với đường line nhấn màu xanh ngọc, tối ưu cho ứng viên Fresher / Junior."
  },
  {
    id: "modern-tech",
    name: "Modern Tech",
    badge: "Banner & Badges",
    accentColor: "#111827",
    component: TemplateModernBanner,
    description: "Header dạng banner xám, bộ icon huy hiệu đen và thẻ kỹ năng công nghệ trực quan."
  },
  {
    id: "minimal-ats",
    name: "Minimal Clean ATS",
    badge: "Chuẩn Quốc tế ATS",
    accentColor: "#2563eb",
    component: TemplateCleanATS,
    description: "Tiêu đề căn giữa thanh lịch, gạch chân phân đoạn toàn phần, tương thích 100% các máy quét ATS."
  }
];

export default function CVTemplates() {
  const { t } = useTranslation();
  const { user, isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const backTo = useLocation().state?.from; // set when opened from the profile page
  const [activeTemplateId, setActiveTemplateId] = useState("formal");
  const [cvData, setCvData] = useState(SAMPLE_CV_DATA);
  const [showCustomizeDrawer, setShowCustomizeDrawer] = useState(false);
  const [themeColor, setThemeColor] = useState("#00873d");
  const withDates = (list) => (list || []).map((item) => ({ ...item, duration: displayDuration(item, t("cv_present", "Hiện tại")) }));
  const previewData = { ...cvData, experiences: withDates(cvData.experiences), projects: withDates(cvData.projects), educations: withDates(cvData.educations) };
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isRealDataLoaded, setIsRealDataLoaded] = useState(false);

  useEffect(() => {
    const loadRealUserProfile = async () => {
      if (!user) return;
      try {
        const [candidateData, educations, experiences, skills] = await Promise.all([
          profileService.getCandidateProfile().catch(() => null),
          profileService.getAllEducations().catch(() => []),
          profileService.getAllExperiences().catch(() => []),
          profileService.getAllSkills().catch(() => [])
        ]);

        if (candidateData || user) {
          setCvData(prev => ({
            ...prev,
            fullName: candidateData?.fullName || user?.fullName || user?.name || prev.fullName,
            title: candidateData?.headline || prev.title,
            email: user?.email || candidateData?.email || prev.email,
            phone: candidateData?.phone || user?.phone || prev.phone,
            dob: candidateData?.dateOfBirth ? new Date(candidateData.dateOfBirth).toLocaleDateString("vi-VN") : prev.dob,
            address: candidateData?.address || prev.address,
            summary: candidateData?.summary || candidateData?.bio || prev.summary,
            skills: Array.isArray(skills) && skills.length > 0 
              ? [{ category: "", items: skills.map(s => s.skillName || s.name || s) }] 
              : prev.skills,
            experiences: Array.isArray(experiences) && experiences.length > 0
              ? experiences.map((exp, idx) => ({
                  id: exp.id || idx + 1,
                  role: exp.position || exp.role || "",
                  company: exp.companyName || exp.company || "",
                  start: exp.startDate || "",
                  end: exp.endDate || "",
                  current: Boolean(exp.current || exp.isCurrent),
                  desc: exp.description || "",
                  technologies: exp.technologies || "",
                  totalDuration: ""
                }))
              : prev.experiences,
            educations: Array.isArray(educations) && educations.length > 0
              ? educations.map((edu, idx) => ({
                  id: edu.id || idx + 1,
                  school: edu.schoolName || edu.school || "",
                  major: edu.major || edu.fieldOfStudy || "",
                  start: edu.startDate || "",
                  end: edu.endDate || "",
                  current: false
                }))
              : prev.educations
          }));
          setIsRealDataLoaded(true);
        }
      } catch (err) {
        console.warn("Could not load real profile for CV Template Studio:", err);
      }
    };

    loadRealUserProfile();
  }, [user]);

  const activeTemplate = STUDIO_TEMPLATES.find(t => t.id === activeTemplateId) || STUDIO_TEMPLATES[0];
  const ActiveComponent = activeTemplate.component;

  const handleDownloadPDF = async () => {
    if (!isLoggedIn) {
      navigate(`/auth/login?redirect=${encodeURIComponent("/cv-templates/studio")}`);
      return;
    }
    toast.info(t("prepare_pdf_info", "Đang kết xuất PDF chuẩn A4 chất lượng cao..."));
    try {
      const name = `CV - ${previewData.fullName || activeTemplate.id}`;
      await cvService.exportHtmlToPdf(await buildCvPdfHtml(document.getElementById("cv-printable-area"), name), `${name}.pdf`);
    } catch (err) {
      console.error("Could not create the CV PDF:", err);
      toast.error(t("cv_pdf_failed", "Không tạo được file PDF. Vui lòng thử lại."));
    }
  };

  const handleUseTemplate = () => {
    if (!isLoggedIn) {
      navigate(`/auth/login?redirect=${encodeURIComponent(`/candidate/cv-builder?template=${activeTemplateId}`)}`);
      return;
    }
    navigate(`/candidate/cv-builder?template=${activeTemplateId}`, { state: { from: backTo } });
  };

  return (
    <div className="bg-background text-gray-900 min-h-screen flex flex-col font-sans select-none overflow-x-hidden">
      <ToastContainer position="top-right" autoClose={2000} />

      {/* 1. TOP STUDIO BAR */}
      <header className="h-14 bg-white border-b border-gray-200 px-4 sm:px-6 flex items-center justify-between z-30 shadow-md flex-shrink-0">
        
        {/* Left: Back Link & Breadcrumb */}
        <div className="flex items-center gap-3">
          <Link
            to={backTo || "/cv-templates"}
            className="text-gray-600 hover:text-gray-900 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <i className="fas fa-chevron-left text-[10px]"></i>
            <span>{backTo ? t("back_to_profile", "Quay lại hồ sơ") : t("back_to_cv_landing", "Quay lại trang tạo CV")}</span>
          </Link>

          <span className="text-gray-600">|</span>

          <div className="flex items-center gap-2">
            <span className="bg-emerald-600 text-white text-xs font-black px-1.5 py-0.5 rounded tracking-wider uppercase">
              TopJob
            </span>
            <h1 className="text-xs sm:text-sm font-bold text-gray-900 tracking-tight">
              {t("cv_templates_title", "Mẫu CV")}
            </h1>
          </div>
        </div>

        {/* Right: Zoom & Preview Tools */}
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-1 bg-gray-100 px-2 py-1 rounded-lg border border-gray-200 text-xs">
            <button 
              onClick={() => setZoomLevel(Math.max(0.75, zoomLevel - 0.1))} 
              className="px-1.5 py-0.5 hover:text-emerald-600 text-gray-500 cursor-pointer"
              title={t("zoom_out", "Thu nhỏ")}
            >
              <i className="fas fa-search-minus"></i>
            </button>
            <span className="text-xs font-mono px-1">{Math.round(zoomLevel * 100)}%</span>
            <button 
              onClick={() => setZoomLevel(Math.min(1.25, zoomLevel + 0.1))} 
              className="px-1.5 py-0.5 hover:text-emerald-600 text-gray-500 cursor-pointer"
              title={t("zoom_in", "Phóng to")}
            >
              <i className="fas fa-search-plus"></i>
            </button>
          </div>
        </div>
      </header>

      {/* 2. MAIN WORKSPACE */}
      <div className="flex-1 flex overflow-hidden relative">

        {/* --- LEFT SIDEBAR: TEMPLATE THUMBNAIL GALLERY --- */}
        <aside className="w-72 sm:w-80 lg:w-96 bg-white border-r border-gray-200 flex flex-col flex-shrink-0 z-20">
          <div className="p-4 border-b border-gray-200 flex items-center justify-between">
            <h2 className="text-xs font-black uppercase tracking-wider text-gray-600 flex items-center gap-2">
              <i className="fas fa-th-large text-emerald-400"></i>
              <span>{t("cv_templates_count", "Danh sách Mẫu CV ({{count}})", { count: STUDIO_TEMPLATES.length })}</span>
            </h2>
            <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full font-bold">
              Auto-fill
            </span>
          </div>

          {/* Template Cards List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
            {STUDIO_TEMPLATES.map((tpl) => {
              const isSelected = activeTemplateId === tpl.id;
              return (
                <div
                  key={tpl.id}
                  onClick={() => {
                    setActiveTemplateId(tpl.id);
                    setThemeColor(tpl.accentColor);
                  }}
                  className={`group relative bg-white rounded-xl border-2 transition-all duration-200 cursor-pointer overflow-hidden p-3 ${
                    isSelected
                      ? "border-emerald-500 shadow-lg shadow-emerald-500/10 ring-2 ring-emerald-500/20"
                      : "border-gray-200 hover:border-gray-400"
                  }`}
                >
                  {/* Selected Indicator Badge */}
                  {isSelected && (
                    <span className="absolute top-2 right-2 bg-emerald-600 text-white text-xs font-bold px-2 py-0.5 rounded-md flex items-center gap-1 shadow-sm z-10">
                      <i className="fas fa-check text-[9px]"></i> {t("cvtemplates_002", "Đang xem")}
                    </span>
                  )}

                  {/* Thumbnail Mockup */}
                  <div className="h-44 bg-white rounded-lg p-2.5 text-gray-800 overflow-hidden relative shadow-inner select-none pointer-events-none">
                    {/* Simulated Mini CV Layout */}
                    {tpl.id === "formal" && (
                      <div className="space-y-1.5 text-[6px]">
                        <div className="bg-[#1e293b] p-1.5 rounded-xs flex items-center gap-1.5 text-white">
                          <div className="w-4 h-4 bg-sky-600 rounded-xs flex items-center justify-center font-bold text-[7px]">B</div>
                          <div>
                            <div className="h-1.5 w-16 bg-white rounded-xs"></div>
                            <div className="h-1 w-10 bg-gray-400 rounded-xs mt-0.5"></div>
                          </div>
                        </div>
                        <div className="grid grid-cols-12 gap-1 pt-1">
                          <div className="col-span-4 font-bold text-gray-900">{t("cvtemplates_003", "Giới thiệu")}</div>
                          <div className="col-span-8 bg-gray-200 h-3 rounded-xs"></div>
                        </div>
                        <div className="grid grid-cols-12 gap-1 pt-1">
                          <div className="col-span-4 font-bold text-gray-900">{t("cvtemplates_004", "Kỹ năng")}</div>
                          <div className="col-span-8 flex gap-1">
                            <span className="bg-gray-200 px-1 rounded-xs">Java</span>
                            <span className="bg-gray-200 px-1 rounded-xs">Spring</span>
                          </div>
                        </div>
                        <div className="grid grid-cols-12 gap-1 pt-1">
                          <div className="col-span-4 font-bold text-gray-900">{t("cvtemplates_005", "Kinh nghiệm")}</div>
                          <div className="col-span-8 bg-gray-100 h-6 rounded-xs p-0.5"></div>
                        </div>
                      </div>
                    )}

                    {tpl.id === "fresh" && (
                      <div className="space-y-1.5 text-[6px]">
                        <div className="border-t-2 border-emerald-600 pt-1">
                          <div className="h-2 w-20 bg-gray-900 rounded-xs"></div>
                          <div className="h-1 w-12 bg-emerald-600 rounded-xs mt-0.5"></div>
                        </div>
                        <div className="pl-1.5 border-l border-emerald-300 space-y-1">
                          <div className="h-1.5 w-full bg-gray-200 rounded-xs"></div>
                          <div className="h-1.5 w-4/5 bg-gray-200 rounded-xs"></div>
                        </div>
                        <div className="pl-1.5 border-l border-emerald-300 space-y-1">
                          <div className="h-1.5 w-full bg-gray-300 rounded-xs"></div>
                          <div className="h-3 w-full bg-emerald-50 rounded-xs"></div>
                        </div>
                      </div>
                    )}

                    {tpl.id === "modern-tech" && (
                      <div className="space-y-1.5 text-[6px]">
                        <div className="h-2.5 w-24 bg-gray-900 rounded-xs"></div>
                        <div className="bg-gray-100 p-1 flex justify-between">
                          <div className="w-3/5 bg-gray-300 h-4 rounded-xs"></div>
                          <div className="w-1/3 bg-gray-300 h-4 rounded-xs"></div>
                        </div>
                        <div className="space-y-1">
                          <div className="h-1.5 w-full bg-gray-800 rounded-xs"></div>
                          <div className="h-1.5 w-full bg-gray-200 rounded-xs"></div>
                        </div>
                      </div>
                    )}

                    {tpl.id === "minimal-ats" && (
                      <div className="space-y-1.5 text-[6px] text-center">
                        <div className="flex flex-col items-center">
                          <div className="h-2 w-20 bg-gray-900 rounded-xs mb-0.5"></div>
                          <div className="h-1 w-14 bg-gray-500 rounded-xs mb-1"></div>
                        </div>
                        <div className="border-b border-gray-900 pb-0.5 text-left font-bold">ABOUT ME</div>
                        <div className="h-2.5 w-full bg-gray-200 rounded-xs text-left"></div>
                        <div className="border-b border-gray-900 pb-0.5 text-left font-bold">EXPERIENCE</div>
                        <div className="h-3 w-full bg-gray-200 rounded-xs text-left"></div>
                      </div>
                    )}
                  </div>

                  {/* Title & Description */}
                  <div className="mt-2.5 flex items-center justify-between">
                    <div>
                      <h3 className={`text-xs font-bold ${isSelected ? "text-gray-900" : "text-gray-600 group-hover:text-gray-900"}`}>
                        {tpl.name}
                      </h3>
                      <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">
                        {t(`cv_tpl_desc_${tpl.id}`, tpl.description)}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </aside>

        {/* --- RIGHT MAIN VIEWPORT: A4 SHEET CANVAS --- */}
        <main className="flex-1 bg-[#e9edf1] overflow-y-auto flex flex-col items-center p-4 sm:p-8 relative custom-scrollbar">
          
          {/* A4 Sheet Container */}
          <div 
            id="cv-printable-area" 
            className="w-full flex justify-center pb-24 transition-transform origin-top"
            style={{ transform: `scale(${zoomLevel})` }}
          >
            <ActiveComponent data={previewData} themeColor={themeColor} />
          </div>

          {/* --- FLOATING BOTTOM ACTION BAR --- */}
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-white/95 backdrop-blur-md border border-gray-200 shadow-2xl rounded-2xl px-4 py-2.5 flex items-center gap-3 z-30">
            {/* Left: Quick Customize Button */}
            <button
              type="button"
              onClick={() => setShowCustomizeDrawer(!showCustomizeDrawer)}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 hover:text-gray-900 font-bold text-xs px-3.5 py-2 rounded-xl transition-colors flex items-center gap-2 cursor-pointer border border-gray-200"
            >
              <i className="fas fa-sliders-h text-emerald-400"></i>
              <span>{t("customize_cv_btn", "Tuỳ chỉnh CV")}</span>
            </button>

            <span className="h-5 w-px bg-gray-200"></span>

            {/* Right: PDF Export & Use Template Buttons */}
            <button
              type="button"
              onClick={handleDownloadPDF}
              className="bg-emerald-600 hover:bg-emerald-700 text-white w-9 h-9 rounded-xl transition-all flex items-center justify-center shadow cursor-pointer"
              title={t("download_pdf_btn", "Tải PDF")}
            >
              <i className="fas fa-download text-xs"></i>
            </button>

            <button
              type="button"
              onClick={handleUseTemplate}
              className="bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-extrabold text-xs px-5 py-2 rounded-xl shadow-lg transition-all flex items-center gap-2 cursor-pointer"
            >
              <i className="fas fa-pen-nib text-xs"></i>
              <span>{t("use_this_template_btn", "Dùng mẫu CV này")}</span>
            </button>
          </div>

        </main>

      </div>

      {/* --- QUICK CUSTOMIZATION SLIDE-OVER DRAWER --- */}
      {showCustomizeDrawer && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end animate-fadeIn">
          <div className="w-full max-w-md bg-white border-l border-gray-200 p-6 flex flex-col justify-between shadow-2xl h-full overflow-y-auto">
            <div className="space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-gray-200">
                <h3 className="text-sm font-extrabold text-gray-900 flex items-center gap-2">
                  <i className="fas fa-sliders-h text-emerald-400"></i>
                  <span>{t("quick_customize_title", "Tuỳ chỉnh nhanh Mẫu CV")}</span>
                </h3>
                <button 
                  onClick={() => setShowCustomizeDrawer(false)}
                  className="text-gray-500 hover:text-gray-900 text-lg font-bold cursor-pointer"
                >
                  &times;
                </button>
              </div>

              {/* Theme Color Picker */}
              <div>
                <label className="text-xs font-bold text-gray-600 block mb-2">{t("primary_color_label", "Màu chủ đạo:")}</label>
                <div className="flex items-center gap-2.5">
                  {["#00873d", "#0284c7", "#dc2626", "#7c3aed", "#111827", "#d97706"].map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setThemeColor(color)}
                      style={{ backgroundColor: color }}
                      className={`w-7 h-7 rounded-full transition-all cursor-pointer ${
                        themeColor === color ? "ring-2 ring-offset-2 ring-offset-white ring-gray-900 scale-110" : "hover:scale-105"
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Quick Info Form */}
              <div className="space-y-3 text-xs">
                <div>
                  <label className="text-gray-500 block mb-1">{t("cvtemplates_006", "Họ và Tên")}</label>
                  <input
                    type="text"
                    value={cvData.fullName}
                    onChange={(e) => setCvData({ ...cvData, fullName: e.target.value })}
                    className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-gray-900 outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="text-gray-500 block mb-1">{t("cvtemplates_007", "Vị trí ứng tuyển")}</label>
                  <input
                    type="text"
                    value={cvData.title}
                    onChange={(e) => setCvData({ ...cvData, title: e.target.value })}
                    className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-gray-900 outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="text-gray-500 block mb-1">{t("cvtemplates_008", "Số điện thoại")}</label>
                  <input
                    type="text"
                    value={cvData.phone}
                    onChange={(e) => setCvData({ ...cvData, phone: e.target.value })}
                    className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-gray-900 outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="text-gray-500 block mb-1">Email</label>
                  <input
                    type="text"
                    value={cvData.email}
                    onChange={(e) => setCvData({ ...cvData, email: e.target.value })}
                    className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-gray-900 outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="text-gray-500 block mb-1">{t("cvtemplates_009", "Địa chỉ")}</label>
                  <input
                    type="text"
                    value={cvData.address}
                    onChange={(e) => setCvData({ ...cvData, address: e.target.value })}
                    className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-gray-900 outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="text-gray-500 block mb-1">{t("cvtemplates_010", "Tóm tắt mục tiêu nghề nghiệp")}</label>
                  <textarea
                    rows="4"
                    value={cvData.summary}
                    onChange={(e) => setCvData({ ...cvData, summary: e.target.value })}
                    className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-gray-900 outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-200 flex gap-2">
              <button
                type="button"
                onClick={() => setShowCustomizeDrawer(false)}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2.5 rounded-xl transition-colors cursor-pointer"
              >
                {t("cvtemplates_011", "Hoàn tất")}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
