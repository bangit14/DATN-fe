import { useTranslation } from "react-i18next";
import React, { useEffect, useState } from "react";

const LOCATION_OPTIONS = ["Hà Nội", "Hồ Chí Minh", "Đà Nẵng", "Cần Thơ", "Remote"];
const WORK_MODE_OPTIONS = [
  { label: "On-site", value: "ONSITE" },
  { label: "Remote", value: "REMOTE" },
  { label: "Hybrid", value: "HYBRID" },
];
const LEVEL_OPTIONS = [
  { label: "Intern / Thực tập", value: "INTERN" },
  { label: "Fresher / Mới tốt nghiệp", value: "FRESHER" },
  { label: "Junior", value: "JUNIOR" },
  { label: "Middle", value: "MIDDLE" },
  { label: "Senior", value: "SENIOR" },
];
const SKILL_OPTIONS = ["Kế toán tổng hợp", "Microsoft Excel", "Digital Marketing", "Bán hàng B2B", "Tuyển dụng", "Xuất nhập khẩu", "Thiết kế đồ hoạ", "AutoCAD", "Chăm sóc khách hàng", "Tiếng Anh", "Java"];

export const createJobCondition = (field = "keyword") => ({
  id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
  field,
  operator: "contains",
  value: "",
});

const FIELD_OPTIONS = [
  { label: "Từ khóa / chức danh", value: "keyword", type: "text", placeholder: "VD: Kế toán tổng hợp" },
  { label: "Địa điểm", value: "location", type: "select", options: LOCATION_OPTIONS },
  { label: "Hình thức làm việc", value: "workMode", type: "select", options: WORK_MODE_OPTIONS },
  { label: "Cấp bậc", value: "level", type: "select", options: LEVEL_OPTIONS },
  { label: "Kỹ năng", value: "skill", type: "select", options: SKILL_OPTIONS },
  { label: "Tên công ty", value: "company", type: "text", placeholder: "VD: FPT Software" },
];

const OPERATOR_OPTIONS = [
  { label: "Chứa", value: "contains" },
  { label: "Bằng", value: "equals" },
];

function getField(field) {
  return FIELD_OPTIONS.find((option) => option.value === field) || FIELD_OPTIONS[0];
}

export default function JobAdvancedFilterModal({ isOpen, initialGroups, onClose, onApply }) {
  const { t } = useTranslation();
  const [groups, setGroups] = useState([[createJobCondition()]]);

  useEffect(() => {
    if (!isOpen) return;
    setGroups(initialGroups?.length ? initialGroups : [[createJobCondition()]]);
  }, [isOpen, initialGroups]);

  if (!isOpen) return null;

  const updateCondition = (groupIndex, conditionIndex, key, value) => {
    setGroups((current) => current.map((group, currentGroupIndex) => {
      if (currentGroupIndex !== groupIndex) return group;
      return group.map((condition, currentConditionIndex) => {
        if (currentConditionIndex !== conditionIndex) return condition;
        if (key === "field") return { ...condition, field: value, value: "", operator: "contains" };
        return { ...condition, [key]: value };
      });
    }));
  };

  const addAndCondition = (groupIndex) => {
    setGroups((current) => current.map((group, index) => (
      index === groupIndex ? [...group, createJobCondition()] : group
    )));
  };

  const removeCondition = (groupIndex, conditionIndex) => {
    setGroups((current) => current
      .map((group, index) => index === groupIndex ? group.filter((_, rowIndex) => rowIndex !== conditionIndex) : group)
      .filter((group) => group.length > 0));
  };

  const addOrGroup = () => setGroups((current) => [...current, [createJobCondition()]]);

  const clearAll = () => setGroups([[createJobCondition()]]);

  const renderValueControl = (condition, groupIndex, conditionIndex) => {
    const field = getField(condition.field);
    if (field.type === "select") {
      return (
        <select
          value={condition.value}
          onChange={(event) => updateCondition(groupIndex, conditionIndex, "value", event.target.value)}
          className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
        >
          <option value="">{t("job_advanced_filter_modal_001", "Chọn giá trị")}</option>
          {field.options.map((option) => {
            const value = typeof option === "string" ? option : option.value;
            const label = typeof option === "string" ? option : t(`adv_opt_${option.value}`, option.label);
            return <option key={value} value={value}>{label}</option>;
          })}
        </select>
      );
    }

    return (
      <input
        value={condition.value}
        onChange={(event) => updateCondition(groupIndex, conditionIndex, "value", event.target.value)}
        placeholder={field.placeholder && t(`adv_ph_${field.value}`, field.placeholder)}
        className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
      />
    );
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[2px]">
      <div className="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-5 sm:px-8">
          <div>
            <p className="mb-1 text-xs font-bold uppercase tracking-[0.16em] text-emerald-600">Job search</p>
            <h2 className="text-2xl font-extrabold text-slate-900">{t("job_advanced_filter_modal_002", "Lọc nâng cao")}</h2>
            <p className="mt-1 text-sm text-slate-500">{t("job_advanced_filter_modal_003", "Kết hợp nhiều điều kiện để tìm đúng cơ hội phù hợp.")}</p>
          </div>
          <button type="button" onClick={onClose} aria-label={t("job_advanced_filter_modal_004", "Đóng bộ lọc")} className="flex h-9 w-9 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700">
            <i className="fas fa-times" />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-5 sm:px-8">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">{t("job_advanced_filter_modal_005", "Điều kiện lọc")}</span>
            <span className="text-xs text-slate-400">{t("job_advanced_filter_modal_006", "AND trong nhóm · OR giữa các nhóm")}</span>
          </div>

          <div className="space-y-4">
            {groups.map((group, groupIndex) => (
              <div key={`group-${groupIndex}`} className="rounded-xl border border-emerald-100 bg-emerald-50/30 p-3 sm:p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-800">{t("job_advanced_filter_modal_007", "Nhóm điều kiện")} {groupIndex + 1}</span>
                  {groupIndex > 0 && <span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-emerald-700 shadow-sm">OR</span>}
                </div>

                <div className="space-y-2">
                  {group.map((condition, conditionIndex) => (
                    <div key={condition.id} className="grid grid-cols-1 gap-2 rounded-lg bg-white p-2.5 shadow-sm md:grid-cols-[1fr_0.8fr_1.6fr_auto] md:items-center">
                      <select
                        value={condition.field}
                        onChange={(event) => updateCondition(groupIndex, conditionIndex, "field", event.target.value)}
                        className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                      >
                        {FIELD_OPTIONS.map((field) => <option key={field.value} value={field.value}>{t(`adv_field_${field.value}`, field.label)}</option>)}
                      </select>

                      <select
                        value={condition.operator}
                        onChange={(event) => updateCondition(groupIndex, conditionIndex, "operator", event.target.value)}
                        className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                      >
                        {OPERATOR_OPTIONS.map((operator) => <option key={operator.value} value={operator.value}>{t(`adv_op_${operator.value}`, operator.label)}</option>)}
                      </select>

                      {renderValueControl(condition, groupIndex, conditionIndex)}

                      <div className="flex items-center justify-end gap-2">
                        <button type="button" onClick={() => addAndCondition(groupIndex)} className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-emerald-500 px-3 text-xs font-bold text-emerald-700 transition hover:bg-emerald-50">
                          <i className="fas fa-plus-circle" /> AND
                        </button>
                        <button type="button" onClick={() => removeCondition(groupIndex, conditionIndex)} disabled={groups.length === 1 && group.length === 1} aria-label={t("job_advanced_filter_modal_008", "Xóa điều kiện")} className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-700 text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-30">
                          <i className="fas fa-times text-xs" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <button type="button" onClick={addOrGroup} className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-emerald-500 bg-white text-sm font-bold text-emerald-700 transition hover:bg-emerald-50">
            <i className="fas fa-plus-circle" /> {t("job_advanced_filter_modal_009", "Thêm điều kiện khác (OR)")}
          </button>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-slate-100 bg-slate-50 px-6 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-8">
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100">{t("job_advanced_filter_modal_010", "Lọc cơ bản")}</button>
          <button type="button" onClick={clearAll} className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100">{t("job_advanced_filter_modal_011", "Xóa bộ lọc")}</button>
          <button type="button" onClick={() => onApply(groups)} className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700">{t("job_advanced_filter_modal_012", "Áp dụng bộ lọc")}</button>
        </div>
      </div>
    </div>
  );
}
