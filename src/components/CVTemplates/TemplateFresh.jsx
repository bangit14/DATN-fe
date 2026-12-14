import { useTranslation } from "react-i18next";
import React from "react";
import { SAMPLE_CV_DATA } from "./cvSampleData";

export default function TemplateFresh({ data = SAMPLE_CV_DATA, themeColor = "#059669", lang }) {
  const { t: siteT, i18n } = useTranslation();
  const t = lang ? i18n.getFixedT(lang) : siteT;
  const cv = { ...SAMPLE_CV_DATA, ...data };

  return (
    <div 
      className="bg-white text-gray-900 shadow-2xl rounded-xs w-full max-w-[700px] min-h-[980px] mx-auto border border-gray-200 text-left selection:bg-emerald-100 overflow-hidden"
      style={{ fontFamily: "'Roboto', 'Noto Sans', Arial, sans-serif" }}
    >
      {/* 1. Header with Accent Bar */}
      <div className="p-8 pb-6 border-b border-gray-100 bg-slate-50/70 relative">
        <div className="absolute top-0 left-0 right-0 h-1.5" style={{ backgroundColor: themeColor }}></div>
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight leading-tight">
              {cv.fullName || t("template_fresh_001", "Nguyễn Duy Đăng Bảng")}
            </h1>
            <p className="text-xs sm:text-sm font-extrabold tracking-wider uppercase mt-1" style={{ color: themeColor }}>
              {cv.title || "FRESHER JAVA"}
            </p>
          </div>

          <div className="text-[10.5px] text-gray-600 space-y-1 sm:text-right">
            {cv.phone && <div><i className="fas fa-phone-alt text-emerald-600 mr-1.5 text-[10px]"></i>{cv.phone}</div>}
            {cv.email && <div><i className="fas fa-envelope text-emerald-600 mr-1.5 text-[10px]"></i>{cv.email}</div>}
            {cv.dob && <div><i className="fas fa-calendar-alt text-emerald-600 mr-1.5 text-[10px]"></i>{cv.dob}</div>}
            {cv.address && <div><i className="fas fa-map-marker-alt text-emerald-600 mr-1.5 text-[10px]"></i>{cv.address}</div>}
          </div>
        </div>
      </div>

      {/* 2. Body Sections */}
      <div className="p-8 space-y-6">
        
        {/* About me */}
        <div>
          <h2 className="text-xs font-black uppercase tracking-wider mb-2 flex items-center gap-2" style={{ color: themeColor }}>
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: themeColor }}></span>
            {t("template_fresh_002", "Mục tiêu nghề nghiệp & Giới thiệu")}
          </h2>
          <p className="text-[10.5px] text-gray-700 leading-relaxed text-justify pl-4 border-l-2 border-emerald-100">
            {cv.summary}
          </p>
        </div>

        {/* Skills */}
        <div>
          <h2 className="text-xs font-black uppercase tracking-wider mb-2 flex items-center gap-2" style={{ color: themeColor }}>
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: themeColor }}></span>
            {t("template_fresh_003", "Kỹ năng chuyên môn")}
          </h2>
          <div className="pl-4 border-l-2 border-emerald-100 flex flex-wrap gap-1.5">
            {Array.isArray(cv.skills) && typeof cv.skills[0] === "object" ? (
              cv.skills[0]?.items?.map((item, idx) => (
                <span key={idx} className="bg-emerald-50 text-emerald-900 font-bold text-[10px] px-2.5 py-1 rounded-md border border-emerald-200">
                  {item}
                </span>
              ))
            ) : (
              (cv.skills || []).map((item, idx) => (
                <span key={idx} className="bg-emerald-50 text-emerald-900 font-bold text-[10px] px-2.5 py-1 rounded-md border border-emerald-200">
                  {typeof item === "string" ? item : item.name}
                </span>
              ))
            )}
          </div>
        </div>

        {cv.languages?.some((l) => l?.name) && (
          <div>
            <h2 className="text-xs font-black uppercase tracking-wider mb-2 flex items-center gap-2" style={{ color: themeColor }}>
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: themeColor }}></span>
              {t("cv_h_languages", "Ngoại ngữ")}
            </h2>
            <ul className="pl-4 border-l-2 border-emerald-100 space-y-1 text-[11px] text-gray-700">
              {cv.languages.filter((l) => l?.name).map((lang, idx) => (
                <li key={idx}><b className="text-gray-900">{lang.name}</b>{lang.level ? ` (${lang.level})` : ""}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Experience */}
        <div>
          <h2 className="text-xs font-black uppercase tracking-wider mb-3 flex items-center gap-2" style={{ color: themeColor }}>
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: themeColor }}></span>
            {t("template_fresh_004", "Kinh nghiệm làm việc")}
          </h2>
          <div className="pl-4 border-l-2 border-emerald-100 space-y-4">
            {cv.experiences?.map((exp, idx) => (
              <div key={exp.id || idx} className="space-y-1">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-black text-gray-900">{exp.role} • {exp.company}</span>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">{exp.duration}</span>
                </div>
                <p className="text-[10.5px] text-gray-700 leading-relaxed text-justify">
                  {exp.desc}
                </p>
                {exp.technologies && (
                  <p className="text-[10px] text-gray-800 font-medium">
                    {exp.technologies}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Projects */}
        <div>
          <h2 className="text-xs font-black uppercase tracking-wider mb-3 flex items-center gap-2" style={{ color: themeColor }}>
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: themeColor }}></span>
            {t("template_fresh_005", "Dự án nổi bật")}
          </h2>
          <div className="pl-4 border-l-2 border-emerald-100 space-y-3">
            {cv.projects?.map((proj, idx) => (
              <div key={proj.id || idx} className="space-y-1">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-black text-gray-900">{proj.name}</span>
                  <span className="text-[10px] font-semibold text-gray-500">{proj.duration}</span>
                </div>
                <p className="text-[10.5px] text-gray-700 leading-relaxed text-justify">
                  {proj.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Education */}
        <div>
          <h2 className="text-xs font-black uppercase tracking-wider mb-2 flex items-center gap-2" style={{ color: themeColor }}>
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: themeColor }}></span>
            {t("template_fresh_006", "Học vấn & Đào tạo")}
          </h2>
          <div className="pl-4 border-l-2 border-emerald-100 space-y-2">
            {cv.educations?.map((edu, idx) => (
              <div key={edu.id || idx} className="flex justify-between items-center text-xs">
                <div>
                  <p className="font-extrabold text-gray-900">{edu.school}</p>
                  <p className="text-[10.5px] text-gray-600">{edu.major}</p>
                </div>
                <span className="text-[10px] font-semibold text-gray-500">{edu.duration}</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
