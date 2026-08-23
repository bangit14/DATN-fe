import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import PropTypes from 'prop-types';

export default function JobCard({ job }) {
  const { t } = useTranslation();
  const [saved, setSaved] = useState(false);

  const formatDate = (dateString) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString("vi-VN");
  };

  const skills = job.matchedSkills || job.skills || (job.requiredSkills ? job.requiredSkills.split(",") : []);

  return (
    <div className="group relative bg-white border border-gray-200 rounded-xl p-5 hover:border-emerald-500 hover:shadow-lg transition-all duration-200 flex flex-col justify-between h-full">
      
      {/* Top Section: Logo, Info & Save */}
      <div>
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center p-1.5 flex-shrink-0 group-hover:border-emerald-200 transition-colors">
              {job.companyLogo ? (
                <img 
                  src={job.companyLogo} 
                  alt={job.companyName}
                  className="w-full h-full object-contain rounded-lg"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    const iconSibling = e.target.parentNode.querySelector('i');
                    if (iconSibling) iconSibling.style.display = 'block';
                  }}
                />
              ) : null}
              <i className="fas fa-building text-gray-400 text-lg" style={{ display: job.companyLogo ? 'none' : 'block' }}></i>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider line-clamp-1" title={job.companyName}>
                {job.companyName || t('unknown_company', 'Doanh nghiệp IT')}
              </p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-xs text-gray-400 flex items-center gap-1">
                  <i className="fas fa-map-marker-alt text-[10px]"></i>
                  {job.location || job.city || t('location_not_specified', 'Hà Nội')}
                </span>
                {job.workMode && (
                  <>
                    <span className="text-gray-300">•</span>
                    <span className="text-xs font-medium text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                      {job.workMode}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <button 
            type="button"
            onClick={(e) => {
              e.preventDefault();
              setSaved(!saved);
            }}
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
              saved ? "text-red-500 bg-red-50" : "text-gray-400 hover:text-red-500 hover:bg-gray-50"
            }`}
            title="Lưu tin"
          >
            <i className={`${saved ? "fas" : "far"} fa-heart text-sm`}></i>
          </button>
        </div>

        {/* Job Title */}
        <Link to={`/student/jobs/${job.id}`} className="block mb-2">
          <h3 className="text-base font-bold text-gray-900 group-hover:text-emerald-600 transition-colors line-clamp-2 leading-snug">
            {job.title}
          </h3>
        </Link>

        {/* Salary or Stiped */}
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-100 flex items-center gap-1">
            <i className="fas fa-dollar-sign text-[10px]"></i>
            {job.salary || job.stipend || "Thỏa thuận"}
          </span>
          {job.matchScore !== undefined && (
            <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-100 flex items-center gap-1">
              <i className="fas fa-bolt text-[10px]"></i>
              Khớp {Math.round(job.matchScore * 100)}%
            </span>
          )}
        </div>

        {/* Tech Skill Tags */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {skills.slice(0, 3).map((skill, index) => (
            <span key={index} className="text-xs font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 px-2 py-0.5 rounded-md transition-colors">
              {typeof skill === 'object' ? skill.name : skill}
            </span>
          ))}
          {skills.length > 3 && (
            <span className="text-xs font-medium text-gray-400 self-center px-1">
              +{skills.length - 3}
            </span>
          )}
        </div>
      </div>

      {/* Footer Meta */}
      <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400">
        <span className="flex items-center gap-1">
          <i className="far fa-clock"></i>
          {formatDate(job.createdAt || new Date())}
        </span>
        <Link 
          to={`/student/jobs/${job.id}`}
          className="text-emerald-600 font-semibold hover:text-emerald-700 flex items-center gap-1 group/btn"
        >
          {t('view_detail', 'Chi tiết')}
          <i className="fas fa-arrow-right text-[10px] group-hover/btn:translate-x-0.5 transition-transform"></i>
        </Link>
      </div>

    </div>
  );
}

JobCard.propTypes = {
  job: PropTypes.object.isRequired,
};