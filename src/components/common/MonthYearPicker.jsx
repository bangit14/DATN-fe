import { useTranslation } from "react-i18next";
import React, { useEffect, useMemo, useRef, useState } from "react";
import PropTypes from "prop-types";

const MONTHS = Array.from({ length: 12 }, (_, idx) => {
  const num = String(idx + 1).padStart(2, "0");
  return { value: num, label: `Tháng ${idx + 1}` };
});

function parseMonthYear(val) {
  if (!val || typeof val !== "string") return { month: "", year: "" };
  const match = val.trim().match(/^(\d{4})-(\d{2})(?:-\d{2})?$/);
  if (!match) return { month: "", year: "" };
  return { year: match[1], month: match[2] };
}

export default function MonthYearPicker({
  label,
  value,
  onChange,
  required = false,
  disabled = false,
  maxYear = new Date().getFullYear() + 5,
  minYear = 1970,
  error = "",
  hint = "",
}) {
  const { t } = useTranslation();
  const initialParsed = parseMonthYear(value);
  const [month, setMonth] = useState(initialParsed.month);
  const [year, setYear] = useState(initialParsed.year);
  const lastEmittedRef = useRef(value || "");

  useEffect(() => {
    if (disabled) {
      setMonth("");
      setYear("");
      lastEmittedRef.current = "";
      return;
    }

    if (value) {
      const parsed = parseMonthYear(value);
      setMonth(parsed.month);
      setYear(parsed.year);
      lastEmittedRef.current = value;
    } else if (lastEmittedRef.current !== "") {
      setMonth("");
      setYear("");
      lastEmittedRef.current = "";
    }
  }, [value, disabled]);

  const years = useMemo(() => {
    const start = Math.max(maxYear, minYear);
    const end = Math.min(maxYear, minYear);
    const list = [];
    for (let y = start; y >= end; y -= 1) {
      list.push(String(y));
    }
    return list;
  }, [maxYear, minYear]);

  const emitIfComplete = (nextMonth, nextYear) => {
    if (nextMonth && nextYear) {
      const formatted = `${nextYear}-${nextMonth}-01`;
      lastEmittedRef.current = formatted;
      onChange(formatted);
    } else if (lastEmittedRef.current !== "") {
      lastEmittedRef.current = "";
      onChange("");
    }
  };

  const handleMonthChange = (e) => {
    const nextMonth = e.target.value;
    setMonth(nextMonth);
    emitIfComplete(nextMonth, year);
  };

  const handleYearChange = (e) => {
    const nextYear = e.target.value;
    setYear(nextYear);
    emitIfComplete(month, nextYear);
  };

  const handleClear = () => {
    setMonth("");
    setYear("");
    lastEmittedRef.current = "";
    onChange("");
  };

  const isPartial = !disabled && Boolean((month && !year) || (!month && year));

  const selectClass = `w-full rounded-xl border px-3 py-2.5 text-sm font-medium outline-none transition-all ${
    disabled
      ? "cursor-not-allowed border-gray-200 bg-gray-100 text-gray-400 opacity-70"
      : error
      ? "border-red-300 bg-red-50/40 text-gray-800 focus:border-red-500 focus:bg-white focus:ring-2 focus:ring-red-100"
      : "border-gray-200 bg-gray-50 text-gray-800 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100"
  }`;

  return (
    <div>
      {(label || (!disabled && !required && (value || month || year))) && (
        <div className="mb-1.5 flex items-center justify-between gap-2">
          {label ? (
            <label className="block text-xs font-bold text-gray-700">
              {label} {required && <span className="text-red-500">*</span>}
            </label>
          ) : (
            <span />
          )}
          {(value || month || year) && !disabled && !required && (
            <button
              type="button"
              onClick={handleClear}
              className="text-xs font-semibold text-gray-400 transition-colors hover:text-red-500"
            >
              {t("month_year_picker_001", "Xóa")}
            </button>
          )}
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        <select
          value={month}
          onChange={handleMonthChange}
          disabled={disabled}
          aria-label={label ? t("month_year_picker_002", "{{v0}} - Tháng", { v0: label }) : t("month_year_picker_003", "Tháng")}
          className={selectClass}
        >
          <option value="">{t("month_year_picker_003", "Tháng")}</option>
          {MONTHS.map((m) => (
            <option key={m.value} value={m.value}>
              {t("month_n", m.label, { n: Number(m.value) })}
            </option>
          ))}
        </select>

        <select
          value={year}
          onChange={handleYearChange}
          disabled={disabled}
          aria-label={label ? t("month_year_picker_004", "{{v0}} - Năm", { v0: label }) : t("month_year_picker_005", "Năm")}
          className={selectClass}
        >
          <option value="">{t("month_year_picker_005", "Năm")}</option>
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
      </div>

      {error ? (
        <p className="mt-1 text-xs font-medium text-red-500">{error}</p>
      ) : isPartial ? (
        <p className="mt-1 text-xs font-medium text-amber-600">
          {t("month_year_picker_006", "Vui lòng chọn đủ cả tháng và năm")}
        </p>
      ) : hint ? (
        <p className="mt-1 text-xs text-gray-400">{hint}</p>
      ) : null}
    </div>
  );
}

MonthYearPicker.propTypes = {
  label: PropTypes.string,
  value: PropTypes.string,
  onChange: PropTypes.func.isRequired,
  required: PropTypes.bool,
  disabled: PropTypes.bool,
  maxYear: PropTypes.number,
  minYear: PropTypes.number,
  error: PropTypes.string,
  hint: PropTypes.string,
};
