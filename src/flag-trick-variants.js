// Generates textbook-style 6-choice "Find the True Flag" trick distractors:
// - type2 (#유형2): Inner pattern / stripe orientation / structural band change
// - type3 (#유형3): Flipped / mirrored / upside-down motif or asymmetric layout
// - type4 (#유형4): Emblem replaced with a different heraldic symbol (or added)
// - type5 (#유형5): Stripe or emblem thickness/scale >2x thinner or >2x thicker
// - type6 (#유형6): Same exact flag colours painted in swapped/cycled positions

const NAMED_HEX = {
  red: "#ff0000",
  white: "#ffffff",
  black: "#000000",
  blue: "#0000ff",
  green: "#008000",
  yellow: "#ffff00",
  gold: "#ffd700",
  gray: "#808080",
  grey: "#808080",
  olive: "#808000",
  purple: "#800080",
  navy: "#000080",
  maroon: "#800000",
  orange: "#ffa500",
};

export const TRICK_VARIANT_HINTS = {
  type2: {
    badge: { ko: "#유형2 패턴 변형", en: "Pattern change" },
    hint: {
      ko: "줄무늬 방향이나 내부 패턴 구성이 실제 국기와 달라요!",
      en: "The stripe direction or inner pattern is different from the real flag!",
    },
  },
  type3: {
    badge: { ko: "#유형3 문양 뒤집기", en: "Flipped layout" },
    hint: {
      ko: "국기의 좌우·상하 방향이나 문양이 반대로 뒤집혀 있어요!",
      en: "The flag direction or emblem is flipped backwards or upside down!",
    },
  },
  type4: {
    badge: { ko: "#유형4 다른 문양", en: "Swapped symbol" },
    hint: {
      ko: "원래 국기와 다른 문양으로 바뀌어 있거나 없는 문양이 들어 있어요!",
      en: "The emblem has been replaced with a different symbol!",
    },
  },
  type5: {
    badge: { ko: "#유형5 굵기·크기 변형", en: "Thickness / size" },
    hint: {
      ko: "줄무늬 굵기나 문양 크기가 실제 국기보다 2배 이상 얇거나 두꺼워요!",
      en: "A stripe width or emblem size is over 2× thinner or thicker than normal!",
    },
  },
  type6: {
    badge: { ko: "#유형6 색상 배치 변형", en: "Swapped colours" },
    hint: {
      ko: "사용된 색상은 같지만 색이 칠해진 위치나 순서가 바뀌었어요!",
      en: "It uses the right colours, but their painted positions are swapped!",
    },
  },
};

export function normalizeSvgHex(raw) {
  if (!raw) return null;
  let c = String(raw).trim().toLowerCase();
  if (c === "none" || c === "transparent" || c === "currentcolor" || c.startsWith("url(")) return null;
  if (NAMED_HEX[c]) return NAMED_HEX[c];
  if (/^#[0-9a-f]{3}$/.test(c)) {
    return "#" + c[1] + c[1] + c[2] + c[2] + c[3] + c[3];
  }
  if (/^#[0-9a-f]{6}$/.test(c)) return c;
  return null;
}

function hexToRgb(hex) {
  return [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
}

function colorDistSq(a, b) {
  const ra = hexToRgb(a);
  const rb = hexToRgb(b);
  return (ra[0] - rb[0]) ** 2 + (ra[1] - rb[1]) ** 2 + (ra[2] - rb[2]) ** 2;
}

// If an SVG relies on SVG's initial default fill="black" on un-inherited shapes
// (e.g. ps.svg, sy.svg, ke.svg), explicitly set fill="#000000" on <svg> so
// palette extraction and colour swapping include the black band accurately.
export function ensureExplicitBlackFill(svgText) {
  const raw = String(svgText || "");
  if (/<svg[^>]*\bfill=/i.test(raw)) return raw;
  const stripped = raw
    .replace(/<defs[\s\S]*?<\/defs>/gi, "")
    .replace(/<clipPath[\s\S]*?<\/clipPath>/gi, "")
    .replace(/<mask[\s\S]*?<\/mask>/gi, "");

  const stack = [false];
  let hasImplicitBlack = false;
  for (const m of stripped.matchAll(/<\/?([a-zA-Z0-9]+)\b([^>]*)>/g)) {
    const full = m[0];
    const tag = m[1].toLowerCase();
    const attrs = m[2];
    const selfClose = full.endsWith("/>");
    const isClose = full.startsWith("</");
    if (isClose) {
      if (tag === "g" && stack.length > 1) stack.pop();
    } else if (tag === "g") {
      const inherited = stack[stack.length - 1] || /\bfill=/i.test(attrs);
      if (!selfClose) stack.push(inherited);
    } else if (["path", "rect", "circle", "polygon", "ellipse"].includes(tag)) {
      if (!stack[stack.length - 1] && !/\bfill=/i.test(attrs)) {
        hasImplicitBlack = true;
        break;
      }
    }
  }
  if (!hasImplicitBlack) return raw;
  return raw.replace(/<svg\b/i, '<svg fill="#000000"');
}

export function extractFlagPalette(svgText) {
  const normalized = ensureExplicitBlackFill(svgText);
  // Ignore invisible <clipPath> / <mask> geometry (e.g. bj.svg clipPath fill="gray")
  const visibleOnly = normalized
    .replace(/<clipPath[\s\S]*?<\/clipPath>/gi, "")
    .replace(/<mask[\s\S]*?<\/mask>/gi, "");

  const rawTokens = [];
  for (const m of visibleOnly.matchAll(/\b(?:fill|stroke|stop-color)=["']([^"']+)["']/gi)) {
    const hex = normalizeSvgHex(m[1]);
    if (hex) rawTokens.push(hex);
  }
  const clusters = [];
  for (const hex of rawTokens) {
    const existing = clusters.find((cl) => colorDistSq(cl.canonical, hex) <= 28 ** 2);
    if (existing) {
      existing.members.add(hex);
      existing.count += 1;
    } else {
      clusters.push({ canonical: hex, members: new Set([hex]), count: 1 });
    }
  }
  if (clusters.length < 2) {
    const fallback = clusters[0]?.canonical === "#ffffff" ? "#d52b1e" : "#ffffff";
    clusters.push({ canonical: fallback, members: new Set([fallback]), count: 0 });
  }
  return clusters;
}

export function svgToDataUrl(svgText) {
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(String(svgText || "").trim());
}

function wrapSvg(inner) {
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 640 480">${inner}</svg>`;
}

// Parse <svg> into root inherited attrs, lifted <defs>/<marker> blocks, and visual body
function parseSvgParts(svgText) {
  const text = ensureExplicitBlackFill(svgText);
  const openTag = text.match(/<svg[^>]*>/i)?.[0] || "";
  const rootFillMatch = openTag.match(/\bfill=["']([^"']+)["']/i);
  const rootFillAttr = rootFillMatch ? ` fill="${rootFillMatch[1]}"` : "";

  let inner = text
    .replace(/^[\s\S]*?<svg[^>]*>/i, "")
    .replace(/<\/svg>\s*$/i, "")
    .trim();

  const lifted = [];
  inner = inner.replace(/<defs\b[^>]*>([\s\S]*?)<\/defs>/gi, (_, content) => {
    lifted.push(content.trim());
    return "";
  });
  inner = inner.replace(/<marker\b[\s\S]*?<\/marker>/gi, (block) => {
    lifted.push(block.trim());
    return "";
  });

  return {
    defs: lifted.join("\n"),
    body: inner.trim(),
    rootFillAttr,
  };
}

function swapSvgColors(svgText, mappingFn) {
  const normalized = ensureExplicitBlackFill(svgText);
  // Protect <clipPath> and <mask> blocks from colour replacement
  const protectedBlocks = [];
  const masked = normalized.replace(/<(clipPath|mask)\b[\s\S]*?<\/\1>/gi, (block) => {
    const token = `__CLIP_PROTECT_${protectedBlocks.length}__`;
    protectedBlocks.push(block);
    return token;
  });

  const swapped = masked.replace(
    /\b(fill|stroke|stop-color)=(["'])([^"']+)\2/gi,
    (full, attr, quote, val) => {
      const hex = normalizeSvgHex(val);
      if (!hex) return full;
      const next = mappingFn(hex);
      return next ? `${attr}=${quote}${next}${quote}` : full;
    }
  );

  return swapped.replace(/__CLIP_PROTECT_(\d+)__/g, (_, idx) => protectedBlocks[Number(idx)]);
}

// Crisp heraldic motif paths centered around (0, 0) within radius ~70
function motifMarkup(kind, fill, stroke = "none") {
  const strokeAttr = stroke !== "none" ? ` stroke="${stroke}" stroke-width="4"` : "";
  switch (kind) {
    case "star5":
      return `<polygon fill="${fill}"${strokeAttr} points="0,-72 17,-23 69,-22 27,9 42,58 0,28 -42,58 -27,9 -69,-22 -17,-23"/>`;
    case "star8":
      return `<polygon fill="${fill}"${strokeAttr} points="0,-74 16,-28 52,-52 28,-16 74,0 28,16 52,52 16,28 0,74 -16,28 -52,52 -28,16 -74,0 -28,-16 -52,-52 -16,-28"/>`;
    case "crescent":
      return `<path fill="${fill}"${strokeAttr} d="M24,-56 A62,62 0 1,0 24,56 A48,48 0 1,1 24,-56 Z"/><polygon fill="${fill}" points="34,-18 40,-4 55,-4 43,5 47,19 34,10 21,19 25,5 13,-4 28,-4"/>`;
    case "diamond":
      return `<polygon fill="${fill}"${strokeAttr} points="0,-72 86,0 0,72 -86,0"/>`;
    case "cross":
      return `<path fill="${fill}"${strokeAttr} d="M-20,-64 H20 V-20 H64 V20 H20 V64 H-20 V20 H-64 V-20 H-20 Z"/>`;
    case "star6":
    default:
      return `<polygon fill="${fill}"${strokeAttr} points="0,-72 21,-36 62,-36 42,0 62,36 21,36 0,72 -21,36 -62,36 -42,0 -62,-36 -21,-36"/>`;
  }
}

// ============================================================================
// Curated Textbook-Exact Archetypes (matching the 3 uploaded textbook photos!)
// ============================================================================

const NORDIC_SPECS = {
  FI: { bg: "#ffffff", cross: "#002f6c", x: 175.5, y: 174.5, w: 131 },
  SE: { bg: "#005293", cross: "#fecb00", x: 176, y: 192, w: 96 },
  DK: { bg: "#c8102e", cross: "#ffffff", x: 205.7, y: 205.7, w: 68.6 },
  NO: { bg: "#ed2939", outer: "#ffffff", cross: "#002664", x: 180, y: 180, w: 120, innerW: 60 },
  IS: { bg: "#003897", outer: "#ffffff", cross: "#d72828", x: 180, y: 180, w: 120, innerW: 60 },
};

function buildNordicVariants(spec) {
  const { bg, cross, outer, x, y, w, innerW } = spec;
  const drawCross = (bgCol, crossCol, outerCol, cx, cy, cw, iw) => {
    let body = `<rect width="640" height="480" fill="${bgCol}"/>`;
    if (outerCol) {
      body += `<rect y="${cy}" width="640" height="${cw}" fill="${outerCol}"/><rect x="${cx}" width="${cw}" height="480" fill="${outerCol}"/>`;
      const pad = (cw - iw) / 2;
      body += `<rect y="${cy + pad}" width="640" height="${iw}" fill="${crossCol}"/><rect x="${cx + pad}" width="${iw}" height="480" fill="${crossCol}"/>`;
    } else {
      body += `<rect y="${cy}" width="640" height="${cw}" fill="${crossCol}"/><rect x="${cx}" width="${cw}" height="480" fill="${crossCol}"/>`;
    }
    return wrapSvg(body);
  };

  // #유형2: Remove vertical bar (horizontal stripe only, exact Finland textbook #6!) + split inner line (#5!)
  const v2a = wrapSvg(
    `<rect width="640" height="480" fill="${bg}"/>` +
      (outer ? `<rect y="${y}" width="640" height="${w}" fill="${outer}"/>` : "") +
      `<rect y="${outer ? y + (w - innerW) / 2 : y}" width="640" height="${outer ? innerW : w}" fill="${cross}"/>`
  );
  const v2b = wrapSvg(
    `<rect width="640" height="480" fill="${bg}"/>` +
      `<rect y="${y}" width="640" height="${w}" fill="${cross}"/><rect x="${x}" width="${w}" height="480" fill="${cross}"/>` +
      `<rect y="${y + w * 0.42}" width="640" height="${w * 0.16}" fill="${bg}"/>`
  );

  // #유형3: Nordic cross flipped to the fly (right side) instead of hoist (left)
  const rightX = 640 - x - w;
  const v3 = drawCross(bg, cross, outer, rightX, y, w, innerW);

  // #유형4: Emblem added at cross intersection
  const v4 = wrapSvg(
    drawCross(bg, cross, outer, x, y, w, innerW).replace(/^<svg[^>]*>|<\/svg>$/g, "") +
      `<g transform="translate(${x + w / 2} ${y + w / 2}) scale(0.55)">${motifMarkup("star5", bg)}</g>`
  );

  // #유형5: Over 2.2x thinner cross & ~2x thicker cross (exact Finland textbook #3 & #4!)
  const thinW = Math.round(w * 0.4);
  const thickW = Math.min(240, Math.round(w * 1.95));
  const v5Thin = drawCross(
    bg,
    cross,
    outer,
    x + (w - thinW) / 2,
    y + (w - thinW) / 2,
    thinW,
    innerW ? Math.round(innerW * 0.4) : undefined
  );
  const v5Thick = drawCross(
    bg,
    cross,
    outer,
    Math.max(40, x - (thickW - w) / 2),
    Math.max(40, y - (thickW - w) / 2),
    thickW,
    innerW ? Math.round(innerW * 1.9) : undefined
  );

  // #유형6: Inverted colours (exact Finland textbook #2!)
  const v6 = outer
    ? drawCross(cross, bg, outer, x, y, w, innerW)
    : drawCross(cross, bg, null, x, y, w);

  return [
    { variantType: "type2", svg: v2a },
    { variantType: "type2", svg: v2b },
    { variantType: "type3", svg: v3 },
    { variantType: "type4", svg: v4 },
    { variantType: "type5", svg: v5Thin },
    { variantType: "type5", svg: v5Thick },
    { variantType: "type6", svg: v6 },
  ];
}

// Plain 2-band horizontal flags: custom 5-type variants so none ever collide
const TWO_BAND_SPECS = {
  ID: { top: "#e70011", bot: "#ffffff" },
  MC: { top: "#f31830", bot: "#ffffff" },
  PL: { top: "#ffffff", bot: "#dc143c" },
  UA: { top: "#0057b8", bot: "#ffd700" },
};

function buildTwoBandVariants(spec) {
  const { top, bot } = spec;
  const starCol = top === "#ffffff" ? bot : top;
  const starBg = top === "#ffffff" ? top : bot;
  return [
    // #유형2: Vertical 2-band split instead of horizontal
    {
      variantType: "type2",
      svg: wrapSvg(`<rect width="320" height="480" fill="${top}"/><rect x="320" width="320" height="480" fill="${bot}"/>`),
    },
    // #유형3: Diagonal 2-triangle split
    {
      variantType: "type3",
      svg: wrapSvg(`<polygon fill="${top}" points="0,0 640,0 0,480"/><polygon fill="${bot}" points="640,0 640,480 0,480"/>`),
    },
    // #유형4: Central star emblem
    {
      variantType: "type4",
      svg: wrapSvg(
        `<rect width="640" height="240" fill="${top}"/><rect y="240" width="640" height="240" fill="${bot}"/>` +
          `<g transform="translate(320 240) scale(0.9)">${motifMarkup("star5", starCol, starBg)}</g>`
      ),
    },
    // #유형5: Top stripe >2.5x thinner than bottom stripe (104px vs 376px)
    {
      variantType: "type5",
      svg: wrapSvg(`<rect width="640" height="104" fill="${top}"/><rect y="104" width="640" height="376" fill="${bot}"/>`),
    },
    // #유형6: Top and bottom colours swapped
    {
      variantType: "type6",
      svg: wrapSvg(`<rect width="640" height="240" fill="${bot}"/><rect y="240" width="640" height="240" fill="${top}"/>`),
    },
  ];
}

function buildTunisiaVariants() {
  const baseDisc = `<path fill="#e70013" d="M0 0h640v480H0z"/><circle cx="320" cy="240" r="120" fill="#fff"/>`;
  const crescentRight = `<circle cx="320" cy="240" r="90" fill="#e70013"/><circle cx="344" cy="240" r="72" fill="#fff"/>`;
  const starNormal = `<g transform="translate(346 240) scale(0.62) rotate(-18)">${motifMarkup("star5", "#e70013")}</g>`;

  return [
    // #유형2: Red top/bottom horizontal stripes over white background
    {
      variantType: "type2",
      svg: wrapSvg(
        `<rect width="640" height="480" fill="#fff"/><rect width="640" height="90" fill="#e70013"/><rect y="390" width="640" height="90" fill="#e70013"/>${crescentRight}${starNormal}`
      ),
    },
    // #유형3: Crescent & star flipped to open LEFT (exact textbook #2!) & rotated 90° DOWN (exact textbook #6!)
    {
      variantType: "type3",
      svg: wrapSvg(
        `${baseDisc}<g transform="translate(640 0) scale(-1 1)">${crescentRight}${starNormal}</g>`
      ),
    },
    {
      variantType: "type3",
      svg: wrapSvg(
        `${baseDisc}<g transform="translate(560 -80) rotate(90)">${crescentRight}${starNormal}</g>`
      ),
    },
    // #유형4: 5-point star replaced by 8-point sun
    {
      variantType: "type4",
      svg: wrapSvg(
        `${baseDisc}${crescentRight}<g transform="translate(350 240) scale(0.54)">${motifMarkup("star8", "#e70013")}</g>`
      ),
    },
    // #유형5: Star >2.3x smaller (exact textbook #1 & #4!)
    {
      variantType: "type5",
      svg: wrapSvg(
        `${baseDisc}${crescentRight}<g transform="translate(350 240) scale(0.26)">${motifMarkup("star5", "#e70013")}</g>`
      ),
    },
    // #유형6: Red & white swapped
    {
      variantType: "type6",
      svg: wrapSvg(
        `<rect width="640" height="480" fill="#fff"/><circle cx="320" cy="240" r="120" fill="#e70013"/><circle cx="320" cy="240" r="90" fill="#fff"/><circle cx="344" cy="240" r="72" fill="#e70013"/><g transform="translate(346 240) scale(0.62) rotate(-18)">${motifMarkup("star5", "#fff")}</g>`
      ),
    },
  ];
}

function buildTanzaniaVariants() {
  const makeTz = (topLeft, botRight, bandCol, borderCol, flipDiag = false, bandScale = 1, extra = "") => {
    const bw = 62 * bandScale;
    const fw = 17 * bandScale;
    const inner =
      `<polygon fill="${topLeft}" points="0,0 640,0 0,480"/>` +
      `<polygon fill="${botRight}" points="640,0 640,480 0,480"/>` +
      `<line x1="-40" y1="510" x2="680" y2="-30" stroke="${borderCol}" stroke-width="${bw + fw * 2}"/>` +
      `<line x1="-40" y1="510" x2="680" y2="-30" stroke="${bandCol}" stroke-width="${bw}"/>` +
      extra;
    return wrapSvg(flipDiag ? `<g transform="translate(640 0) scale(-1 1)">${inner}</g>` : inner);
  };

  return [
    // #유형2: Horizontal 3-stripe pattern instead of diagonal
    {
      variantType: "type2",
      svg: wrapSvg(
        `<rect width="640" height="175" fill="#090"/><rect y="175" width="640" height="130" fill="#ff0"/><rect y="195" width="640" height="90" fill="#000001"/><rect y="305" width="640" height="175" fill="#09f"/>`
      ),
    },
    // #유형3: Diagonal running top-left to bottom-right (exact textbook #3 & #6!)
    { variantType: "type3", svg: makeTz("#090", "#09f", "#000001", "#ff0", true) },
    // #유형4: Yellow 5-point star added in upper-left green field
    {
      variantType: "type4",
      svg: makeTz(
        "#090",
        "#09f",
        "#000001",
        "#ff0",
        false,
        1,
        `<g transform="translate(135 115) scale(0.75)">${motifMarkup("star5", "#ff0")}</g>`
      ),
    },
    // #유형5: Diagonal band >2.3x thinner
    { variantType: "type5", svg: makeTz("#090", "#09f", "#000001", "#ff0", false, 0.4) },
    // #유형6: Green & blue swapped (textbook #1) AND black & yellow swapped (textbook #5!)
    { variantType: "type6", svg: makeTz("#09f", "#090", "#000001", "#ff0", false) },
    { variantType: "type6", svg: makeTz("#090", "#09f", "#ff0", "#000001", false) },
  ];
}

function buildUkVariants() {
  const whiteSaltire = `<path fill="#FFF" d="m75 0 244 181L562 0h78v62L400 241l240 178v61h-80L320 301 81 480H0v-60l239-178L0 64V0z"/>`;
  const redSaltire = `<path fill="#C8102E" d="m424 281 216 159v40L369 281zm-184 20 6 35L54 480H0zM640 0v3L391 191l2-44L590 0zM0 0l239 176h-60L0 42z"/>`;
  const whiteCross = `<path fill="#FFF" d="M241 0v480h160V0zM0 160v160h640V160z"/>`;
  const redCross = `<path fill="#C8102E" d="M0 193v96h640v-96zM273 0v480h96V0z"/>`;

  return [
    // #유형2: Diagonal red saltire missing (exact textbook #4 & #5!) & white borders missing (textbook #6!)
    { variantType: "type2", svg: wrapSvg(`<rect width="640" height="480" fill="#012169"/>${whiteSaltire}${whiteCross}${redCross}`) },
    { variantType: "type2", svg: wrapSvg(`<rect width="640" height="480" fill="#012169"/>${redSaltire}${redCross}`) },
    // #유형3: Asymmetric St George cross shifted left like a Nordic cross
    {
      variantType: "type3",
      svg: wrapSvg(
        `<rect width="640" height="480" fill="#012169"/>${whiteSaltire}${redSaltire}<path fill="#FFF" d="M150 0v480h150V0zM0 165v150h640V165z"/><path fill="#C8102E" d="M0 195v90h640v-90zM180 0v480h90V0z"/>`
      ),
    },
    // #유형4: Central star emblem at cross intersection
    {
      variantType: "type4",
      svg: wrapSvg(
        `<rect width="640" height="480" fill="#012169"/>${whiteSaltire}${redSaltire}${whiteCross}${redCross}<g transform="translate(320 240) scale(0.65)">${motifMarkup("star8", "#FFF")}</g>`
      ),
    },
    // #유형5: Central cross >2.3x thinner
    {
      variantType: "type5",
      svg: wrapSvg(
        `<rect width="640" height="480" fill="#012169"/>${whiteSaltire}${redSaltire}<path fill="#FFF" d="M292 0v480h56V0zM0 212v56h640v-56z"/><path fill="#C8102E" d="M0 222v36h640v-36zM302 0v480h36V0z"/>`
      ),
    },
    // #유형6: Blue & Red swapped (exact textbook #1 & #3!)
    {
      variantType: "type6",
      svg: wrapSvg(
        `<rect width="640" height="480" fill="#C8102E"/>${whiteSaltire}<path fill="#012169" d="m424 281 216 159v40L369 281zm-184 20 6 35L54 480H0zM640 0v3L391 191l2-44L590 0zM0 0l239 176h-60L0 42z"/>${whiteCross}<path fill="#012169" d="M0 193v96h640v-96zM273 0v480h96V0z"/>`
      ),
    },
  ];
}

const STAR_TRICOLOR_SPECS = {
  CM: { c1: "#007a5e", c2: "#ce1126", c3: "#fcd116", star: "#fcd116" },
  SN: { c1: "#00853f", c2: "#fdef42", c3: "#e31b23", star: "#00853f" },
  GH: { c1: "#ce1126", c2: "#fcd116", c3: "#006b3f", star: "#000001", horizontal: true },
};

function buildStarTricolorVariants(spec) {
  const { c1, c2, c3, star, horizontal = false } = spec;
  const bands = (a, b, c, horiz, midRatio = 1 / 3) => {
    const side = (1 - midRatio) / 2;
    if (horiz) {
      const h1 = 480 * side;
      const h2 = 480 * midRatio;
      return `<rect width="640" height="${h1}" fill="${a}"/><rect y="${h1}" width="640" height="${h2}" fill="${b}"/><rect y="${h1 + h2}" width="640" height="${h1}" fill="${c}"/>`;
    }
    const w1 = 640 * side;
    const w2 = 640 * midRatio;
    return `<rect width="${w1}" height="480" fill="${a}"/><rect x="${w1}" width="${w2}" height="480" fill="${b}"/><rect x="${w1 + w2}" width="${w1}" height="480" fill="${c}"/>`;
  };

  return [
    // #유형2: Vertical <-> Horizontal stripes flipped (exact Cameroon textbook #6!)
    {
      variantType: "type2",
      svg: wrapSvg(`${bands(c1, c2, c3, !horizontal)}<g transform="translate(320 240) scale(0.8)">${motifMarkup("star5", star)}</g>`),
    },
    // #유형3: Upside-down 5-point star (exact Cameroon textbook #2!)
    {
      variantType: "type3",
      svg: wrapSvg(`${bands(c1, c2, c3, horizontal)}<g transform="translate(320 240) scale(0.8) rotate(180)">${motifMarkup("star5", star)}</g>`),
    },
    // #유형4: 5-point star replaced by crescent & star
    {
      variantType: "type4",
      svg: wrapSvg(`${bands(c1, c2, c3, horizontal)}<g transform="translate(320 240) scale(0.82)">${motifMarkup("crescent", star)}</g>`),
    },
    // #유형5: Middle band & star >2.3x narrower/smaller
    {
      variantType: "type5",
      svg: wrapSvg(`${bands(c1, c2, c3, horizontal, 0.14)}<g transform="translate(320 240) scale(0.36)">${motifMarkup("star5", star)}</g>`),
    },
    // #유형6: Band & star colours swapped (exact Cameroon textbook #4 & #5!)
    {
      variantType: "type6",
      svg: wrapSvg(`${bands(c2, c1, c3, horizontal)}<g transform="translate(320 240) scale(0.8)">${motifMarkup("star5", star)}</g>`),
    },
    {
      variantType: "type6",
      svg: wrapSvg(`${bands(c1, c3, c2, horizontal)}<g transform="translate(320 240) scale(0.8)">${motifMarkup("star5", c2)}</g>`),
    },
  ];
}

function buildSouthAfricaVariants() {
  const makeZa = ({ top = "#e1392d", bot = "#000c8a", tri = "#000001", gold = "#ffb915", yCol = "#007847", flipX = false, thin = false, extra = "" } = {}) => {
    const body = thin
      ? `<rect width="640" height="240" fill="${top}"/><rect y="240" width="640" height="240" fill="${bot}"/>` +
        `<polygon fill="#fff" points="0,0 56,0 320,214 640,214 640,266 320,266 56,480 0,480"/>` +
        `<polygon fill="${yCol}" points="0,18 38,0 316,224 640,224 640,256 316,256 38,480 0,462"/>` +
        `<polygon fill="${gold}" points="0,46 218,240 0,434"/>` +
        `<polygon fill="${tri}" points="0,78 182,240 0,402"/>` +
        extra
      : `<rect width="640" height="240" fill="${top}"/><rect y="240" width="640" height="240" fill="${bot}"/>` +
        `<polygon fill="#fff" points="0,0 105,0 336,174 640,174 640,306 336,306 105,480 0,480"/>` +
        `<polygon fill="${yCol}" points="0,0 74,0 326,192 640,192 640,288 326,288 74,480 0,480"/>` +
        `<polygon fill="${gold}" points="0,56 244,240 0,424"/>` +
        `<polygon fill="${tri}" points="0,96 192,240 0,384"/>` +
        extra;
    return wrapSvg(flipX ? `<g transform="translate(640 0) scale(-1 1)">${body}</g>` : body);
  };

  return [
    // #유형2: Horizontal 3-band pattern without left hoist triangle
    {
      variantType: "type2",
      svg: wrapSvg(
        `<rect width="640" height="160" fill="#e1392d"/><rect y="160" width="640" height="160" fill="#fff"/><rect y="182" width="640" height="116" fill="#007847"/><rect y="320" width="640" height="160" fill="#000c8a"/>`
      ),
    },
    // #유형3: Y-pall flipped right-to-left (exact textbook #2 & #5!)
    { variantType: "type3", svg: makeZa({ flipX: true }) },
    // #유형4: Gold 5-point star inside black triangle
    {
      variantType: "type4",
      svg: makeZa({ extra: `<g transform="translate(76 240) scale(0.55)">${motifMarkup("star5", "#ffb915")}</g>` }),
    },
    // #유형5: Green Y-pall >2.3x thinner
    { variantType: "type5", svg: makeZa({ thin: true }) },
    // #유형6: Red & blue swapped (exact textbook #1!) AND black & gold swapped (exact textbook #4!)
    { variantType: "type6", svg: makeZa({ top: "#000c8a", bot: "#e1392d" }) },
    { variantType: "type6", svg: makeZa({ tri: "#ffb915", gold: "#000001" }) },
    { variantType: "type6", svg: makeZa({ yCol: "#000001", tri: "#007847" }) },
  ];
}

function buildKoreaVariants(svgText) {
  const parts = parseSvgParts(svgText);
  return [
    // #유형2: Corner trigrams aligned horizontally/vertically instead of diagonally
    {
      variantType: "type2",
      svg: wrapSvg(
        `<rect width="640" height="480" fill="#fff"/>` +
          `<circle cx="320" cy="240" r="115" fill="#cd2e3a"/><path fill="#0047a0" d="M205,240 A115,115 0 0,0 435,240 A57.5,57.5 0 0,0 320,240 A57.5,57.5 0 0,1 205,240 Z"/><circle cx="262.5" cy="240" r="57.5" fill="#cd2e3a"/>` +
          `<g fill="#000001"><rect x="75" y="70" width="96" height="16"/><rect x="75" y="94" width="96" height="16"/><rect x="75" y="118" width="96" height="16"/>` +
          `<rect x="469" y="70" width="96" height="16"/><rect x="469" y="94" width="96" height="16"/><rect x="469" y="118" width="96" height="16"/>` +
          `<rect x="75" y="350" width="96" height="16"/><rect x="75" y="374" width="96" height="16"/><rect x="75" y="398" width="96" height="16"/>` +
          `<rect x="469" y="350" width="96" height="16"/><rect x="469" y="374" width="96" height="16"/><rect x="469" y="398" width="96" height="16"/></g>`
      ),
    },
    // #유형3: Upside-down Taegeukgi (blue on top, red on bottom!)
    {
      variantType: "type3",
      svg: wrapSvg(`<defs>${parts.defs}</defs><g transform="translate(0 480) scale(1 -1)">${parts.body}</g>`),
    },
    // #유형4: Central Taegeuk replaced with a red/blue star emblem
    {
      variantType: "type4",
      svg: wrapSvg(
        `<defs>${parts.defs}</defs>${parts.body}<circle cx="320" cy="240" r="126" fill="#fff"/><g transform="translate(320 240) scale(1.25)">${motifMarkup("star5", "#cd2e3a", "#0047a0")}</g>`
      ),
    },
    // #유형5: Central Taegeuk >2.2x smaller
    {
      variantType: "type5",
      svg: wrapSvg(
        `<defs>${parts.defs}</defs>${parts.body}<circle cx="320" cy="240" r="126" fill="#fff"/><circle cx="320" cy="240" r="50" fill="#cd2e3a"/><path fill="#0047a0" d="M270,240 A50,50 0 0,0 370,240 A25,25 0 0,0 320,240 A25,25 0 0,1 270,240 Z"/><circle cx="295" cy="240" r="25" fill="#cd2e3a"/>`
      ),
    },
    // #유형6: Red & Blue swapped in Taegeuk
    {
      variantType: "type6",
      svg: swapSvgColors(svgText, (hex) => {
        if (colorDistSq(hex, "#cd2e3a") < 40 ** 2) return "#0047a0";
        if (colorDistSq(hex, "#0047a0") < 40 ** 2) return "#cd2e3a";
        return null;
      }),
    },
  ];
}

// ============================================================================
// Universal SVG Structural Variant Generator (All 198 Flags!)
// ============================================================================

// C0-continuous 3-slice piecewise warp for #유형5 (>2x thinner or >2x thicker middle)
function buildPiecewiseWarpSvg(parts, code, axis = "y", midRatio = 0.133) {
  const srcId = `fsrc-${code}`;
  const c0 = `cp0-${code}-${axis}`;
  const c1 = `cp1-${code}-${axis}`;
  const c2 = `cp2-${code}-${axis}`;

  if (axis === "y") {
    const sideH = (480 * (1 - midRatio)) / 2;
    const midH = 480 * midRatio;
    const sSide = sideH / 160;
    const sMid = midH / 160;
    const tyMid = sideH - 160 * sMid;
    const tyBot = 480 - 480 * sSide;

    return wrapSvg(
      `<defs>${parts.defs}<g id="${srcId}"${parts.rootFillAttr}>${parts.body}</g>` +
        `<clipPath id="${c0}"><rect x="0" y="0" width="640" height="${sideH.toFixed(2)}"/></clipPath>` +
        `<clipPath id="${c1}"><rect x="0" y="${sideH.toFixed(2)}" width="640" height="${midH.toFixed(2)}"/></clipPath>` +
        `<clipPath id="${c2}"><rect x="0" y="${(sideH + midH).toFixed(2)}" width="640" height="${sideH.toFixed(2)}"/></clipPath></defs>` +
        `<g clip-path="url(#${c0})"><g transform="scale(1 ${sSide.toFixed(4)})"><use href="#${srcId}" xlink:href="#${srcId}"/></g></g>` +
        `<g clip-path="url(#${c1})"><g transform="translate(0 ${tyMid.toFixed(2)}) scale(1 ${sMid.toFixed(4)})"><use href="#${srcId}" xlink:href="#${srcId}"/></g></g>` +
        `<g clip-path="url(#${c2})"><g transform="translate(0 ${tyBot.toFixed(2)}) scale(1 ${sSide.toFixed(4)})"><use href="#${srcId}" xlink:href="#${srcId}"/></g></g>`
    );
  }

  const third = 640 / 3;
  const sideW = (640 * (1 - midRatio)) / 2;
  const midW = 640 * midRatio;
  const sSide = sideW / third;
  const sMid = midW / third;
  const txMid = sideW - third * sMid;
  const txRight = 640 - 640 * sSide;

  return wrapSvg(
    `<defs>${parts.defs}<g id="${srcId}"${parts.rootFillAttr}>${parts.body}</g>` +
      `<clipPath id="${c0}"><rect x="0" y="0" width="${sideW.toFixed(2)}" height="480"/></clipPath>` +
      `<clipPath id="${c1}"><rect x="${sideW.toFixed(2)}" y="0" width="${midW.toFixed(2)}" height="480"/></clipPath>` +
      `<clipPath id="${c2}"><rect x="${(sideW + midW).toFixed(2)}" y="0" width="${sideW.toFixed(2)}" height="480"/></clipPath></defs>` +
      `<g clip-path="url(#${c0})"><g transform="scale(${sSide.toFixed(4)} 1)"><use href="#${srcId}" xlink:href="#${srcId}"/></g></g>` +
      `<g clip-path="url(#${c1})"><g transform="translate(${txMid.toFixed(2)} 0) scale(${sMid.toFixed(4)} 1)"><use href="#${srcId}" xlink:href="#${srcId}"/></g></g>` +
      `<g clip-path="url(#${c2})"><g transform="translate(${txRight.toFixed(2)} 0) scale(${sSide.toFixed(4)} 1)"><use href="#${srcId}" xlink:href="#${srcId}"/></g></g>`
  );
}

// Detect vertical-striped flags so we pick X-axis warp and X-axis flip
function isLikelyVerticalBandFlag(svgText) {
  const s = String(svgText || "");
  return /213\.3|213\.4|212\.9|214v480|320v480|v480H213/i.test(s) && !/h640v160|h640v240/i.test(s);
}

// Flags with hoist-side triangles/bars/cantons, off-center discs, or diagonals where left-right mirror is strongest
const HOIST_OR_DIAGONAL_CODES = new Set([
  "AE", "AU", "BD", "BH", "BJ", "BN", "BS", "CD", "CG", "CL", "CN", "CU", "CV", "CZ",
  "DJ", "DZ", "EH", "ER", "FJ", "GL", "GR", "GW", "GY", "JO", "KI", "KM", "KN", "KP",
  "KW", "LR", "MG", "MH", "MV", "MY", "MZ", "NA", "NR", "NZ", "PA", "PG", "PH", "PK",
  "PR", "PS", "PW", "QA", "SB", "SC", "SD", "SG", "SS", "ST", "TG", "TL", "TM", "TO",
  "TR", "TT", "TV", "TW", "US", "UY", "UZ", "VC", "VU", "WS", "ZM", "ZW",
]);

// Doubly-symmetric geometric flags where both horizontal and vertical flips look unchanged
const DOUBLY_SYMMETRIC_CODES = new Set([
  "AT", "BW", "CH", "CR", "GE", "GM", "IL", "JM", "JP", "LA", "LV", "MK", "NG", "PE", "TH",
]);

function buildUniversalVariants(code, svgText) {
  const parts = parseSvgParts(svgText);
  const palette = extractFlagPalette(svgText);
  const c0 = palette[0].canonical;
  const c1 = palette[1].canonical;
  const c2 = palette[2]?.canonical || (c0 === "#ffffff" || c1 === "#ffffff" ? "#f59e0b" : "#ffffff");
  const verticalBands = isLikelyVerticalBandFlag(svgText);
  const srcId = `usrc-${code}`;

  const candidates = [];

  // #유형2 (Pattern / stripe orientation change):
  // 2A: Rotate 640x480 layout 90 degrees cleanly to fill 640x480 (horizontal <-> vertical stripes!)
  candidates.push({
    variantType: "type2",
    svg: wrapSvg(
      `<defs>${parts.defs}</defs><g${parts.rootFillAttr} transform="matrix(0 -0.75 1.333333 0 0 480)">${parts.body}</g>`
    ),
  });
  // 2B: Inner contrasting band frame using the flag's own palette
  candidates.push({
    variantType: "type2",
    svg: wrapSvg(
      `<defs>${parts.defs}</defs><g${parts.rootFillAttr}>${parts.body}</g>` +
        `<rect x="26" y="26" width="588" height="428" fill="none" stroke="${c1}" stroke-width="26"/>`
    ),
  });

  // #유형3 (Flip / mirror / upside-down layout or motif):
  const flipXSvg = wrapSvg(
    `<defs>${parts.defs}</defs><g${parts.rootFillAttr} transform="translate(640 0) scale(-1 1)">${parts.body}</g>`
  );
  const flipYSvg = wrapSvg(
    `<defs>${parts.defs}</defs><g${parts.rootFillAttr} transform="translate(0 480) scale(1 -1)">${parts.body}</g>`
  );
  const shiftHoistSvg = wrapSvg(
    `<defs>${parts.defs}<g id="${srcId}"${parts.rootFillAttr}>${parts.body}</g></defs>` +
      `<rect width="640" height="480" fill="${c0}"/>` +
      `<g transform="translate(-140 0)"><use href="#${srcId}" xlink:href="#${srcId}"/></g>`
  );

  if (DOUBLY_SYMMETRIC_CODES.has(code)) {
    candidates.push({ variantType: "type3", svg: shiftHoistSvg });
  } else if (verticalBands || HOIST_OR_DIAGONAL_CODES.has(code)) {
    candidates.push({ variantType: "type3", svg: flipXSvg });
    candidates.push({ variantType: "type3", svg: flipYSvg });
    candidates.push({ variantType: "type3", svg: shiftHoistSvg });
  } else {
    // Horizontal bands & upright central emblems flip dramatically when turned upside down!
    candidates.push({ variantType: "type3", svg: flipYSvg });
    candidates.push({ variantType: "type3", svg: flipXSvg });
    candidates.push({ variantType: "type3", svg: shiftHoistSvg });
  }

  // #유형4 (Different heraldic motif swap / addition in the flag's own palette):
  const usesStar = /star|polygon|289|144|-72/i.test(svgText);
  const motifKind = usesStar ? "crescent" : code.charCodeAt(0) % 2 === 0 ? "star5" : "star8";
  const motifFill = colorDistSq(c1, c0) > colorDistSq(c2, c0) ? c1 : c2;
  const motifOutline = motifFill === c0 ? c1 : c0;
  candidates.push({
    variantType: "type4",
    svg: wrapSvg(
      `<defs>${parts.defs}</defs><g${parts.rootFillAttr}>${parts.body}</g>` +
        `<g transform="translate(320 240) scale(0.95)">${motifMarkup(motifKind, motifFill, motifOutline)}</g>`
    ),
  });

  // #유형5 (Thickness / scale >2.3x thinner or >2x thicker):
  const warpAxis = verticalBands ? "x" : "y";
  candidates.push({
    variantType: "type5",
    svg: buildPiecewiseWarpSvg(parts, `${code}a`, warpAxis, 0.133),
  });
  candidates.push({
    variantType: "type5",
    svg: buildPiecewiseWarpSvg(parts, `${code}b`, warpAxis, 0.64),
  });

  // #유형6 (Same exact colours painted in swapped / cycled positions):
  const group0 = palette[0].members;
  const group1 = palette[1].members;
  const group2 = palette[2]?.members;

  // Put 3-cycle FIRST when 3+ colours exist: in S_3, a 3-cycle (A->B->C->A)
  // changes all 3 bands and can mathematically NEVER collide with any reflection!
  if (group2 && palette.length >= 3) {
    candidates.push({
      variantType: "type6",
      svg: swapSvgColors(svgText, (hex) => {
        if (group0.has(hex)) return c1;
        if (group1.has(hex)) return c2;
        if (group2.has(hex)) return c0;
        return null;
      }),
    });
  }

  // 2-colour swap (dominant colour 0 <-> colour 1)
  candidates.push({
    variantType: "type6",
    svg: swapSvgColors(svgText, (hex) => {
      if (group0.has(hex)) return c1;
      if (group1.has(hex)) return c0;
      return null;
    }),
  });

  return candidates;
}

export function generateFlagTrickVariants(code, svgText) {
  const upper = String(code || "").toUpperCase();
  let pool;
  if (NORDIC_SPECS[upper]) pool = buildNordicVariants(NORDIC_SPECS[upper]);
  else if (TWO_BAND_SPECS[upper]) pool = buildTwoBandVariants(TWO_BAND_SPECS[upper]);
  else if (upper === "TN") pool = buildTunisiaVariants();
  else if (upper === "TZ") pool = buildTanzaniaVariants();
  else if (upper === "GB") pool = buildUkVariants();
  else if (STAR_TRICOLOR_SPECS[upper]) pool = buildStarTricolorVariants(STAR_TRICOLOR_SPECS[upper]);
  else if (upper === "ZA") pool = buildSouthAfricaVariants();
  else if (upper === "KR") pool = buildKoreaVariants(svgText);
  else pool = buildUniversalVariants(upper, svgText);

  const normOrig = String(svgText || "").trim();
  const seen = new Set([normOrig]);
  const out = [];

  for (const item of pool) {
    const clean = String(item.svg || "").trim();
    if (!clean || seen.has(clean)) continue;
    seen.add(clean);
    const meta = TRICK_VARIANT_HINTS[item.variantType] || TRICK_VARIANT_HINTS.type6;
    out.push({
      variantType: item.variantType,
      badge: meta.badge,
      hint: item.hint || meta.hint,
      svg: clean,
    });
  }
  return out;
}

// Deterministically pick 5 distinct trick variants covering type2..type6
export function selectFiveTrickVariants(code, svgText) {
  const pool = generateFlagTrickVariants(code, svgText);
  const byType = new Map();
  for (const item of pool) {
    if (!byType.has(item.variantType)) byType.set(item.variantType, item);
  }
  const chosen = [];
  for (const t of ["type2", "type3", "type4", "type5", "type6"]) {
    if (byType.has(t)) chosen.push(byType.get(t));
  }
  for (const item of pool) {
    if (chosen.length >= 5) break;
    if (!chosen.includes(item)) chosen.push(item);
  }
  return chosen.slice(0, 5);
}
