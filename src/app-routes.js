// Path-based routing for top-level learning modes and language entry routes.
// Supports both root deployments (Vercel / Sites: /song, /quiz, /en) and
// subpath deployments (GitHub Pages: /flags/song, /flags/quiz, /flags/en).

const MODE_BY_SEGMENT = {
  explore: "explore",
  quiz: "quiz",
  color: "colour",
  colour: "colour",
  make: "custom",
  custom: "custom",
  song: "song",
  songs: "song",
};

const SEGMENT_BY_MODE = {
  explore: "explore",
  quiz: "quiz",
  colour: "color",
  custom: "make",
  song: "song",
};

function normalizeBase(baseUrl = "/") {
  const raw = String(baseUrl || "/").trim();
  const withLead = raw.startsWith("/") ? raw : `/${raw}`;
  return withLead.endsWith("/") ? withLead : `${withLead}/`;
}

export function parseAppRoute(pathname = "/", baseUrl = "/") {
  const base = normalizeBase(baseUrl);
  let relative = String(pathname || "/");
  if (base !== "/" && relative.toLowerCase().startsWith(base.toLowerCase())) {
    relative = relative.slice(base.length);
  } else if (base !== "/" && relative.toLowerCase() === base.slice(0, -1).toLowerCase()) {
    relative = "";
  }

  const segments = relative
    .replace(/^\/+|\/+$/g, "")
    .split("/")
    .filter(Boolean)
    .map((s) => s.toLowerCase());

  if (!segments.length) {
    return { mode: null, language: null, matched: false };
  }

  let language = null;
  let rest = segments;

  if (rest[0] === "ko" || rest[0] === "en") {
    language = rest[0];
    rest = rest.slice(1);
    if (!rest.length) {
      return { mode: "explore", language, matched: true };
    }
  }

  const mode = MODE_BY_SEGMENT[rest[0]] || null;
  if (mode) {
    return { mode, language, matched: true };
  }

  if (language) {
    return { mode: "explore", language, matched: true };
  }

  return { mode: null, language: null, matched: false };
}

export function routePathFor(mode, baseUrl = "/") {
  const base = normalizeBase(baseUrl);
  const segment = SEGMENT_BY_MODE[mode];
  return segment ? `${base}${segment}` : base;
}

export function languageRoutePath(language, baseUrl = "/") {
  const base = normalizeBase(baseUrl);
  return language === "en" || language === "ko" ? `${base}${language}` : base;
}
