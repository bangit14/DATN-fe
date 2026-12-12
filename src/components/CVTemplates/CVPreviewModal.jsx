import { useTranslation } from "react-i18next";
import React from "react";
import TemplateModernBanner from "./TemplateModernBanner";
import TemplateCleanATS from "./TemplateCleanATS";
import { SAMPLE_CV_DATA } from "./cvSampleData";

export default function CVPreviewModal({ templateId, isOpen, onClose, onSelectTemplate, customData = null }) {
  const { t } = useTranslation();
  if (!isOpen) return null;

  const data = customData || SAMPLE_CV_DATA;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 animate-fadeIn">
      <div className="relative bg-slate-100 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden border border-gray-200">
        
        {/* Modal Top Bar */}
        <div className="px-6 py-4 bg-white border-b border-gray-200 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center text-sm font-bold">
              <i className="fas fa-file-alt"></i>
            </span>
            <div>
              <h3 className="text-base font-extrabold text-gray-900">
                {templateId === "tech-banner" || templateId === "modern-tech"
                  ? t("cvpreview_modal_001", "Mẫu 1: Modern (Banner & Badges)")
                  : t("cvpreview_modal_002", "Mẫu 2: Minimal Clean ATS (Centered Header & ATS Clean)")}
              </h3>
              <p className="text-xs text-gray-400">{t("cvpreview_modal_003", "Xem trước bản hiển thị chuẩn PDF khi in/tải")}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {onSelectTemplate && (
              <button
                type="button"
                onClick={() => {
                  onSelectTemplate(templateId);
                  onClose();
                }}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2 rounded-xl shadow transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <i className="fas fa-pen-nib text-xs"></i>
                <span>{t("cvpreview_modal_004", "Sử dụng mẫu này")}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700 text-xl font-bold flex items-center justify-center transition-colors cursor-pointer"
            >
              &times;
            </button>
          </div>
        </div>

        {/* Modal Body - Scrollable CV Presentation */}
        <div className="p-4 sm:p-8 overflow-y-auto flex-1 flex justify-center bg-slate-200/70">
          <div className="transform origin-top scale-[0.9] sm:scale-100 transition-transform">
            {templateId === "tech-banner" || templateId === "modern-tech" ? (
              <TemplateModernBanner data={data} />
            ) : (
              <TemplateCleanATS data={data} />
            )}
          </div>
        </div>

        {/* Modal Bottom Bar */}
        <div className="px-6 py-3 bg-white border-t border-gray-200 flex items-center justify-between text-xs text-gray-500 flex-shrink-0">
          <span>{t("cvpreview_modal_005", "Chuẩn in ấn A4 (595 x 842 pt) • Tương thích mọi hệ thống ATS")}</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-lg transition-colors cursor-pointer"
          >
            {t("cvpreview_modal_006", "Đóng")}
          </button>
        </div>

      </div>
    </div>
  );
}
