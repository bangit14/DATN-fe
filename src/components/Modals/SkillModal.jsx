import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";
import skillService from "services/skillService";

const YEAR_PRESETS = [
  { value: "0", label: "< 1 năm" },
  { value: "1", label: "1 năm" },
  { value: "2", label: "2 năm" },
  { value: "3", label: "3 năm" },
  { value: "5", label: "5 năm" },
  { value: "7", label: "7+ năm" },
];

function deriveLevelFromYears(years) {
  if (years <= 1) return "BEGINNER";
  if (years <= 3) return "INTERMEDIATE";
  if (years <= 5) return "ADVANCED";
  return "EXPERT";
}

const LEVEL_LABELS = {
  BEGINNER: "Cơ bản",
  INTERMEDIATE: "Trung bình",
  ADVANCED: "Khá / Giỏi",
  EXPERT: "Chuyên gia",
};

export default function SkillModal({ isOpen, onClose, onSubmit }) {
  const { t } = useTranslation();

  const [categories, setCategories] = useState([]);
  const [skillsList, setSkillsList] = useState([]);

  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [selectedSkillId, setSelectedSkillId] = useState("");
  const [yearsOfExperience, setYearsOfExperience] = useState("");

  const [loadingCat, setLoadingCat] = useState(false);
  const [loadingSkill, setLoadingSkill] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadCategories();
      setSelectedCategoryId("");
      setSelectedSkillId("");
      setYearsOfExperience("");
      setSkillsList([]);
    }
  }, [isOpen]);

  useEffect(() => {
    if (selectedCategoryId) {
      loadSkills(selectedCategoryId);
    } else {
      setSkillsList([]);
      setSelectedSkillId("");
    }
  }, [selectedCategoryId]);

  const loadCategories = async () => {
    setLoadingCat(true);
    try {
      const data = await skillService.getAllCategories();
      setCategories(Array.isArray(data) ? data : []);
    } catch {
      // handled silently
    } finally {
      setLoadingCat(false);
    }
  };

  const loadSkills = async (categoryId) => {
    setLoadingSkill(true);
    try {
      const data = await skillService.getSkillsByCategory(categoryId);
      setSkillsList(Array.isArray(data) ? data : []);
      setSelectedSkillId("");
    } catch {
      // handled silently
    } finally {
      setLoadingSkill(false);
    }
  };

  const parsedYears =
    yearsOfExperience !== "" && !Number.isNaN(Number(yearsOfExperience))
      ? Number(yearsOfExperience)
      : null;
  const isValidYears = parsedYears !== null && parsedYears >= 0 && parsedYears <= 50;
  const derivedLevel = isValidYears ? deriveLevelFromYears(Math.floor(parsedYears)) : "";

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedSkillId || !isValidYears) return;

    const years = Math.max(0, Math.floor(parsedYears));
    const skillObj = skillsList.find((skill) => String(skill.id) === String(selectedSkillId));

    onSubmit({
      skillId: selectedSkillId,
      skillName: skillObj?.name,
      yearsOfExperience: years,
      level: deriveLevelFromYears(years),
    });
  };

  if (!isOpen) return null;

  const selectClass =
    "w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm font-medium text-gray-800 outline-none transition-all focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400";

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="my-4 max-h-[calc(100vh-2rem)] w-full max-w-md overflow-y-auto rounded-2xl border border-gray-100 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50/60 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <i className="fas fa-code" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-gray-900">
                {t("add_skill", "Thêm kỹ năng chuyên môn")}
              </h3>
              <p className="text-xs text-gray-500">
                {t("skill_modal_001", "Chọn danh mục, kỹ năng và số năm kinh nghiệm thực tế")}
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
            {/* 1. Category Select */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="block text-xs font-bold text-gray-700">
                  {t("category", "Danh mục kỹ năng")} <span className="text-red-500">*</span>
                </label>
                {loadingCat && (
                  <span className="flex items-center gap-1 text-xs text-emerald-600">
                    <i className="fas fa-circle-notch fa-spin" /> {t("skill_modal_002", "Đang tải...")}
                  </span>
                )}
              </div>
              <select
                value={selectedCategoryId}
                onChange={(e) => setSelectedCategoryId(e.target.value)}
                className={selectClass}
                disabled={loadingCat}
              >
                <option value="">{t("select_category_placeholder", "Chọn danh mục kỹ năng")}</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* 2. Skill Select */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="block text-xs font-bold text-gray-700">
                  {t("skill", "Kỹ năng")} <span className="text-red-500">*</span>
                </label>
                {loadingSkill && (
                  <span className="flex items-center gap-1 text-xs text-emerald-600">
                    <i className="fas fa-circle-notch fa-spin" /> {t("skill_modal_002", "Đang tải...")}
                  </span>
                )}
              </div>
              <select
                value={selectedSkillId}
                onChange={(e) => setSelectedSkillId(e.target.value)}
                className={selectClass}
                disabled={!selectedCategoryId || loadingSkill}
              >
                <option value="">
                  {selectedCategoryId
                    ? t("select_skill_placeholder", "Chọn kỹ năng")
                    : t("skill_modal_003", "Vui lòng chọn danh mục trước")}
                </option>
                {!loadingSkill &&
                  (skillsList.length > 0 ? (
                    skillsList.map((skill) => (
                      <option key={skill.id} value={skill.id}>
                        {skill.name}
                      </option>
                    ))
                  ) : (
                    selectedCategoryId && (
                      <option disabled>{t("empty_category", "Danh mục chưa có kỹ năng")}</option>
                    )
                  ))}
              </select>
            </div>

            {/* 3. Years of Experience */}
            <div>
              <label className="mb-1.5 block text-xs font-bold text-gray-700">
                {t("skill_modal_004", "Số năm kinh nghiệm")} <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <input
                  type="number"
                  min="0"
                  max="50"
                  step="1"
                  required
                  value={yearsOfExperience}
                  onChange={(e) => setYearsOfExperience(e.target.value)}
                  placeholder={t("skill_modal_005", "Nhập số năm kinh nghiệm (VD: 2)")}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-3.5 pr-14 text-sm font-medium text-gray-800 outline-none transition-all placeholder:text-gray-400 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100"
                />
                <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-xs font-bold text-gray-400">
                  {t("skill_modal_006", "năm")}
                </span>
              </div>

              {/* Quick-pick Chips */}
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {YEAR_PRESETS.map((preset) => {
                  const active = yearsOfExperience === preset.value;
                  return (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() => setYearsOfExperience(preset.value)}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-bold transition-all ${
                        active
                          ? "border-emerald-500 bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                          : "border-gray-200 bg-gray-50 text-gray-600 hover:border-gray-300 hover:bg-white"
                      }`}
                    >
                      {t(`skill_years_${preset.value}`, preset.label)}
                    </button>
                  );
                })}
              </div>

              {derivedLevel && (
                <div className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50/70 px-3 py-2 text-xs text-emerald-800">
                  <i className="fas fa-signal text-emerald-600" />
                  <span>
                    {t("skill_modal_007", "Mức độ tương ứng:")} <strong>{t(`skill_level_${derivedLevel}`, LEVEL_LABELS[derivedLevel])}</strong>
                  </span>
                </div>
              )}
            </div>
          </div>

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
              disabled={!selectedSkillId || !isValidYears}
              className={`rounded-xl px-5 py-2.5 text-xs font-extrabold text-white shadow transition-all ${
                !selectedSkillId || !isValidYears
                  ? "cursor-not-allowed bg-gray-300 shadow-none"
                  : "bg-emerald-600 hover:bg-emerald-700"
              }`}
            >
              {t("add", "Thêm kỹ năng")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

SkillModal.propTypes = {
  isOpen: PropTypes.bool,
  onClose: PropTypes.func,
  onSubmit: PropTypes.func,
};
