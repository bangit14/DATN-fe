import { useTranslation } from "react-i18next";
import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import SearchableSelectInput from "components/common/SearchableSelectInput";
import { COMMON_LANGUAGES, COMMON_LANGUAGE_LEVELS } from "../../data/educationOptions";

const EMPTY_LANGUAGE = { name: "", level: "" };

export default function LanguageModal({ isOpen, onClose, onSubmit, initialData }) {
  const { t } = useTranslation();
  const [formData, setFormData] = useState(EMPTY_LANGUAGE);

  useEffect(() => {
    if (isOpen) {
      setFormData({
        name: initialData?.name || "",
        level: initialData?.level || "",
      });
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit({
      name: formData.name.trim(),
      level: formData.level.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="my-4 w-full max-w-md rounded-2xl border border-gray-100 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between rounded-t-2xl border-b border-gray-100 bg-gray-50/60 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <i className="fas fa-globe" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-gray-900">{t("language_modal_001", "Ngoại ngữ")}</h3>
              <p className="text-xs text-gray-500">
                {t("language_modal_002", "Chọn ngoại ngữ và trình độ hoặc chứng chỉ tương ứng")}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-lg text-gray-400 transition-colors hover:bg-gray-200 hover:text-gray-700"
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4 p-6">
            <SearchableSelectInput
              label={t("language_modal_003", "Tên ngôn ngữ")}
              name="name"
              value={formData.name}
              onChange={(val) => setFormData((prev) => ({ ...prev, name: val }))}
              options={COMMON_LANGUAGES}
              required
              icon="fas fa-language"
              placeholder={t("language_modal_004", "Tìm hoặc chọn ngoại ngữ (VD: Tiếng Anh, Tiếng Nhật...)")}
            />

            <SearchableSelectInput
              label={t("language_modal_005", "Trình độ / Chứng chỉ")}
              name="level"
              value={formData.level}
              onChange={(val) => setFormData((prev) => ({ ...prev, level: val }))}
              options={COMMON_LANGUAGE_LEVELS}
              required
              icon="fas fa-award"
              placeholder={t("language_modal_006", "Chọn trình độ hoặc nhập chứng chỉ (VD: IELTS 7.0, N2...)")}
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 rounded-b-2xl border-t border-gray-100 bg-gray-50/60 px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-gray-100 px-4 py-2.5 text-xs font-bold text-gray-700 transition-colors hover:bg-gray-200"
            >
              {t("language_modal_007", "Hủy")}
            </button>
            <button
              type="submit"
              className="rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-extrabold text-white shadow transition-all hover:bg-emerald-700"
            >
              {t("language_modal_008", "Lưu ngoại ngữ")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

LanguageModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
  initialData: PropTypes.object,
};
