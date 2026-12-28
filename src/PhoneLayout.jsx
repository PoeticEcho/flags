import { useEffect, useRef, useSyncExternalStore } from "react";
import { X } from "@phosphor-icons/react";

const query = "(max-width: 600px) and (orientation: portrait)";
function subscribe(listener) {
  const media = window.matchMedia(query);
  media.addEventListener("change", listener);
  return () => media.removeEventListener("change", listener);
}

export function usePhoneLayout() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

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
