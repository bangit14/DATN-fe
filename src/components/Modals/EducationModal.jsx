import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";
import MonthYearPicker from "components/common/MonthYearPicker";
import SearchableSelectInput from "components/common/SearchableSelectInput";
import { VIETNAM_SCHOOLS, COMMON_MAJORS } from "../../data/educationOptions";

const INITIAL_STATE = {
  school: "",
  major: "",
  degree: "",
  gpa: "",
  description: "",
  startDate: "",
  endDate: "",
};

export default function EducationModal({ isOpen, onClose, onSubmit, initialData }) {
  const { t } = useTranslation();
  const [formData, setFormData] = useState(INITIAL_STATE);
  const [isCurrentlyStudying, setIsCurrentlyStudying] = useState(false);
  const [errors, setErrors] = useState({});

  const maxYear = new Date().getFullYear() + 6;

  useEffect(() => {
    if (isOpen) {
      setErrors({});
      if (initialData) {
        setFormData({
          school: initialData.school || "",
          major: initialData.major || "",
          degree: initialData.degree || "",
          gpa: initialData.gpa ?? "",
          description: initialData.description || "",
          startDate: initialData.startDate || "",
          endDate: initialData.endDate || "",
        });
        setIsCurrentlyStudying(!initialData.endDate);
      } else {
        setFormData(INITIAL_STATE);
        setIsCurrentlyStudying(false);
      }
    }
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
    setIsCurrentlyStudying(checked);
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
    if (!isCurrentlyStudying && formData.endDate && formData.startDate && formData.endDate < formData.startDate) {
      nextErrors.endDate = t("end_after_start", "Thời gian kết thúc phải sau thời gian bắt đầu");
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSubmit({
      ...formData,
      school: formData.school.trim(),
      major: formData.major.trim(),
      gpa: formData.gpa !== "" && formData.gpa !== null ? parseFloat(formData.gpa) : null,
      endDate: isCurrentlyStudying ? null : formData.endDate || null,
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
              <i className="fas fa-graduation-cap" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-gray-900">
                {initialData ? t("edit_education", "Chỉnh sửa học vấn") : t("add_education", "Thêm học vấn")}
              </h3>
              <p className="text-xs text-gray-500">
                {t("education_modal_001", "Thông tin trường học, chuyên ngành và thành tích học tập")}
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
            {/* School */}
            <SearchableSelectInput
              label={t("school", "Trường học")}
              name="school"
              value={formData.school}
              onChange={(val) => setFormData((prev) => ({ ...prev, school: val }))}
              options={VIETNAM_SCHOOLS}
              required
              icon="fas fa-university"
              placeholder={t("education_modal_002", "Tìm hoặc chọn trường (VD: PTIT, Bách khoa, UET...)")}
            />

            {/* Major */}
            <SearchableSelectInput
              label={t("major", "Chuyên ngành")}
              name="major"
              value={formData.major}
              onChange={(val) => setFormData((prev) => ({ ...prev, major: val }))}
              options={COMMON_MAJORS}
              required
              icon="fas fa-book-open"
              placeholder={t("education_modal_003", "Tìm hoặc chọn chuyên ngành (VD: CNTT, KTPM, AI...)")}
            />

            {/* Degree & GPA */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-gray-700">
                  {t("degree", "Bằng cấp")} <span className="text-red-500">*</span>
                </label>
                <select
                  name="degree"
                  value={formData.degree}
                  onChange={handleChange}
                  required
                  className={inputClass}
                >
                  <option value="">{t("education_modal_004", "Chọn trình độ")}</option>
                  <option value="HIGH_SCHOOL">{t("degree_high_school", "Trung học phổ thông")}</option>
                  <option value="COLLEGE">{t("degree_college", "Cao đẳng")}</option>
                  <option value="BACHELOR">{t("degree_bachelor", "Đại học / Cử nhân")}</option>
                  <option value="MASTER">{t("degree_master", "Thạc sĩ")}</option>
                  <option value="PHD">{t("degree_phd", "Tiến sĩ")}</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-gray-700">
                  {t("gpa", "Điểm trung bình (GPA)")}
                </label>
                <input
                  type="number"
                  name="gpa"
                  step="0.01"
                  min="0"
                  max="10"
                  value={formData.gpa}
                  onChange={handleChange}
                  placeholder={t("education_modal_005", "Ví dụ: 3.5 / 4.0")}
                  className={inputClass}
                />
              </div>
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
                disabled={isCurrentlyStudying}
                maxYear={maxYear}
                error={errors.endDate}
              />
            </div>

            {/* Currently Studying Pill */}
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-emerald-100 bg-emerald-50/60 px-3.5 py-2.5 transition-colors hover:bg-emerald-50">
              <div className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={isCurrentlyStudying}
                  onChange={handleCheckboxChange}
                  className="h-4 w-4 rounded border-emerald-300 text-emerald-600 focus:ring-emerald-500"
                />
                <span className="select-none text-xs font-bold text-emerald-800">
                  {t("currently_studying", "Đang học tại đây")}
                </span>
              </div>
              <span className="text-xs text-emerald-600">
                {isCurrentlyStudying ? t("education_modal_006", "Hiện tại") : t("education_modal_007", "Đã tốt nghiệp")}
              </span>
            </label>

            {/* Description */}
            <div>
              <label className="mb-1.5 block text-xs font-bold text-gray-700">
                {t("description", "Mô tả & hoạt động")}
              </label>
              <textarea
                name="description"
                rows={3}
                value={formData.description}
                onChange={handleChange}
                placeholder={t("education_modal_008", "Mô tả thành tích học tập, học bổng, đồ án hoặc hoạt động câu lạc bộ...")}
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

EducationModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
  initialData: PropTypes.object,
};
