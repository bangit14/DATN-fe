import React from "react";
import { useTranslation } from "react-i18next";

export default function LanguageSwitcher({ variant = "default" }) {
  const { i18n } = useTranslation();

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
    try {
      localStorage.setItem("i18nextLng", lng);
    } catch (e) {
      // ignore
    }
  };

  const currentLang = (i18n.resolvedLanguage || i18n.language || "vi").startsWith("en") ? "en" : "vi";

  return (
    <div className={`inline-flex items-center rounded-full p-0.5 shadow-inner ${variant === "employer" ? "bg-emerald-100 ring-1 ring-emerald-200" : variant === "admin" ? "bg-indigo-100 ring-1 ring-indigo-200" : "bg-gray-100"}`}>
      {/* Nút Tiếng Việt */}
      <button
        type="button"
        onClick={() => changeLanguage("vi")}
        className={`px-2.5 py-1 text-xs font-bold rounded-full transition-all duration-200 cursor-pointer focus:outline-none ${
          currentLang === "vi"
            ? variant === "employer" ? "bg-white text-emerald-700 shadow-sm" : variant === "admin" ? "bg-white text-indigo-700 shadow-sm" : "bg-emerald-600 text-white"
            : variant === "employer" ? "text-emerald-700 hover:text-emerald-900" : variant === "admin" ? "text-indigo-700 hover:text-indigo-900" : "text-gray-600 hover:text-gray-900"
        }`}
      >
        VI
      </button>

      {/* Nút Tiếng Anh */}
      <button
        type="button"
        onClick={() => changeLanguage("en")}
        className={`px-2.5 py-1 text-xs font-bold rounded-full transition-all duration-200 cursor-pointer focus:outline-none ${
          currentLang === "en"
            ? variant === "employer" ? "bg-white text-emerald-700 shadow-sm" : variant === "admin" ? "bg-white text-indigo-700 shadow-sm" : "bg-emerald-600 text-white"
            : variant === "employer" ? "text-emerald-700 hover:text-emerald-900" : variant === "admin" ? "text-indigo-700 hover:text-indigo-900" : "text-gray-600 hover:text-gray-900"
        }`}
      >
        EN
      </button>
    </div>
  );
}
