import { useEffect, useRef, useSyncExternalStore } from "react";
import { X, House, DotsThree, MagnifyingGlass, Star, CaretRight } from "@phosphor-icons/react";

import { assetUrl } from "./asset-url.js";

function layoutQuery(query) {
  function subscribe(listener) {
    const media = window.matchMedia(query);
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }
  return function useLayoutQuery() {
    return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
  };
}

export const usePhoneLayout = layoutQuery("(max-width: 600px) and (orientation: portrait)");
export const useShortQuizLayout = layoutQuery("(max-height: 700px), (min-width: 601px) and (max-height: 800px)");
export const useTabletToolbar = layoutQuery("(min-width: 601px) and (max-width: 1366px)");

// The same content stays inline on a tablet. Only secondary content opens over
// the active map, canvas or player, leaving those mounted and keeping their state.
export function PhoneSheet({ phone, open, onClose, title, language, children }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!phone || !open) return;
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, [phone, open]);
  if (!phone) return children;
  if (!open) return null;
  return (
    <dialog
      ref={ref}
      className="phone-sheet"
      aria-label={title}
      onCancel={onClose}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
    >
      <div className="sheet-body">
        <header>
          <strong>{title}</strong>
          <button type="button" aria-label={language === "ko" ? "닫기" : "Close"} onClick={onClose}>
            <X size={22} weight="bold" />
          </button>
        </header>
        <div className="sheet-content">{children}</div>
      </div>
    </dialog>
  );
}

const shortcuts = [
  ["explore", "지도", "Map"],
  ["quiz", "퀴즈", "Quiz"],
  ["colour", "색칠", "Colour"],
  ["custom", "만들기", "Make"],
  ["song", "노래", "Songs"],
];

export function ActivityNav({ language, mode, choose, onMore }) {
  const ko = language === "ko";
  return (
    <nav className={onMore ? "phone-nav" : "tablet-nav"} aria-label={ko ? "놀이 선택" : "Choose an activity"}>
      <button className="brand-block" onClick={() => choose("home")}>
        <House weight="fill" size={22} />
        {ko ? "처음" : "Home"}
      </button>
      {shortcuts.map(([id, kr, en]) => (
        <button
          key={id}
          data-activity={id}
          aria-current={mode === id ? "page" : undefined}
          onClick={() => {
            if (mode !== id || id === "quiz") choose(id);
          }}
        >
          <img src={assetUrl("assets/welcome/" + id + ".webp")} alt="" draggable="false" />
          {ko ? kr : en}
        </button>
      ))}
      {onMore && <button aria-haspopup="dialog" className="phone-more" onClick={onMore}>
        <DotsThree weight="bold" size={26} />
        {ko ? "더보기" : "More"}
      </button>}
    </nav>
  );
}

export function ExplorerMenu({ language, open, onClose, onSearch, onCollection, onLanguage, solved, total }) {
  const ko = language === "ko";
  return (
    <PhoneSheet
      phone
      open={open}
      language={language}
      onClose={onClose}
      title={ko ? "탐험 메뉴" : "Explorer menu"}
    >
      <div className="explorer-menu">
        <button
          onClick={() => {
            onClose();
            onSearch();
          }}
        >
          <MagnifyingGlass weight="bold" size={22} />
          {ko ? "나라와 수도 찾기" : "Find countries and capitals"}
          <CaretRight />
        </button>
        <button
          onClick={() => {
            onClose();
            onCollection();
          }}
        >
          <Star size={22} weight="fill" color="#dd9516" />
          {ko ? "나라 카드와 도장" : "Cards and stamps"}{" "}
          <small>
            {solved} / {total}
          </small>
          <CaretRight />
        </button>
        <div role="group" aria-label={ko ? "언어" : "Language"}>
          <button lang="ko" aria-pressed={ko} onClick={() => onLanguage("ko")}>
            한국어
          </button>
          <button lang="en" aria-pressed={!ko} onClick={() => onLanguage("en")}>
            English
          </button>
        </div>
      </div>
    </PhoneSheet>
  );
}
