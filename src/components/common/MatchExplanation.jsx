import React from "react";
import { useTranslation } from "react-i18next";
import { parseMatchExplanation } from "utils/matchExplanation";

/** Why the AI gave this fit level, in plain words. `compact` is for list rows and cards. */
export default function MatchExplanation({ text, compact = false }) {
  const { t } = useTranslation();
  if (!text) return null;
  const m = parseMatchExplanation(text);
  if (!m) return <p className="text-xs text-gray-700 whitespace-pre-line">{text}</p>;

  const more = (count) => (count > 0 ? t("match_more", "và {{count}} yêu cầu khác", { count }) : "");
  const label = (i) => (i.important ? `${i.name} (${t("match_important", "quan trọng")})` : i.name);
  const notes = [
    m.level && t("match_level_gap", "Cấp độ {{has}}, tin cần {{needs}}", m.level),
    m.years > 0 && t("match_years_gap", "Thiếu khoảng {{count}} năm kinh nghiệm", { count: m.years }),
  ].filter(Boolean);
  const metText = t("match_met", "Đáp ứng {{met}}/{{total}} yêu cầu", { met: m.met, total: m.total });

  if (compact) {
    const named = m.missing.slice(0, 2);
    const shown = named.map(label).join(", ");
    const hidden = m.missing.length - named.length + m.moreMissing;
    return (
      <div className="text-xs text-gray-600 space-y-0.5">
        <p className="font-bold text-gray-800">{metText}</p>
        {shown && (
          <p className="line-clamp-2">
            <span className="font-semibold text-red-600">{t("match_missing", "Còn thiếu")}:</span> {shown}
            {" "}{more(hidden)}
          </p>
        )}
        {notes.length > 0 && <p>{notes.join(" · ")}</p>}
      </div>
    );
  }

  const chips = (list, cls) => list.map((i, idx) => (
    <span key={idx} className={`text-xs font-semibold px-2.5 py-1 rounded-lg border ${cls}`}>
      {label(i)}
    </span>
  ));

  return (
    <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 text-xs text-gray-700 space-y-3">
      <p className="text-sm font-bold text-gray-900">{metText}</p>
      {m.missing.length > 0 && (
        <div>
          <p className="font-bold text-red-600 mb-1.5">{t("match_missing", "Còn thiếu")}</p>
          <div className="flex flex-wrap items-center gap-1.5">
            {chips(m.missing, "bg-red-50 text-red-700 border-red-200")}
            <span>{more(m.moreMissing)}</span>
          </div>
        </div>
      )}
      {m.matched.length > 0 && (
        <div>
          <p className="font-bold text-emerald-700 mb-1.5">{t("match_matched", "Đã đáp ứng")}</p>
          <div className="flex flex-wrap items-center gap-1.5">
            {chips(m.matched, "bg-emerald-50 text-emerald-800 border-emerald-200")}
            <span>{more(m.met - m.matched.length)}</span>
          </div>
        </div>
      )}
      {notes.length > 0 && <p><span className="font-bold text-amber-700">{t("match_note", "Lưu ý")}:</span> {notes.join(" · ")}</p>}
    </div>
  );
}
