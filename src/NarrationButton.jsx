import { useLayoutEffect, useRef, useState } from "react";
import { SpeakerHigh, Stop } from "@phosphor-icons/react";
import { assetUrl } from "./asset-url.js";
import { playNarration, voicePath } from "./narration.js";

export default function NarrationButton({ text, language, label, question, answer }) {
  const cancel = useRef(null);
  const [status, setStatus] = useState("idle");
  const ko = language === "ko";
  const active = status === "playing";
  const title = active ? (ko ? "읽기 멈추기" : "Stop reading") : label;

  useLayoutEffect(() => {
    setStatus("idle");
    const hide = () => {
      if (!document.hidden) return;
      cancel.current?.();
      setStatus("idle");
    };
    document.addEventListener("visibilitychange", hide);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      cancel.current?.();
    };
  }, [text, language, question, answer]);

  function toggle() {
    cancel.current?.();
    if (active) {
      setStatus("idle");
      return;
    }
    setStatus("playing");
    const path = ko && question ? voicePath("quiz", text) : null;
    cancel.current = playNarration({
      text, language,
      src: path ? assetUrl(path) : null,
      onFinish: failed => setStatus(failed ? "error" : "idle")
    });
  }

  return (
    <button type="button" className="card-sound" onClick={toggle}
      aria-label={title} title={title} data-reading={active}>
      {active ? <Stop size={18} weight="fill" /> : <SpeakerHigh size={18} weight="fill" />}
      {status === "error" && <span className="sr-only" role="status">
        {ko ? "소리를 재생할 수 없어요. 다시 눌러 주세요." : "Couldn't play audio. Please try again."}
      </span>}
    </button>
  );
}
