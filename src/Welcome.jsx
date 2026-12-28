import { useEffect, useRef, useState } from "react";
import { CaretRight, DownloadSimple, X } from "@phosphor-icons/react";
import { assetUrl } from "./asset-url.js";
import { installPlatform } from "./install.js";
import "./welcome.css";

const activities = [
  ["explore", "지도 탐험", "Explore"],
  ["quiz", "탐험 퀴즈", "Explorer quiz"],
  ["colour", "국기 색칠", "Colour flags"],
  ["custom", "내 국기 만들기", "Create a flag"],
  ["song", "국기송 듣기", "Flag songs"],
];

const instructions = {
  samsung: [
    [
      "삼성 인터넷에서 메뉴(☰)를 열어요. 주소창에 ＋가 보이면 눌러도 돼요.",
      "Open the Samsung Internet menu (☰) or tap ＋ in the address bar if available.",
    ],
    ["‘앱 설치’가 보이면 눌러서 설치해요.", "If you see “Install app”, tap it and confirm."],
    [
      "설치 메뉴가 없으면 ‘현재 페이지 추가’ → ‘홈 화면’ → ‘추가’로 바로가기를 만들어요.",
      "For a shortcut, choose “Add page to” → “Home screen” → “Add”.",
    ],
  ],
  ios: [
    ["Safari에서 이 페이지를 열고 공유 버튼을 눌러요.", "Open this page in Safari and tap Share."],
    ["‘홈 화면에 추가’를 선택해요.", "Choose “Add to Home Screen”."],
    ["‘웹 앱으로 열기’가 보이면 켜고 ‘추가’를 눌러요.", "Enable “Open as Web App” if shown, then tap “Add”."],
  ],
  android: [
    ["Chrome에서 메뉴(⋮)를 열어요.", "Open the Chrome menu (⋮)."],
    ["‘홈 화면에 추가’를 눌러요.", "Tap “Add to Home screen”."],
    ["‘설치’ 또는 ‘바로가기 만들기’를 선택해요.", "Choose “Install” or “Create shortcut”."],
  ],
  desktop: [
    [
      "Chrome이나 Edge에서 주소창 오른쪽의 설치 아이콘을 눌러요.",
      "In Chrome or Edge, click the install icon on the right of the address bar.",
    ],
    [
      "‘설치’를 선택하면 다음부터 앱 아이콘으로 열 수 있어요.",
      "Choose “Install” to open the app from its own icon next time.",
    ],
    ["Mac의 Safari에서는 ‘파일’ → ‘Dock에 추가’를 선택해요.", "In Safari on Mac, choose File → Add to Dock."],
  ],
};

const hintKey = "world-explorer-install-hint-v1";
function InstallGuide({ ko, request }) {
  const dialog = useRef(null);
  const platform = installPlatform(globalThis.navigator?.userAgent, globalThis.navigator?.maxTouchPoints);
  const [first, setFirst] = useState(() => {
    try {
      return !localStorage.getItem(hintKey);
    } catch {
      return true;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(hintKey, "seen");
    } catch {}
  }, []);
  const label = ko ? "앱 설치 방법" : "How to install";
  const tip =
    platform === "samsung"
      ? ko
        ? "삼성 인터넷에서 홈 화면에 추가하기"
        : "Add to Home screen in Samsung Internet"
      : ko
        ? "앱으로 설치하고 바로 열어요"
        : "Install for quick access";
  const close = ko ? "닫기" : "Close";
  return (
    <>
      <div className={first ? "install-tip" : "install-link"}>
        <button onClick={() => dialog.current.showModal()} aria-haspopup="dialog">
          <DownloadSimple weight="bold" size={20} />
          {first ? tip : label}
          <CaretRight size={14} weight="bold" />
        </button>
        {first && (
          <button aria-label={close} onClick={() => setFirst(false)}>
            <X size={17} weight="bold" />
          </button>
        )}
      </div>
      <dialog
        className="install-dialog"
        ref={dialog}
        aria-labelledby="install-title"
        onClose={() => setFirst(false)}
      >
        <button className="install-close" aria-label={close} onClick={() => dialog.current.close()}>
          <X size={22} />
        </button>
        <img src={assetUrl("icon-192.png")} alt="" width="68" height="68" />
        <h2 id="install-title">
          {platform === "samsung" ? (ko ? "삼성 인터넷에서 설치하기" : "Install in Samsung Internet") : label}
        </h2>
        {request && (
          <button
            className="install-action"
            onClick={async () => {
              if (await request()) dialog.current?.close();
            }}
          >
            {ko ? "앱 설치" : "Install app"}
          </button>
        )}
        <ol>
          {instructions[platform].map(([kr, en]) => (
            <li key={en}>{ko ? kr : en}</li>
          ))}
        </ol>
        <p>
          {platform === "samsung"
            ? ko
              ? "웹 앱은 브라우저에서 설치해요. 별도 APK 파일은 필요 없어요. 버전에 따라 바로가기만 만들 수 있어요."
              : "No separate APK download is needed. Some versions only offer a shortcut."
            : ko
              ? "브라우저에 따라 설치 메뉴가 다를 수 있어요."
              : "Installation options vary by browser."}
        </p>
      </dialog>
    </>
  );
}

export function Welcome({ language, title, onLanguage, onChoose, install }) {
  const ko = language === "ko";
  return (
    <main className="welcome" lang={language}>
      <div className="welcome-tools">
        <div className="welcome-language" role="group" aria-label={ko ? "언어" : "Language"}>
          <button lang="ko" aria-pressed={ko} onClick={() => onLanguage("ko")}>
            한국어
          </button>
          <button lang="en" aria-pressed={!ko} onClick={() => onLanguage("en")}>
            English
          </button>
        </div>
      </div>
      <header className="welcome-heading">
        <img className="welcome-guide" src={assetUrl("assets/welcome/guide.webp")} alt="" />
        <div>
          <h1>{title}</h1>
          <p>{ko ? "오늘은 뭐 하고 놀까요?" : "What shall we play today?"}</p>
        </div>
        <img className="welcome-plane" src={assetUrl("assets/welcome/plane.webp")} alt="" />
      </header>
      <nav className="welcome-choices" aria-label={ko ? "놀이 선택" : "Choose an activity"}>
        {activities.map(([key, kr, en]) => (
          <button key={key} className={`welcome-card welcome-${key}`} onClick={() => onChoose(key)}>
            <img src={assetUrl(`assets/welcome/${key}.webp`)} alt="" draggable="false" />
            <span>{ko ? kr : en}</span>
          </button>
        ))}
      </nav>
      <div className="welcome-install">
        {!install.installed && <InstallGuide ko={ko} request={install.request} />}
      </div>
    </main>
  );
}
