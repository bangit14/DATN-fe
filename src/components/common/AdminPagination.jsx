import { useTranslation } from "react-i18next";
import React, { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";

export default function AdminPagination({
  page,
  totalPages,
  totalItems,
  visibleCount,
  pageSize,
  pageSizeOptions = [10, 20, 50],
  onPageChange,
  onPageSizeChange,
}) {
  const { t } = useTranslation();
  const safeTotalPages = Math.max(1, Number(totalPages) || 1);
  const safePage = Math.min(Math.max(1, Number(page) || 1), safeTotalPages);
  const [jumpInput, setJumpInput] = useState(String(safePage));

  useEffect(() => {
    setJumpInput(String(safePage));
  }, [safePage]);

  const pageNumbers = useMemo(() => {
    if (safeTotalPages <= 5) {
      return Array.from({ length: safeTotalPages }, (_, idx) => idx + 1);
    }
    const pages = new Set([1, safeTotalPages, safePage, safePage - 1, safePage + 1]);
    const sorted = Array.from(pages)
      .filter((p) => p >= 1 && p <= safeTotalPages)
      .sort((a, b) => a - b);

    const result = [];
    for (let i = 0; i < sorted.length; i += 1) {
      if (i > 0 && sorted[i] - sorted[i - 1] > 1) {
        result.push(`ellipsis-${sorted[i - 1]}`);
      }
      result.push(sorted[i]);
    }
    return result;
  }, [safePage, safeTotalPages]);

  const handleJumpSubmit = (e) => {
    e.preventDefault();
    const parsed = parseInt(jumpInput, 10);
    if (Number.isNaN(parsed)) {
      setJumpInput(String(safePage));
      return;
    }
    const target = Math.min(Math.max(1, parsed), safeTotalPages);
    setJumpInput(String(target));
    if (target !== safePage) {
      onPageChange(target);
    }
  };

  const startItem = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endItem = totalItems === 0 ? 0 : Math.min((safePage - 1) * pageSize + visibleCount, totalItems);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-3">
      {/* Left: Range + Page Size */}
      <div className="flex items-center gap-2.5 text-xs text-slate-600">
        <span>
          <strong className="font-bold text-slate-900">
            {totalItems > 0 ? `${startItem}-${endItem}` : visibleCount}
          </strong>{" "}
          / <strong className="font-bold text-slate-900">{totalItems}</strong>
        </span>

        <select
          value={pageSize}
          onChange={(e) => onPageSizeChange(Number(e.target.value))}
          aria-label={t("admin_pagination_001", "Số phần tử mỗi trang")}
          className="h-8 cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-bold text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
        >
          {pageSizeOptions.map((opt) => (
            <option key={opt} value={opt}>
              {opt} / trang
            </option>
          ))}
        </select>
      </div>

      {/* Right: Page buttons + Jump */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => onPageChange(safePage - 1)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            title={t("admin_pagination_002", "Trang trước")}
          >
            <i className="fas fa-chevron-left text-[10px]" />
          </button>

          {pageNumbers.map((item) =>
            typeof item === "string" ? (
              <span key={item} className="px-1 text-xs font-bold text-slate-400">
                ...
              </span>
            ) : (
              <button
                key={item}
                type="button"
                onClick={() => onPageChange(item)}
                className={`h-8 min-w-[32px] rounded-lg border px-2 text-xs font-bold transition ${
                  item === safePage
                    ? "border-emerald-600 bg-emerald-600 text-white shadow-2xs"
                    : "border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:text-emerald-700"
                }`}
              >
                {item}
              </button>
            )
          )}

          <button
            type="button"
            disabled={safePage >= safeTotalPages}
            onClick={() => onPageChange(safePage + 1)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            title="Trang sau"
          >
            <i className="fas fa-chevron-right text-[10px]" />
          </button>
        </div>

        <form onSubmit={handleJumpSubmit} className="flex items-center gap-1">
          <input
            type="number"
            min={1}
            max={safeTotalPages}
            value={jumpInput}
            onChange={(e) => setJumpInput(e.target.value)}
            aria-label={t("admin_pagination_003", "Nhập số trang muốn chuyển tới")}
            placeholder="Trang"
            className="h-8 w-14 rounded-lg border border-slate-200 bg-white px-2 text-center text-xs font-bold text-slate-800 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
          />
          <button
            type="submit"
            className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-bold text-emerald-700 transition hover:border-emerald-500 hover:bg-emerald-50"
          >
            {t("admin_pagination_004", "Đi")}
          </button>
        </form>
      </div>
    </div>
  );
}

AdminPagination.propTypes = {
  page: PropTypes.number.isRequired,
  totalPages: PropTypes.number.isRequired,
  totalItems: PropTypes.number.isRequired,
  visibleCount: PropTypes.number.isRequired,
  pageSize: PropTypes.number.isRequired,
  pageSizeOptions: PropTypes.arrayOf(PropTypes.number),
  onPageChange: PropTypes.func.isRequired,
  onPageSizeChange: PropTypes.func.isRequired,
};
