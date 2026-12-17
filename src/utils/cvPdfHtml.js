// A4 at 96dpi; MARGIN is the blank strip around a page break.
const PAGE_WIDTH = 794;
const PAGE_HEIGHT = 1122;
const MARGIN = 36;

const px = (n) => `${Number(n.toFixed(2))}px`;
const escapeXml = (s) => s
  // control characters are illegal in XML and would fail the whole export
  // eslint-disable-next-line no-control-regex
  .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f￾￿]/g, "")
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Computed color as an opaque rgb() over white, or null when fully transparent. */
const solidColor = (color) => {
  const [r, g, b, a = 1] = (color.match(/[\d.]+/g) || []).map(Number);
  if (b === undefined || a === 0) return null;
  return `rgb(${[r, g, b].map((c) => Math.round(c * a + 255 * (1 - a))).join(",")})`;
};

/** Background and borders of one element; `from`/`to` are the part of it that falls on the page. */
const boxItem = (el, view) => {
  const rect = el.getBoundingClientRect();
  const cs = view.getComputedStyle(el);
  const background = solidColor(cs.backgroundColor);
  const borders = ["top", "right", "bottom", "left"].map((side) => ({
    side, width: parseFloat(cs.getPropertyValue(`border-${side}-width`)) || 0,
    color: solidColor(cs.getPropertyValue(`border-${side}-color`)),
  })).filter((b) => b.width && b.color);
  if (!rect.width || !rect.height || (!background && !borders.length)) return null;
  return {
    top: rect.top,
    bottom: rect.bottom,
    splittable: rect.height > 60,
    draw: (dy, from, to) => {
      const shown = borders.filter((b) => !(b.side === "top" && from > rect.top) && !(b.side === "bottom" && to < rect.bottom));
      const thickness = (...sides) => shown.filter((b) => sides.includes(b.side)).reduce((sum, b) => sum + b.width, 0);
      return `<div style="left:${px(rect.left)};top:${px(from + dy)};width:${px(rect.width - thickness("left", "right"))};`
        + `height:${px(to - from - thickness("top", "bottom"))};`
        + (background ? `background-color:${background};` : "")
        + (parseFloat(cs.borderTopLeftRadius) ? `border-radius:${px(Math.min(parseFloat(cs.borderTopLeftRadius), rect.height / 2))};` : "")
        + shown.map((b) => `border-${b.side}:${px(b.width)} solid ${b.color};`).join("")
        + `"></div>`;
    },
  };
};

/** Font Awesome glyph as a small PNG: the server does not have that font. */
const iconItem = (el, view) => {
  const before = view.getComputedStyle(el, "::before");
  const glyph = before.content.match(/^"(.+?)"/)?.[1];
  const rect = el.getBoundingClientRect();
  if (!glyph || !rect.width || !rect.height) return null;
  const scale = 4;
  const canvas = el.ownerDocument.createElement("canvas");
  canvas.width = Math.ceil(rect.width * scale);
  canvas.height = Math.ceil(rect.height * scale);
  const ctx = canvas.getContext("2d");
  ctx.font = `${before.fontWeight} ${parseFloat(before.fontSize) * scale}px ${before.fontFamily}`;
  ctx.fillStyle = before.color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(glyph, canvas.width / 2, canvas.height / 2);
  const src = canvas.toDataURL("image/png");
  return {
    top: rect.top,
    bottom: rect.bottom,
    draw: (dy) => `<img alt="" src="${src}" style="left:${px(rect.left)};top:${px(rect.top + dy)};width:${px(rect.width)};height:${px(rect.height)}" />`,
  };
};

/** One item per word, so justified and wrapped lines land exactly where the browser put them. */
const wordItems = (node, view) => {
  const el = node.parentElement;
  const cs = view.getComputedStyle(el);
  const range = node.ownerDocument.createRange();
  const words = [];
  let word = null;
  let offset = 0;
  for (const char of node.data) {
    range.setStart(node, offset);
    offset += char.length;
    range.setEnd(node, offset);
    if (/\s/.test(char)) { word = null; continue; }
    const rect = range.getClientRects()[0];
    if (!rect) { if (word) word.text += char; continue; }
    if (!word || Math.abs(rect.top - word.top) > 1) { // a long link can break mid-word onto the next line
      word = { text: "", left: rect.left, top: rect.top, height: rect.height };
      words.push(word);
    }
    word.text += char;
  }
  const href = el.closest("a[href]")?.href;
  const style = `font-size:${cs.fontSize};font-weight:${Number(cs.fontWeight) >= 600 ? 700 : 400};color:${solidColor(cs.color)};`
    + (cs.letterSpacing !== "normal" ? `letter-spacing:${cs.letterSpacing};` : "")
    + (cs.textTransform !== "none" ? `text-transform:${cs.textTransform};` : "");
  return words.map((w) => {
    const text = escapeXml(w.text.normalize("NFC")) + " "; // a real space keeps copied / ATS-read words apart
    return {
      top: w.top,
      // a heading must not be left alone at the foot of a page
      bottom: w.top + w.height + (el.closest("h1,h2,h3") ? 40 : 0),
      draw: (dy) => `<div style="left:${px(w.left)};top:${px(w.top + dy)};line-height:${px(w.height)};${style}">`
        + (/^https?:/.test(href || "") ? `<a href="${escapeXml(href)}">${text}</a>` : text) + "</div>",
    };
  });
};

/** Page start positions; a break moves up until it cuts no line of text, tag or icon. */
const pageStarts = (items) => {
  const end = Math.max(0, ...items.map((i) => i.bottom));
  const whole = items.filter((i) => !i.splittable);
  const starts = [0];
  for (;;) {
    const start = starts[starts.length - 1];
    const room = PAGE_HEIGHT - (starts.length > 1 ? MARGIN : 0);
    if (end - start <= room) return starts;
    let cut = start + room - MARGIN;
    for (let hit = true; hit;) {
      const at = cut;
      hit = whole.find((i) => i.top > start && i.top < at && i.bottom > at);
      if (hit) cut = hit.top;
    }
    starts.push(cut);
  }
};

/**
 * Turns a CV preview into XHTML for the backend's PDF renderer. That renderer has none of the site's CSS and no
 * flex/grid, so the browser lays the CV out at A4 width and every box, icon and word is sent with its final position.
 */
export async function buildCvPdfHtml(preview, title) {
  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.style.cssText = `position:fixed;left:-10000px;top:0;width:${PAGE_WIDTH}px;height:${PAGE_HEIGHT}px;border:0;`;
  document.body.appendChild(frame);
  try {
    const doc = frame.contentDocument;
    const view = frame.contentWindow;
    const styles = [...document.querySelectorAll('link[rel="stylesheet"], style')].map((n) => n.outerHTML).join("");
    doc.open();
    doc.write(`<!DOCTYPE html><html><head><meta charset="utf-8" />${styles}<style>
      html, body { margin: 0; overflow: hidden; }
      #cv-print > * { width: ${PAGE_WIDTH}px !important; max-width: none !important; min-height: 0 !important;
        margin: 0 !important; border: 0 !important; }
      #cv-print .truncate { white-space: normal; overflow: visible; overflow-wrap: anywhere; }
    </style></head><body><div id="cv-print">${preview.innerHTML}</div></body></html>`);
    doc.close();
    await Promise.all([...doc.querySelectorAll('link[rel="stylesheet"]')].map((l) =>
      l.sheet ? null : new Promise((resolve) => { l.onload = l.onerror = resolve; })));
    doc.body.getBoundingClientRect(); // layout now, so the fonts in use start loading before we wait for them
    await doc.fonts?.ready;

    const items = [];
    const walker = doc.createTreeWalker(doc.querySelector("#cv-print > *"), view.NodeFilter.SHOW_ELEMENT | view.NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (node.nodeType === 3) items.push(...wordItems(node, view));
      else items.push(boxItem(node, view), node.tagName === "I" ? iconItem(node, view) : null);
    }
    const drawn = items.filter(Boolean);
    const starts = pageStarts(drawn);
    const pages = starts.map((start, n) => {
      const next = starts[n + 1] ?? Infinity;
      const dy = (n ? MARGIN : 0) - start;
      return drawn.map((i) => {
        if (!i.splittable) return i.top >= start && i.top < next ? i.draw(dy, i.top, i.bottom) : "";
        return i.top < next && i.bottom > start ? i.draw(dy, Math.max(i.top, start), Math.min(i.bottom, next)) : "";
      }).join("");
    });

    return `<!DOCTYPE html><html xmlns="http://www.w3.org/1999/xhtml"><head><meta charset="utf-8" /><title>${escapeXml(title)}</title><style>
      @page { size: A4; margin: 0; }
      body { margin: 0; font-family: 'Roboto', 'Noto Sans', sans-serif; }
      .page { position: relative; width: ${PAGE_WIDTH}px; height: ${PAGE_HEIGHT}px; overflow: hidden; }
      .page + .page { page-break-before: always; }
      .page div, .page img { position: absolute; white-space: pre; }
      a { color: inherit; text-decoration: none; }
    </style></head><body>${pages.map((p) => `<div class="page">${p}</div>`).join("")}</body></html>`;
  } finally {
    frame.remove();
  }
}
