import { useTranslation } from "react-i18next";
import React from "react";
import { SAMPLE_CV_DATA } from "./cvSampleData";
import { safeUrl } from "utils/safeUrl";

export default function TemplateFormal({ data = SAMPLE_CV_DATA, themeColor = "#0284c7", lang }) {
  const { t: siteT, i18n } = useTranslation();
  const t = lang ? i18n.getFixedT(lang) : siteT;
  const cv = { ...SAMPLE_CV_DATA, ...data };
  const initial = (cv.fullName || "B").charAt(0).toUpperCase();

  return (
    <div 
      className="bg-white text-gray-900 shadow-2xl rounded-xs w-full max-w-[700px] min-h-[980px] mx-auto border border-gray-200 text-left selection:bg-gray-200 overflow-hidden"
      style={{ fontFamily: "'Roboto', 'Noto Sans', Arial, sans-serif" }}
    >
      {/* 1. TOP HEADER BANNER */}
      <div className="bg-[#1e293b] text-white p-6 sm:p-7 flex items-center gap-5">
        {/* Avatar Square Box */}
        <div 
          className="w-16 h-16 sm:w-20 sm:h-20 rounded-xs flex items-center justify-center text-white text-3xl sm:text-4xl font-black flex-shrink-0 shadow-inner"
          style={{ backgroundColor: themeColor || "#0284c7" }}
        >
          {initial}
        </div>

        {/* Name & Contact Grid */}
        <div className="flex-1 min-w-0">
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight leading-tight uppercase">
            {cv.fullName || t("template_formal_001", "Nguyễn Duy Đăng Bảng")}
          </h1>
          <p className="text-[11px] font-bold text-gray-300 tracking-widest uppercase mt-0.5">
            {cv.title || "FRESHER JAVA"}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-[10.5px] text-gray-300 mt-2.5">
            {cv.phone && (
              <div className="flex items-center gap-1.5">
                <i className="fas fa-phone-alt text-gray-400 text-[10px] w-3.5"></i>
                <span>{cv.phone}</span>
              </div>
            )}
            {cv.dob && (
              <div className="flex items-center gap-1.5">
                <i className="fas fa-calendar-alt text-gray-400 text-[10px] w-3.5"></i>
                <span>{cv.dob}</span>
              </div>
            )}
            {cv.email && (
              <div className="flex items-center gap-1.5 truncate">
                <i className="fas fa-envelope text-gray-400 text-[10px] w-3.5"></i>
                <span className="truncate">{cv.email}</span>
              </div>
            )}
            {cv.address && (
              <div className="flex items-start gap-1.5">
                <i className="fas fa-map-marker-alt text-gray-400 text-[10px] w-3.5 mt-0.5"></i>
                <span className="leading-tight truncate">{cv.address}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 2. BODY CONTENT - 2-COLUMN SIDE HEADER LAYOUT */}
      <div className="p-6 sm:p-8 space-y-6">

        {/* Section 1: Giới thiệu (Summary) */}
        <div className="grid grid-cols-12 gap-4 items-start pb-5 border-b border-gray-100">
          <div className="col-span-12 sm:col-span-3">
            <h2 className="text-xs font-black text-gray-900 tracking-tight">
              {t("template_formal_002", "Giới thiệu")}
            </h2>
          </div>
          <div className="col-span-12 sm:col-span-9">
            <p className="text-[10.5px] text-gray-700 leading-relaxed text-justify">
              {cv.summary}
            </p>
          </div>
        </div>

        {/* Section 2: Học vấn (Education) */}
        <div className="grid grid-cols-12 gap-4 items-start pb-5 border-b border-gray-100">
          <div className="col-span-12 sm:col-span-3">
            <h2 className="text-xs font-black text-gray-900 tracking-tight">
              {t("template_formal_003", "Học vấn")}
            </h2>
          </div>
          <div className="col-span-12 sm:col-span-9 space-y-2">
            {cv.educations?.map((edu, idx) => (
              <div key={edu.id || idx}>
                <h3 className="font-extrabold text-xs text-gray-900">
                  {edu.school}
                </h3>
                <p className="text-[10.5px] text-gray-600 mt-0.5 flex items-center gap-2">
                  <span>{edu.duration}</span>
                  <span>|</span>
                  <span className="font-medium text-gray-800">{edu.major}</span>
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Section 3: Kỹ năng (Skills) */}
        <div className="grid grid-cols-12 gap-4 items-start pb-5 border-b border-gray-100">
          <div className="col-span-12 sm:col-span-3">
            <h2 className="text-xs font-black text-gray-900 tracking-tight">
              {t("template_formal_004", "Kỹ năng")}
            </h2>
          </div>
          <div className="col-span-12 sm:col-span-9 space-y-2">
            {Array.isArray(cv.skills) && typeof cv.skills[0] === "object" ? (
              cv.skills.map((skillGroup, idx) => (
                <div key={idx} className="space-y-1.5">
                  <span className="font-bold text-gray-800 text-[11px] block">
                    {skillGroup.category || t("cv_core_skills", "Kỹ năng chính")}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {skillGroup.items?.map((item, sIdx) => (
                      <span 
                        key={sIdx} 
                        className="bg-gray-100 border border-gray-200 text-gray-900 font-bold text-[10px] px-2.5 py-1 rounded shadow-2xs"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))
            ) : (
              <div className="space-y-1.5">
                <span className="font-bold text-gray-800 text-[11px] block">
                  {t("cv_core_skills", "Kỹ năng chính")}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(Array.isArray(cv.skills) ? cv.skills : []).map((item, sIdx) => (
                    <span 
                      key={sIdx} 
                      className="bg-gray-100 border border-gray-200 text-gray-900 font-bold text-[10px] px-2.5 py-1 rounded shadow-2xs"
                    >
                      {typeof item === "string" ? item : item.name || item}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Section 4: Kinh nghiệm làm việc (Work Experience) */}
        <div className="grid grid-cols-12 gap-4 items-start pb-5 border-b border-gray-100">
          <div className="col-span-12 sm:col-span-3">
            <h2 className="text-xs font-black text-gray-900 tracking-tight leading-tight">
              {t("template_formal_005", "Kinh nghiệm")}<br/>{t("template_formal_006", "làm việc")}
            </h2>
          </div>
          <div className="col-span-12 sm:col-span-9 space-y-4">
            {cv.experiences?.map((exp, idx) => (
              <div key={exp.id || idx} className="space-y-1">
                <span className="text-[10px] text-gray-500 font-semibold block">{exp.duration}</span>
                <div className="flex items-center gap-2">
                  <h3 className="font-black text-xs text-gray-900 uppercase">{exp.role}</h3>
                  <span className="text-gray-400">|</span>
                  <span className="font-bold text-xs text-gray-800">{exp.company}</span>
                </div>
                <p className="text-[10.5px] text-gray-700 leading-relaxed text-justify pt-1">
                  {exp.desc}
                </p>
                {exp.technologies && (
                  <p className="text-[10px] text-gray-800 font-medium pt-0.5">
                    {exp.technologies}
                  </p>
                )}
                {exp.totalDuration && (
                  <p className="text-[10px] text-gray-500 font-medium">
                    {exp.totalDuration}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Section 5: Ngoại ngữ (Languages) */}
        <div className="grid grid-cols-12 gap-4 items-start pb-5 border-b border-gray-100">
          <div className="col-span-12 sm:col-span-3">
            <h2 className="text-xs font-black text-gray-900 tracking-tight">
              {t("template_formal_007", "Ngoại ngữ")}
            </h2>
          </div>
          <div className="col-span-12 sm:col-span-9">
            <div className="flex flex-wrap gap-2">
              {cv.languages?.map((lang, idx) => (
                <span key={idx} className="text-[10.5px] text-gray-800 font-medium">
                  {lang.name} {lang.level ? `(${lang.level})` : ""}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Section 6: Dự án nổi bật (Highlight Projects) */}
        <div className="grid grid-cols-12 gap-4 items-start">
          <div className="col-span-12 sm:col-span-3">
            <h2 className="text-xs font-black text-gray-900 tracking-tight leading-tight">
              {t("template_formal_008", "Dự án nổi")}<br/>{t("template_formal_009", "bật")}
            </h2>
          </div>
          <div className="col-span-12 sm:col-span-9 space-y-4">
            {cv.projects?.map((proj, idx) => (
              <div key={proj.id || idx} className="space-y-1">
                <span className="text-[10px] text-gray-500 font-semibold block">{proj.duration}</span>
                <h3 className="font-extrabold text-xs text-gray-900">
                  {proj.name}
                </h3>
                <p className="text-[10.5px] text-gray-700 leading-relaxed text-justify pt-0.5">
                  {proj.desc}
                </p>
                {proj.link && (
                  <p className="text-[10px] text-gray-600 pt-0.5">
                    {t("template_formal_010", "Link dự án:")}{" "}
                    <a 
                      href={safeUrl(proj.link)} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-blue-600 hover:underline break-all"
                    >
                      {proj.link}
                    </a>
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
