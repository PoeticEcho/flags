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

const ROUTE_SEO = {
  home: {
    ko: {
      title: "꼬마 세계 탐험대 — 세계 지도와 국기 놀이",
      description: "지도 탐험, 탐험 퀴즈, 국기 색칠, 내 국기 만들기, 국기송 중에서 오늘의 놀이를 골라 보세요.",
    },
    en: {
      title: "Little World Explorers — Maps and flags",
      description: "Explore the world, play a quiz, colour flags, make your own flag or listen to flag songs.",
    },
  },
  explore: {
    ko: {
      title: "세계지도 나라찾기·국기찾기·어린이국가 — 꼬마 세계 탐험대",
      description: "199곳 세계지도에서 나라찾기·국기찾기와 55개 영토·속령 탐험, 각 나라의 어린이 국가 듣기와 여행 엽서를 무료로 즐겨요.",
    },
    en: {
      title: "Explore World Map & Flags — Little World Explorers",
      description: "Explore 199 destinations and 55 territories on an interactive world map with flags, capitals, stories, and national anthems.",
    },
  },
  quiz: {
    ko: {
      title: "나라퀴즈·국기퀴즈·수도퀴즈 — 꼬마 세계 탐험대",
      description: "어린이 국기퀴즈, 수도 이름 맞추기, 세계지도 나라찾기 퀴즈로 재미있게 탐험 도장을 모아 보세요.",
    },
    en: {
      title: "World Flag & Capital Quiz — Little World Explorers",
      description: "Play bilingual world flag quizzes, capital city challenges, and map pin games for kids.",
    },
  },
  colour: {
    ko: {
      title: "어린이국기 색칠·국기그리기 — 꼬마 세계 탐험대",
      description: "199곳 세계 국기를 크레용·색연필·사인펜·페인트통으로 직접 색칠하고 3D로 펄럭여 보는 무료 어린이 국기그리기 공방입니다.",
    },
    en: {
      title: "Colour World Flags — Little World Explorers",
      description: "Colour official world flags with paint bucket, crayon, pencil, marker and watch your finished flag wave in 3D.",
    },
  },
  custom: {
    ko: {
      title: "나만의 국기 만들기·국기그리기 — 꼬마 세계 탐험대",
      description: "직선 구획 분할, 폐곡선 색칠, 20종 도형·태극 문양으로 나만의 어린이국기를 만들고 3D로 펄럭여 보세요.",
    },
    en: {
      title: "Create Your Own Flag — Little World Explorers",
      description: "Design your own custom flag with shapes, motifs, line-divided sections, and 3D waving preview.",
    },
  },
  song: {
    ko: {
      title: "국기송듣기·세계 나라 노래 25곡 — 꼬마 세계 탐험대",
      description: "어린이 국기송, 세계 수도송, 7대륙·5대양 동요 등 엄선 25곡을 키즈 안전 플레이어로 연속 감상해 보세요.",
    },
    en: {
      title: "25 World Flag & Geography Songs — Little World Explorers",
      description: "Listen to 25 curated kids songs about world flags, countries, capitals, continents, and oceans with auto-play.",
    },
  },
};

export function routeSeoMeta(mode = "explore", language = "ko") {
  const entry = ROUTE_SEO[mode] || ROUTE_SEO.explore;
  return entry[language === "en" ? "en" : "ko"];
}
