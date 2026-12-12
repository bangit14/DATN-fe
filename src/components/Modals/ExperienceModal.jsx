import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";
import profileService from "services/profileService";
import MonthYearPicker from "components/common/MonthYearPicker";
import SearchableSelectInput from "components/common/SearchableSelectInput";

const INITIAL_STATE = {
  companyName: "",
  position: "",
  description: "",
  achievement: "",
  startDate: "",
  endDate: "",
};

export default function ExperienceModal({ isOpen, onClose, onSubmit, initialData }) {
  const { t } = useTranslation();
  const [formData, setFormData] = useState(INITIAL_STATE);
  const [isCurrentlyWorking, setIsCurrentlyWorking] = useState(false);
  const [errors, setErrors] = useState({});
  const [companyOptions, setCompanyOptions] = useState([]);
  const [loadingCompanies, setLoadingCompanies] = useState(false);

  const maxYear = new Date().getFullYear();

  useEffect(() => {
    if (!isOpen) return;

    setErrors({});
    if (initialData) {
      setFormData({
        companyName: initialData.companyName || "",
        position: initialData.position || "",
        description: initialData.description || "",
        achievement: initialData.achievement || "",
        startDate: initialData.startDate || "",
        endDate: initialData.endDate || "",
      });
      setIsCurrentlyWorking(!initialData.endDate);
    } else {
      setFormData(INITIAL_STATE);
      setIsCurrentlyWorking(false);
    }

    let active = true;
    const loadCompanies = async () => {
      setLoadingCompanies(true);
      try {
        const data = await profileService.getAllCompanies();
        const list = Array.isArray(data) ? data : data?.content || data?.data || [];
        const seen = new Set();
        const mapped = [];
        list.forEach((company) => {
          const name = company?.name?.trim();
          if (!name) return;
          const key = name.toLowerCase();
          if (seen.has(key)) return;
          seen.add(key);
          mapped.push({
            label: name,
            keywords: [company.industry, company.address, company.city].filter(Boolean),
          });
        });
        if (active) setCompanyOptions(mapped);
      } catch {
        if (active) setCompanyOptions([]);
      } finally {
        if (active) setLoadingCompanies(false);
      }
    };

    loadCompanies();
    return () => {
      active = false;
    };
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleStartDateChange = (val) => {
    setFormData((prev) => ({ ...prev, startDate: val }));
    setErrors((prev) => ({ ...prev, startDate: "", endDate: "" }));
  };

  const handleEndDateChange = (val) => {
    setFormData((prev) => ({ ...prev, endDate: val }));
    setErrors((prev) => ({ ...prev, endDate: "" }));
  };

  const handleCheckboxChange = (e) => {
    const checked = e.target.checked;
    setIsCurrentlyWorking(checked);
    if (checked) {
      setFormData((prev) => ({ ...prev, endDate: "" }));
      setErrors((prev) => ({ ...prev, endDate: "" }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!formData.startDate) {
      nextErrors.startDate = t("start_date_required", "Vui lòng chọn tháng và năm bắt đầu");
    }
    if (!isCurrentlyWorking && formData.endDate && formData.startDate && formData.endDate < formData.startDate) {
      nextErrors.endDate = t("end_after_start", "Thời gian kết thúc phải sau thời gian bắt đầu");
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSubmit({
      ...formData,
      companyName: formData.companyName.trim(),
      position: formData.position.trim(),
      current: isCurrentlyWorking,
      endDate: isCurrentlyWorking ? null : formData.endDate || null,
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
        className="my-4 max-h-[calc(100vh-2rem)] w-full max-w-xl overflow-y-auto rounded-2xl border border-gray-100 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50/60 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <i className="fas fa-briefcase" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-gray-900">
                {initialData ? t("edit_experience", "Chỉnh sửa kinh nghiệm") : t("add_experience", "Thêm kinh nghiệm làm việc")}
              </h3>
              <p className="text-xs text-gray-500">
                {t("experience_modal_001", "Chia sẻ kinh nghiệm làm việc và thành tựu nổi bật của bạn")}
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
            {/* Company Name (full width, searchable from BE API) */}
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label className="block text-xs font-bold text-gray-700">
                  {t("company_name", "Tên công ty")} <span className="text-red-500">*</span>
                </label>
                {loadingCompanies && (
                  <span className="flex items-center gap-1 text-xs text-emerald-600">
                    <i className="fas fa-circle-notch fa-spin" /> {t("experience_modal_002", "Đang tải danh sách công ty...")}
                  </span>
                )}
              </div>
              <SearchableSelectInput
                name="companyName"
                value={formData.companyName}
                onChange={(val) => setFormData((prev) => ({ ...prev, companyName: val }))}
                options={companyOptions}
                required
                icon="fas fa-building"
                placeholder={
                  loadingCompanies
                    ? t("experience_modal_002", "Đang tải danh sách công ty...")
                    : t("experience_modal_003", "Tìm hoặc chọn công ty (hoặc nhập tên mới)...")
                }
                emptyHint={t("experience_modal_004", "Không có công ty khớp trong hệ thống — bạn có thể dùng tên vừa nhập")}
              />
            </div>

            {/* Position (stacked on its own row below Company Name) */}
            <div>
              <label className="mb-1.5 block text-xs font-bold text-gray-700">
                {t("position", "Chức danh / Vị trí")} <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="position"
                value={formData.position}
                onChange={handleChange}
                required
                placeholder={t("experience_modal_005", "Ví dụ: Software Engineer / Backend Developer")}
                className={inputClass}
              />
            </div>

            {/* Date Range */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <MonthYearPicker
                label={t("start_date", "Thời gian bắt đầu")}
                value={formData.startDate}
                onChange={handleStartDateChange}
                required
                maxYear={maxYear}
                error={errors.startDate}
              />
              <MonthYearPicker
                label={t("end_date", "Thời gian kết thúc")}
                value={formData.endDate}
                onChange={handleEndDateChange}
                disabled={isCurrentlyWorking}
                maxYear={maxYear}
                error={errors.endDate}
              />
            </div>

            {/* Currently Working Pill */}
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-emerald-100 bg-emerald-50/60 px-3.5 py-2.5 transition-colors hover:bg-emerald-50">
              <div className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={isCurrentlyWorking}
                  onChange={handleCheckboxChange}
                  className="h-4 w-4 rounded border-emerald-300 text-emerald-600 focus:ring-emerald-500"
                />
                <span className="select-none text-xs font-bold text-emerald-800">
                  {t("currently_working", "Đang làm việc tại đây")}
                </span>
              </div>
              <span className="text-xs text-emerald-600">
                {isCurrentlyWorking ? t("experience_modal_006", "Hiện tại") : t("experience_modal_007", "Đã kết thúc")}
              </span>
            </label>

            {/* Description */}
            <div>
              <label className="mb-1.5 block text-xs font-bold text-gray-700">
                {t("description", "Mô tả công việc")}
              </label>
              <textarea
                name="description"
                rows={3}
                value={formData.description}
                onChange={handleChange}
                placeholder={t("experience_modal_008", "Mô tả trách nhiệm, công việc chính và công nghệ đã sử dụng...")}
                className={`${inputClass} resize-y`}
              />
            </div>

            {/* Achievement */}
            <div>
              <label className="mb-1.5 block text-xs font-bold text-gray-700">
                {t("achievement", "Thành tựu nổi bật")}
              </label>
              <textarea
                name="achievement"
                rows={2}
                value={formData.achievement}
                onChange={handleChange}
                placeholder={t("experience_modal_009", "Ví dụ: Tối ưu hiệu năng truy vấn API giảm 40% độ trễ, hoàn thành dự án vượt tiến độ...")}
                className={`${inputClass} resize-y`}
              />
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-2.5 border-t border-gray-100 bg-gray-50/60 px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-gray-100 px-4 py-2.5 text-xs font-bold text-gray-700 transition-colors hover:bg-gray-200"
            >
              {t("cancel", "Hủy")}
            </button>
            <button
              type="submit"
              className="rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-extrabold text-white shadow transition-all hover:bg-emerald-700"
            >
              {initialData ? t("save", "Lưu thay đổi") : t("create", "Tạo mới")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

ExperienceModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
  initialData: PropTypes.object,
};
