import React from "react";
import PropTypes from "prop-types";

export default function SortableTh({
  label,
  field,
  sortBy,
  sortDir,
  onSort,
  align = "left",
  className = "",
}) {
  const isActive = sortBy === field;
  const alignClass =
    align === "right" ? "justify-end text-right" : align === "center" ? "justify-center text-center" : "justify-start text-left";

  return (
    <th
      scope="col"
      className={`px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500 select-none ${className}`}
    >
      <button
        type="button"
        onClick={() => onSort(field)}
        className={`group inline-flex w-full items-center gap-1.5 transition-colors hover:text-emerald-700 ${alignClass}`}
      >
        <span>{label}</span>
        <span
          className={`inline-flex h-4 w-4 items-center justify-center rounded transition-colors ${
            isActive ? "bg-emerald-50 text-emerald-600" : "text-slate-300 group-hover:text-slate-500"
          }`}
        >
          <i
            className={`fas text-[10px] ${
              !isActive
                ? "fa-sort"
                : sortDir === "asc"
                ? "fa-sort-up"
                : "fa-sort-down"
            }`}
          />
        </span>
      </button>
    </th>
  );
}

SortableTh.propTypes = {
  label: PropTypes.string.isRequired,
  field: PropTypes.string.isRequired,
  sortBy: PropTypes.string.isRequired,
  sortDir: PropTypes.oneOf(["asc", "desc"]).isRequired,
  onSort: PropTypes.func.isRequired,
  align: PropTypes.oneOf(["left", "center", "right"]),
  className: PropTypes.string,
};
