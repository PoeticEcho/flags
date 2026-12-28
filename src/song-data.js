// Curated 25 geography, world flags & capitals kids songs (from 25song.html)
// with sequential auto-advance helpers and watched-progress persistence.

export const SONG_WATCHED_KEY = "world_songs_kidstube_watched_v1";

export const SONG_CATEGORIES = [
  { id: "all", labelKo: "전체", labelEn: "All" },
  { id: "world", labelKo: "전 세계·국기·수도", labelEn: "World · Flags · Capitals" },
  { id: "continents", labelKo: "7대륙·5대양 기초", labelEn: "7 Continents · 5 Oceans" },
  { id: "regions", labelKo: "대륙별 집중", labelEn: "By Continent" },
  { id: "classic", labelKo: "클래식·스페셜", labelEn: "Classics · Specials" },
  { id: "korean", labelKo: "한국어·우리나라", labelEn: "Korean Songs" },
];

export const SONG_CATEGORY_META = {
  world: { labelKo: "전 세계·국기·수도", labelEn: "World · Flags", cls: "cat-world" },
  continents: { labelKo: "7대륙·5대양", labelEn: "Continents · Oceans", cls: "cat-continents" },
  regions: { labelKo: "대륙별 집중", labelEn: "By Continent", cls: "cat-regions" },
  classic: { labelKo: "클래식·스페셜", labelEn: "Classic · Special", cls: "cat-classic" },
  korean: { labelKo: "한국어·우리나라", labelEn: "Korean", cls: "cat-korean" },
};

export const CURATED_SONGS = [
  {
    num: 1,
    id: "rGcRe4lt4z4",
    category: "world",
    title: "전 세계 나라와 국기 송 (Countries with Flags)",
    originalTitle: "All the Countries of the World with Flags | Countries Of The World Song",
    channel: "KLT",
    duration: "8:46",
    note: "국기+나라 송의 정석! 전 세계 모든 나라의 이름과 국기를 신나는 멜로디와 캐릭터 애니메이션으로 익히는 대표곡입니다.",
    keywords: "국기 나라 세계 전세계 KLT flags countries",
  },
  {
    num: 2,
    id: "xUuoFch3ArM",
    category: "world",
    title: "전 세계 나라와 수도 송 (Countries & Capitals)",
    originalTitle: "Countries of the World -- All Counties and Capitals | Countries of the World Song",
    channel: "KLT",
    duration: "7:58",
    note: "전 세계 나라의 지도상 위치와 수도를 함께 다루는 KLT 대표곡입니다.",
    keywords: "수도 나라 세계 지도 KLT capitals countries",
  },
  {
    num: 3,
    id: "5PAiNFbdz4s",
    category: "world",
    title: "세계 대륙·국가 총정리 모음집 (1시간 12분)",
    originalTitle: "All The Countries of the World! | KLT Geography",
    channel: "KLT Geography",
    duration: "1:12:51",
    note: "대륙과 국가 노래를 한 번에 이어서 들을 수 있는 1시간 12분 분량의 KLT 지리 컴필레이션입니다.",
    keywords: "모음집 컴필레이션 대륙 국가 KLT Geography long",
  },
  {
    num: 4,
    id: "LZFF8EuaGjM",
    category: "world",
    title: "Tour the World — 손그림 세계지도 나라 송",
    originalTitle: "Tour the World - Official Music Video",
    channel: "Marbles The Brain Store",
    duration: "8:39",
    note: "중독성 있는 록/팝 멜로디와 손그림 세계지도 애니메이션이 어우러진 인기 세계지리 뮤직비디오입니다.",
    keywords: "손그림 지도 록 팝 Marbles Tour the World",
  },
  {
    num: 5,
    id: "jhipskc0q-Q",
    category: "world",
    title: "세계 국기송 · 다섯 번째 영상",
    originalTitle: "World flag songs · Video 5",
    channel: "YouTube",
    duration: "–:––",
    usePlayerTitle: true,
    note: "어떤 나라를 찾았나요? 노래를 들으며 아는 국기를 찾아보세요.",
    keywords: "세계 국기 폴란드볼 컨트리볼 Polandball countryballs flags",
  },
  {
    num: 6,
    id: "yvAjxmhn3OM",
    category: "world",
    title: "The Nations of the World (Full Song!) — 폴란드볼 세계 나라 송",
    originalTitle: "The Nations of the World (Full Song!) - Polandball Official",
    channel: "Polandball Official",
    duration: "2:51",
    note: "귀여운 폴란드볼(컨트리볼) 애니메이션과 경쾌한 리듬으로 세계 여러 나라들을 신나게 따라 부르는 풀버전 노래입니다.",
    keywords: "폴란드볼 컨트리볼 세계 나라 국기 Polandball Official Nations of the World full song",
  },
  {
    num: 7,
    id: "oCC2OQDcUqA",
    category: "world",
    title: "A to Z 세계 나라 노래 (KLT 최신판)",
    originalTitle: "Countries of the World from A to Z | KLT Geography",
    channel: "KLT Geography",
    duration: "5:56",
    note: "알파벳 A부터 Z까지 순서대로 전 세계 나라 이름을 부르는 최신 KLT 버전입니다.",
    keywords: "알파벳 A to Z 최신 KLT Geography",
  },
  {
    num: 8,
    id: "K6DSMZ8b3LE",
    category: "continents",
    title: "7대륙 크기순 암기 송 (Seven Continents Song)",
    originalTitle: "Seven Continents Song",
    channel: "Hopscotch Songs",
    duration: "2:03",
    note: "아시아부터 오세아니아(호주)까지 7대륙을 면적 크기순으로 가장 재미있게 외우는 대표 입문곡입니다.",
    keywords: "7대륙 대륙 크기순 입문 Hopscotch Seven Continents",
  },
  {
    num: 9,
    id: "X6BE4VcYngQ",
    category: "continents",
    title: "5대양 크기순 암기 송 (Five Oceans Song)",
    originalTitle: "Five Oceans Song",
    channel: "Hopscotch Songs",
    duration: "2:18",
    note: "태평양·대서양·인도양·남극해·북극해 5대양을 면적 크기순으로 익히는 Hopscotch 인기곡입니다.",
    keywords: "5대양 바다 대양 Hopscotch Five Oceans",
  },
  {
    num: 10,
    id: "ZLFY4S--mbE",
    category: "continents",
    title: "율동과 함께하는 7대륙 송 (Jack Hartmann)",
    originalTitle: "The Seven Continents | Jack Hartmann",
    channel: "Jack Hartmann",
    duration: "2:24",
    note: "신나는 비트와 율동으로 아이가 몸을 움직이며 7대륙 이름을 따라 부르기 좋은 노래입니다.",
    keywords: "7대륙 율동 비트 Jack Hartmann continents",
  },
  {
    num: 11,
    id: "j1eWxEjSMj8",
    category: "continents",
    title: "5대양 위치와 특징 노래 (Jack Hartmann)",
    originalTitle: "The Five Oceans | Jack Hartmann | Oceans of the World",
    channel: "Jack Hartmann",
    duration: "3:25",
    note: "5대양의 이름과 어느 대륙 옆에 있는지 특징까지 리듬감 있게 알려주는 교육용 노래입니다.",
    keywords: "5대양 바다 율동 Jack Hartmann oceans",
  },
  {
    num: 12,
    id: "7yXDYvWSswI",
    category: "continents",
    title: "판게아부터 배우는 7대륙 송 (KLT)",
    originalTitle: "The Seven Continents Song",
    channel: "KLT",
    duration: "3:12",
    note: "옛날 대륙 판게아에서 지금의 7대륙으로 나뉜 이야기까지 함께 들려주는 KLT 7대륙 노래입니다.",
    keywords: "7대륙 판게아 대륙 KLT Seven Continents",
  },
  {
    num: 13,
    id: "vsdBuAqgg8o",
    category: "regions",
    title: "세계 나라 어쿠스틱 송 — 전 세계 통합편",
    originalTitle: "The Countries of the World Song - The World",
    channel: "KidsTV123",
    duration: "3:56",
    note: "잔잔한 어쿠스틱 기타 멜로디와 지도 표시로 전 세계 나라들을 차분히 훑어보는 KidsTV123 클래식 시리즈입니다.",
    keywords: "전세계 어쿠스틱 지도 KidsTV123 World",
  },
  {
    num: 14,
    id: "DBAnI31VTNY",
    category: "regions",
    title: "대륙별 나라 송 — 아시아 (Asia)",
    originalTitle: "The Countries of the World Song - Asia",
    channel: "KidsTV123",
    duration: "3:27",
    note: "대한민국이 속한 아시아 대륙의 나라 이름과 위치를 지도와 함께 차분하게 익힐 수 있습니다.",
    keywords: "아시아 Asia 한국 KidsTV123",
  },
  {
    num: 15,
    id: "zOti8U_-BNM",
    category: "regions",
    title: "대륙별 나라 송 — 유럽 (Europe)",
    originalTitle: "The Countries of the World Song - Europe",
    channel: "KidsTV123",
    duration: "2:50",
    note: "유럽의 여러 나라를 지도에서 하나씩 색칠하며 부드러운 노래로 익히는 영상입니다.",
    keywords: "유럽 Europe KidsTV123",
  },
  {
    num: 16,
    id: "dF255x8fVE8",
    category: "regions",
    title: "대륙별 나라 송 — 아메리카 (The Americas)",
    originalTitle: "The Countries of the World Song - The Americas",
    channel: "KidsTV123",
    duration: "3:41",
    note: "북아메리카와 남아메리카의 모든 나라들을 지도 위치와 함께 익히는 어쿠스틱 송입니다.",
    keywords: "아메리카 북미 남미 Americas KidsTV123",
  },
  {
    num: 17,
    id: "5Xsi9Pzvm8Y",
    category: "regions",
    title: "대륙별 나라 송 — 아프리카 (Africa)",
    originalTitle: "The Countries of the World Song - Africa",
    channel: "KidsTV123",
    duration: "3:37",
    note: "나라 수가 많은 아프리카 대륙을 부담 없이 지도와 함께 익힐 수 있는 노래입니다.",
    keywords: "아프리카 Africa KidsTV123",
  },
  {
    num: 18,
    id: "ul4io_C-T1Y",
    category: "regions",
    title: "대륙별 나라 송 — 오세아니아 (Oceania)",
    originalTitle: "The Countries of the World Song - Oceania",
    channel: "KidsTV123",
    duration: "2:31",
    note: "호주, 뉴질랜드와 태평양 섬나라들이 모인 오세아니아를 깔끔하게 정리해 줍니다.",
    keywords: "오세아니아 호주 뉴질랜드 Oceania KidsTV123",
  },
  {
    num: 19,
    id: "V1508wboZXk",
    category: "classic",
    title: "야코의 세계 (Yakko's World) — 1993 원조 클래식",
    originalTitle: "Animaniacs SING-ALONG | Yakko’s World | WB Kids",
    channel: "WB Kids (Animaniacs)",
    duration: "1:56",
    note: "1993년 원조 클래식! 빠른 멕시칸 햇 댄스 멜로디로 전 세계를 훑는 명곡입니다. (참고: 1993년 방영 기준이라 구 유고슬라비아 등 옛 지명이 일부 포함되어 있습니다.)",
    keywords: "야코 애니매니악스 Yakko Animaniacs WB Kids 클래식",
  },
  {
    num: 20,
    id: "2HhOTjLqS9w",
    category: "korean",
    title: "독도는 우리땅! (홈런프렌즈 어린이 동요)",
    originalTitle: "독도는 우리땅! 홈런프렌즈와 함께 불러요! | Dokdo | Korea",
    channel: "홈런프렌즈",
    duration: "2:14",
    note: "조회수 300만 회 이상! 홈런프렌즈와 함께 신나게 따라 부르며 우리 땅 독도를 익히는 인기 어린이 동요입니다.",
    keywords: "독도 독도는우리땅 우리나라 한국 Dokdo 홈런프렌즈",
  },
  {
    num: 21,
    id: "rz4Dd1I_fX0",
    category: "classic",
    title: "원소주기율표 송 (2018 Update! 최신 118개 원소)",
    originalTitle: "The Periodic Table Song (2018 Update!) | SCIENCE SONGS",
    channel: "AsapSCIENCE",
    duration: "3:05",
    note: "조회수 6,650만 회 이상! 니호늄·모스코븀·테네신·오가네손까지 118개 원소를 모두 반영한 AsapSCIENCE 2018 최신 업데이트 주기율표 송입니다.",
    keywords: "원소 주기율표 과학 화학 2018 Periodic Table Song AsapSCIENCE",
  },
  {
    num: 22,
    id: "sxKGQNAS5sA",
    category: "korean",
    title: "태극기 — 우리나라 대한민국 애창동요",
    originalTitle: "태극기 | 애창동요 | 우리나라 대한민국 | 깨비키즈 KEBIKIDS",
    channel: "깨비키즈 [KEBIKIDS]",
    duration: "1:25",
    note: "조회수 142만 회 이상! 빨강·파랑 동그란 태극 문양과 우리나라 국기 태극기를 친숙한 노래로 익히는 깨비키즈 인기 동요입니다.",
    keywords: "태극기 국기 우리나라 대한민국 깨비키즈 동요",
  },
  {
    num: 23,
    id: "b2RmYdF0yWE",
    category: "korean",
    title: "세계 수도송 — 한국어 나라별 수도 외우기",
    originalTitle: "세계 수도송 | 나라별 수도 외우기 노래 | 주니토니",
    channel: "주니토니 (키즈캐슬)",
    duration: "2:03",
    note: "한국어 가사와 신나는 챈트로 한국 서울부터 아시아·유럽·아메리카·아프리카 주요 나라와 수도를 쉽게 외울 수 있습니다.",
    keywords: "한국어 동요 수도 세계수도송 주니토니 서울",
  },
  {
    num: 24,
    id: "iS88t8RwFwU",
    category: "korean",
    title: "5대양 7대륙 — 한국어 세계 지리 동요",
    originalTitle: "5대양 7대륙 | 노래로 배우는 세계 지리 | 주니토니",
    channel: "주니토니 (키즈캐슬)",
    duration: "3:06",
    note: "지구본 속 7개 대륙과 5개 큰 바다의 이름과 위치를 한국어 동요로 재미있게 익히는 영상입니다.",
    keywords: "한국어 동요 5대양 7대륙 대륙 바다 주니토니",
  },
  {
    num: 25,
    id: "63aNzy8mxnk",
    category: "korean",
    title: "핑크퐁 아기상어와 함께 세계여행 동요",
    originalTitle: "아기상어와 함께 세계여행 | 핑크퐁! 아기상어",
    channel: "핑크퐁! 아기상어",
    duration: "27:10",
    note: "핑크퐁 아기상어와 함께 세계 여러 나라의 문화, 집, 음식, 인사말을 친숙한 한국어 동요로 만나는 영상입니다.",
    keywords: "핑크퐁 아기상어 세계여행 한국어 동요 여러나라",
  },
];

export function filterCuratedSongs(songs = CURATED_SONGS, { category = "all", query = "" } = {}) {
  const q = String(query || "").trim().toLowerCase();
  return songs.filter((song) => {
    if (category !== "all" && song.category !== category) return false;
    if (!q) return true;
    const haystack = `${song.num} ${song.title} ${song.originalTitle} ${song.channel} ${song.note} ${song.keywords}`.toLowerCase();
    return haystack.includes(q);
  });
}

export function nextSongInSequence(songs = CURATED_SONGS, currentId = null, delta = 1) {
  if (!songs.length) return null;
  const idx = songs.findIndex((s) => s.id === currentId);
  if (idx === -1) return songs[0];
  return songs[(idx + delta + songs.length) % songs.length];
}

export function readWatchedSongs(storage) {
  try {
    const parsed = JSON.parse(storage?.getItem(SONG_WATCHED_KEY) || "[]");
    if (!Array.isArray(parsed)) return [];
    const validIds = new Set(CURATED_SONGS.map((s) => s.id));
    return [...new Set(parsed.filter((id) => validIds.has(id)))];
  } catch {
    return [];
  }
}

export function saveWatchedSongs(storage, ids) {
  try {
    storage?.setItem(SONG_WATCHED_KEY, JSON.stringify([...new Set(ids)]));
    return true;
  } catch {
    return false;
  }
}

// YouTube can report zero before metadata arrives, or still describe the previous video.
export function playerMetadata(song, video, seconds) {
  if (!song || video?.video_id !== song.id) return null;
  const fields = {};
  if (Number.isFinite(seconds) && seconds >= 1) {
    const total = Math.round(seconds);
    const hours = Math.floor(total / 3600);
    const minutes = String(Math.floor(total / 60) % 60).padStart(hours ? 2 : 1, "0");
    fields.duration = `${hours ? hours + ":" : ""}${minutes}:${String(total % 60).padStart(2, "0")}`;
  }
  if (song.usePlayerTitle) {
    if (video.title?.trim()) fields.title = fields.originalTitle = video.title.trim();
    if (video.author?.trim()) fields.channel = video.author.trim();
  }
  return Object.keys(fields).length ? fields : null;
}
