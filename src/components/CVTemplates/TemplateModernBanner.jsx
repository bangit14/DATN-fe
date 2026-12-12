import { useTranslation } from "react-i18next";
import React from "react";
import { SAMPLE_CV_DATA } from "./cvSampleData";

export default function TemplateModernBanner({ data = SAMPLE_CV_DATA, themeColor = "#111827", lang }) {
  const { t: siteT, i18n } = useTranslation();
  const t = lang ? i18n.getFixedT(lang) : siteT;
  const cv = { ...SAMPLE_CV_DATA, ...data };

  return (
    <div 
      className="bg-white text-gray-900 p-8 sm:p-10 shadow-lg rounded-sm w-full max-w-[700px] min-h-[950px] mx-auto border border-gray-200 text-left selection:bg-gray-200"
      style={{ fontFamily: "'Roboto', 'Noto Sans', Arial, sans-serif" }}
    >
      {/* 1. Header Name & Subtitle */}
      <div className="mb-3">
        <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight leading-tight">
          {cv.fullName || t("template_modern_banner_001", "Nguyễn Duy Đăng Bảng")}
        </h1>
        <p className="text-xs sm:text-sm font-bold text-gray-700 tracking-widest uppercase mt-1">
          {cv.title || "FRESHER JAVA"}
        </p>
      </div>

      {/* 2. Top Rounded Contact & Summary Box */}
      <div className="bg-gray-100/90 rounded-none p-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-start text-xs">
        {/* Left: Summary */}
        <div className="md:col-span-8 text-[11px] text-gray-700 leading-relaxed text-justify">
          {cv.summary}
        </div>

        {/* Right: Contact Details with Icons */}
        <div className="md:col-span-4 text-[10.5px] text-gray-600 space-y-1.5 border-t md:border-t-0 md:border-l border-gray-200 md:pl-4">
          {cv.phone && (
            <div className="flex items-center gap-2">
              <i className="fas fa-phone-alt text-gray-500 text-[10px] w-3 text-center"></i>
              <span>{cv.phone}</span>
            </div>
          )}
          {cv.email && (
            <div className="flex items-center gap-2">
              <i className="fas fa-envelope text-gray-500 text-[10px] w-3 text-center"></i>
              <span className="truncate">{cv.email}</span>
            </div>
          )}
          {cv.dob && (
            <div className="flex items-center gap-2">
              <i className="fas fa-calendar-alt text-gray-500 text-[10px] w-3 text-center"></i>
              <span>{cv.dob}</span>
            </div>
          )}
          {cv.address && (
            <div className="flex items-start gap-2">
              <i className="fas fa-map-marker-alt text-gray-500 text-[10px] w-3 text-center mt-0.5"></i>
              <span className="leading-tight">{cv.address}</span>
            </div>
          )}
        </div>
      </div>

      {/* 3. SKILL Section */}
      <div className="mt-5">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-5 h-5 rounded bg-gray-800 text-white flex items-center justify-center text-[10px]">
            <i className="fas fa-wrench"></i>
          </div>
          <h2 className="text-xs font-black text-gray-900 uppercase tracking-wider">
            {t("cv_h_skills", "Kỹ năng")}
          </h2>
          <div className="flex-1 border-b border-gray-800"></div>
        </div>

        <div className="space-y-2 text-xs">
          {Array.isArray(cv.skills) && typeof cv.skills[0] === "object" ? (
            cv.skills.map((skillGroup, idx) => (
              <div key={idx} className="flex items-start gap-3">
                <span className="font-bold text-gray-800 text-[11px] w-24 flex-shrink-0 pt-0.5">
                  {skillGroup.category || t("cv_core_skills", "Kỹ năng chính")}
                </span>
                <div className="flex flex-wrap gap-1.5 flex-1">
                  {skillGroup.items?.map((item, sIdx) => (
                    <span 
                      key={sIdx} 
                      className="bg-gray-100 border border-gray-200 text-gray-900 font-bold text-[10px] px-2 py-0.5 rounded shadow-2xs"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))
          ) : (
            <div className="flex items-start gap-3">
              <span className="font-bold text-gray-800 text-[11px] w-24 flex-shrink-0 pt-0.5">
                {t("cv_core_skills", "Kỹ năng chính")}
              </span>
              <div className="flex flex-wrap gap-1.5 flex-1">
                {(Array.isArray(cv.skills) ? cv.skills : []).map((item, sIdx) => (
                  <span 
                    key={sIdx} 
                    className="bg-gray-100 border border-gray-200 text-gray-900 font-bold text-[10px] px-2 py-0.5 rounded shadow-2xs"
                  >
                    {typeof item === "string" ? item : item.name || item}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 4. WORK EXPERIENCE Section */}
      <div className="mt-5">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-5 h-5 rounded bg-gray-800 text-white flex items-center justify-center text-[10px]">
            <i className="fas fa-briefcase"></i>
          </div>
          <h2 className="text-xs font-black text-gray-900 uppercase tracking-wider">
            {t("cv_h_experience", "Kinh nghiệm làm việc")}
          </h2>
          <div className="flex-1 border-b border-gray-800"></div>
        </div>

        <div className="space-y-4">
          {cv.experiences?.map((exp, idx) => (
            <div key={exp.id || idx}>
              {/* Grey Header Banner */}
              <div className="bg-gray-200/80 px-3 py-1.5 flex justify-between items-center text-xs font-bold text-gray-900">
                <span className="w-1/3 text-left font-bold">{exp.role}</span>
                <span className="w-1/3 text-center font-bold text-gray-800">{exp.company}</span>
                <span className="w-1/3 text-right font-bold text-gray-700">{exp.duration}</span>
              </div>

              {/* Description Body */}
              <div className="px-1 pt-2 space-y-1 text-justify">
                <p className="text-[10.5px] text-gray-700 leading-relaxed">
                  {exp.desc}
                </p>
                {exp.technologies && (
                  <p className="text-[10px] text-gray-800 font-medium">
                    {exp.technologies}
                  </p>
                )}
                {exp.totalDuration && (
                  <p className="text-[10px] text-gray-600 font-medium">
                    {exp.totalDuration}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 5. HIGHLIGHT PROJECT Section */}
      <div className="mt-5">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-5 h-5 rounded bg-gray-800 text-white flex items-center justify-center text-[10px]">
            <i className="fas fa-file-alt"></i>
          </div>
          <h2 className="text-xs font-black text-gray-900 uppercase tracking-wider">
            {t("cv_h_projects", "Dự án nổi bật")}
          </h2>
          <div className="flex-1 border-b border-gray-800"></div>
        </div>

        <div className="space-y-3">
          {cv.projects?.map((proj, idx) => (
            <div key={proj.id || idx}>
              <div className="flex justify-between items-center font-bold text-xs text-gray-900">
                <span className="inline-flex items-center gap-1 hover:text-emerald-700 cursor-pointer">
                  {proj.name}
                  <i className="fas fa-external-link-alt text-[9px] text-gray-500"></i>
                </span>
                <span className="text-gray-700">{proj.duration}</span>
              </div>
              <p className="text-[10.5px] text-gray-700 mt-1 leading-relaxed text-justify">
                {proj.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 6. LANGUAGE Section */}
      <div className="mt-5">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-5 h-5 rounded bg-gray-800 text-white flex items-center justify-center text-[10px]">
            <i className="fas fa-globe"></i>
          </div>
          <h2 className="text-xs font-black text-gray-900 uppercase tracking-wider">
            {t("cv_h_languages", "Ngoại ngữ")}
          </h2>
          <div className="flex-1 border-b border-gray-800"></div>
        </div>

        <div className="flex flex-wrap gap-2">
          {cv.languages?.map((lang, idx) => (
            <span 
              key={idx}
              className="bg-gray-100 border border-gray-200 text-gray-900 font-bold text-[10.5px] px-2.5 py-1 rounded shadow-2xs"
            >
              <b className="font-extrabold">{lang.name}</b> {lang.level ? `(${lang.level})` : ""}
            </span>
          ))}
        </div>
      </div>

      {/* 7. EDUCATION Section */}
      <div className="mt-5">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-5 h-5 rounded bg-gray-800 text-white flex items-center justify-center text-[10px]">
            <i className="fas fa-graduation-cap"></i>
          </div>
          <h2 className="text-xs font-black text-gray-900 uppercase tracking-wider">
            {t("cv_h_education", "Học vấn")}
          </h2>
          <div className="flex-1 border-b border-gray-800"></div>
        </div>

        <div className="space-y-2">
          {cv.educations?.map((edu, idx) => (
            <div key={edu.id || idx}>
              <div className="flex justify-between items-center font-bold text-xs text-gray-900">
                <span>{edu.school}</span>
                <span className="text-gray-700">{edu.duration}</span>
              </div>
              <p className="text-[11px] text-gray-700 mt-0.5">
                {edu.major} {edu.gpa ? `• ${edu.gpa}` : ""}
              </p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
