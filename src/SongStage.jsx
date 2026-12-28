import { PhoneSheet, usePhoneLayout } from "./PhoneLayout.jsx";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowClockwise,
  ArrowsIn,
  ArrowsOut,
  LockSimple,
  LockSimpleOpen,
  MagnifyingGlass,
  MusicNotes,
  Play,
  Repeat,
  SkipBack,
  SkipForward,
  Star,
  X,
  YoutubeLogo,
} from "@phosphor-icons/react";
import {
  CURATED_SONGS,
  SONG_CATEGORIES,
  SONG_CATEGORY_META,
  filterCuratedSongs,
  nextSongInSequence,
  playerMetadata,
  readWatchedSongs,
  saveWatchedSongs,
} from "./song-data.js";
import { browserStorage } from "./studio-drafts.js";

let ytApiPromise = null;

function loadYouTubeIframeApi() {
  if (typeof window === "undefined") return Promise.reject(new Error("No window"));
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (ytApiPromise) return ytApiPromise;
  ytApiPromise = new Promise((resolve, reject) => {
    const previous = window.onYouTubeIframeAPIReady;
    const timer = window.setTimeout(() => reject(new Error("YouTube API timeout")), 10000);
    window.onYouTubeIframeAPIReady = () => {
      window.clearTimeout(timer);
      if (typeof previous === "function") {
        try {
          previous();
        } catch {}
      }
      resolve(window.YT);
    };
    const existing = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
    if (!existing) {
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      script.onerror = () => {
        window.clearTimeout(timer);
        reject(new Error("Failed to load YouTube API"));
      };
      document.head.appendChild(script);
    }
  });
  return ytApiPromise;
}

function fallbackThumbnail(num, channel) {
  const safeChannel = String(channel || "").replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="270" viewBox="0 0 480 270">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#567e78"/><stop offset="100%" stop-color="#253b44"/></linearGradient></defs>
    <rect width="480" height="270" fill="url(#g)"/>
    <circle cx="240" cy="118" r="46" fill="#e9a34b" opacity="0.32"/>
    <text x="240" y="131" text-anchor="middle" fill="#fffaf2" font-size="34" font-family="sans-serif" font-weight="bold">#${num}</text>
    <text x="240" y="198" text-anchor="middle" fill="#dff2e4" font-size="18" font-family="sans-serif">${safeChannel}</text>
  </svg>`;
  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}

export default function SongStage({ language = "ko" }) {
  const phone = usePhoneLayout();
  const [libraryOpen,setLibraryOpen] = useState(false);
  const ko = language === "ko";
  const tr = (k, e) => (ko ? k : e);

  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [currentId, setCurrentId] = useState(CURATED_SONGS[0].id);
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [kidLock, setKidLock] = useState(true);
  const [watched, setWatched] = useState(() => readWatchedSongs(browserStorage()));
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [apiFailed, setApiFailed] = useState(false);
  const [statusNotice, setStatusNotice] = useState("");
  const [replayNonce, setReplayNonce] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);

  const stageRef = useRef(null);
  const playerShellRef = useRef(null);
  const playerMountRef = useRef(null);
  const ytPlayerRef = useRef(null);
  const ytReadyRef = useRef(false);
  const skipTimerRef = useRef(null);

  const pendingIdRef = useRef(null);
  const [metadata, setMetadata] = useState({});
  const songs = useMemo(
    () => CURATED_SONGS.map((song) => metadata[song.id] ? { ...song, ...metadata[song.id] } : song),
    [metadata]
  );
  const filteredSongs = useMemo(
    () => filterCuratedSongs(songs, { category, query }),
    [category, query, songs]
  );

  const activeSong = useMemo(
    () => songs.find((s) => s.id === currentId) || songs[0],
    [currentId, songs]
  );

  const watchedSet = useMemo(() => new Set(watched), [watched]);

  const currentIdRef = useRef(currentId);
  currentIdRef.current = currentId;
  const autoAdvanceRef = useRef(autoAdvance);
  autoAdvanceRef.current = autoAdvance;
  const filteredRef = useRef(filteredSongs);
  filteredRef.current = filteredSongs;

  const markWatched = useCallback((id) => {
    setWatched((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      saveWatchedSongs(browserStorage(), next);
      return next;
    });
  }, []);

  const toggleWatched = useCallback((id) => {
    setWatched((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      saveWatchedSongs(browserStorage(), next);
      return next;
    });
  }, []);

  const selectSong = useCallback(
    (id, scrollToTop = false) => {
      window.clearTimeout(skipTimerRef.current);
      setStatusNotice("");
      setHasStarted(true);
      currentIdRef.current = id;
      setCurrentId(id);
      markWatched(id);
      if (ytPlayerRef.current && ytReadyRef.current) {
        try {
          ytPlayerRef.current.loadVideoById(id);
        } catch {}
      } else {
        pendingIdRef.current = id;
      }
      if (scrollToTop && playerShellRef.current) {
        playerShellRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    },
    [markWatched]
  );

  const stepSong = useCallback(
    (delta) => {
      const pool = filteredRef.current.length > 0 ? filteredRef.current : CURATED_SONGS;
      const next = nextSongInSequence(pool, currentIdRef.current, delta);
      if (next) selectSong(next.id, false);
    },
    [selectSong]
  );

  const stepSongRef = useRef(stepSong);
  stepSongRef.current = stepSong;

  // Mark initial song watched when user enters and plays
  useEffect(() => {
    let disposed = false;
    let metadataTimer;
    function syncMetadata(player, id, retries = 3) {
      if (disposed || currentIdRef.current !== id) return;
      window.clearTimeout(metadataTimer);
      const song = CURATED_SONGS.find((s) => s.id === id);
      const fields = playerMetadata(song, player.getVideoData?.(), player.getDuration?.());
      if (fields) {
        setMetadata((prev) => {
          const existing = prev[id] || song;
          if (Object.keys(fields).every((key) => existing[key] === fields[key])) return prev;
          return { ...prev, [id]: { ...prev[id], ...fields } };
        });
      }
      if (retries && (!fields?.duration || (song.usePlayerTitle && !fields.title))) {
        metadataTimer = window.setTimeout(() => syncMetadata(player, id, retries - 1), 700);
      }
    }
    setApiFailed(false);

    const mount = playerMountRef.current;
    if (!mount) return undefined;

    loadYouTubeIframeApi()
      .then((YT) => {
        if (disposed || !playerMountRef.current) return;
        const hasHttpOrigin =
          (window.location.protocol === "https:" || window.location.protocol === "http:") &&
          window.location.origin &&
          window.location.origin !== "null";

        const playerVars = {
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
          autoplay: 0,
          enablejsapi: 1,
          fs: 1,
        };
        if (hasHttpOrigin) playerVars.origin = window.location.origin;

        // YouTube replaces the target with an iframe. Keep React's mount intact.
        const target = document.createElement("div");
        mount.replaceChildren(target);
        ytPlayerRef.current = new YT.Player(target, {
          videoId: currentIdRef.current,
          width: "100%",
          height: "100%",
          playerVars,
          events: {
            onReady: ({ target }) => {
              if (disposed) return;
              ytReadyRef.current = true;
              if (pendingIdRef.current) {
                target.loadVideoById(pendingIdRef.current);
                pendingIdRef.current = null;
              } else syncMetadata(target, currentIdRef.current);
            },
            onStateChange: (event) => {
              if (disposed) return;
              if (event.data === 1 || event.data === 5) {
                syncMetadata(event.target, currentIdRef.current);
              }
              // 1 = PLAYING
              if (event.data === 1) {
                setHasStarted(true);
                setStatusNotice("");
                markWatched(currentIdRef.current);
              }
              // 0 = ENDED -> automatically advance to the next song in sequence
              if (event.data === 0) {
                markWatched(currentIdRef.current);
                if (autoAdvanceRef.current) {
                  stepSongRef.current(1);
                }
              }
            },
            onError: () => {
              if (disposed) return;
              setStatusNotice(
                ko
                  ? "이 영상은 재생이 제한되어 잠시 후 다음 곡으로 넘어갈게요."
                  : "This video could not be embedded. Skipping to the next song..."
              );
              if (autoAdvanceRef.current) {
                window.clearTimeout(skipTimerRef.current);
                skipTimerRef.current = window.setTimeout(() => {
                  if (!disposed) stepSongRef.current(1);
                }, 2600);
              }
            },
          },
        });
      })
      .catch(() => {
        if (!disposed) setApiFailed(true);
      });

    return () => {
      disposed = true;
      window.clearTimeout(metadataTimer);
      window.clearTimeout(skipTimerRef.current);
      ytReadyRef.current = false;
      try {
        ytPlayerRef.current?.destroy?.();
      } catch {}
      ytPlayerRef.current = null;
    };
  }, [ko, markWatched]);

  // Fullscreen state listener
  useEffect(() => {
    const sync = () => {
      setIsFullscreen(Boolean(document.fullscreenElement || document.webkitFullscreenElement));
    };
    document.addEventListener("fullscreenchange", sync);
    document.addEventListener("webkitfullscreenchange", sync);
    return () => {
      document.removeEventListener("fullscreenchange", sync);
      document.removeEventListener("webkitfullscreenchange", sync);
    };
  }, []);

  const toggleFullscreen = async () => {
    const target = stageRef.current || playerShellRef.current;
    if (!target) return;
    try {
      if (document.fullscreenElement || document.webkitFullscreenElement) {
        if (document.exitFullscreen) await document.exitFullscreen();
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      } else if (target.requestFullscreen) {
        await target.requestFullscreen();
      } else if (target.webkitRequestFullscreen) {
        target.webkitRequestFullscreen();
      }
    } catch {}
  };

  const replayCurrent = () => {
    setStatusNotice("");
    setHasStarted(true);
    if (ytPlayerRef.current && ytReadyRef.current) {
      try {
        ytPlayerRef.current.seekTo(0, true);
        ytPlayerRef.current.playVideo();
        return;
      } catch {}
    }
    setReplayNonce((n) => n + 1);
  };

  const nextSong = useMemo(() => {
    const pool = filteredSongs.length > 0 ? filteredSongs : CURATED_SONGS;
    return nextSongInSequence(pool, activeSong.id, 1);
  }, [filteredSongs, activeSong.id]);

  // Fallback embed URL when YT IFrame API cannot load
  const fallbackEmbedUrl = useMemo(() => {
    const pool = filteredSongs.length > 0 ? filteredSongs : CURATED_SONGS;
    const idx = pool.findIndex((s) => s.id === activeSong.id);
    const ordered = idx >= 0 ? [...pool.slice(idx + 1), ...pool.slice(0, idx)] : pool;
    const params = new URLSearchParams({
      rel: "0",
      modestbranding: "1",
      autoplay: hasStarted ? "1" : "0",
      playsinline: "1",
      playlist: ordered.map((s) => s.id).join(","),
      loop: "1",
    });
    if (typeof window !== "undefined" && /^https?:/.test(window.location.protocol)) {
      params.set("origin", window.location.origin);
    }
    return `https://www.youtube.com/embed/${activeSong.id}?${params.toString()}&_r=${replayNonce}`;
  }, [activeSong.id, filteredSongs, hasStarted, replayNonce]);

  const catMeta = SONG_CATEGORY_META[activeSong.category];

  return (
    <section
      ref={stageRef}
      className={`song-stage ${isFullscreen ? "is-fullscreen" : ""}`}
      aria-label={tr("세계 국기·지리 노래 25곡 플레이어", "25 World Flag & Geography Songs")}
    >
      {/* Top Player Stage */}
      <div ref={playerShellRef} className="song-player-shell">
        <div className="song-player-header">
          <div className="song-player-title-wrap">
            <span className="song-now-badge">
              <MusicNotes size={14} weight="fill" aria-hidden="true" />
              {hasStarted
                ? tr(`#${activeSong.num} 재생 중`, `#${activeSong.num} Playing`)
                : tr(`#${activeSong.num} 재생 대기`, `#${activeSong.num} Ready`)}
            </span>
            <h2>{ko ? activeSong.title : activeSong.originalTitle}</h2>
          </div>

          <div className="song-player-actions">
            <button
              type="button"
              className="song-btn secondary"
              onClick={() => stepSong(-1)}
              aria-label={tr("이전 곡", "Previous song")}
            >
              <SkipBack size={16} weight="fill" />
              <span>{tr("이전 곡", "Prev")}</span>
            </button>
            <button
              type="button"
              className="song-btn secondary"
              onClick={() => stepSong(1)}
              aria-label={tr("다음 곡", "Next song")}
            >
              <SkipForward size={16} weight="fill" />
              <span>{tr("다음 곡", "Next")}</span>
            </button>
            <button
              type="button"
              className="song-btn secondary"
              onClick={replayCurrent}
              aria-label={tr("다시 재생", "Replay")}
            >
              <ArrowClockwise size={16} weight="bold" />
              <span>{tr("다시 듣기", "Replay")}</span>
            </button>
            <button
              type="button"
              className={`song-btn ${autoAdvance ? "is-active" : "secondary"}`}
              aria-pressed={autoAdvance}
              aria-label={tr("연속 재생", "Auto-next")}
              onClick={() => setAutoAdvance((v) => !v)}
              title={tr("한 곡이 끝나면 다음 곡으로 자동 재생", "Automatically play the next song when one ends")}
            >
              <Repeat size={16} weight="bold" />
              <span>{phone ? (autoAdvance ? tr("연속 켬", "Auto on") : tr("연속 끔", "Auto off")) : autoAdvance ? tr("연속 재생 켜짐", "Auto-next ON") : tr("연속 재생 끔", "Auto-next OFF")}</span>
            </button>
            <button
              type="button"
              className="song-btn secondary"
              onClick={toggleFullscreen}
              aria-pressed={isFullscreen}
              aria-label={isFullscreen ? tr("전체화면 나가기", "Exit fullscreen") : tr("전체화면 보기", "Fullscreen")}
            >
              {isFullscreen ? <ArrowsIn size={16} weight="bold" /> : <ArrowsOut size={16} weight="bold" />}
              <span>{isFullscreen ? tr("원래 크기", "Exit full") : tr("전체화면", "Fullscreen")}</span>
            </button>
          </div>
        </div>

        <div className="song-player-layout">
          <div className="song-video-frame">
            {apiFailed ? (
              <iframe
                key={`${activeSong.id}-${replayNonce}`}
                src={fallbackEmbedUrl}
                title={ko ? activeSong.title : activeSong.originalTitle}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            ) : (
              <div ref={playerMountRef} className="song-yt-mount" />
            )}
          </div>

          <aside className="song-info-panel">
            <div className="song-select-row">
              <label htmlFor="curated-song-select">{tr("25곡 바로 고르기", "Pick from 25 songs")}</label>
              <select
                id="curated-song-select"
                value={activeSong.id}
                onChange={(e) => selectSong(e.target.value, false)}
              >
                {songs.map((song) => (
                  <option key={song.id} value={song.id}>
                    {song.num}. [{song.channel}] {ko ? song.title : song.originalTitle} ({song.duration})
                  </option>
                ))}
              </select>
            </div>

            <div className="song-meta-chips">
              <span className="song-meta-chip">📺 {activeSong.channel}</span>
              <span className="song-meta-chip">⏱ {activeSong.duration}</span>
              <span className={`song-meta-chip ${catMeta.cls}`}>
                {ko ? catMeta.labelKo : catMeta.labelEn}
              </span>
            </div>

            <p className="song-note">{activeSong.note}</p>

            {nextSong && autoAdvance && (
              <div className="song-up-next">
                <small>{tr("다음 곡 (자동 연결)", "Up next (auto-play)")}</small>
                <strong>
                  #{nextSong.num} {ko ? nextSong.title : nextSong.originalTitle}
                </strong>
              </div>
            )}

            {statusNotice && (
              <p className="song-status-notice" role="status">
                {statusNotice}
              </p>
            )}

            <div className="song-panel-actions">
              <button
                type="button"
                className={`song-btn ${watchedSet.has(activeSong.id) ? "is-watched" : "secondary"}`}
                onClick={() => toggleWatched(activeSong.id)}
              >
                <Star size={15} weight={watchedSet.has(activeSong.id) ? "fill" : "regular"} />
                <span>
                  {watchedSet.has(activeSong.id)
                    ? tr("시청 완료됨", "Watched")
                    : tr("들었어요 표시", "Mark watched")}
                </span>
              </button>

              <button
                type="button"
                className={`song-btn ${kidLock ? "is-locked" : "is-unlocked"}`}
                aria-pressed={kidLock}
                onClick={() => setKidLock((v) => !v)}
              >
                {kidLock ? <LockSimple size={15} weight="bold" /> : <LockSimpleOpen size={15} weight="bold" />}
                <span>{kidLock ? tr("키즈 잠금 켜짐", "Kids lock ON") : tr("부모 모드", "Parent mode")}</span>
              </button>
            </div>

            {!kidLock ? (
              <a
                className="song-yt-external"
                href={`https://www.youtube.com/watch?v=${activeSong.id}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <YoutubeLogo size={16} weight="fill" />
                <span>{tr("YouTube에서 열기 ↗", "Open on YouTube ↗")}</span>
              </a>
            ) : (
              <span className="song-lock-hint">
                {tr(
                  "🔒 키즈 잠금이 켜져 있어 외부 유튜브 이동 링크가 숨겨져 있어요.",
                  "🔒 Kids lock hides external YouTube links."
                )}
              </span>
            )}
          </aside>
        </div>
      </div>

      {phone && <button className="phone-library" onClick={()=>setLibraryOpen(true)} aria-haspopup="dialog">
        <MusicNotes size={20} weight="fill"/>{tr("25곡 목록과 검색", "Browse and search 25 songs")}
      </button>}
      <PhoneSheet phone={phone} open={libraryOpen} title={tr("국기송 목록","Flag songs")} language={language} onClose={()=>setLibraryOpen(false)}>
      {phone && <p className="song-note">{activeSong.note}</p>}
      {/* Filter & Quick Search Strip */}
      <div className="song-filter-bar">
        <div className="song-cat-pills" role="tablist" aria-label={tr("주제별 필터", "Category filter")}>
          {SONG_CATEGORIES.map((cat) => {
            const count =
              cat.id === "all"
                ? CURATED_SONGS.length
                : CURATED_SONGS.filter((s) => s.category === cat.id).length;
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`song-cat-pill ${active ? "active" : ""}`}
                onClick={() => setCategory(cat.id)}
              >
                {ko ? cat.labelKo : cat.labelEn} ({count})
              </button>
            );
          })}
        </div>

        <div className="song-filter-right">
          <div className="song-quick-search" role="search">
            <MagnifyingGlass size={16} weight="bold" aria-hidden="true" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={tr("25곡 내 검색 (국기, 대륙, KLT...)", "Search 25 songs...")}
              aria-label={tr("25곡 내 노래 검색", "Search curated 25 songs")}
            />
            {query && (
              <button
                type="button"
                className="song-search-clear"
                aria-label={tr("검색 지우기", "Clear search")}
                onClick={() => setQuery("")}
              >
                <X size={14} weight="bold" />
              </button>
            )}
          </div>

          <span className="song-progress-pill" aria-label={tr(`시청 완료 ${watched.length} / 25곡`, `${watched.length} of 25 watched`)}>
            <Star size={14} weight="fill" aria-hidden="true" />
            {watched.length} / {CURATED_SONGS.length}
          </span>
        </div>
      </div>

      {/* 25 Curated Video Cards Grid */}
      <div className="song-grid" aria-label={tr("엄선 25곡 목록", "Curated 25 songs list")}>
        {filteredSongs.length === 0 ? (
          <div className="song-empty">
            <p>{tr("25곡 안에서 일치하는 노래를 찾지 못했어요.", "No matching songs found in the 25-song list.")}</p>
            <button
              type="button"
              className="song-btn is-active"
              onClick={() => {
                setCategory("all");
                setQuery("");
              }}
            >
              {tr("전체 25곡 보기", "Show all 25 songs")}
            </button>
          </div>
        ) : (
          filteredSongs.map((song) => {
            const playing = song.id === activeSong.id;
            const done = watchedSet.has(song.id);
            const meta = SONG_CATEGORY_META[song.category];
            return (
              <button
                key={song.id}
                type="button"
                className={`song-card ${playing ? "playing" : ""}`}
                aria-pressed={playing}
                aria-label={`${song.num}. ${ko ? song.title : song.originalTitle}`}
                onClick={() => {setLibraryOpen(false);selectSong(song.id, !phone)}}
              >
                <div className="song-thumb-box">
                  <img
                    src={`https://i.ytimg.com/vi/${song.id}/hqdefault.jpg`}
                    alt=""
                    loading="lazy"
                    draggable={false}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = fallbackThumbnail(song.num, song.channel);
                    }}
                  />
                  <span className="song-card-num">#{song.num}</span>
                  {done && <span className="song-card-watched">★ {tr("완료", "Done")}</span>}
                  <span className="song-card-dur">{song.duration}</span>
                  <span className="song-play-overlay" aria-hidden="true">
                    <span className="song-play-circle">
                      <Play size={18} weight="fill" />
                    </span>
                  </span>
                </div>

                <div className="song-card-body">
                  <span className={`song-cat-tag ${meta.cls}`}>{ko ? meta.labelKo : meta.labelEn}</span>
                  <strong className="song-card-title">{ko ? song.title : song.originalTitle}</strong>
                  <span className="song-card-channel">{song.channel}</span>
                </div>
              </button>
            );
          })
        )}
      </div>
      </PhoneSheet>
    </section>
  );
}
