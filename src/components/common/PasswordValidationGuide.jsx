import React from "react";
import { useTranslation } from "react-i18next";
import { getPasswordCriteriaList } from "utils/passwordValidator";

export default function PasswordValidationGuide({ password = "", showAlways = false }) {
  const { t } = useTranslation();
  const criteriaList = getPasswordCriteriaList(password, t);

  if (!showAlways && !password) {
    return null;
  }

  const passedCount = criteriaList.filter(c => c.met).length;

  return (
    <div className="bg-gray-50 border border-gray-200/80 rounded-xl p-3.5 space-y-2.5 transition-all text-left">
      {/* Progress Bar Header */}
      <div className="flex items-center justify-between text-[11px] font-bold">
        <span className="text-gray-600">
          {t("pwd_strength", "Độ mạnh mật khẩu:")}
        </span>
        <span className={`font-semibold ${
          passedCount === 5 ? "text-emerald-600" : passedCount >= 3 ? "text-amber-500" : "text-rose-500"
        }`}>
          {passedCount === 5
            ? t("pwd_strength_strong", "Rất mạnh")
            : passedCount >= 3
            ? t("pwd_strength_medium", "Trung bình")
            : t("pwd_strength_weak", "Yếu")} ({passedCount}/5)
        </span>
      </div>

      {/* Progress bar */}
      <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden flex gap-0.5">
        {[1, 2, 3, 4, 5].map((level) => (
          <div
            key={level}
            className={`h-full flex-1 transition-all duration-300 ${
              level <= passedCount
                ? passedCount === 5
                  ? "bg-emerald-500"
                  : passedCount >= 3
                  ? "bg-amber-400"
                  : "bg-rose-400"
                : "bg-transparent"
            }`}
          />
        ))}
      </div>

      {/* Criteria Checklist */}
      <div className="space-y-1.5 pt-1">
        {criteriaList.map((crit) => (
          <div
            key={crit.id}
            className={`flex items-center gap-2 text-[11px] transition-colors ${
              crit.met ? "text-emerald-700 font-semibold" : "text-gray-500"
            }`}
          >
            <i
              className={`fas text-[10px] w-3 text-center transition-all ${
                crit.met ? "fa-check-circle text-emerald-500 scale-110" : "fa-circle text-gray-300"
              }`}
            ></i>
            <span>{crit.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
