import React from "react";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";

export default function EmptyState({
  icon = "fas fa-folder-open",
  title,
  description,
  actionText,
  actionLink,
  onAction,
}) {
  const { t } = useTranslation();
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center flex flex-col items-center justify-center max-w-md mx-auto my-8 shadow-sm">
      <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-2xl mb-4 border border-emerald-100">
        <i className={icon}></i>
      </div>
      <h3 className="text-base font-bold text-gray-900 mb-1">{title ?? t("empty_title", "Chưa có dữ liệu")}</h3>
      <p className="text-xs text-gray-500 max-w-xs mb-6 leading-relaxed">{description ?? t("empty_desc", "Hiện tại không có mục nào trong danh sách này.")}</p>
      
      {actionText && actionLink && (
        <Link
          to={actionLink}
          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-5 py-2.5 rounded-xl shadow-sm hover:shadow transition-all flex items-center gap-2"
        >
          <span>{actionText}</span>
          <i className="fas fa-arrow-right text-[10px]"></i>
        </Link>
      )}

      {actionText && onAction && !actionLink && (
        <button
          type="button"
          onClick={onAction}
          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-5 py-2.5 rounded-xl shadow-sm hover:shadow transition-all flex items-center gap-2"
        >
          <span>{actionText}</span>
          <i className="fas fa-arrow-right text-[10px]"></i>
        </button>
      )}
    </div>
  );
}

EmptyState.propTypes = {
  icon: PropTypes.string,
  title: PropTypes.string,
  description: PropTypes.string,
  actionText: PropTypes.string,
  actionLink: PropTypes.string,
  onAction: PropTypes.func,
};
