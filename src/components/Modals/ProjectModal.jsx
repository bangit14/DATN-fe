import { useTranslation } from "react-i18next";
import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import MonthYearPicker from "components/common/MonthYearPicker";

const EMPTY_PROJECT = {
  projectName: "",
  role: "",
  projectUrl: "",
  description: "",
  startDate: "",
  endDate: "",
};

export default function ProjectModal({ isOpen, onClose, onSubmit, initialData }) {
  const { t } = useTranslation();
  const [formData, setFormData] = useState(EMPTY_PROJECT);
  const [isOngoing, setIsOngoing] = useState(false);
  const [dateError, setDateError] = useState("");

  const maxYear = new Date().getFullYear() + 1;

  useEffect(() => {
    if (isOpen) {
      setDateError("");
      if (initialData) {
        const start = initialData.startDate || "";
        const end = initialData.endDate || "";
        setFormData({
          projectName: initialData.projectName || initialData.name || "",
          role: initialData.role || "",
          projectUrl: initialData.projectUrl || initialData.link || "",
          description: initialData.description || initialData.desc || "",
          startDate: start,
          endDate: end,
        });
        setIsOngoing(Boolean(start && !end));
      } else {
        setFormData(EMPTY_PROJECT);
        setIsOngoing(false);
      }
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const updateField = (field, value) => {
    setFormData((current) => ({ ...current, [field]: value }));
    if (field === "startDate" || field === "endDate") {
      setDateError("");
    }
  };

  const handleOngoingChange = (e) => {
    const checked = e.target.checked;
    setIsOngoing(checked);
    if (checked) {
      setFormData((current) => ({ ...current, endDate: "" }));
      setDateError("");
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!isOngoing && formData.startDate && formData.endDate && formData.endDate < formData.startDate) {
      setDateError(t("project_modal_001", "Thời gian kết thúc phải sau thời gian bắt đầu"));
      return;
    }

    onSubmit({
      ...formData,
      endDate: isOngoing ? "" : formData.endDate,
    });
  };

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-800 outline-none transition-all placeholder:text-gray-400 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100";

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="my-4 max-h-[calc(100vh-2rem)] w-full max-w-2xl overflow-y-auto rounded-2xl border border-gray-100 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50/60 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <i className="fas fa-file-code" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-gray-900">
                {initialData ? t("project_modal_002", "Chỉnh sửa dự án") : t("project_modal_003", "Thêm dự án nổi bật")}
              </h3>
              <p className="text-xs text-gray-500">
                {t("project_modal_004", "Giới thiệu sản phẩm, đồ án hoặc dự án thực tế bạn đã tham gia")}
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
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-gray-700">
                  {t("project_modal_005", "Tên dự án")} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.projectName}
                  onChange={(event) => updateField("projectName", event.target.value)}
                  placeholder={t("project_modal_006", "Ví dụ: IT Job PTIT Portal")}
                  className={`${inputClass} font-semibold`}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-gray-700">
                  {t("project_modal_007", "Vai trò của bạn")} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.role}
                  onChange={(event) => updateField("role", event.target.value)}
                  placeholder={t("project_modal_008", "Ví dụ: Fullstack Developer")}
                  className={`${inputClass} font-semibold`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <MonthYearPicker
                label={t("project_modal_009", "Thời gian bắt đầu")}
                value={formData.startDate}
                onChange={(val) => updateField("startDate", val)}
                maxYear={maxYear}
              />
              <MonthYearPicker
                label={t("project_modal_010", "Thời gian kết thúc")}
                value={formData.endDate}
                onChange={(val) => updateField("endDate", val)}
                disabled={isOngoing}
                maxYear={maxYear}
                error={dateError}
              />
            </div>

            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-emerald-100 bg-emerald-50/60 px-3.5 py-2.5 transition-colors hover:bg-emerald-50">
              <div className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={isOngoing}
                  onChange={handleOngoingChange}
                  className="h-4 w-4 rounded border-emerald-300 text-emerald-600 focus:ring-emerald-500"
                />
                <span className="select-none text-xs font-bold text-emerald-800">
                  {t("project_modal_011", "Dự án đang thực hiện")}
                </span>
              </div>
              <span className="text-xs text-emerald-600">
                {isOngoing ? t("project_modal_012", "Đang phát triển") : t("project_modal_013", "Đã hoàn thành")}
              </span>
            </label>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-gray-700">{t("project_modal_014", "Link dự án / GitHub")}</label>
              <input
                type="url"
                value={formData.projectUrl}
                onChange={(event) => updateField("projectUrl", event.target.value)}
                placeholder="https://github.com/ten-cua-ban/du-an"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-gray-700">
                {t("project_desc_label", "Mô tả chi tiết & công nghệ sử dụng")} <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={4}
                required
                value={formData.description}
                onChange={(event) => updateField("description", event.target.value)}
                placeholder={t("project_modal_015", "Mô tả các tính năng chính, kiến trúc hệ thống, vai trò của bạn và công nghệ đã dùng...")}
                className={`${inputClass} resize-y`}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-gray-100 bg-gray-50/60 px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-gray-100 px-4 py-2.5 text-xs font-bold text-gray-700 transition-colors hover:bg-gray-200"
            >
              {t("project_modal_016", "Hủy")}
            </button>
            <button
              type="submit"
              className="rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-extrabold text-white shadow transition-all hover:bg-emerald-700"
            >
              {t("project_modal_017", "Lưu dự án")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

ProjectModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
  initialData: PropTypes.object,
};
