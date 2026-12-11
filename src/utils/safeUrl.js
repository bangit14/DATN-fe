/** Returns the url only when it is http(s)/mailto/relative; anything else (javascript:, data:...) becomes "#". */
export function safeUrl(url) {
  if (!url || typeof url !== "string") return "#";
  try {
    const parsed = new URL(url, window.location.origin);
    return ["http:", "https:", "mailto:"].includes(parsed.protocol) ? url : "#";
  } catch {
    return "#";
  }
}

export default safeUrl;
