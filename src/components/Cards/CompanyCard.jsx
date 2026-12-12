import React, { useState } from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

export default function CompanyCard({ company }) {
  const { t } = useTranslation();
  const [imgError, setImgError] = useState(false);

  const defaultAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(company.name || "VH")}&background=e3eae2&color=4a644a&size=100&bold=true`;

  return (
    <div className="group relative bg-white border border-gray-200 rounded-xl p-5 hover:border-emerald-500 hover:shadow-lg transition-all duration-200 flex flex-col justify-between h-full">
      <div>
        {/* Top Header: Logo + Info */}
        <div className="flex items-start gap-3.5 mb-3.5">
          <div className="w-14 h-14 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center p-2 flex-shrink-0 group-hover:border-emerald-200 transition-colors shadow-sm">
            <img 
              src={(!company.logoUrl || imgError) ? defaultAvatar : company.logoUrl} 
              alt={company.name} 
              className="w-full h-full object-contain rounded-lg"
              onError={() => setImgError(true)}
            />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="text-base font-bold text-gray-900 group-hover:text-emerald-600 transition-colors line-clamp-1" title={company.name}>
              {company.name}
            </h4>
            <p className="text-xs text-gray-500 flex items-center gap-1 mt-1 truncate">
              <i className="fas fa-map-marker-alt text-gray-400 text-[11px]"></i>
              {company.address || company.city || t("company_card_001", "Hà Nội / TP.HCM")}
            </p>
          </div>
        </div>

        {/* Badges: Industry & Size */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          <span className="text-xs font-semibold px-2.5 py-1 bg-gray-100 text-gray-600 rounded-md">
            {company.industry || t("company_card_002", "Đa ngành")}
          </span>
          <span className="text-xs font-medium px-2.5 py-1 bg-blue-50 text-blue-700 rounded-md">
            <i className="fas fa-users text-[10px] mr-1"></i>
            {company.companySize || t("company_card_003", "50-100 nhân viên")}
          </span>
        </div>

        {/* Description */}
        <p className="text-xs text-gray-500 leading-relaxed line-clamp-2 mb-4">
          {company.description || t("company_card_004", "Doanh nghiệp đang tuyển dụng trên ViecHub.")}
        </p>
      </div>

      {/* Footer / Action */}
      <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-1 rounded">
          <i className="fas fa-briefcase text-[10px] mr-1"></i>
          {company.jobCount || 3} {t("company_card_005", "việc làm đang mở")}
        </span>
        <Link 
          to={`/jobs?company=${encodeURIComponent(company.name || '')}`}
          className="text-xs font-semibold text-gray-700 hover:text-emerald-600 transition-colors flex items-center gap-1"
        >
          {t("company_card_006", "Xem việc làm")} <i className="fas fa-chevron-right text-[9px]"></i>
        </Link>
      </div>
    </div>
  );
}

CompanyCard.propTypes = {
  company: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    name: PropTypes.string.isRequired,
    logoUrl: PropTypes.string,
    address: PropTypes.string,
    city: PropTypes.string,
    industry: PropTypes.string,
    companySize: PropTypes.string,
    description: PropTypes.string,
    websiteUrl: PropTypes.string,
    jobCount: PropTypes.number,
  }).isRequired,
};