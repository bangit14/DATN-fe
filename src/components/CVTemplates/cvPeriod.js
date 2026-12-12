// CV dates are picked as month + year (stored "YYYY-MM-01", like MonthYearPicker) and shown as "MM/YYYY".
// Older CVs only have a free-text `duration` ("2025-09-01 - 2026-02-01", "6/2024 – nay"); it is parsed once.

const PRESENT = /^(hiện tại|nay|present|now|current)$/i;

/** "2025-09-01" | "2025-09" | "9/2025" | "09/2025" | "2025" -> "YYYY-MM-01" ("" when not a date). */
function toMonthValue(text) {
  const s = String(text || "").trim();
  let m = s.match(/^(\d{4})-(\d{1,2})(?:-\d{1,2})?$/);
  if (m) return `${m[1]}-${m[2].padStart(2, "0")}-01`;
  m = s.match(/^(\d{1,2})\/(\d{4})$/);
  if (m) return `${m[2]}-${m[1].padStart(2, "0")}-01`;
  m = s.match(/^(\d{4})$/);
  if (m) return `${m[1]}-01-01`;
  return "";
}

/** Period of a CV item: its own start/end/current fields, else parsed from `duration`. */
export function getPeriod(item) {
  if (item && ("start" in item || "end" in item || "current" in item)) {
    return { start: item.start || "", end: item.end || "", current: Boolean(item.current) };
  }
  const parts = ` ${String(item?.duration || "")} `.split(/\s+-\s+|\s*[–—]\s*/).map((p) => p.trim());
  const [first = "", second = ""] = parts;
  // A lone date (e.g. a graduation "6/2024") is the end of the period.
  if (parts.length === 1) return { start: "", end: toMonthValue(first), current: PRESENT.test(first) };
  return { start: toMonthValue(first), end: toMonthValue(second), current: PRESENT.test(second) };
}

const show = (value) => {
  const m = String(value || "").match(/^(\d{4})-(\d{2})/);
  return m ? `${m[2]}/${m[1]}` : "";
};

/** "MM/YYYY - MM/YYYY", "MM/YYYY - <present>", a single date, or "" when nothing was picked. */
export function formatPeriod({ start, end, current }, presentLabel) {
  const from = show(start);
  const to = current ? presentLabel : show(end);
  if (from && to) return `${from} - ${to}`;
  return from || to;
}

/**
 * Item's text as the templates show it. Free text that is not a date (e.g. "Summer 2024") is kept as typed.
 */
export function displayDuration(item, presentLabel) {
  const period = getPeriod(item);
  const text = formatPeriod(period, presentLabel);
  const hasOwnFields = item && ("start" in item || "end" in item || "current" in item);
  return text || (hasOwnFields ? "" : item?.duration || "");
}
