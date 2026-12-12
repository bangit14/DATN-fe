import { useTranslation } from "react-i18next";
import React, { useEffect, useMemo, useRef, useState } from "react";
import PropTypes from "prop-types";

function normalizeText(str) {
  if (!str) return "";
  return String(str)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();
}

export default function SearchableSelectInput({
  label,
  name,
  value,
  onChange,
  options,
  required = false,
  placeholder = "",
  emptyHint,
  icon = "",
}) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [isTypingFilter, setIsTypingFilter] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
        setIsTypingFilter(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const normalizedQuery = normalizeText(value);
  const hasExactMatch = useMemo(
    () => options.some((opt) => normalizeText(opt.label) === normalizedQuery),
    [options, normalizedQuery]
  );

  const filteredOptions = useMemo(() => {
    if (!isTypingFilter && hasExactMatch) {
      return options;
    }
    if (!normalizedQuery) {
      return options;
    }
    return options.filter((opt) => {
      if (normalizeText(opt.label).includes(normalizedQuery)) return true;
      if (Array.isArray(opt.keywords)) {
        return opt.keywords.some((kw) => normalizeText(kw).includes(normalizedQuery));
      }
      return false;
    });
  }, [options, normalizedQuery, isTypingFilter, hasExactMatch]);

  useEffect(() => {
    setHighlightedIndex(0);
  }, [filteredOptions.length, isOpen]);

  const handleSelectOption = (optionLabel) => {
    onChange(optionLabel);
    setIsOpen(false);
    setIsTypingFilter(false);
  };

  const handleInputChange = (e) => {
    onChange(e.target.value);
    setIsTypingFilter(true);
    if (!isOpen) setIsOpen(true);
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        return;
      }
      setHighlightedIndex((prev) =>
        filteredOptions.length > 0 ? (prev + 1) % filteredOptions.length : 0
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        return;
      }
      setHighlightedIndex((prev) =>
        filteredOptions.length > 0
          ? (prev - 1 + filteredOptions.length) % filteredOptions.length
          : 0
      );
    } else if (e.key === "Enter" && isOpen && filteredOptions[highlightedIndex]) {
      e.preventDefault();
      handleSelectOption(filteredOptions[highlightedIndex].label);
    } else if (e.key === "Escape" && isOpen) {
      e.preventDefault();
      setIsOpen(false);
      setIsTypingFilter(false);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      {label && (
        <label className="mb-1.5 block text-xs font-bold text-gray-700">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}

      <div className="relative">
        {icon && (
          <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-400">
            <i className={`${icon} text-xs`} />
          </span>
        )}

        <input
          type="text"
          name={name}
          value={value}
          onChange={handleInputChange}
          onFocus={() => {
            setIsOpen(true);
            setIsTypingFilter(false);
          }}
          onKeyDown={handleKeyDown}
          required={required}
          autoComplete="off"
          placeholder={placeholder}
          className={`w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 text-sm text-gray-800 outline-none transition-all placeholder:text-gray-400 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100 ${
            icon ? "pl-9 pr-14" : "pl-3.5 pr-14"
          }`}
        />

        <div className="absolute inset-y-0 right-0 flex items-center gap-0.5 pr-2">
          {value && (
            <button
              type="button"
              onClick={() => {
                onChange("");
                setIsTypingFilter(false);
                setIsOpen(true);
              }}
              className="flex h-6 w-6 items-center justify-center rounded-md text-sm text-gray-400 transition-colors hover:bg-gray-200 hover:text-gray-700"
              title={t("searchable_select_input_001", "Xóa")}
              tabIndex={-1}
            >
              &times;
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setIsTypingFilter(false);
              setIsOpen((prev) => !prev);
            }}
            className="flex h-6 w-6 items-center justify-center rounded-md text-gray-400 transition-colors hover:bg-gray-200 hover:text-gray-700"
            title={t("searchable_select_input_002", "Mở danh sách gợi ý")}
            tabIndex={-1}
          >
            <i
              className={`fas fa-chevron-down text-[11px] transition-transform duration-150 ${
                isOpen ? "rotate-180 text-emerald-600" : ""
              }`}
            />
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="absolute left-0 right-0 z-30 mt-1.5 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg">
          <div className="max-h-52 overflow-y-auto py-1">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((opt, idx) => {
                const isSelected = normalizeText(opt.label) === normalizedQuery;
                const isHighlighted = idx === highlightedIndex;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleSelectOption(opt.label);
                    }}
                    onMouseEnter={() => setHighlightedIndex(idx)}
                    className={`flex w-full items-center justify-between gap-2 px-3.5 py-2 text-left text-sm transition-colors ${
                      isSelected
                        ? "bg-emerald-50 font-bold text-emerald-700"
                        : isHighlighted
                        ? "bg-gray-100 text-gray-900"
                        : "text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <span className="truncate">{opt.label}</span>
                    {isSelected && <i className="fas fa-check shrink-0 text-xs text-emerald-600" />}
                  </button>
                );
              })
            ) : (
              <div className="px-3.5 py-3 text-center text-xs text-gray-500">
                {emptyHint ?? t("select_no_match", "Không tìm thấy kết quả phù hợp")}
              </div>
            )}
          </div>

          {value && value.trim() && !hasExactMatch && (
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                handleSelectOption(value.trim());
              }}
              className="flex w-full items-center gap-2 border-t border-gray-100 bg-emerald-50/50 px-3.5 py-2 text-left text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-50"
            >
              <i className="fas fa-plus-circle shrink-0" />
              <span className="truncate">{t("select_use_value", "Sử dụng: \"{{v}}\"", { v: value.trim() })}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}

SearchableSelectInput.propTypes = {
  label: PropTypes.string,
  name: PropTypes.string,
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  options: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      keywords: PropTypes.arrayOf(PropTypes.string),
    })
  ).isRequired,
  required: PropTypes.bool,
  placeholder: PropTypes.string,
  emptyHint: PropTypes.string,
  icon: PropTypes.string,
};
