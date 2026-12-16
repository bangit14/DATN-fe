import React, { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import {
  PlusCircle,
  X,
  Bookmark,
  ChevronDown,
  Trash2,
} from "lucide-react";

const SAVED_FILTERS_KEY = "topjob.candidate.savedAdvancedFilters";

const FIELD_DEFS = [
  { value: "industryId", label: "Ngành nghề", kind: "select" },
  { value: "title", label: "Tiêu đề công việc", kind: "text" },
  { value: "position", label: "Vị trí / Chức danh", kind: "text" },
  { value: "location", label: "Địa điểm làm việc", kind: "location" },
  { value: "level", label: "Cấp bậc", kind: "select" },
  { value: "workMode", label: "Hình thức làm việc", kind: "select" },
  { value: "companyId", label: "Công ty", kind: "select" },
  { value: "minSalary", label: "Lương tối thiểu (VNĐ)", kind: "number" },
  { value: "maxSalary", label: "Lương tối đa (VNĐ)", kind: "number" },
  { value: "salaryNegotiable", label: "Lương thỏa thuận", kind: "boolean" },
];

const OPS_BY_KIND = {
  select: [
    { value: "EQUAL", label: "Bằng (EQUAL)" },
    { value: "DIFFERENT", label: "Khác (NOT EQUAL)" },
  ],
  location: [
    { value: "CONTAINS", label: "Chứa (CONTAINS)" },
    { value: "EQUAL", label: "Bằng (EQUAL)" },
    { value: "DO_NOT_CONTAIN", label: "Không chứa" },
  ],
  text: [
    { value: "CONTAINS", label: "Chứa (CONTAINS)" },
    { value: "DO_NOT_CONTAIN", label: "Không chứa" },
    { value: "EQUAL", label: "Bằng (EQUAL)" },
  ],
  number: [
    { value: "AT_LEAST", label: "Tối thiểu (>=)" },
    { value: "AT_BEST", label: "Tối đa (<=)" },
    { value: "EQUAL", label: "Bằng (=)" },
  ],
  boolean: [{ value: "EQUAL", label: "Là (EQUAL)" }],
};

export const createJobCondition = (field = "industryId") => {
  const def = FIELD_DEFS.find((f) => f.value === field) || FIELD_DEFS[0];
  const defaultOp = (OPS_BY_KIND[def.kind] || OPS_BY_KIND.select)[0].value;
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    field: def.value,
    op: defaultOp,
    value: "",
  };
};

const loadSavedFilters = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(SAVED_FILTERS_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export default function JobAdvancedFilterModal({
  isOpen,
  initialGroups = [],
  filterOptions = {},
  onClose,
  onApply,
}) {
  const { t } = useTranslation();
  const [groups, setGroups] = useState([[createJobCondition()]]);
  const [savedFilters, setSavedFilters] = useState(loadSavedFilters);
  const [savedMenuOpen, setSavedMenuOpen] = useState(false);
  const [saveName, setSaveName] = useState("");
  const menuRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    if (Array.isArray(initialGroups) && initialGroups.length > 0) {
      setGroups(
        initialGroups.map((g) =>
          g.map((c) => ({
            id: c.id || `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            field: c.field || "industryId",
            op: c.op || "EQUAL",
            value: c.value ?? "",
          }))
        )
      );
    } else {
      setGroups([[createJobCondition()]]);
    }
    setSavedMenuOpen(false);
  }, [isOpen, initialGroups]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setSavedMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!isOpen) return null;

  const getFieldDef = (field) =>
    FIELD_DEFS.find((f) => f.value === field) || FIELD_DEFS[0];

  const getOptionsForField = (field) => {
    switch (field) {
      case "industryId":
        return (filterOptions.industries || []).map((i) => ({
          value: String(i.id),
          label: `${i.name}${i.count ? ` (${i.count})` : ""}`,
        }));
      case "location":
        return (filterOptions.locations || []).map((l) => ({
          value: l.value,
          label: `${l.label} (${l.count})`,
        }));
      case "level":
        return (filterOptions.levels || []).map((l) => ({
          value: l.value,
          label: `${l.label} (${l.count})`,
        }));
      case "workMode":
        return (filterOptions.workModes || []).map((m) => ({
          value: m.value,
          label: `${m.label} (${m.count})`,
        }));
      case "companyId":
        return (filterOptions.companies || []).map((c) => ({
          value: String(c.id),
          label: `${c.name} (${c.count})`,
        }));
      case "salaryNegotiable":
        return [
          { value: "true", label: "Có (Lương thỏa thuận)" },
          { value: "false", label: "Không (Có mức lương cụ thể)" },
        ];
      default:
        return [];
    }
  };

  const updateCondition = (gIdx, cIdx, patch) => {
    setGroups((prev) =>
      prev.map((group, gi) =>
        gi !== gIdx
          ? group
          : group.map((cond, ci) => {
              if (ci !== cIdx) return cond;
              if (patch.field && patch.field !== cond.field) {
                const nextDef = getFieldDef(patch.field);
                const nextOp = (OPS_BY_KIND[nextDef.kind] || OPS_BY_KIND.select)[0].value;
                return { ...cond, field: patch.field, op: nextOp, value: "" };
              }
              return { ...cond, ...patch };
            })
      )
    );
  };

  const addAndCondition = (gIdx) => {
    setGroups((prev) =>
      prev.map((group, gi) =>
        gi === gIdx ? [...group, createJobCondition()] : group
      )
    );
  };

  const removeCondition = (gIdx, cIdx) => {
    setGroups((prev) => {
      const next = prev
        .map((group, gi) =>
          gi === gIdx ? group.filter((_, ci) => ci !== cIdx) : group
        )
        .filter((group) => group.length > 0);
      return next.length > 0 ? next : [[createJobCondition()]];
    });
  };

  const addOrGroup = () => {
    setGroups((prev) => [...prev, [createJobCondition()]]);
  };

  const handleClear = () => {
    setGroups([[createJobCondition()]]);
  };

  const handleSavePreset = () => {
    const trimmed = saveName.trim();
    if (!trimmed) return;
    const cleaned = groups
      .map((g) => g.filter((c) => String(c.value || "").trim() !== ""))
      .filter((g) => g.length > 0);
    if (cleaned.length === 0) return;

    const next = [
      { id: String(Date.now()), name: trimmed, groups: cleaned },
      ...savedFilters.filter((f) => f.name !== trimmed),
    ].slice(0, 6);
    setSavedFilters(next);
    localStorage.setItem(SAVED_FILTERS_KEY, JSON.stringify(next));
    setSaveName("");
  };

  const handleDeletePreset = (id) => {
    const next = savedFilters.filter((f) => f.id !== id);
    setSavedFilters(next);
    localStorage.setItem(SAVED_FILTERS_KEY, JSON.stringify(next));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleaned = groups
      .map((g) => g.filter((c) => String(c.value || "").trim() !== ""))
      .filter((g) => g.length > 0);
    onApply(cleaned);
  };

  const controlCls =
    "h-10 rounded-lg border border-gray-200 bg-white px-3 text-xs text-gray-800 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition";

  const totalRows = groups.reduce((acc, g) => acc + g.length, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between px-6 pt-5 pb-3 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              {t("jl_advanced_filter", "Lọc nâng cao")}
            </h2>
            <p className="mt-1 text-[11px] font-bold uppercase tracking-wider text-gray-500">
              CHỌN ĐIỀU KIỆN LỌC (KẾT HỢP AND / OR)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition"
            aria-label="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* OR / AND Condition Builder Body */}
        <div className="max-h-[65vh] overflow-y-auto px-6 py-4 space-y-3">
          {groups.map((group, gIdx) => (
            <React.Fragment key={gIdx}>
              {gIdx > 0 && (
                <div className="flex items-center gap-2 py-0.5">
                  <div className="h-px flex-1 bg-gray-200" />
                  <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-bold uppercase text-emerald-700">
                    OR
                  </span>
                  <div className="h-px flex-1 bg-gray-200" />
                </div>
              )}

              <div className="rounded-xl border border-gray-200 bg-gray-50/50 p-3 space-y-2.5">
                {group.map((cond, cIdx) => {
                  const def = getFieldDef(cond.field);
                  const ops = OPS_BY_KIND[def.kind] || OPS_BY_KIND.select;
                  const selectOpts = getOptionsForField(cond.field);

                  return (
                    <div
                      key={cond.id}
                      className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
                    >
                      {/* Field select */}
                      <select
                        value={cond.field}
                        onChange={(e) =>
                          updateCondition(gIdx, cIdx, { field: e.target.value })
                        }
                        className={`${controlCls} sm:w-44 shrink-0 font-medium`}
                      >
                        {FIELD_DEFS.map((f) => (
                          <option key={f.value} value={f.value}>
                            {f.label}
                          </option>
                        ))}
                      </select>

                      {/* Operator select */}
                      <select
                        value={cond.op}
                        onChange={(e) =>
                          updateCondition(gIdx, cIdx, { op: e.target.value })
                        }
                        className={`${controlCls} sm:w-40 shrink-0 font-medium`}
                      >
                        {ops.map((op) => (
                          <option key={op.value} value={op.value}>
                            {op.label}
                          </option>
                        ))}
                      </select>

                      {/* Value input / select */}
                      {selectOpts.length > 0 ? (
                        <select
                          value={cond.value}
                          onChange={(e) =>
                            updateCondition(gIdx, cIdx, { value: e.target.value })
                          }
                          className={`${controlCls} flex-1 min-w-0`}
                        >
                          <option value="">-- Chọn giá trị --</option>
                          {selectOpts.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      ) : def.kind === "number" ? (
                        <input
                          type="number"
                          min="0"
                          step="1000000"
                          value={cond.value}
                          onChange={(e) =>
                            updateCondition(gIdx, cIdx, { value: e.target.value })
                          }
                          placeholder="VD: 15000000"
                          className={`${controlCls} flex-1 min-w-0`}
                        />
                      ) : (
                        <input
                          type="text"
                          value={cond.value}
                          onChange={(e) =>
                            updateCondition(gIdx, cIdx, { value: e.target.value })
                          }
                          placeholder="Nhập giá trị cần lọc..."
                          className={`${controlCls} flex-1 min-w-0`}
                        />
                      )}

                      {/* + and button */}
                      <button
                        type="button"
                        onClick={() => addAndCondition(gIdx)}
                        className="h-10 px-3 rounded-lg border border-emerald-600 bg-white hover:bg-emerald-50 text-emerald-700 font-semibold text-xs inline-flex items-center justify-center gap-1.5 shrink-0 transition"
                        title="Thêm điều kiện AND trong nhóm này"
                      >
                        <PlusCircle className="w-3.5 h-3.5" />
                        <span>and</span>
                      </button>

                      {/* Remove row button */}
                      {totalRows > 1 && (
                        <button
                          type="button"
                          onClick={() => removeCondition(gIdx, cIdx)}
                          className="h-10 w-9 rounded-lg border border-gray-200 bg-white hover:border-red-300 hover:text-red-600 text-gray-400 inline-flex items-center justify-center shrink-0 transition"
                          title="Xóa điều kiện này"
                          aria-label="Xóa điều kiện"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </React.Fragment>
          ))}

          {/* Full-width Add another condition (OR) button */}
          <button
            type="button"
            onClick={addOrGroup}
            className="w-full h-10 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs inline-flex items-center justify-center gap-2 transition"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Thêm nhóm điều kiện khác (OR)</span>
          </button>
        </div>

        {/* Footer matching Screenshot 1 */}
        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-gray-100 bg-gray-50/70 px-6 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-3.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-700 shadow-2xs transition"
          >
            Lọc cơ bản
          </button>

          {/* Saved filters dropdown */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setSavedMenuOpen((v) => !v)}
              className="h-9 px-3.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-700 shadow-2xs inline-flex items-center gap-1.5 transition"
            >
              <Bookmark className="w-3.5 h-3.5 text-emerald-600" />
              <span>Bộ lọc đã lưu</span>
              <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
            </button>

            {savedMenuOpen && (
              <div className="absolute right-0 bottom-11 z-20 w-72 rounded-xl border border-gray-200 bg-white p-3 shadow-xl space-y-2.5">
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={saveName}
                    onChange={(e) => setSaveName(e.target.value)}
                    placeholder="Tên bộ lọc để lưu..."
                    className="flex-1 rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs focus:border-emerald-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleSavePreset}
                    className="rounded-lg bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white"
                  >
                    Lưu
                  </button>
                </div>

                {savedFilters.length === 0 ? (
                  <p className="text-[11px] text-gray-400 text-center py-2">
                    Chưa có bộ lọc nào được lưu.
                  </p>
                ) : (
                  <div className="space-y-1 max-h-40 overflow-y-auto">
                    {savedFilters.map((preset) => (
                      <div
                        key={preset.id}
                        className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 hover:bg-emerald-50"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setGroups(preset.groups);
                            setSavedMenuOpen(false);
                          }}
                          className="text-left text-xs font-semibold text-gray-700 hover:text-emerald-700 truncate flex-1"
                        >
                          {preset.name}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeletePreset(preset.id)}
                          className="text-gray-400 hover:text-red-500 p-0.5"
                          aria-label="Xóa bộ lọc đã lưu"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleClear}
            className="h-9 px-3.5 rounded-lg border border-gray-200 bg-white hover:border-red-300 hover:text-red-600 text-xs font-semibold text-gray-700 shadow-2xs transition"
          >
            Xóa bộ lọc
          </button>

          <button
            type="submit"
            className="h-9 px-5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-xs font-bold text-white shadow-xs transition"
          >
            Áp dụng bộ lọc
          </button>
        </div>
      </form>
    </div>
  );
}
