// Generates textbook-style 6-choice "Find the True Flag" trick distractors:
// - type2 (#유형2): Inner pattern / stripe orientation / structural band change
// - type3 (#유형3): Flipped / mirrored / upside-down motif or asymmetric layout
// - type4 (#유형4): Emblem cleanly replaced with a different heraldic symbol (or added)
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

// Removes the first `count` self-closing background <path .../> tags from body,
// leaving a clean transparent-background vector emblem.
function stripLeadingBandPaths(body, count) {
  let remaining = count;
  return String(body || "").replace(/<path\b[^>]*\/>/gi, (match) => {
    if (remaining > 0) {
      remaining -= 1;
      return "";
    }
    return match;
  });
}

function swapSvgColors(svgText, mappingFn) {
  const normalized = ensureExplicitBlackFill(svgText);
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
    case "circle":
      return `<circle cx="0" cy="0" r="64" fill="${fill}"${strokeAttr}/>`;
    case "star6":
    default:
      return `<polygon fill="${fill}"${strokeAttr} points="0,-72 21,-36 62,-36 42,0 62,36 21,36 0,72 -21,36 -62,36 -42,0 -62,-36 -21,-36"/>`;
  }
}

function drawBands(colors, ratios, horizontal = true) {
  let offset = 0;
  return colors
    .map((col, idx) => {
      const r = ratios[idx];
      if (horizontal) {
        const y = Math.round(offset * 480 * 100) / 100;
        const h = idx === colors.length - 1 ? Math.round((480 - y) * 100) / 100 : Math.round(r * 480 * 100) / 100;
        offset += r;
        return `<rect y="${y}" width="640" height="${h}" fill="${col}"/>`;
      }
      const x = Math.round(offset * 640 * 100) / 100;
      const w = idx === colors.length - 1 ? Math.round((640 - x) * 100) / 100 : Math.round(r * 640 * 100) / 100;
      offset += r;
      return `<rect x="${x}" width="${w}" height="480" fill="${col}"/>`;
    })
    .join("");
}

// ============================================================================
// 1. Nordic Cross Flags (FI*, DK*, SE, NO, IS)  [* = Priority 48]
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
  const rightX = 640 - x - w;
  const v3 = drawCross(bg, cross, outer, rightX, y, w, innerW);
  const v4 = wrapSvg(
    drawCross(bg, cross, outer, x, y, w, innerW).replace(/^<svg[^>]*>|<\/svg>$/g, "") +
      `<g transform="translate(${x + w / 2} ${y + w / 2}) scale(0.55)">${motifMarkup("star5", bg)}</g>`
  );
  const thinW = Math.round(w * 0.4);
  const thickW = Math.min(240, Math.round(w * 1.95));
  const v5Thin = drawCross(bg, cross, outer, x + (w - thinW) / 2, y + (w - thinW) / 2, thinW, innerW ? Math.round(innerW * 0.4) : undefined);
  const v5Thick = drawCross(bg, cross, outer, Math.max(40, x - (thickW - w) / 2), Math.max(40, y - (thickW - w) / 2), thickW, innerW ? Math.round(innerW * 1.9) : undefined);
  const v6 = outer ? drawCross(cross, bg, outer, x, y, w, innerW) : drawCross(cross, bg, null, x, y, w);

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

// ============================================================================
// 2. Swiss Couped Cross (CH*)
// ============================================================================

function buildSwissVariants() {
  const drawSwiss = (bg, fg, cx, cy, armLen, armThick) =>
    wrapSvg(
      `<rect width="640" height="480" fill="${bg}"/>` +
        `<rect x="${cx - armLen / 2}" y="${cy - armThick / 2}" width="${armLen}" height="${armThick}" fill="${fg}"/>` +
        `<rect x="${cx - armThick / 2}" y="${cy - armLen / 2}" width="${armThick}" height="${armLen}" fill="${fg}"/>`
    );

  return [
    // #유형2: Full edge-to-edge cross (St George style instead of floating couped cross!) & diagonal X cross
    {
      variantType: "type2",
      svg: wrapSvg(`<rect width="640" height="480" fill="#ff0000"/><rect y="195" width="640" height="90" fill="#ffffff"/><rect x="275" width="90" height="480" fill="#ffffff"/>`),
    },
    {
      variantType: "type2",
      svg: wrapSvg(`<rect width="640" height="480" fill="#ff0000"/><g transform="translate(320 240) rotate(45)"><rect x="-165" y="-45" width="330" height="90" fill="#ffffff"/><rect x="-45" y="-165" width="90" height="330" fill="#ffffff"/></g>`),
    },
    // #유형3: Shifted toward left hoist (Denmark/Nordic style!)
    { variantType: "type3", svg: drawSwiss("#ff0000", "#ffffff", 205, 240, 290, 90) },
    // #유형4: White cross cleanly replaced with white 5-point star
    {
      variantType: "type4",
      svg: wrapSvg(`<rect width="640" height="480" fill="#ff0000"/><g transform="translate(320 240) scale(1.65)">${motifMarkup("star5", "#ffffff")}</g>`),
    },
    // #유형5: Arms >2.3x thinner (38px vs 90px) & ~2x thicker (172px vs 90px)
    { variantType: "type5", svg: drawSwiss("#ff0000", "#ffffff", 320, 240, 300, 38) },
    { variantType: "type5", svg: drawSwiss("#ff0000", "#ffffff", 320, 240, 340, 172) },
    // #유형6: Red Cross inversion (white background + red cross!)
    { variantType: "type6", svg: drawSwiss("#ffffff", "#ff0000", 320, 240, 300, 90) },
  ];
}

// ============================================================================
// 3. Disc Flags (JP*, BD, PW)
// ============================================================================

const DISC_SPECS = {
  JP: { bg: "#ffffff", disc: "#bc002d", cx: 320, cy: 240, r: 149 },
  BD: { bg: "#006a4e", disc: "#f42a41", cx: 280, cy: 240, r: 160 },
  PW: { bg: "#0992eb", disc: "#ffde00", cx: 278, cy: 240, r: 135 },
};

function buildDiscVariants(spec) {
  const { bg, disc, cx, cy, r } = spec;
  const shiftedX = Math.abs(cx - 320) < 10 ? 180 : 640 - cx;
  return [
    // #유형2: Hollow ring (annulus) & horizontal band cutting across the disc
    {
      variantType: "type2",
      svg: wrapSvg(`<rect width="640" height="480" fill="${bg}"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="${disc}"/><circle cx="${cx}" cy="${cy}" r="${Math.round(r * 0.56)}" fill="${bg}"/>`),
    },
    {
      variantType: "type2",
      svg: wrapSvg(`<rect width="640" height="480" fill="${bg}"/><rect y="195" width="640" height="90" fill="${disc}"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="${disc}"/>`),
    },
    // #유형3: Disc shifted strongly off-centre (or mirrored to opposite side)
    {
      variantType: "type3",
      svg: wrapSvg(`<rect width="640" height="480" fill="${bg}"/><circle cx="${shiftedX}" cy="${cy}" r="${r}" fill="${disc}"/>`),
    },
    // #유형4: Disc cleanly replaced with a 5-point star in the exact disc colour
    {
      variantType: "type4",
      svg: wrapSvg(`<rect width="640" height="480" fill="${bg}"/><g transform="translate(${cx} ${cy}) scale(1.9)">${motifMarkup("star5", disc)}</g>`),
    },
    // #유형5: Disc >2.3x smaller radius & >1.5x larger radius
    {
      variantType: "type5",
      svg: wrapSvg(`<rect width="640" height="480" fill="${bg}"/><circle cx="${cx}" cy="${cy}" r="${Math.round(r * 0.42)}" fill="${disc}"/>`),
    },
    {
      variantType: "type5",
      svg: wrapSvg(`<rect width="640" height="480" fill="${bg}"/><circle cx="${cx}" cy="${cy}" r="${Math.min(226, Math.round(r * 1.48))}" fill="${disc}"/>`),
    },
    // #유형6: Background and disc colours inverted
    {
      variantType: "type6",
      svg: wrapSvg(`<rect width="640" height="480" fill="${disc}"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="${bg}"/>`),
    },
  ];
}

// ============================================================================
// 4. Solid-Field Star Flags (VN*, SO, MA)
// ============================================================================

const SOLID_STAR_SPECS = {
  VN: { bg: "#da251d", star: "#ffff00", scale: 1.95 },
  SO: { bg: "#40a6ff", star: "#ffffff", scale: 1.55 },
  MA: { bg: "#c1272d", star: "#006233", scale: 1.35, pentagram: true },
};

function buildSolidStarVariants(spec) {
  const { bg, star, scale, pentagram = false } = spec;
  const starEl = pentagram
    ? `<path fill="none" stroke="${star}" stroke-width="11.7" d="M0 -65 L-35.6 44.6 L57.6 -23 H-57.6 L35.6 44.6 Z"/>`
    : motifMarkup("star5", star);
  const starElInv = pentagram
    ? `<path fill="none" stroke="${bg}" stroke-width="11.7" d="M0 -65 L-35.6 44.6 L57.6 -23 H-57.6 L35.6 44.6 Z"/>`
    : motifMarkup("star5", bg);

  return [
    // #유형2: Top & bottom contrasting horizontal stripes framing the star
    {
      variantType: "type2",
      svg: wrapSvg(`<rect width="640" height="480" fill="${bg}"/><rect width="640" height="72" fill="${star}"/><rect y="408" width="640" height="72" fill="${star}"/><g transform="translate(320 240) scale(${(scale * 0.78).toFixed(2)})">${starEl}</g>`),
    },
    // #유형3: Upside-down 5-point star (pointing straight DOWN!)
    {
      variantType: "type3",
      svg: wrapSvg(`<rect width="640" height="480" fill="${bg}"/><g transform="translate(320 240) scale(${scale}) rotate(180)">${starEl}</g>`),
    },
    // #유형4: Star cleanly replaced with crescent & star
    {
      variantType: "type4",
      svg: wrapSvg(`<rect width="640" height="480" fill="${bg}"/><g transform="translate(320 240) scale(1.65)">${motifMarkup("crescent", star)}</g>`),
    },
    // #유형5: Star >2.3x smaller
    {
      variantType: "type5",
      svg: wrapSvg(`<rect width="640" height="480" fill="${bg}"/><g transform="translate(320 240) scale(${(scale * 0.41).toFixed(2)})">${starEl}</g>`),
    },
    // #유형6: Field and star colours swapped
    {
      variantType: "type6",
      svg: wrapSvg(`<rect width="640" height="480" fill="${star}"/><g transform="translate(320 240) scale(${scale})">${starElInv}</g>`),
    },
  ];
}

// ============================================================================
// 5. Pure 2-Band, 3-Band & 5-Band Geometric Flags
//    (NL*, DE*, RU*, IT*, FR*, CO*, NG*, PE*, TH*, CR*, BW* + 22 siblings)
// ============================================================================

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
    { variantType: "type2", svg: wrapSvg(`<rect width="320" height="480" fill="${top}"/><rect x="320" width="320" height="480" fill="${bot}"/>`) },
    { variantType: "type3", svg: wrapSvg(`<polygon fill="${top}" points="0,0 640,0 0,480"/><polygon fill="${bot}" points="640,0 640,480 0,480"/>`) },
    {
      variantType: "type4",
      svg: wrapSvg(`<rect width="640" height="240" fill="${top}"/><rect y="240" width="640" height="240" fill="${bot}"/><g transform="translate(320 240) scale(0.9)">${motifMarkup("star5", starCol, starBg)}</g>`),
    },
    { variantType: "type5", svg: wrapSvg(`<rect width="640" height="104" fill="${top}"/><rect y="104" width="640" height="376" fill="${bot}"/>`) },
    { variantType: "type6", svg: wrapSvg(`<rect width="640" height="240" fill="${bot}"/><rect y="240" width="640" height="240" fill="${top}"/>`) },
  ];
}

const TRIBAND_SPECS = {
  // Priority 48 horizontal
  NL: { colors: ["#ae1c28", "#ffffff", "#21468b"], horizontal: true },
  DE: { colors: ["#000001", "#ff0000", "#ffcc00"], horizontal: true },
  RU: { colors: ["#ffffff", "#0039a6", "#d52b1e"], horizontal: true },
  CO: { colors: ["#ffe800", "#00148e", "#da0010"], horizontal: true, ratios: [0.5, 0.25, 0.25] },
  // Priority 48 vertical
  IT: { colors: ["#009246", "#ffffff", "#ce2b37"], horizontal: false },
  FR: { colors: ["#000091", "#ffffff", "#e1000f"], horizontal: false },
  NG: { colors: ["#008753", "#ffffff", "#008753"], horizontal: false },
  PE: { colors: ["#d91023", "#ffffff", "#d91023"], horizontal: false },
  // Sibling tribands
  BE: { colors: ["#000001", "#ffd90c", "#f31830"], horizontal: false },
  IE: { colors: ["#009a49", "#ffffff", "#ff7900"], horizontal: false },
  RO: { colors: ["#00319c", "#ffde00", "#de2110"], horizontal: false },
  TD: { colors: ["#002664", "#fecb00", "#c60c30"], horizontal: false },
  GN: { colors: ["#ff0000", "#ffff00", "#009900"], horizontal: false },
  ML: { colors: ["#009a00", "#ffff00", "#ff0000"], horizontal: false },
  CI: { colors: ["#ff9a00", "#ffffff", "#00cd00"], horizontal: false },
  AT: { colors: ["#c8102e", "#ffffff", "#c8102e"], horizontal: true },
  LV: { colors: ["#981e32", "#ffffff", "#981e32"], horizontal: true, ratios: [0.4, 0.2, 0.4] },
  HU: { colors: ["#d43516", "#ffffff", "#388d00"], horizontal: true },
  BG: { colors: ["#ffffff", "#00966e", "#d62612"], horizontal: true },
  EE: { colors: ["#1791ff", "#000001", "#ffffff"], horizontal: true },
  LU: { colors: ["#ed2939", "#ffffff", "#00a1de"], horizontal: true },
  AM: { colors: ["#d90012", "#0033a0", "#f2a800"], horizontal: true },
  SL: { colors: ["#00cd00", "#ffffff", "#0000cd"], horizontal: true },
  GA: { colors: ["#36a100", "#ffe700", "#006dbc"], horizontal: true },
  YE: { colors: ["#f10600", "#ffffff", "#000001"], horizontal: true },
};

function buildTribandVariants(spec) {
  const { colors, horizontal, ratios = [1 / 3, 1 / 3, 1 / 3] } = spec;
  const [c0, c1, c2] = colors;
  const symmetricABA = c0.toLowerCase() === c2.toLowerCase();
  const starCol = c1 === "#ffffff" ? c0 : "#ffffff";

  // #유형2: Flip horizontal <-> vertical stripes
  const v2 = wrapSvg(drawBands(colors, ratios, !horizontal));

  // #유형3: Reversed band order [c2, c1, c0] (or asymmetric hoist-shifted stripe for A-B-A flags!)
  const v3 = symmetricABA
    ? wrapSvg(drawBands(colors, [0.16, 0.34, 0.5], horizontal))
    : wrapSvg(drawBands([c2, c1, c0], [...ratios].reverse(), horizontal));

  // #유형4: Central 5-point star emblem
  const v4 = wrapSvg(
    drawBands(colors, ratios, horizontal) +
      `<g transform="translate(320 240) scale(0.95)">${motifMarkup("star5", starCol)}</g>`
  );

  // #유형5: Middle (or dominant) band >2.4x thinner & >2x thicker
  const thinRatios = ratios[0] === 0.5 ? [0.18, 0.41, 0.41] : [0.435, 0.13, 0.435];
  const thickRatios = ratios[0] === 0.5 ? [0.74, 0.13, 0.13] : [0.18, 0.64, 0.18];
  const v5Thin = wrapSvg(drawBands(colors, thinRatios, horizontal));
  const v5Thick = wrapSvg(drawBands(colors, thickRatios, horizontal));

  // #유형6: Same colours in cycled/swapped positions (never equal to v3!)
  const v6List = symmetricABA
    ? [{ variantType: "type6", svg: wrapSvg(drawBands([c1, c0, c1], ratios, horizontal)) }]
    : [
        { variantType: "type6", svg: wrapSvg(drawBands([c1, c2, c0], ratios, horizontal)) },
        { variantType: "type6", svg: wrapSvg(drawBands([c0, c2, c1], ratios, horizontal)) },
      ];

  return [
    { variantType: "type2", svg: v2 },
    { variantType: "type3", svg: v3 },
    { variantType: "type4", svg: v4 },
    { variantType: "type5", svg: v5Thin },
    { variantType: "type5", svg: v5Thick },
    ...v6List,
  ];
}

// Symmetric 5-band flags (TH*, CR*, BW*, GM)
const FIVE_BAND_SPECS = {
  TH: { colors: ["#a51931", "#f4f5f8", "#2d2a4a", "#f4f5f8", "#a51931"], ratios: [1 / 6, 1 / 6, 2 / 6, 1 / 6, 1 / 6] },
  CR: { colors: ["#0000b4", "#ffffff", "#d90000", "#ffffff", "#0000b4"], ratios: [1 / 6, 1 / 6, 2 / 6, 1 / 6, 1 / 6] },
  BW: { colors: ["#00cbff", "#ffffff", "#000001", "#ffffff", "#00cbff"], ratios: [160 / 480, 26 / 480, 108 / 480, 26 / 480, 160 / 480] },
  GM: { colors: ["#ff0000", "#ffffff", "#000099", "#ffffff", "#009900"], ratios: [160 / 480, 26 / 480, 108 / 480, 26 / 480, 160 / 480] },
};

function buildFiveBandVariants(spec) {
  const { colors, ratios } = spec;
  const [outerA, fimb, mid, , outerB] = colors;
  return [
    // #유형2: Vertical 5-band orientation & 3-band missing white fimbriations
    { variantType: "type2", svg: wrapSvg(drawBands(colors, ratios, false)) },
    { variantType: "type2", svg: wrapSvg(drawBands([outerA, mid, outerB], [1 / 3, 1 / 3, 1 / 3], true)) },
    // #유형3: Diagonal 5-band orientation (or upside-down for GM)
    {
      variantType: "type3",
      svg:
        outerA !== outerB
          ? wrapSvg(drawBands([...colors].reverse(), ratios, true))
          : wrapSvg(
              `<rect width="640" height="480" fill="${outerA}"/>` +
                `<line x1="-40" y1="510" x2="680" y2="-30" stroke="${fimb}" stroke-width="180"/>` +
                `<line x1="-40" y1="510" x2="680" y2="-30" stroke="${mid}" stroke-width="104"/>`
            ),
    },
    // #유형4: Central star inside the middle stripe
    {
      variantType: "type4",
      svg: wrapSvg(drawBands(colors, ratios, true) + `<g transform="translate(320 240) scale(0.76)">${motifMarkup("star5", fimb)}</g>`),
    },
    // #유형5: Center stripe >2.5x thinner
    { variantType: "type5", svg: wrapSvg(drawBands(colors, [0.34, 0.09, 0.14, 0.09, 0.34], true)) },
    // #유형6: Outer and center main colours swapped (Thailand <-> Costa Rica textbook trap!)
    { variantType: "type6", svg: wrapSvg(drawBands([mid, fimb, outerA, fimb, outerB === outerA ? mid : outerB], ratios, true)) },
  ];
}

// ============================================================================
// 6. Crescent & Star Flags (TN, TR*, SG*, UZ*) & China (CN*)
// ============================================================================

function buildTunisiaVariants() {
  const baseDisc = `<path fill="#e70013" d="M0 0h640v480H0z"/><circle cx="320" cy="240" r="120" fill="#fff"/>`;
  const crescentRight = `<circle cx="320" cy="240" r="90" fill="#e70013"/><circle cx="344" cy="240" r="72" fill="#fff"/>`;
  const starNormal = `<g transform="translate(346 240) scale(0.62) rotate(-18)">${motifMarkup("star5", "#e70013")}</g>`;

  return [
    {
      variantType: "type2",
      svg: wrapSvg(`<rect width="640" height="480" fill="#fff"/><rect width="640" height="90" fill="#e70013"/><rect y="390" width="640" height="90" fill="#e70013"/>${crescentRight}${starNormal}`),
    },
    {
      variantType: "type3",
      svg: wrapSvg(`${baseDisc}<g transform="translate(640 0) scale(-1 1)">${crescentRight}${starNormal}</g>`),
    },
    {
      variantType: "type3",
      svg: wrapSvg(`${baseDisc}<g transform="translate(560 -80) rotate(90)">${crescentRight}${starNormal}</g>`),
    },
    {
      variantType: "type4",
      svg: wrapSvg(`${baseDisc}${crescentRight}<g transform="translate(350 240) scale(0.54)">${motifMarkup("star8", "#e70013")}</g>`),
    },
    {
      variantType: "type5",
      svg: wrapSvg(`${baseDisc}${crescentRight}<g transform="translate(350 240) scale(0.26)">${motifMarkup("star5", "#e70013")}</g>`),
    },
    {
      variantType: "type6",
      svg: wrapSvg(`<rect width="640" height="480" fill="#fff"/><circle cx="320" cy="240" r="120" fill="#e70013"/><circle cx="320" cy="240" r="90" fill="#fff"/><circle cx="344" cy="240" r="72" fill="#e70013"/><g transform="translate(346 240) scale(0.62) rotate(-18)">${motifMarkup("star5", "#fff")}</g>`),
    },
  ];
}

function buildTurkiyeVariants() {
  const crescent = (outerCol, bgCol) =>
    `<circle cx="285" cy="240" r="120" fill="${outerCol}"/><circle cx="315" cy="240" r="96" fill="${bgCol}"/>`;
  const star = (col, sc = 0.8) =>
    `<g transform="translate(432 240) scale(${sc}) rotate(-18)">${motifMarkup("star5", col)}</g>`;

  return [
    // #유형2: Tunisia-style white central disc around red crescent & star!
    {
      variantType: "type2",
      svg: wrapSvg(`<rect width="640" height="480" fill="#e30a17"/><circle cx="320" cy="240" r="145" fill="#ffffff"/><circle cx="305" cy="240" r="95" fill="#e30a17"/><circle cx="330" cy="240" r="75" fill="#ffffff"/><g transform="translate(352 240) scale(0.58) rotate(-18)">${motifMarkup("star5", "#e30a17")}</g>`),
    },
    // #유형3: Crescent & star flipped to open LEFT
    {
      variantType: "type3",
      svg: wrapSvg(`<rect width="640" height="480" fill="#e30a17"/><g transform="translate(640 0) scale(-1 1)">${crescent("#ffffff", "#e30a17")}${star("#ffffff")}</g>`),
    },
    // #유형4: 5-point star replaced with 8-point sun
    {
      variantType: "type4",
      svg: wrapSvg(`<rect width="640" height="480" fill="#e30a17"/>${crescent("#ffffff", "#e30a17")}<g transform="translate(435 240) scale(0.78)">${motifMarkup("star8", "#ffffff")}</g>`),
    },
    // #유형5: Crescent & star >2.3x smaller
    {
      variantType: "type5",
      svg: wrapSvg(`<rect width="640" height="480" fill="#e30a17"/><g transform="translate(340 240) scale(0.42) translate(-340 -240)">${crescent("#ffffff", "#e30a17")}${star("#ffffff")}</g>`),
    },
    // #유형6: White background + Red crescent & star
    {
      variantType: "type6",
      svg: wrapSvg(`<rect width="640" height="480" fill="#ffffff"/>${crescent("#e30a17", "#ffffff")}${star("#e30a17")}`),
    },
  ];
}

function buildChinaVariants() {
  const smallPositions = [
    [240, 48, 23],
    [288, 96, 45],
    [288, 168, 0],
    [240, 216, 23],
  ];
  const drawSmallStars = (col) =>
    smallPositions
      .map(([x, y, rot]) => `<g transform="translate(${x} ${y}) scale(0.32) rotate(${rot})">${motifMarkup("star5", col)}</g>`)
      .join("");

  return [
    // #유형2: Large star centered with 4 small stars at the 4 corners around it
    {
      variantType: "type2",
      svg: wrapSvg(
        `<rect width="640" height="480" fill="#ee1c25"/><g transform="translate(320 240) scale(1.1)">${motifMarkup("star5", "#ffff00")}</g>` +
          [[190, 130], [450, 130], [190, 350], [450, 350]]
            .map(([x, y]) => `<g transform="translate(${x} ${y}) scale(0.35)">${motifMarkup("star5", "#ffff00")}</g>`)
            .join("")
      ),
    },
    // #유형3: Canton of 5 stars mirrored to TOP-RIGHT instead of top-left
    {
      variantType: "type3",
      svg: wrapSvg(`<rect width="640" height="480" fill="#ee1c25"/><g transform="translate(640 0) scale(-1 1)"><g transform="translate(120 120) scale(0.98)">${motifMarkup("star5", "#ffff00")}</g>${drawSmallStars("#ffff00")}</g>`),
    },
    // #유형4: Big star cleanly replaced with a yellow crescent next to the 4 small stars
    {
      variantType: "type4",
      svg: wrapSvg(`<rect width="640" height="480" fill="#ee1c25"/><circle cx="118" cy="126" r="64" fill="#ffff00"/><circle cx="140" cy="126" r="50" fill="#ee1c25"/>${drawSmallStars("#ffff00")}`),
    },
    // #유형5: Main star >2.5x smaller (same tiny size as the 4 arc stars!)
    {
      variantType: "type5",
      svg: wrapSvg(`<rect width="640" height="480" fill="#ee1c25"/><g transform="translate(120 120) scale(0.34)">${motifMarkup("star5", "#ffff00")}</g>${drawSmallStars("#ffff00")}`),
    },
    // #유형6: Yellow background + Red 5 stars
    {
      variantType: "type6",
      svg: wrapSvg(`<rect width="640" height="480" fill="#ffff00"/><g transform="translate(120 120) scale(0.98)">${motifMarkup("star5", "#ee1c25")}</g>${drawSmallStars("#ee1c25")}`),
    },
  ];
}

function buildSingaporeVariants(svgText) {
  const parts = parseSvgParts(svgText);
  const defsTag = parts.defs ? `<defs>${parts.defs}</defs>` : "";
  const emblem = stripLeadingBandPaths(parts.body, 2);
  return [
    // #유형2: Vertical Red | White split with white crescent & 5 stars
    {
      variantType: "type2",
      svg: wrapSvg(`${defsTag}<rect width="320" height="480" fill="#df0000"/><rect x="320" width="320" height="480" fill="#ffffff"/>${emblem}`),
    },
    // #유형3: Crescent & 5 stars moved to top-right (mirrored)
    {
      variantType: "type3",
      svg: wrapSvg(`${defsTag}<rect width="640" height="240" fill="#df0000"/><rect y="240" width="640" height="240" fill="#ffffff"/><g transform="translate(640 0) scale(-1 1)">${emblem}</g>`),
    },
    // #유형4: Crescent & 5 stars cleanly replaced with 1 single large white 5-point star
    {
      variantType: "type4",
      svg: wrapSvg(`<rect width="640" height="240" fill="#df0000"/><rect y="240" width="640" height="240" fill="#ffffff"/><g transform="translate(135 120) scale(0.95)">${motifMarkup("star5", "#ffffff")}</g>`),
    },
    // #유형5: Red top band & emblem >2.3x thinner/smaller
    {
      variantType: "type5",
      svg: wrapSvg(`${defsTag}<rect width="640" height="104" fill="#df0000"/><rect y="104" width="640" height="376" fill="#ffffff"/><g transform="translate(95 52) scale(0.42) translate(-135 -122)">${emblem}</g>`),
    },
    // #유형6: White top (with red crescent & 5 stars) + Red bottom
    {
      variantType: "type6",
      svg: swapSvgColors(svgText, (hex) => {
        if (colorDistSq(hex, "#df0000") < 35 ** 2) return "#ffffff";
        if (hex === "#ffffff") return "#df0000";
        return null;
      }),
    },
  ];
}

function buildUzbekistanVariants(svgText) {
  const parts = parseSvgParts(svgText);
  const emblem = stripLeadingBandPaths(parts.body, 4);
  const bands = (top, mid, bot, fimb = "#ce1126", midH = 153.6) => {
    const sideH = (480 - midH - 19.2) / 2;
    return (
      `<rect width="640" height="${sideH}" fill="${top}"/>` +
      `<rect y="${sideH}" width="640" height="9.6" fill="${fimb}"/>` +
      `<rect y="${sideH + 9.6}" width="640" height="${midH}" fill="${mid}"/>` +
      `<rect y="${sideH + 9.6 + midH}" width="640" height="9.6" fill="${fimb}"/>` +
      `<rect y="${sideH + 19.2 + midH}" width="640" height="${sideH}" fill="${bot}"/>`
    );
  };
  return [
    // #유형2: Vertical bands instead of horizontal
    {
      variantType: "type2",
      svg: wrapSvg(`<defs>${parts.defs}</defs><rect width="208" height="480" fill="#0099b5"/><rect x="208" width="10" height="480" fill="#ce1126"/><rect x="218" width="204" height="480" fill="#ffffff"/><rect x="422" width="10" height="480" fill="#ce1126"/><rect x="432" width="208" height="480" fill="#1eb53a"/><g transform="translate(-25 10) scale(0.75)">${emblem}</g>`),
    },
    // #유형3: Crescent & 12 stars mirrored to top-right
    {
      variantType: "type3",
      svg: wrapSvg(`<defs>${parts.defs}</defs>${bands("#0099b5", "#ffffff", "#1eb53a")}<g transform="translate(640 0) scale(-1 1)">${emblem}</g>`),
    },
    // #유형4: Crescent & 12 stars cleanly replaced with white 8-point sun
    {
      variantType: "type4",
      svg: wrapSvg(`${bands("#0099b5", "#ffffff", "#1eb53a")}<g transform="translate(135 77) scale(0.75)">${motifMarkup("star8", "#ffffff")}</g>`),
    },
    // #유형5: Middle white stripe >2.4x thinner (62px vs 153.6px)
    {
      variantType: "type5",
      svg: wrapSvg(`<defs>${parts.defs}</defs>${bands("#0099b5", "#ffffff", "#1eb53a", "#ce1126", 62)}${emblem}`),
    },
    // #유형6: Blue & Green swapped
    {
      variantType: "type6",
      svg: wrapSvg(`<defs>${parts.defs}</defs>${bands("#1eb53a", "#ffffff", "#0099b5")}${emblem.replace(/#0099b5/gi, "#1eb53a")}`),
    },
  ];
}

// ============================================================================
// 7. Hoist-Bar, Hoist-Triangle & Canton Flags
//    (AE*, CZ*, PH*, CU*, CL*, US*, CA*, UY*, AU*, NZ*)
// ============================================================================

function buildUaeVariants() {
  return [
    // #유형2: 4 horizontal stripes without vertical red hoist bar
    { variantType: "type2", svg: wrapSvg(drawBands(["#ff0000", "#00732f", "#ffffff", "#000001"], [0.25, 0.25, 0.25, 0.25], true)) },
    // #유형3: Red vertical bar on the RIGHT instead of left
    {
      variantType: "type3",
      svg: wrapSvg(`${drawBands(["#00732f", "#ffffff", "#000001"], [1 / 3, 1 / 3, 1 / 3], true)}<rect x="420" width="220" height="480" fill="#ff0000"/>`),
    },
    // #유형4: White 5-point star inside red hoist bar
    {
      variantType: "type4",
      svg: wrapSvg(`${drawBands(["#00732f", "#ffffff", "#000001"], [1 / 3, 1 / 3, 1 / 3], true)}<rect width="220" height="480" fill="#ff0000"/><g transform="translate(110 240) scale(0.85)">${motifMarkup("star5", "#ffffff")}</g>`),
    },
    // #유형5: Red vertical hoist bar >2.5x thinner (86px vs 220px)
    {
      variantType: "type5",
      svg: wrapSvg(`${drawBands(["#00732f", "#ffffff", "#000001"], [1 / 3, 1 / 3, 1 / 3], true)}<rect width="86" height="480" fill="#ff0000"/>`),
    },
    // #유형6: Black & Red swapped / Green & Black swapped
    {
      variantType: "type6",
      svg: wrapSvg(`${drawBands(["#00732f", "#ffffff", "#ff0000"], [1 / 3, 1 / 3, 1 / 3], true)}<rect width="220" height="480" fill="#000001"/>`),
    },
  ];
}

function buildCzechiaVariants() {
  return [
    // #유형2: Vertical blue hoist rectangle instead of triangle (Madagascar layout!)
    {
      variantType: "type2",
      svg: wrapSvg(`<rect x="213" width="427" height="240" fill="#ffffff"/><rect x="213" y="240" width="427" height="240" fill="#d7141a"/><rect width="213" height="480" fill="#11457e"/>`),
    },
    // #유형3: Blue triangle on the RIGHT side
    {
      variantType: "type3",
      svg: wrapSvg(`<rect width="640" height="240" fill="#ffffff"/><rect y="240" width="640" height="240" fill="#d7141a"/><polygon fill="#11457e" points="640,0 280,240 640,480"/>`),
    },
    // #유형4: White 5-point star inside blue hoist triangle
    {
      variantType: "type4",
      svg: wrapSvg(`<rect width="640" height="240" fill="#ffffff"/><rect y="240" width="640" height="240" fill="#d7141a"/><polygon fill="#11457e" points="0,0 360,240 0,480"/><g transform="translate(120 240) scale(0.82)">${motifMarkup("star5", "#ffffff")}</g>`),
    },
    // #유형5: Blue hoist triangle >2.3x narrower (apex at x=150 vs 360)
    {
      variantType: "type5",
      svg: wrapSvg(`<rect width="640" height="240" fill="#ffffff"/><rect y="240" width="640" height="240" fill="#d7141a"/><polygon fill="#11457e" points="0,0 150,240 0,480"/>`),
    },
    // #유형6: Red top / White bottom (swapped) & Red triangle / Blue bottom
    {
      variantType: "type6",
      svg: wrapSvg(`<rect width="640" height="240" fill="#d7141a"/><rect y="240" width="640" height="240" fill="#ffffff"/><polygon fill="#11457e" points="0,0 360,240 0,480"/>`),
    },
  ];
}

function buildPhilippinesVariants(svgText) {
  const parts = parseSvgParts(svgText);
  const defsTag = parts.defs ? `<defs>${parts.defs}</defs>` : "";
  const sunAndStars = stripLeadingBandPaths(parts.body, 3);
  return [
    // #유형2: Vertical white hoist rectangle instead of triangle
    {
      variantType: "type2",
      svg: wrapSvg(`${defsTag}<rect x="230" width="410" height="240" fill="#0038a8"/><rect x="230" y="240" width="410" height="240" fill="#ce1126"/><rect width="230" height="480" fill="#ffffff"/><g transform="translate(-15 0) scale(0.66 1)">${sunAndStars}</g>`),
    },
    // #유형3: White triangle & sun flipped to the RIGHT
    {
      variantType: "type3",
      svg: wrapSvg(`${defsTag}<rect width="640" height="240" fill="#0038a8"/><rect y="240" width="640" height="240" fill="#ce1126"/><g transform="translate(640 0) scale(-1 1)"><polygon fill="#ffffff" points="0,0 415.7,240 0,480"/>${sunAndStars}</g>`),
    },
    // #유형4: Sun & 3 stars cleanly replaced with 1 single yellow crescent & star
    {
      variantType: "type4",
      svg: wrapSvg(`<rect width="640" height="240" fill="#0038a8"/><rect y="240" width="640" height="240" fill="#ce1126"/><polygon fill="#ffffff" points="0,0 415.7,240 0,480"/><g transform="translate(135 240) scale(1.05)">${motifMarkup("crescent", "#fcd116")}</g>`),
    },
    // #유형5: White triangle & sun >2.3x narrower/smaller
    {
      variantType: "type5",
      svg: wrapSvg(`${defsTag}<rect width="640" height="240" fill="#0038a8"/><rect y="240" width="640" height="240" fill="#ce1126"/><polygon fill="#ffffff" points="0,0 176,240 0,480"/><g transform="translate(0 240) scale(0.42) translate(0 -240)">${sunAndStars}</g>`),
    },
    // #유형6: Red on top, Blue on bottom (Philippines inverted flag trap!)
    {
      variantType: "type6",
      svg: wrapSvg(`${defsTag}<rect width="640" height="240" fill="#ce1126"/><rect y="240" width="640" height="240" fill="#0038a8"/><polygon fill="#ffffff" points="0,0 415.7,240 0,480"/>${sunAndStars}`),
    },
  ];
}

function buildCubaVariants() {
  const fiveStripes = (stripeCol, bgCol = "#ffffff") =>
    `<rect width="640" height="480" fill="${stripeCol}"/><rect y="96" width="640" height="96" fill="${bgCol}"/><rect y="288" width="640" height="96" fill="${bgCol}"/>`;
  return [
    // #유형2: Square red canton instead of hoist triangle
    {
      variantType: "type2",
      svg: wrapSvg(`${fiveStripes("#002a8f")}<rect width="260" height="288" fill="#cb1515"/><g transform="translate(130 144) scale(0.85)">${motifMarkup("star5", "#ffffff")}</g>`),
    },
    // #유형3: Red triangle & white star flipped to the RIGHT
    {
      variantType: "type3",
      svg: wrapSvg(`${fiveStripes("#002a8f")}<polygon fill="#cb1515" points="640,0 225,240 640,480"/><g transform="translate(505 240) scale(0.85)">${motifMarkup("star5", "#ffffff")}</g>`),
    },
    // #유형4: White star cleanly replaced with white crescent & star
    {
      variantType: "type4",
      svg: wrapSvg(`${fiveStripes("#002a8f")}<polygon fill="#cb1515" points="0,0 415,240 0,480"/><g transform="translate(135 240) scale(0.88)">${motifMarkup("crescent", "#ffffff")}</g>`),
    },
    // #유형5: Red triangle & star >2.3x narrower/smaller
    {
      variantType: "type5",
      svg: wrapSvg(`${fiveStripes("#002a8f")}<polygon fill="#cb1515" points="0,0 176,240 0,480"/><g transform="translate(60 240) scale(0.38)">${motifMarkup("star5", "#ffffff")}</g>`),
    },
    // #유형6: Blue & Red swapped (Puerto Rico textbook trap!!)
    {
      variantType: "type6",
      svg: wrapSvg(`${fiveStripes("#cb1515")}<polygon fill="#002a8f" points="0,0 415,240 0,480"/><g transform="translate(135 240) scale(0.85)">${motifMarkup("star5", "#ffffff")}</g>`),
    },
  ];
}

function buildChileVariants() {
  return [
    // #유형2: Full-height blue hoist band (Texas flag trap!!)
    {
      variantType: "type2",
      svg: wrapSvg(`<rect x="220" width="420" height="240" fill="#ffffff"/><rect x="220" y="240" width="420" height="240" fill="#d52b1e"/><rect width="220" height="480" fill="#0039a6"/><g transform="translate(110 240) scale(0.85)">${motifMarkup("star5", "#ffffff")}</g>`),
    },
    // #유형3: Blue star canton on TOP-RIGHT instead of top-left
    {
      variantType: "type3",
      svg: wrapSvg(`<rect width="400" height="240" fill="#ffffff"/><rect x="400" width="240" height="240" fill="#0039a6"/><rect y="240" width="640" height="240" fill="#d52b1e"/><g transform="translate(520 120) scale(0.85)">${motifMarkup("star5", "#ffffff")}</g>`),
    },
    // #유형4: White star cleanly replaced with white 8-point sun
    {
      variantType: "type4",
      svg: wrapSvg(`<rect x="240" width="400" height="240" fill="#ffffff"/><rect width="240" height="240" fill="#0039a6"/><rect y="240" width="640" height="240" fill="#d52b1e"/><g transform="translate(120 120) scale(0.85)">${motifMarkup("star8", "#ffffff")}</g>`),
    },
    // #유형5: Star in blue canton >2.4x smaller
    {
      variantType: "type5",
      svg: wrapSvg(`<rect x="240" width="400" height="240" fill="#ffffff"/><rect width="240" height="240" fill="#0039a6"/><rect y="240" width="640" height="240" fill="#d52b1e"/><g transform="translate(120 120) scale(0.35)">${motifMarkup("star5", "#ffffff")}</g>`),
    },
    // #유형6: Blue & Red swapped (Red canton + White top-right + Blue bottom)
    {
      variantType: "type6",
      svg: wrapSvg(`<rect x="240" width="400" height="240" fill="#ffffff"/><rect width="240" height="240" fill="#d52b1e"/><rect y="240" width="640" height="240" fill="#0039a6"/><g transform="translate(120 120) scale(0.85)">${motifMarkup("star5", "#ffffff")}</g>`),
    },
  ];
}

function buildUsaVariants(svgText) {
  const parts = parseSvgParts(svgText);
  const thirteenStripes = (cA, cB) => {
    const h = 480 / 13;
    let s = `<rect width="640" height="480" fill="${cA}"/>`;
    for (let i = 1; i < 13; i += 2) {
      s += `<rect y="${(i * h).toFixed(1)}" width="640" height="${h.toFixed(1)}" fill="${cB}"/>`;
    }
    return s;
  };
  const starGrid = (col) => {
    let g = "";
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 6; c++) {
        const x = 34 + c * 58;
        const y = 30 + r * 49;
        g += `<g transform="translate(${x} ${y}) scale(0.18)">${motifMarkup("star5", col)}</g>`;
      }
    }
    return g;
  };

  return [
    // #유형2: Full-height left navy star panel instead of top-left canton
    {
      variantType: "type2",
      svg: wrapSvg(`${thirteenStripes("#bd3d44", "#ffffff")}<rect width="250" height="480" fill="#192f5d"/><g transform="scale(0.68 1.8)">${starGrid("#ffffff")}</g>`),
    },
    // #유형3: Navy star canton mirrored to TOP-RIGHT
    {
      variantType: "type3",
      svg: wrapSvg(`<defs>${parts.defs}</defs><g transform="translate(640 0) scale(-1 1)">${parts.body}</g>`),
    },
    // #유형4: 50 stars cleanly replaced with 1 single giant white star (Liberia trap!!)
    {
      variantType: "type4",
      svg: wrapSvg(`${thirteenStripes("#bd3d44", "#ffffff")}<rect width="364.8" height="258.5" fill="#192f5d"/><g transform="translate(182 129) scale(1.15)">${motifMarkup("star5", "#ffffff")}</g>`),
    },
    // #유형5: 5 extra-thick stripes (96px each, >2.6x thicker than 37px!)
    {
      variantType: "type5",
      svg: wrapSvg(`<rect width="640" height="480" fill="#bd3d44"/><rect y="96" width="640" height="96" fill="#ffffff"/><rect y="288" width="640" height="96" fill="#ffffff"/><rect width="364.8" height="258.5" fill="#192f5d"/>${starGrid("#ffffff")}`),
    },
    // #유형6: Navy & Red swapped (Red canton with white stars + Navy/White stripes!)
    {
      variantType: "type6",
      svg: wrapSvg(`${thirteenStripes("#192f5d", "#ffffff")}<rect width="364.8" height="258.5" fill="#bd3d44"/>${starGrid("#ffffff")}`),
    },
  ];
}

function buildCanadaVariants(svgText) {
  const leafMatch = String(svgText || "").match(/M201 232[\s\S]*?(?=["'])/);
  const leafD = leafMatch ? leafMatch[0] : "";
  const drawLeaf = (col, tx = "") =>
    leafD
      ? `<path fill="${col}" d="${leafD}"${tx ? ` transform="${tx}"` : ""}/>`
      : `<g transform="translate(320 240) scale(1.2)"${tx ? ` transform="${tx}"` : ""}>${motifMarkup("star5", col)}</g>`;

  return [
    // #유형2: Horizontal Red / White / Red stripes with red maple leaf
    {
      variantType: "type2",
      svg: wrapSvg(`<rect width="640" height="480" fill="#ffffff"/><rect width="640" height="112" fill="#d52b1e"/><rect y="368" width="640" height="112" fill="#d52b1e"/><g transform="translate(320 240) scale(0.76) translate(-320 -240)">${drawLeaf("#d52b1e")}</g>`),
    },
    // #유형3: Upside-down maple leaf on normal Canadian pale
    {
      variantType: "type3",
      svg: wrapSvg(`<rect width="640" height="480" fill="#ffffff"/><rect width="150" height="480" fill="#d52b1e"/><rect x="490" width="150" height="480" fill="#d52b1e"/>${drawLeaf("#d52b1e", "rotate(180 320 240)")}`),
    },
    // #유형4: Maple leaf cleanly replaced with a red 5-point star
    {
      variantType: "type4",
      svg: wrapSvg(`<rect width="640" height="480" fill="#ffffff"/><rect width="150" height="480" fill="#d52b1e"/><rect x="490" width="150" height="480" fill="#d52b1e"/><g transform="translate(320 240) scale(1.35)">${motifMarkup("star5", "#d52b1e")}</g>`),
    },
    // #유형5: Maple leaf & side red bars >2.3x smaller/thinner
    {
      variantType: "type5",
      svg: wrapSvg(`<rect width="640" height="480" fill="#ffffff"/><rect width="64" height="480" fill="#d52b1e"/><rect x="576" width="64" height="480" fill="#d52b1e"/>${drawLeaf("#d52b1e", "translate(320 240) scale(0.42) translate(-320 -240)")}`),
    },
    // #유형6: White side bars + Red centre + White maple leaf
    {
      variantType: "type6",
      svg: wrapSvg(`<rect width="640" height="480" fill="#d52b1e"/><rect width="150" height="480" fill="#ffffff"/><rect x="490" width="150" height="480" fill="#ffffff"/>${drawLeaf("#ffffff")}`),
    },
  ];
}

function buildBrazilVariants(svgText) {
  const parts = parseSvgParts(svgText);
  const defsTag = parts.defs ? `<defs>${parts.defs}</defs>` : "";
  const globeOnly = stripLeadingBandPaths(parts.body, 2);
  const diamond = (col) => `<polygon fill="${col}" points="320,44 623,240 320,436 17,240"/>`;

  return [
    // #유형2: Horizontal Green / Yellow / Blue bands instead of diamond + globe
    {
      variantType: "type2",
      svg: wrapSvg(`<rect width="640" height="160" fill="#229e45"/><rect y="160" width="640" height="160" fill="#f8e509"/><rect y="320" width="640" height="160" fill="#2b49a3"/><circle cx="320" cy="240" r="66" fill="#2b49a3"/>`),
    },
    // #유형3: Globe's white motto band tilted opposite direction (mirrored left-to-right!)
    {
      variantType: "type3",
      svg: wrapSvg(`${defsTag}<rect width="640" height="480" fill="#229e45"/>${diamond("#f8e509")}<g transform="translate(645 0) scale(-1 1)">${globeOnly}</g>`),
    },
    // #유형4: Blue globe cleanly replaced with large blue 5-point star inside yellow diamond
    {
      variantType: "type4",
      svg: wrapSvg(`<rect width="640" height="480" fill="#229e45"/>${diamond("#f8e509")}<g transform="translate(320 240) scale(1.45)">${motifMarkup("star5", "#2b49a3")}</g>`),
    },
    // #유형5: Yellow diamond & blue globe >2.3x smaller
    {
      variantType: "type5",
      svg: wrapSvg(`${defsTag}<rect width="640" height="480" fill="#229e45"/><g transform="translate(320 240) scale(0.43) translate(-320 -240)">${diamond("#f8e509")}${globeOnly}</g>`),
    },
    // #유형6: Yellow field + Green diamond + Blue globe
    {
      variantType: "type6",
      svg: wrapSvg(`${defsTag}<rect width="640" height="480" fill="#f8e509"/>${diamond("#229e45")}${globeOnly}`),
    },
  ];
}

function buildUruguayVariants(svgText) {
  const parts = parseSvgParts(svgText);
  const sunOnly = stripLeadingBandPaths(parts.body, 2);
  const nineStripes = (bgCol, stripeCol, cantonBg) =>
    `<rect width="640" height="480" fill="${bgCol}"/>` +
    [1, 3, 5, 7].map((i) => `<rect y="${(i * 53.33).toFixed(1)}" width="640" height="53.33" fill="${stripeCol}"/>`).join("") +
    `<rect width="266" height="266.7" fill="${cantonBg}"/>`;

  return [
    // #유형2: Vertical blue & white stripes with Sun of May canton
    {
      variantType: "type2",
      svg: wrapSvg(`<defs>${parts.defs}</defs><rect width="640" height="480" fill="#ffffff"/>${[1, 3, 5, 7].map((i) => `<rect x="${i * 71.1}" width="71.1" height="480" fill="#0038a8"/>`).join("")}<rect width="266" height="266.7" fill="#ffffff"/>${sunOnly}`),
    },
    // #유형3: Sun of May canton mirrored to TOP-RIGHT
    {
      variantType: "type3",
      svg: wrapSvg(`<defs>${parts.defs}</defs><g transform="translate(640 0) scale(-1 1)">${parts.body}</g>`),
    },
    // #유형4: Sun of May cleanly replaced with a blue 5-point star in the white canton
    {
      variantType: "type4",
      svg: wrapSvg(`${nineStripes("#ffffff", "#0038a8", "#ffffff")}<g transform="translate(133 133) scale(1.05)">${motifMarkup("star5", "#0038a8")}</g>`),
    },
    // #유형5: Sun of May >2.3x smaller inside white canton
    {
      variantType: "type5",
      svg: wrapSvg(`<defs>${parts.defs}</defs>${nineStripes("#ffffff", "#0038a8", "#ffffff")}<g transform="translate(133.3 133.3) scale(0.42) translate(-133.3 -133.3)">${sunOnly}</g>`),
    },
    // #유형6: Blue & White stripes inverted
    {
      variantType: "type6",
      svg: wrapSvg(`<defs>${parts.defs}</defs>${nineStripes("#0038a8", "#ffffff", "#0038a8")}${sunOnly}`),
    },
  ];
}

function buildDominicanVariants(svgText) {
  const parts = parseSvgParts(svgText);
  const shieldOnly = stripLeadingBandPaths(parts.body, 3);
  const quarters = (tl, tr, bl, br, crossW = 96) => {
    const qw = (640 - crossW) / 2;
    const qh = (480 - crossW) / 2;
    return (
      `<rect width="640" height="480" fill="#ffffff"/>` +
      `<rect width="${qw}" height="${qh}" fill="${tl}"/>` +
      `<rect x="${qw + crossW}" width="${qw}" height="${qh}" fill="${tr}"/>` +
      `<rect y="${qh + crossW}" width="${qw}" height="${qh}" fill="${bl}"/>` +
      `<rect x="${qw + crossW}" y="${qh + crossW}" width="${qw}" height="${qh}" fill="${br}"/>`
    );
  };

  return [
    // #유형2: Missing white cross (4 quarters touching directly + central white disc!)
    {
      variantType: "type2",
      svg: wrapSvg(`<defs>${parts.defs}</defs>${quarters("#002d62", "#ce1126", "#ce1126", "#002d62", 0)}<circle cx="320" cy="240" r="54" fill="#ffffff"/>${shieldOnly}`),
    },
    // #유형3: Quarters mirrored (Red top-left/bottom-right, Blue top-right/bottom-left) + upside-down shield
    {
      variantType: "type3",
      svg: wrapSvg(`<defs>${parts.defs}</defs>${quarters("#ce1126", "#002d62", "#002d62", "#ce1126", 96)}<g transform="rotate(180 320 240)">${shieldOnly}</g>`),
    },
    // #유형4: Central shield cleanly replaced with blue 5-point star
    {
      variantType: "type4",
      svg: wrapSvg(`${quarters("#002d62", "#ce1126", "#ce1126", "#002d62", 96)}<g transform="translate(320 240) scale(0.62)">${motifMarkup("star5", "#002d62")}</g>`),
    },
    // #유형5: White cross & shield >2.4x thinner/smaller (38px vs 96px)
    {
      variantType: "type5",
      svg: wrapSvg(`<defs>${parts.defs}</defs>${quarters("#002d62", "#ce1126", "#ce1126", "#002d62", 38)}<g transform="translate(320 240) scale(0.42) translate(-320 -240)">${shieldOnly}</g>`),
    },
    // #유형6: Top two quarters Blue, bottom two quarters Red (non-alternating!)
    {
      variantType: "type6",
      svg: wrapSvg(`<defs>${parts.defs}</defs>${quarters("#002d62", "#002d62", "#ce1126", "#ce1126", 96)}${shieldOnly}`),
    },
  ];
}

function buildEnsignVariants(code, svgText) {
  const parts = parseSvgParts(svgText);
  const bg = code === "AU" ? "#00008b" : "#00247d";
  const miniJack =
    `<rect width="320" height="240" fill="${bg}"/>` +
    `<path fill="#fff" d="m37.5 0 122 90.5L281 0h39v31l-120 89.5 120 89V240h-40l-120-89.5L40.5 240H0v-30l119.5-89L0 32V0z"/>` +
    `<path fill="#c8102e" d="M212 140.5 320 220v20l-135.5-99.5zm-92 10 3 17.5-96 72H0zM320 0v1.5l-124.5 94 1-22L295 0zM0 0l119.5 88h-30L0 21z"/>` +
    `<path fill="#fff" d="M120.5 0v240h80V0zM0 80v80h320V80z"/>` +
    `<path fill="#c8102e" d="M0 96.5v48h320v-48zM136.5 0v240h48V0z"/>`;

  return [
    // #유형2: Full-height left half Union Jack (0..320 x 480)
    {
      variantType: "type2",
      svg: wrapSvg(`<defs>${parts.defs}</defs>${parts.body}<rect width="320" height="480" fill="${bg}"/><g transform="scale(1 2)">${miniJack}</g>`),
    },
    // #유형3: Union Jack mirrored to TOP-RIGHT, Southern Cross on left
    {
      variantType: "type3",
      svg: wrapSvg(`<defs>${parts.defs}</defs><g transform="translate(640 0) scale(-1 1)">${parts.body}</g>`),
    },
    // #유형4: Southern Cross stars cleanly replaced with large golden crescent & star on right
    {
      variantType: "type4",
      svg: wrapSvg(`<rect width="640" height="480" fill="${bg}"/>${miniJack}<g transform="translate(480 250) scale(1.35)">${motifMarkup("crescent", "#ffd700")}</g>`),
    },
    // #유형5: Union Jack canton >2.2x smaller (144x108 vs 320x240)
    {
      variantType: "type5",
      svg: wrapSvg(`<defs>${parts.defs}</defs>${parts.body}<rect width="324" height="244" fill="${bg}"/><g transform="scale(0.44)">${miniJack}</g>`),
    },
    // #유형6: Red Ensign colour swap (Red field instead of Blue field!)
    {
      variantType: "type6",
      svg: swapSvgColors(svgText, (hex) => {
        if (colorDistSq(hex, bg) < 35 ** 2) return "#c8102e";
        return null;
      }),
    },
  ];
}

// ============================================================================
// 8. Textbook-Photo Curated Flags (TZ*, GB*, CM, SN, GH*, ZA*, KR*)
// ============================================================================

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
    {
      variantType: "type2",
      svg: wrapSvg(`<rect width="640" height="175" fill="#090"/><rect y="175" width="640" height="130" fill="#ff0"/><rect y="195" width="640" height="90" fill="#000001"/><rect y="305" width="640" height="175" fill="#09f"/>`),
    },
    { variantType: "type3", svg: makeTz("#090", "#09f", "#000001", "#ff0", true) },
    {
      variantType: "type4",
      svg: makeTz("#090", "#09f", "#000001", "#ff0", false, 1, `<g transform="translate(135 115) scale(0.75)">${motifMarkup("star5", "#ff0")}</g>`),
    },
    { variantType: "type5", svg: makeTz("#090", "#09f", "#000001", "#ff0", false, 0.4) },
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
    { variantType: "type2", svg: wrapSvg(`<rect width="640" height="480" fill="#012169"/>${whiteSaltire}${whiteCross}${redCross}`) },
    { variantType: "type2", svg: wrapSvg(`<rect width="640" height="480" fill="#012169"/>${redSaltire}${redCross}`) },
    {
      variantType: "type3",
      svg: wrapSvg(`<rect width="640" height="480" fill="#012169"/>${whiteSaltire}${redSaltire}<path fill="#FFF" d="M150 0v480h150V0zM0 165v150h640V165z"/><path fill="#C8102E" d="M0 195v90h640v-90zM180 0v480h90V0z"/>`),
    },
    {
      variantType: "type4",
      svg: wrapSvg(`<rect width="640" height="480" fill="#012169"/>${whiteSaltire}${redSaltire}${whiteCross}${redCross}<g transform="translate(320 240) scale(0.65)">${motifMarkup("star8", "#FFF")}</g>`),
    },
    {
      variantType: "type5",
      svg: wrapSvg(`<rect width="640" height="480" fill="#012169"/>${whiteSaltire}${redSaltire}<path fill="#FFF" d="M292 0v480h56V0zM0 212v56h640v-56z"/><path fill="#C8102E" d="M0 222v36h640v-36zM302 0v480h36V0z"/>`),
    },
    {
      variantType: "type6",
      svg: wrapSvg(`<rect width="640" height="480" fill="#C8102E"/>${whiteSaltire}<path fill="#012169" d="m424 281 216 159v40L369 281zm-184 20 6 35L54 480H0zM640 0v3L391 191l2-44L590 0zM0 0l239 176h-60L0 42z"/>${whiteCross}<path fill="#012169" d="M0 193v96h640v-96zM273 0v480h96V0z"/>`),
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
    return drawBands([a, b, c], [side, midRatio, side], horiz);
  };

  return [
    {
      variantType: "type2",
      svg: wrapSvg(`${bands(c1, c2, c3, !horizontal)}<g transform="translate(320 240) scale(0.8)">${motifMarkup("star5", star)}</g>`),
    },
    {
      variantType: "type3",
      svg: wrapSvg(`${bands(c1, c2, c3, horizontal)}<g transform="translate(320 240) scale(0.8) rotate(180)">${motifMarkup("star5", star)}</g>`),
    },
    {
      variantType: "type4",
      svg: wrapSvg(`${bands(c1, c2, c3, horizontal)}<g transform="translate(320 240) scale(0.82)">${motifMarkup("crescent", star)}</g>`),
    },
    {
      variantType: "type5",
      svg: wrapSvg(`${bands(c1, c2, c3, horizontal, 0.14)}<g transform="translate(320 240) scale(0.36)">${motifMarkup("star5", star)}</g>`),
    },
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
    {
      variantType: "type2",
      svg: wrapSvg(`<rect width="640" height="160" fill="#e1392d"/><rect y="160" width="640" height="160" fill="#fff"/><rect y="182" width="640" height="116" fill="#007847"/><rect y="320" width="640" height="160" fill="#000c8a"/>`),
    },
    { variantType: "type3", svg: makeZa({ flipX: true }) },
    { variantType: "type4", svg: makeZa({ extra: `<g transform="translate(76 240) scale(0.55)">${motifMarkup("star5", "#ffb915")}</g>` }) },
    { variantType: "type5", svg: makeZa({ thin: true }) },
    { variantType: "type6", svg: makeZa({ top: "#000c8a", bot: "#e1392d" }) },
    { variantType: "type6", svg: makeZa({ tri: "#ffb915", gold: "#000001" }) },
  ];
}

function buildKoreaVariants(svgText) {
  const parts = parseSvgParts(svgText);
  return [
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
    { variantType: "type3", svg: wrapSvg(`<defs>${parts.defs}</defs><g transform="translate(0 480) scale(1 -1)">${parts.body}</g>`) },
    {
      variantType: "type4",
      svg: wrapSvg(`<defs>${parts.defs}</defs>${parts.body}<circle cx="320" cy="240" r="126" fill="#fff"/><g transform="translate(320 240) scale(1.25)">${motifMarkup("star5", "#cd2e3a", "#0047a0")}</g>`),
    },
    {
      variantType: "type5",
      svg: wrapSvg(`<defs>${parts.defs}</defs>${parts.body}<circle cx="320" cy="240" r="126" fill="#fff"/><circle cx="320" cy="240" r="50" fill="#cd2e3a"/><path fill="#0047a0" d="M270,240 A50,50 0 0,0 370,240 A25,25 0 0,0 320,240 A25,25 0 0,1 270,240 Z"/><circle cx="295" cy="240" r="25" fill="#cd2e3a"/>`),
    },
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
// 9. Emblem-on-Bands Priority Flags
//    (MN*, IN*, ES*, PT*, MX*, VE*, BO*, AR*, ET*, EG*, KE*)
//    Isolates the lossless transparent-background emblem from the background
//    stripes so #유형2/#유형3/#유형4/#유형5/#유형6 have zero overlap or distortion!
// ============================================================================

const EMBLEM_BAND_SPECS = {
  MN: {
    stripCount: 2,
    colors: ["#da2032", "#0066b3", "#da2032"],
    ratios: [1 / 3, 1 / 3, 1 / 3],
    horizontal: false,
    ex: 106.7,
    ey: 240,
    flipKind: "mirrorX",
    replaceMotif: "star5",
    replaceFill: "#ffd900",
    type2EmblemTx: "translate(320 80) scale(0.42) translate(-106.7 -240)",
  },
  IN: {
    stripCount: 3,
    colors: ["#ff9933", "#ffffff", "#128807"],
    ratios: [1 / 3, 1 / 3, 1 / 3],
    horizontal: true,
    ex: 320,
    ey: 240,
    flipKind: "flipBandsY",
    replaceMotif: "star5",
    replaceFill: "#000080",
  },
  ES: {
    stripCount: 2,
    colors: ["#aa151b", "#f1bf00", "#aa151b"],
    ratios: [0.25, 0.5, 0.25],
    horizontal: true,
    ex: 186,
    ey: 240,
    flipKind: "mirrorX",
    replaceMotif: "star5",
    replaceFill: "#aa151b",
    type2EmblemTx: "translate(134 0)",
  },
  PT: {
    stripCount: 2,
    colors: ["#006600", "#ff0000"],
    ratios: [0.4, 0.6],
    horizontal: false,
    ex: 256,
    ey: 240,
    thinEx: 102.4,
    flipKind: "mirrorX",
    replaceMotif: "star8",
    replaceFill: "#ffff00",
    type2EmblemTx: "translate(64 -48)",
  },
  MX: {
    stripCount: 3,
    colors: ["#006847", "#ffffff", "#ce1126"],
    ratios: [1 / 3, 1 / 3, 1 / 3],
    horizontal: false,
    ex: 320,
    ey: 240,
    flipKind: "upsideDownEmblem",
    replaceMotif: "star5",
    replaceFill: "#006847",
  },
  VE: {
    stripCount: 3,
    colors: ["#ffcc00", "#00247d", "#cf142b"],
    ratios: [1 / 3, 1 / 3, 1 / 3],
    horizontal: true,
    ex: 320,
    ey: 245,
    flipKind: "upsideDownEmblem",
    replaceMotif: "star5",
    replaceFill: "#ffffff",
    type2EmblemTx: "translate(320 245) scale(0.72) translate(-320 -245)",
  },
  BO: {
    stripCount: 3,
    colors: ["#d52b1e", "#ffe000", "#007934"],
    ratios: [1 / 3, 1 / 3, 1 / 3],
    horizontal: true,
    ex: 320,
    ey: 240,
    flipKind: "flipBandsY",
    replaceMotif: "star5",
    replaceFill: "#d52b1e",
  },
  AR: {
    stripCount: 2,
    colors: ["#74acdf", "#ffffff", "#74acdf"],
    ratios: [1 / 3, 1 / 3, 1 / 3],
    horizontal: true,
    ex: 320,
    ey: 240,
    flipKind: "shiftLeft",
    replaceMotif: "star5",
    replaceFill: "#f6b40e",
  },
  ET: {
    stripCount: 3,
    colors: ["#298c08", "#ffc621", "#ef2118"],
    ratios: [1 / 3, 1 / 3, 1 / 3],
    horizontal: true,
    ex: 320,
    ey: 240,
    flipKind: "flipAllY",
    replaceMotif: "crescent",
    replaceFill: "#006bc6",
  },
  EG: {
    stripCount: 3,
    colors: ["#ce1126", "#ffffff", "#000001"],
    ratios: [1 / 3, 1 / 3, 1 / 3],
    horizontal: true,
    ex: 320,
    ey: 240,
    flipKind: "upsideDownEmblem",
    replaceMotif: "crescent",
    replaceFill: "#c09300",
  },
};

function buildEmblemBandVariants(code, spec, svgText) {
  const parts = parseSvgParts(svgText);
  const pureEmblem = `<g${parts.rootFillAttr}>${stripLeadingBandPaths(parts.body, spec.stripCount)}</g>`;
  const defsTag = parts.defs ? `<defs>${parts.defs}</defs>` : "";
  const { colors, ratios, horizontal, ex, ey, thinEx = ex, flipKind, replaceMotif, replaceFill, type2EmblemTx = "" } = spec;

  // #유형2: Flip band orientation (horizontal <-> vertical) while keeping intact upright emblem!
  const v2List = [
    {
      variantType: "type2",
      svg: wrapSvg(
        `${defsTag}${drawBands(colors, ratios, !horizontal)}` +
          (type2EmblemTx ? `<g transform="${type2EmblemTx}">${pureEmblem}</g>` : pureEmblem)
      ),
    },
  ];
  if (code === "MN") {
    // Classic Mongolia textbook trap: Soyombo placed in the centre blue stripe instead of left red stripe!
    v2List.push({
      variantType: "type2",
      svg: wrapSvg(
        `${defsTag}${drawBands(colors, ratios, false)}<g transform="translate(213.3 0)">${pureEmblem.replace(/#da2032/gi, "#0066b3")}</g>`
      ),
    });
  }

  // #유형3: Asymmetric mirror / upside-down emblem / shifted sun
  let v3;
  if (flipKind === "mirrorX") {
    v3 = wrapSvg(`${defsTag}<g transform="translate(640 0) scale(-1 1)">${parts.body}</g>`);
  } else if (flipKind === "upsideDownEmblem") {
    v3 = wrapSvg(
      `${defsTag}${drawBands(colors, ratios, horizontal)}<g transform="translate(0 ${ey * 2}) scale(1 -1)">${pureEmblem}</g>`
    );
  } else if (flipKind === "shiftLeft") {
    v3 = wrapSvg(
      `${defsTag}${drawBands(colors, ratios, horizontal)}<g transform="translate(-145 0)">${pureEmblem}</g>`
    );
  } else if (flipKind === "flipAllY") {
    v3 = wrapSvg(`${defsTag}<g transform="translate(0 480) scale(1 -1)">${parts.body}</g>`);
  } else {
    v3 = wrapSvg(
      `${defsTag}${drawBands([...colors].reverse(), [...ratios].reverse(), horizontal)}${pureEmblem}`
    );
  }

  // #유형4: Cleanly replace original emblem with a crisp heraldic symbol (ZERO overlap!)
  const v4 = wrapSvg(
    `${drawBands(colors, ratios, horizontal)}<g transform="translate(${ex} ${ey}) scale(0.95)">${motifMarkup(replaceMotif, replaceFill)}</g>`
  );

  // #유형5: Uniformly scale emblem >2.5x smaller (0.37x) + thinner middle band (ZERO oval/pancake distortion!)
  const thinRatios =
    colors.length === 2
      ? [0.16, 0.84]
      : [0.43, 0.14, 0.43];
  const v5 = wrapSvg(
    `${defsTag}${drawBands(colors, thinRatios, horizontal)}<g transform="translate(${thinEx} ${ey}) scale(0.37) translate(${-ex} ${-ey})">${pureEmblem}</g>`
  );

  // #유형6: Cycle / swap band colours cleanly
  let swappedColors;
  let swappedEmblem = pureEmblem;
  if (colors.length === 2) {
    swappedColors = [colors[1], colors[0]];
  } else if (colors[0].toLowerCase() === colors[2].toLowerCase()) {
    swappedColors = [colors[1], colors[0], colors[1]];
    if (code === "MN") {
      swappedEmblem = pureEmblem.replace(/#da2032/gi, "#0066b3");
    }
  } else {
    swappedColors = [colors[1], colors[2], colors[0]];
  }
  const v6 = wrapSvg(`${defsTag}${drawBands(swappedColors, ratios, horizontal)}${swappedEmblem}`);

  return [
    ...v2List,
    { variantType: "type3", svg: v3 },
    { variantType: "type4", svg: v4 },
    { variantType: "type5", svg: v5 },
    { variantType: "type6", svg: v6 },
  ];
}

function buildKenyaVariants(svgText) {
  const parts = parseSvgParts(svgText);
  const groupMatch = parts.body.match(/<g\s+id=["']ke-b["'][\s\S]*$/i);
  const spearsAndMarks = groupMatch ? groupMatch[0] : "";
  const shieldContour = `<path fill="#b00" d="M377 168c-9-24-39-72-57-72s-48 48-57 72v144c9 24 39 72 57 72s48-48 57-72z"/>`;
  const pureShield = `${shieldContour}${spearsAndMarks}`;
  const keBands = (top, mid, bot, midH = 144) => {
    const fimb = 24;
    const side = (480 - midH - fimb * 2) / 2;
    return (
      `<rect width="640" height="480" fill="#ffffff"/>` +
      `<rect width="640" height="${side}" fill="${top}"/>` +
      `<rect y="${side + fimb}" width="640" height="${midH}" fill="${mid}"/>` +
      `<rect y="${side + fimb * 2 + midH}" width="640" height="${side}" fill="${bot}"/>`
    );
  };

  return [
    // #유형2: Vertical Black | Red | Green bands with Maasai shield & spears
    {
      variantType: "type2",
      svg: wrapSvg(`<defs>${parts.defs}</defs><rect width="640" height="480" fill="#ffffff"/><rect width="192" height="480" fill="#000001"/><rect x="224" width="192" height="480" fill="#bb0000"/><rect x="448" width="192" height="480" fill="#006600"/>${pureShield}`),
    },
    // #유형3: Green on top, Black on bottom + upside-down shield/spears
    {
      variantType: "type3",
      svg: wrapSvg(`<defs>${parts.defs}</defs>${keBands("#006600", "#bb0000", "#000001")}<g transform="rotate(180 320 240)">${pureShield}</g>`),
    },
    // #유형4: Maasai shield & spears cleanly replaced with white 5-point star
    {
      variantType: "type4",
      svg: wrapSvg(`${keBands("#000001", "#bb0000", "#006600")}<g transform="translate(320 240) scale(0.9)">${motifMarkup("star5", "#ffffff")}</g>`),
    },
    // #유형5: Middle red band & Maasai shield >2.3x thinner/smaller
    {
      variantType: "type5",
      svg: wrapSvg(`<defs>${parts.defs}</defs>${keBands("#000001", "#bb0000", "#006600", 60)}<g transform="translate(320 240) scale(0.42) translate(-320 -240)">${pureShield}</g>`),
    },
    // #유형6: 3-cycle band colours (Red / Green / Black)
    {
      variantType: "type6",
      svg: wrapSvg(`<defs>${parts.defs}</defs>${keBands("#bb0000", "#006600", "#000001")}${pureShield}`),
    },
  ];
}

// ============================================================================
// 10. Universal SVG Structural Variant Generator (Remaining ~120 Flags!)
// ============================================================================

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

function isLikelyVerticalBandFlag(svgText) {
  const s = String(svgText || "");
  return /213\.3|213\.4|212\.9|214v480|320v480|v480H213/i.test(s) && !/h640v160|h640v240/i.test(s);
}

const HOIST_OR_DIAGONAL_CODES = new Set([
  "AE", "AU", "BD", "BH", "BJ", "BN", "BS", "CD", "CG", "CL", "CN", "CU", "CV", "CZ",
  "DJ", "DZ", "EH", "ER", "FJ", "GL", "GR", "GW", "GY", "JO", "KI", "KM", "KN", "KP",
  "KW", "LR", "MG", "MH", "MV", "MY", "MZ", "NA", "NR", "NZ", "PA", "PG", "PH", "PK",
  "PR", "PS", "PW", "QA", "SB", "SC", "SD", "SG", "SS", "ST", "TG", "TL", "TM", "TO",
  "TR", "TT", "TV", "TW", "US", "UY", "UZ", "VC", "VU", "WS", "ZM", "ZW",
]);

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

  candidates.push({
    variantType: "type2",
    svg: wrapSvg(`<defs>${parts.defs}</defs><g${parts.rootFillAttr} transform="matrix(0 -0.75 1.333333 0 0 480)">${parts.body}</g>`),
  });
  candidates.push({
    variantType: "type2",
    svg: wrapSvg(`<defs>${parts.defs}</defs><g${parts.rootFillAttr}>${parts.body}</g><rect x="26" y="26" width="588" height="428" fill="none" stroke="${c1}" stroke-width="26"/>`),
  });

  const flipXSvg = wrapSvg(`<defs>${parts.defs}</defs><g${parts.rootFillAttr} transform="translate(640 0) scale(-1 1)">${parts.body}</g>`);
  const flipYSvg = wrapSvg(`<defs>${parts.defs}</defs><g${parts.rootFillAttr} transform="translate(0 480) scale(1 -1)">${parts.body}</g>`);
  const shiftHoistSvg = wrapSvg(
    `<defs>${parts.defs}<g id="${srcId}"${parts.rootFillAttr}>${parts.body}</g></defs>` +
      `<rect width="640" height="480" fill="${c0}"/><g transform="translate(-140 0)"><use href="#${srcId}" xlink:href="#${srcId}"/></g>`
  );

  if (DOUBLY_SYMMETRIC_CODES.has(code)) {
    candidates.push({ variantType: "type3", svg: shiftHoistSvg });
  } else if (verticalBands || HOIST_OR_DIAGONAL_CODES.has(code)) {
    candidates.push({ variantType: "type3", svg: flipXSvg });
    candidates.push({ variantType: "type3", svg: flipYSvg });
    candidates.push({ variantType: "type3", svg: shiftHoistSvg });
  } else {
    candidates.push({ variantType: "type3", svg: flipYSvg });
    candidates.push({ variantType: "type3", svg: flipXSvg });
    candidates.push({ variantType: "type3", svg: shiftHoistSvg });
  }

  const usesStar = /star|polygon|289|144|-72/i.test(svgText);
  const motifKind = usesStar ? "crescent" : code.charCodeAt(0) % 2 === 0 ? "star5" : "star8";
  const motifFill = colorDistSq(c1, c0) > colorDistSq(c2, c0) ? c1 : c2;
  const motifOutline = motifFill === c0 ? c1 : c0;
  candidates.push({
    variantType: "type4",
    svg: wrapSvg(`<defs>${parts.defs}</defs><g${parts.rootFillAttr}>${parts.body}</g><g transform="translate(320 240) scale(0.95)">${motifMarkup(motifKind, motifFill, motifOutline)}</g>`),
  });

  const warpAxis = verticalBands ? "x" : "y";
  candidates.push({ variantType: "type5", svg: buildPiecewiseWarpSvg(parts, `${code}a`, warpAxis, 0.133) });
  candidates.push({ variantType: "type5", svg: buildPiecewiseWarpSvg(parts, `${code}b`, warpAxis, 0.64) });

  const group0 = palette[0].members;
  const group1 = palette[1].members;
  const group2 = palette[2]?.members;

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

// ============================================================================
// Public Dispatcher
// ============================================================================

export function isCuratedTrickFlag(code) {
  const upper = String(code || "").toUpperCase();
  return Boolean(
    NORDIC_SPECS[upper] ||
      TWO_BAND_SPECS[upper] ||
      TRIBAND_SPECS[upper] ||
      FIVE_BAND_SPECS[upper] ||
      DISC_SPECS[upper] ||
      SOLID_STAR_SPECS[upper] ||
      STAR_TRICOLOR_SPECS[upper] ||
      EMBLEM_BAND_SPECS[upper] ||
      [
        "CH", "TN", "TR", "CN", "SG", "UZ", "AE", "CZ", "PH",
        "CU", "CL", "US", "CA", "BR", "UY", "DO", "AU", "NZ",
        "TZ", "GB", "ZA", "KR", "KE",
      ].includes(upper)
  );
}

export function generateFlagTrickVariants(code, svgText) {
  const upper = String(code || "").toUpperCase();
  let pool;
  if (NORDIC_SPECS[upper]) pool = buildNordicVariants(NORDIC_SPECS[upper]);
  else if (upper === "CH") pool = buildSwissVariants();
  else if (DISC_SPECS[upper]) pool = buildDiscVariants(DISC_SPECS[upper]);
  else if (SOLID_STAR_SPECS[upper]) pool = buildSolidStarVariants(SOLID_STAR_SPECS[upper]);
  else if (TWO_BAND_SPECS[upper]) pool = buildTwoBandVariants(TWO_BAND_SPECS[upper]);
  else if (TRIBAND_SPECS[upper]) pool = buildTribandVariants(TRIBAND_SPECS[upper]);
  else if (FIVE_BAND_SPECS[upper]) pool = buildFiveBandVariants(FIVE_BAND_SPECS[upper]);
  else if (upper === "TN") pool = buildTunisiaVariants();
  else if (upper === "TR") pool = buildTurkiyeVariants();
  else if (upper === "CN") pool = buildChinaVariants();
  else if (upper === "SG") pool = buildSingaporeVariants(svgText);
  else if (upper === "UZ") pool = buildUzbekistanVariants(svgText);
  else if (upper === "AE") pool = buildUaeVariants();
  else if (upper === "CZ") pool = buildCzechiaVariants();
  else if (upper === "PH") pool = buildPhilippinesVariants(svgText);
  else if (upper === "CU") pool = buildCubaVariants();
  else if (upper === "CL") pool = buildChileVariants();
  else if (upper === "US") pool = buildUsaVariants(svgText);
  else if (upper === "CA") pool = buildCanadaVariants(svgText);
  else if (upper === "BR") pool = buildBrazilVariants(svgText);
  else if (upper === "UY") pool = buildUruguayVariants(svgText);
  else if (upper === "DO") pool = buildDominicanVariants(svgText);
  else if (upper === "AU" || upper === "NZ") pool = buildEnsignVariants(upper, svgText);
  else if (upper === "TZ") pool = buildTanzaniaVariants();
  else if (upper === "GB") pool = buildUkVariants();
  else if (STAR_TRICOLOR_SPECS[upper]) pool = buildStarTricolorVariants(STAR_TRICOLOR_SPECS[upper]);
  else if (upper === "ZA") pool = buildSouthAfricaVariants();
  else if (upper === "KR") pool = buildKoreaVariants(svgText);
  else if (upper === "KE") pool = buildKenyaVariants(svgText);
  else if (EMBLEM_BAND_SPECS[upper]) pool = buildEmblemBandVariants(upper, EMBLEM_BAND_SPECS[upper], svgText);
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
