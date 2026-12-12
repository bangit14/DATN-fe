import { useTranslation } from "react-i18next";
import React from "react";
import { SAMPLE_CV_DATA } from "./cvSampleData";
import { safeUrl } from "utils/safeUrl";

export default function TemplateCleanATS({ data = SAMPLE_CV_DATA, themeColor = "#111827", lang }) {
  const { t: siteT, i18n } = useTranslation();
  const t = lang ? i18n.getFixedT(lang) : siteT;
  const cv = { ...SAMPLE_CV_DATA, ...data };

  return (
    <div 
      className="bg-white text-gray-900 p-8 sm:p-10 shadow-lg rounded-sm w-full max-w-[700px] min-h-[950px] mx-auto border border-gray-200 text-left selection:bg-gray-200"
      style={{ fontFamily: "'Roboto', 'Noto Sans', Arial, sans-serif" }}
    >
      {/* 1. Header Centered */}
      <div className="text-center mb-5">
        <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight leading-tight">
          {cv.fullName || t("template_clean_ats_001", "Nguyễn Duy Đăng Bảng")}
        </h1>
        <p className="text-xs sm:text-sm font-bold text-gray-700 tracking-widest uppercase mt-1">
          {cv.title || "FRESHER JAVA"}
        </p>

        {/* Contact Info Centered */}
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[10.5px] text-gray-600 mt-2.5">
          {cv.phone && (
            <span className="inline-flex items-center gap-1.5">
              <i className="fas fa-phone-alt text-gray-500 text-[9.5px]"></i>
              <span>{cv.phone}</span>
            </span>
          )}
          {cv.email && (
            <span className="inline-flex items-center gap-1.5">
              <i className="fas fa-envelope text-gray-500 text-[9.5px]"></i>
              <span>{cv.email}</span>
            </span>
          )}
          {cv.dob && (
            <span className="inline-flex items-center gap-1.5">
              <i className="fas fa-calendar-alt text-gray-500 text-[9.5px]"></i>
              <span>{cv.dob}</span>
            </span>
          )}
        </div>

        {cv.address && (
          <div className="text-[10.5px] text-gray-600 mt-1 flex items-center justify-center gap-1.5">
            <i className="fas fa-map-marker-alt text-gray-500 text-[9.5px]"></i>
            <span>{cv.address}</span>
          </div>
        )}
      </div>

      {/* 2. ABOUT ME Section */}
      <div className="mt-4">
        <div className="border-b border-gray-900 pb-0.5 mb-2">
          <h2 className="text-xs font-black text-gray-900 uppercase tracking-wider">
            {t("cv_h_about", "Giới thiệu")}
          </h2>
        </div>
        <p className="text-[10.5px] text-gray-700 leading-relaxed text-justify">
          {cv.summary}
        </p>
      </div>

      {/* 3. WORK EXPERIENCE Section */}
      <div className="mt-4">
        <div className="border-b border-gray-900 pb-0.5 mb-2">
          <h2 className="text-xs font-black text-gray-900 uppercase tracking-wider">
            {t("cv_h_experience", "Kinh nghiệm làm việc")}
          </h2>
        </div>

        <div className="space-y-3">
          {cv.experiences?.map((exp, idx) => (
            <div key={exp.id || idx}>
              <div className="flex justify-between items-center text-xs">
                <span className="font-extrabold text-gray-900">{exp.role}</span>
                <span className="font-extrabold text-gray-900">{exp.duration}</span>
              </div>
              <p className="font-bold text-[11px] text-gray-800 mt-0.5">
                {exp.company}
              </p>
              <p className="text-[10.5px] text-gray-700 mt-1 leading-relaxed text-justify">
                {exp.desc}
              </p>
              {exp.technologies && (
                <p className="text-[10px] text-gray-800 font-medium mt-1">
                  {exp.technologies}
                </p>
              )}
              {exp.totalDuration && (
                <p className="text-[10px] text-gray-600 font-medium mt-0.5">
                  {exp.totalDuration}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 4. EDUCATION Section */}
      <div className="mt-4">
        <div className="border-b border-gray-900 pb-0.5 mb-2">
          <h2 className="text-xs font-black text-gray-900 uppercase tracking-wider">
            {t("cv_h_education", "Học vấn")}
          </h2>
        </div>

        <div className="space-y-2">
          {cv.educations?.map((edu, idx) => (
            <div key={edu.id || idx}>
              <div className="flex justify-between items-center text-xs">
                <span className="font-extrabold text-gray-900">{edu.school}</span>
                <span className="font-extrabold text-gray-900">{edu.duration}</span>
              </div>
              <p className="text-[11px] text-gray-700 mt-0.5">
                {edu.major} {edu.gpa ? `• ${edu.gpa}` : ""}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 5. SKILL Section */}
      <div className="mt-4">
        <div className="border-b border-gray-900 pb-0.5 mb-2">
          <h2 className="text-xs font-black text-gray-900 uppercase tracking-wider">
            {t("cv_h_skills", "Kỹ năng")}
          </h2>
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

      {/* 6. FOREIGN LANGUAGE Section */}
      <div className="mt-4">
        <div className="border-b border-gray-900 pb-0.5 mb-2">
          <h2 className="text-xs font-black text-gray-900 uppercase tracking-wider">
            {t("cv_h_languages", "Ngoại ngữ")}
          </h2>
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

      {/* 7. HIGHLIGHT PROJECT Section */}
      <div className="mt-4">
        <div className="border-b border-gray-900 pb-0.5 mb-2">
          <h2 className="text-xs font-black text-gray-900 uppercase tracking-wider">
            {t("cv_h_projects", "Dự án nổi bật")}
          </h2>
        </div>

        <div className="space-y-3">
          {cv.projects?.map((proj, idx) => (
            <div key={proj.id || idx}>
              <div className="flex justify-between items-center text-xs">
                <span className="font-extrabold text-gray-900">{proj.name}</span>
                <span className="font-extrabold text-gray-900">{proj.duration}</span>
              </div>
              {proj.link && (
                <a 
                  href={safeUrl(proj.link)} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="underline text-gray-800 text-[10.5px] block mt-0.5 hover:text-emerald-700"
                >
                  {t("cv_view_project", "Xem dự án")}
                </a>
              )}
              <p className="text-[10.5px] text-gray-700 mt-1 leading-relaxed text-justify">
                {proj.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
