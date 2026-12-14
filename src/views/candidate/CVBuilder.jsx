import { useTranslation } from "react-i18next";
import React, { useState, useEffect } from "react";
import { useSearchParams, useLocation, Link } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useAuth } from "context/AuthContext";
import profileService from "services/profileService";
import cvService from "services/cvService";
import TemplateFormal from "components/CVTemplates/TemplateFormal";
import TemplateFresh from "components/CVTemplates/TemplateFresh";
import TemplateModernBanner from "components/CVTemplates/TemplateModernBanner";
import TemplateCleanATS from "components/CVTemplates/TemplateCleanATS";
import { SAMPLE_CV_DATA } from "components/CVTemplates/cvSampleData";
import MonthYearPicker from "components/common/MonthYearPicker";
import { getPeriod, displayDuration } from "components/CVTemplates/cvPeriod";

/** Month/year "from" and "to" for one CV item; every field may stay empty. */
function PeriodFields({ item, onChange, currentLabel, t }) {
  const period = getPeriod(item);
  const set = (patch) => onChange({ ...period, ...patch });
  return (
    <div className="space-y-2">
      <div className="space-y-2">
        <MonthYearPicker label={t("cv_from", "Từ")} value={period.start} onChange={(v) => set({ start: v })} />
        <MonthYearPicker
          label={t("cv_to", "Đến")}
          value={period.current ? "" : period.end}
          disabled={period.current}
          onChange={(v) => set({ end: v })}
        />
      </div>
      <label className="inline-flex items-center gap-2 text-xs font-semibold text-gray-600 cursor-pointer">
        <input
          type="checkbox"
          checked={period.current}
          onChange={(e) => set({ current: e.target.checked })}
          className="accent-emerald-600 w-4 h-4"
        />
        {currentLabel}
      </label>
    </div>
  );
}

export default function CVBuilder() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const initialTemplate = searchParams.get("template") || "formal";
  const initialOnlineCvId = Number(searchParams.get("cvId"));
  const [selectedTemplate, setSelectedTemplate] = useState(initialTemplate);
  const [onlineCvId, setOnlineCvId] = useState(Number.isInteger(initialOnlineCvId) && initialOnlineCvId > 0 ? initialOnlineCvId : null);
  const [isSaving, setIsSaving] = useState(false);

  // Synchronize query param
  const handleTemplateChange = (tplId) => {
    setSelectedTemplate(tplId);
    setSearchParams({
      template: tplId,
      ...(onlineCvId ? { cvId: String(onlineCvId) } : {}),
    });
  };

  // CV Title
  const [cvTitle, setCvTitle] = useState("CV của tôi");

  // CV Data State initialized from sample or candidate profile
  const [cvData, setCvData] = useState({
    fullName: user?.fullName || SAMPLE_CV_DATA.fullName,
    title: SAMPLE_CV_DATA.title,
    email: user?.email || SAMPLE_CV_DATA.email,
    phone: SAMPLE_CV_DATA.phone,
    dob: SAMPLE_CV_DATA.dob,
    address: SAMPLE_CV_DATA.address,
    summary: SAMPLE_CV_DATA.summary,
    skills: SAMPLE_CV_DATA.skills,
    experiences: SAMPLE_CV_DATA.experiences,
    projects: SAMPLE_CV_DATA.projects,
    languages: SAMPLE_CV_DATA.languages,
    educations: SAMPLE_CV_DATA.educations
  });

  const [newSkillInput, setNewSkillInput] = useState("");

  // The CV has its own language, independent of the site's; it is saved with the CV.
  const cvLang = cvData.lang || ((i18n.resolvedLanguage || i18n.language || "vi").startsWith("en") ? "en" : "vi");
  const [, setLoadedLangs] = useState(0);
  useEffect(() => {
    // the other language's translation file is only fetched on demand; re-render once it is in
    i18n.loadLanguages(cvLang).then(() => setLoadedLangs((n) => n + 1));
  }, [cvLang, i18n]);
  const presentLabel = i18n.getFixedT(cvLang)("cv_present", "Hiện tại");
  const withDates = (list) => (list || []).map((item) => ({ ...item, duration: displayDuration(item, presentLabel) }));
  const previewData = {
    ...cvData,
    lang: cvLang,
    // the old default group name; empty lets the template print "Core skills" in the CV's language
    skills: (cvData.skills || []).map((g) => (g?.category === "Core Skills" ? { ...g, category: "" } : g)),
    experiences: withDates(cvData.experiences),
    projects: withDates(cvData.projects),
    educations: withDates(cvData.educations),
  };
  const updateItem = (listKey, idx, patch) => {
    const updated = [...(cvData[listKey] || [])];
    updated[idx] = { ...updated[idx], ...patch };
    setCvData({ ...cvData, [listKey]: updated });
  };

  useEffect(() => {
    const loadRealUserProfile = async () => {
      if (!user || onlineCvId) return;
      try {
        const [candidateData, educations, experiences, skills, projects] = await Promise.all([
          profileService.getCandidateProfile().catch(() => null),
          profileService.getAllEducations().catch(() => []),
          profileService.getAllExperiences().catch(() => []),
          profileService.getAllSkills().catch(() => []),
          profileService.getAllProjects().catch(() => [])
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
            languages: Array.isArray(candidateData?.languages) && candidateData.languages.length > 0
              ? candidateData.languages
              : prev.languages,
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
            projects: Array.isArray(projects) && projects.length > 0
              ? projects.map((project, idx) => ({
                  id: project.id || idx + 1,
                  name: project.name || project.projectName || "",
                  start: project.startDate || "",
                  end: project.endDate || "",
                  current: Boolean(project.isCurrent),
                  desc: project.description || "",
                }))
              : prev.projects,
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
        }
      } catch (err) {
        console.warn("Could not auto-fill real candidate profile for CV Builder:", err);
      }
    };

    loadRealUserProfile();
  }, [user, onlineCvId]);

  useEffect(() => {
    if (!onlineCvId) return;
    let cancelled = false;

    const loadOnlineCv = async () => {
      try {
        const cv = await cvService.getCvDetail(onlineCvId);
        const savedContent = cv?.contentJson ? JSON.parse(cv.contentJson) : null;
        if (cancelled) return;

        if (savedContent && typeof savedContent === "object") {
          setCvData({ ...SAMPLE_CV_DATA, ...savedContent });
        }
        setCvTitle(cv?.cvName || t("cvbuilder_002", "CV chưa có tiêu đề"));
        setSelectedTemplate(cv?.templateKey || initialTemplate);
      } catch (err) {
        console.error("Could not load online CV:", err);
        toast.error(t("cvbuilder_003", "Không thể tải bản CV để chỉnh sửa."));
      }
    };

    loadOnlineCv();
    return () => { cancelled = true; };
  }, [onlineCvId]);

  const handleAddSkill = (e) => {
    e.preventDefault();
    if (!newSkillInput.trim()) return;
    
    const currentSkills = Array.isArray(cvData.skills) ? [...cvData.skills] : [];
    if (currentSkills.length > 0 && typeof currentSkills[0] === "object") {
      const updatedGroup = { ...currentSkills[0], items: [...currentSkills[0].items, newSkillInput.trim()] };
      setCvData({ ...cvData, skills: [updatedGroup, ...currentSkills.slice(1)] });
    } else {
      setCvData({
        ...cvData,
        skills: [{ category: "", items: [...(currentSkills[0]?.items || []), newSkillInput.trim()] }]
      });
    }
    setNewSkillInput("");
  };

  const handleRemoveSkill = (skillToRemove) => {
    const currentSkills = Array.isArray(cvData.skills) ? [...cvData.skills] : [];
    if (currentSkills.length > 0 && typeof currentSkills[0] === "object") {
      const updated = currentSkills.map(g => ({
        ...g,
        items: g.items.filter(item => item !== skillToRemove)
      }));
      setCvData({ ...cvData, skills: updated });
    }
  };

  const persistOnlineCv = async ({ notify = true } = {}) => {
    const name = cvTitle.trim();
    if (!name) {
      toast.error(t("cvbuilder_004", "Vui lòng nhập tên CV."));
      return null;
    }

    setIsSaving(true);
    try {
      const payload = {
        cvName: name,
        templateKey: selectedTemplate,
        contentJson: JSON.stringify(previewData),
      };
      const savedCv = onlineCvId
        ? await cvService.updateOnlineCv(onlineCvId, payload)
        : await cvService.createOnlineCv(payload);

      if (!onlineCvId) {
        setOnlineCvId(savedCv.id);
        setSearchParams({ template: selectedTemplate, cvId: String(savedCv.id) });
      }
      if (notify) toast.success(t("cvbuilder_005", "Đã lưu CV online thành công."));
      return savedCv;
    } catch (err) {
      console.error("Could not save online CV:", err);
      toast.error(t("cvbuilder_006", "Không thể lưu CV. Vui lòng thử lại."));
      return null;
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveCV = () => {
    persistOnlineCv();
  };

  const handleDownloadPDF = async () => {
    const savedCv = await persistOnlineCv({ notify: false });
    if (!savedCv) return;

    const preview = document.getElementById("cv-printable-area");
    if (!preview) {
      toast.error(t("cvbuilder_007", "Không tìm thấy phần xem trước CV."));
      return;
    }

    // Keep the copy employers open from applications (pdfUrl) up to date, in the background as before.
    // ponytail: that server copy is rendered without the site's CSS, so it is plainer than the preview;
    // render the templates server-side (or upload the browser's PDF) if employers need the exact look.
    const serializer = new XMLSerializer();
    const previewXhtml = Array.from(preview.childNodes).map((node) => serializer.serializeToString(node)).join("");
    cvService.exportOnlineCvPdf(savedCv.id, `<!DOCTYPE html><html xmlns="http://www.w3.org/1999/xhtml"><head><meta charset="utf-8" /><style>
        @page { size: A4; margin: 0; }
        body { margin: 0; font-family: 'Roboto', 'Noto Sans', Arial, sans-serif; color: #111827; }
      </style></head><body>${previewXhtml}</body></html>`)
      .catch((err) => console.error("Could not store the online CV PDF:", err));

    // The browser's own print engine makes the PDF: it has the Tailwind CSS, icons and Vietnamese fonts, so the
    // file looks exactly like the preview. (The server renderer has none of that CSS and no flex/grid support.)
    const frame = document.createElement("iframe");
    frame.setAttribute("aria-hidden", "true");
    frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;";
    document.body.appendChild(frame);
    const doc = frame.contentDocument;
    const styles = [...document.querySelectorAll('link[rel="stylesheet"], style')].map((n) => n.outerHTML).join("");
    const title = (cvTitle.trim() || "CV").replace(/[<>&"]/g, "");
    doc.open();
    doc.write(`<!DOCTYPE html><html><head><meta charset="utf-8" /><title>${title}</title>${styles}<style>
      @page { size: A4; margin: 0; }
      html, body { margin: 0; background: #fff; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      #cv-print > * { width: 210mm !important; max-width: none !important; min-height: 297mm; margin: 0 !important;
        box-shadow: none !important; border: 0 !important; border-radius: 0 !important; }
    </style></head><body><div id="cv-print">${preview.innerHTML}</div></body></html>`);
    doc.close();
    try {
      await Promise.all([...doc.querySelectorAll('link[rel="stylesheet"]')].map((l) =>
        l.sheet ? null : new Promise((resolve) => { l.onload = l.onerror = resolve; })));
      await doc.fonts?.ready;
      frame.contentWindow.focus();
      frame.contentWindow.print(); // blocks until the print dialog closes
      toast.success(t("cvbuilder_print_hint", "Đã lưu CV. Chọn \"Lưu dưới dạng PDF\" trong hộp thoại in để tải file."));
    } finally {
      setTimeout(() => frame.remove(), 500);
    }
  };

  const renderTemplatePreview = () => {
    switch (selectedTemplate) {
      case "formal":
        return <TemplateFormal data={previewData} lang={cvLang} />;
      case "fresh":
        return <TemplateFresh data={previewData} lang={cvLang} />;
      case "minimal-clean":
      case "minimal-ats":
        return <TemplateCleanATS data={previewData} lang={cvLang} />;
      case "modern-tech":
      default:
        return <TemplateModernBanner data={previewData} lang={cvLang} />;
    }
  };

  return (
    <div className="bg-background min-h-screen pt-20 pb-20">
      <ToastContainer position="top-right" autoClose={2500} />
      
      {/* Top Fixed Builder Toolbar */}
      <div className="fixed top-16 left-0 right-0 z-30 bg-white border-b border-gray-200 px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-3">
          <Link 
            to="/candidate/cv-templates"
            state={{ from: location.state?.from }}
            className="text-gray-500 hover:text-gray-900 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <i className="fas fa-arrow-left"></i>
            <span>{t("cvbuilder_011", "Kho Mẫu CV")}</span>
          </Link>
          <span className="text-gray-300">|</span>
          <input
            type="text"
            value={cvTitle}
            onChange={(e) => setCvTitle(e.target.value)}
            className="font-bold text-xs sm:text-sm text-gray-900 bg-gray-50 px-3 py-1.5 rounded-xl border border-gray-200 focus:bg-white focus:border-emerald-500 outline-none w-56 sm:w-72"
          />
        </div>

        {/* Template Selector & Action Buttons */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 bg-gray-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => handleTemplateChange("formal")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                selectedTemplate === "formal" 
                  ? "bg-white text-gray-900 shadow-xs" 
                  : "text-gray-500 hover:text-gray-900"
              }`}
            >
              <i className="fas fa-columns mr-1.5 text-xs text-emerald-600"></i>
              {t("cvbuilder_012", "Formal (2 Cột)")}
            </button>
            <button
              type="button"
              onClick={() => handleTemplateChange("fresh")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                selectedTemplate === "fresh" 
                  ? "bg-white text-gray-900 shadow-xs" 
                  : "text-gray-500 hover:text-gray-900"
              }`}
            >
              <i className="fas fa-leaf mr-1.5 text-xs text-emerald-600"></i>
              Fresh
            </button>
            <button
              type="button"
              onClick={() => handleTemplateChange("modern-tech")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                selectedTemplate === "modern-tech" 
                  ? "bg-white text-gray-900 shadow-xs" 
                  : "text-gray-500 hover:text-gray-900"
              }`}
            >
              <i className="fas fa-layer-group mr-1.5 text-xs text-gray-900"></i>
              Modern Tech
            </button>
            <button
              type="button"
              onClick={() => handleTemplateChange("minimal-ats")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                selectedTemplate === "minimal-ats" || selectedTemplate === "minimal-clean"
                  ? "bg-white text-gray-900 shadow-xs" 
                  : "text-gray-500 hover:text-gray-900"
              }`}
            >
              <i className="fas fa-align-center mr-1.5 text-xs text-emerald-600"></i>
              Minimal ATS
            </button>
          </div>

          <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl" role="group" aria-label={t("cv_language", "Ngôn ngữ CV")}>
            <span className="px-2 text-xs font-bold text-gray-600">{t("cv_language", "Ngôn ngữ CV")}</span>
            {["vi", "en"].map((lng) => (
              <button
                key={lng}
                type="button"
                aria-pressed={cvLang === lng}
                onClick={() => setCvData({ ...cvData, lang: lng })}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  cvLang === lng ? "bg-emerald-600 text-white shadow-xs" : "text-gray-600 hover:text-gray-900"
                }`}
              >
                {lng.toUpperCase()}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleSaveCV}
            disabled={isSaving}
            className="bg-emerald-50 hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-60 text-emerald-700 font-bold text-xs px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <i className="fas fa-save"></i>
            <span>{isSaving ? t("cvbuilder_013", "Đang lưu...") : t("cvbuilder_014", "Lưu CV")}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPDF}
            className="bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold text-xs px-4 py-2 rounded-xl shadow transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <i className="fas fa-file-pdf"></i>
            <span>{t("cvbuilder_015", "Tải / In PDF")}</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Left Form Inputs + Right Live Preview */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Form Editor */}
          <div className="lg:col-span-5 space-y-5 max-h-[85vh] overflow-y-auto pr-2 pb-10">
            
            {/* 1. Personal & Contact Info */}
            <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-900 pb-2 border-b border-gray-100 flex items-center gap-2">
                <i className="fas fa-user-circle text-emerald-600"></i>
                {t("cvbuilder_016", "Thông tin cá nhân & Liên hệ")}
              </h3>

              <div className="space-y-2.5 text-xs">
                <div>
                  <label className="text-gray-500 font-semibold block mb-1">{t("cvbuilder_017", "Họ và Tên")}</label>
                  <input
                    type="text"
                    value={cvData.fullName}
                    onChange={(e) => setCvData({ ...cvData, fullName: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-emerald-500"
                    placeholder={t("cvbuilder_018", "Nhập họ và tên")}
                  />
                </div>

                <div>
                  <label className="text-gray-500 font-semibold block mb-1">{t("cvbuilder_019", "Vị trí ứng tuyển / Headline")}</label>
                  <input
                    type="text"
                    value={cvData.title}
                    onChange={(e) => setCvData({ ...cvData, title: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-emerald-500 uppercase font-bold"
                    placeholder={t("cvbuilder_020", "VD: Kế toán viên, Nhân viên kinh doanh")}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-gray-500 font-semibold block mb-1">{t("cvbuilder_021", "Số điện thoại")}</label>
                    <input
                      type="text"
                      value={cvData.phone}
                      onChange={(e) => setCvData({ ...cvData, phone: e.target.value })}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-emerald-500"
                      placeholder={t("cvbuilder_022", "Nhập số điện thoại")}
                    />
                  </div>
                  <div>
                    <label className="text-gray-500 font-semibold block mb-1">{t("cvbuilder_023", "Ngày sinh (DOB)")}</label>
                    <input
                      type="text"
                      value={cvData.dob}
                      onChange={(e) => setCvData({ ...cvData, dob: e.target.value })}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-emerald-500"
                      placeholder="DD/MM/YYYY"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-gray-500 font-semibold block mb-1">Email</label>
                  <input
                    type="email"
                    value={cvData.email}
                    onChange={(e) => setCvData({ ...cvData, email: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-emerald-500"
                    placeholder={t("cvbuilder_024", "Email tài khoản của bạn")}
                  />
                </div>

                <div>
                  <label className="text-gray-500 font-semibold block mb-1">{t("cvbuilder_025", "Địa chỉ")}</label>
                  <input
                    type="text"
                    value={cvData.address}
                    onChange={(e) => setCvData({ ...cvData, address: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-emerald-500"
                    placeholder={t("cvbuilder_026", "Nhập địa chỉ hiện tại")}
                  />
                </div>

                <div>
                  <label className="text-gray-500 font-semibold block mb-1">{t("cvbuilder_027", "Mục tiêu nghề nghiệp / Giới thiệu")}</label>
                  <textarea
                    rows="4"
                    value={cvData.summary}
                    onChange={(e) => setCvData({ ...cvData, summary: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-emerald-500"
                    placeholder={t("cvbuilder_028", "Viết ngắn gọn về mục tiêu và thế mạnh của bạn...")}
                  />
                </div>
              </div>
            </div>

            {/* 2. Skills Editor */}
            <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-900 pb-2 border-b border-gray-100 flex items-center gap-2">
                <i className="fas fa-wrench text-emerald-600"></i>
                {t("cvbuilder_029", "Kỹ năng chuyên môn (Skills)")}
              </h3>

              <form onSubmit={handleAddSkill} className="flex gap-2">
                <input
                  type="text"
                  placeholder={t("cvbuilder_030", "Thêm kỹ năng mới (vd: Docker, Redis, NextJS)...")}
                  value={newSkillInput}
                  onChange={(e) => setNewSkillInput(e.target.value)}
                  className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs outline-none focus:bg-white focus:border-emerald-500"
                />
                <button 
                  type="submit" 
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition-colors cursor-pointer"
                >
                  {t("cvbuilder_031", "Thêm")}
                </button>
              </form>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {(cvData.skills?.[0]?.items || []).map((skill) => (
                  <span 
                    key={skill} 
                    className="inline-flex items-center gap-1.5 bg-gray-100 border border-gray-200 text-gray-800 text-xs px-2.5 py-1 rounded-lg"
                  >
                    <span>{skill}</span>
                    <button 
                      type="button" 
                      onClick={() => handleRemoveSkill(skill)} 
                      className="text-gray-400 hover:text-red-600 font-bold text-sm cursor-pointer"
                    >
                      &times;
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* 3. Work Experience */}
            <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-900 pb-2 border-b border-gray-100 flex items-center gap-2">
                <i className="fas fa-briefcase text-emerald-600"></i>
                {t("cvbuilder_032", "Kinh nghiệm làm việc (Experience)")}
              </h3>

              {cvData.experiences?.map((exp, idx) => (
                <div key={exp.id || idx} className="bg-gray-50 p-3.5 rounded-xl border border-gray-200 space-y-2 text-xs">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-gray-600 block text-xs font-bold mb-1">{t("cvbuilder_033", "Vị trí")}</label>
                      <input 
                        type="text" 
                        value={exp.role} 
                        onChange={(e) => {
                          const updated = [...cvData.experiences];
                          updated[idx].role = e.target.value;
                          setCvData({ ...cvData, experiences: updated });
                        }}
                        className="w-full font-bold text-gray-900 bg-white border border-gray-200 rounded-lg px-2.5 py-1"
                      />
                    </div>
                    <div className="col-span-2">
                      <PeriodFields item={exp} t={t} currentLabel={t("cv_current_job", "Đang làm")} onChange={(period) => updateItem("experiences", idx, period)} />
                    </div>
                  </div>

                  <div>
                    <label className="text-gray-600 block text-xs font-bold mb-1">{t("cvbuilder_035", "Tên công ty")}</label>
                    <input 
                      type="text" 
                      value={exp.company} 
                      onChange={(e) => {
                        const updated = [...cvData.experiences];
                        updated[idx].company = e.target.value;
                        setCvData({ ...cvData, experiences: updated });
                      }}
                      className="w-full font-bold text-gray-800 bg-white border border-gray-200 rounded-lg px-2.5 py-1"
                    />
                  </div>

                  <div>
                    <label className="text-gray-600 block text-xs font-bold mb-1">{t("cvbuilder_036", "Mô tả công việc")}</label>
                    <textarea 
                      rows="3" 
                      value={exp.desc} 
                      onChange={(e) => {
                        const updated = [...cvData.experiences];
                        updated[idx].desc = e.target.value;
                        setCvData({ ...cvData, experiences: updated });
                      }}
                      className="w-full text-gray-700 bg-white border border-gray-200 rounded-lg px-2.5 py-1 text-xs"
                    />
                  </div>

                  <div>
                    <label className="text-gray-600 block text-xs font-bold mb-1">{t("cvbuilder_037", "Công nghệ sử dụng")}</label>
                    <input 
                      type="text" 
                      value={exp.technologies || ""} 
                      onChange={(e) => {
                        const updated = [...cvData.experiences];
                        updated[idx].technologies = e.target.value;
                        setCvData({ ...cvData, experiences: updated });
                      }}
                      className="w-full text-gray-700 bg-white border border-gray-200 rounded-lg px-2.5 py-1"
                      placeholder={t("cvbuilder_038", "Excel, Giao tiếp, Tiếng Anh...")}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* 4. Highlight Projects */}
            <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-900 pb-2 border-b border-gray-100 flex items-center gap-2">
                <i className="fas fa-file-alt text-emerald-600"></i>
                {t("cvbuilder_039", "Dự án nổi bật (Projects)")}
              </h3>

              {cvData.projects?.map((proj, idx) => (
                <div key={proj.id || idx} className="bg-gray-50 p-3.5 rounded-xl border border-gray-200 space-y-2 text-xs">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-gray-600 block text-xs font-bold mb-1">{t("cvbuilder_040", "Tên dự án")}</label>
                      <input 
                        type="text" 
                        value={proj.name} 
                        onChange={(e) => {
                          const updated = [...cvData.projects];
                          updated[idx].name = e.target.value;
                          setCvData({ ...cvData, projects: updated });
                        }}
                        className="w-full font-bold text-gray-900 bg-white border border-gray-200 rounded-lg px-2.5 py-1"
                      />
                    </div>
                    <div className="col-span-2">
                      <PeriodFields item={proj} t={t} currentLabel={t("cv_ongoing", "Đang thực hiện")} onChange={(period) => updateItem("projects", idx, period)} />
                    </div>
                  </div>

                  <div>
                    <label className="text-gray-600 block text-xs font-bold mb-1">{t("cvbuilder_041", "Chi tiết dự án")}</label>
                    <textarea 
                      rows="4" 
                      value={proj.desc} 
                      onChange={(e) => {
                        const updated = [...cvData.projects];
                        updated[idx].desc = e.target.value;
                        setCvData({ ...cvData, projects: updated });
                      }}
                      className="w-full text-gray-700 bg-white border border-gray-200 rounded-lg px-2.5 py-1 text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* 5. Education */}
            <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-900 pb-2 border-b border-gray-100 flex items-center gap-2">
                <i className="fas fa-graduation-cap text-emerald-600"></i>
                {t("cvbuilder_042", "Học vấn (Education)")}
              </h3>

              {cvData.educations?.map((edu, idx) => (
                <div key={edu.id || idx} className="bg-gray-50 p-3.5 rounded-xl border border-gray-200 space-y-2 text-xs">
                  <div>
                    <label className="text-gray-600 block text-xs font-bold mb-1">{t("cvbuilder_043", "Trường đại học / Học viện")}</label>
                    <input 
                      type="text" 
                      value={edu.school} 
                      onChange={(e) => {
                        const updated = [...cvData.educations];
                        updated[idx].school = e.target.value;
                        setCvData({ ...cvData, educations: updated });
                      }}
                      className="w-full font-bold text-gray-900 bg-white border border-gray-200 rounded-lg px-2.5 py-1"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-gray-600 block text-xs font-bold mb-1">{t("cvbuilder_044", "Chuyên ngành")}</label>
                      <input 
                        type="text" 
                        value={edu.major} 
                        onChange={(e) => {
                          const updated = [...cvData.educations];
                          updated[idx].major = e.target.value;
                          setCvData({ ...cvData, educations: updated });
                        }}
                        className="w-full text-gray-700 bg-white border border-gray-200 rounded-lg px-2.5 py-1"
                      />
                    </div>
                    <div className="col-span-2">
                      <PeriodFields item={edu} t={t} currentLabel={t("cv_studying", "Đang học")} onChange={(period) => updateItem("educations", idx, period)} />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* 6. Languages & certificates */}
            <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-900 pb-2 border-b border-gray-100 flex items-center gap-2">
                <i className="fas fa-language text-emerald-600"></i>
                {t("cvbuilder_languages", "Ngoại ngữ & Chứng chỉ")}
              </h3>

              {(cvData.languages || []).map((lang, idx) => (
                <div key={idx} className="bg-gray-50 p-3.5 rounded-xl border border-gray-200 grid grid-cols-[1fr_1fr_auto] gap-2 items-end text-xs">
                  <div>
                    <label htmlFor={`cv-lang-${idx}`} className="text-gray-600 block text-xs font-bold mb-1">{t("cvbuilder_language_name", "Ngoại ngữ")}</label>
                    <input
                      id={`cv-lang-${idx}`}
                      type="text"
                      value={lang.name || ""}
                      onChange={(e) => updateItem("languages", idx, { name: e.target.value })}
                      placeholder={t("cvbuilder_language_name_ph", "Tiếng Anh")}
                      className="w-full font-bold text-gray-900 bg-white border border-gray-200 rounded-lg px-2.5 py-1"
                    />
                  </div>
                  <div>
                    <label htmlFor={`cv-lang-level-${idx}`} className="text-gray-600 block text-xs font-bold mb-1">{t("cvbuilder_language_level", "Trình độ / Chứng chỉ")}</label>
                    <input
                      id={`cv-lang-level-${idx}`}
                      type="text"
                      value={lang.level || ""}
                      onChange={(e) => updateItem("languages", idx, { level: e.target.value })}
                      placeholder={t("cvbuilder_language_level_ph", "IELTS 6.5, TOEIC 750, JLPT N3...")}
                      className="w-full text-gray-700 bg-white border border-gray-200 rounded-lg px-2.5 py-1"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setCvData({ ...cvData, languages: cvData.languages.filter((_, i) => i !== idx) })}
                    className="h-7 w-7 rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600"
                    aria-label={t("cvbuilder_language_remove", "Xóa ngoại ngữ")}
                  >
                    <i className="fas fa-times" aria-hidden="true"></i>
                  </button>
                </div>
              ))}

              <button
                type="button"
                onClick={() => setCvData({ ...cvData, languages: [...(cvData.languages || []), { name: "", level: "" }] })}
                className="w-full rounded-xl border border-dashed border-emerald-300 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-50"
              >
                + {t("cvbuilder_language_add", "Thêm ngoại ngữ / chứng chỉ")}
              </button>
            </div>

          </div>

          {/* Right Live Preview (A4 Presentation with selected template) */}
          <div className="lg:col-span-7 flex justify-center sticky top-28 overflow-hidden">
            <div id="cv-printable-area" className="w-full max-w-[650px] transition-all">
              {renderTemplatePreview()}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
