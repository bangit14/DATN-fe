// At or above this share of the model's attention, one missing requirement can decide the level by itself.
const IMPORTANT_WEIGHT = 20;

/**
 * Reads the text ApplicationMatcher.explain (backend) stores into the few facts an employer needs.
 * Weights, coverage and CV evidence are model internals and stay out. Returns null for an unknown format.
 */
export function parseMatchExplanation(text) {
  const counts = text?.match(/Đáp ứng (\d+)\/(\d+) yêu cầu/);
  if (!counts) return null;
  const met = Number(counts[1]);
  const total = Number(counts[2]);

  const items = [...text.matchAll(/^([✔✘]) .*?\[(?:Bắt buộc|Ưu tiên)\] (.+) \(trọng số (\d+)%\)\s*$/gm)]
    .map(([, mark, name, weight]) => ({ name, met: mark === "✔", important: Number(weight) >= IMPORTANT_WEIGHT }));
  let missing = items.filter((i) => !i.met);
  let moreMissing = Math.max(0, total - met - missing.length);
  if (!missing.length && moreMissing) {
    // only the summary names them (3 at most); a name may contain commas, so it is not split
    const names = text.match(/Chưa đáp ứng: (.+?)\.(?=\s|$)/)?.[1];
    if (names) missing = [{ name: names, met: false, important: false }];
    moreMissing = names ? Math.max(0, total - met - 3) : moreMissing;
  }

  const level = text.match(/cấp độ thấp hơn yêu cầu \((\S+) < (\S+)\)/);
  const years = Number(text.match(/thiếu khoảng (\d+) năm/)?.[1] || 0);
  return {
    met, total, missing, moreMissing,
    matched: items.filter((i) => i.met),
    level: level && { has: level[1], needs: level[2] },
    years,
  };
}
