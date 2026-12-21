import { useEffect, useState } from "react";
import { ArrowCounterClockwise, CheckCircle, XCircle } from "@phosphor-icons/react";
import { wrongCapitalHint } from "./quiz-data.js";
import { canAnswerQuiz, quizOptionResult } from "./quiz-answer-state.js";
import { assetUrl } from "./asset-url.js";
import {
  generateFlagTrickVariants,
  selectFiveTrickVariants,
  svgToDataUrl,
} from "./flag-trick-variants.js";

const svgTextCache = new Map();
const trickResolvedCache = new Map();

function rasterizeDataUrlPixels(url, width = 48, height = 36) {
  return new Promise((resolve) => {
    if (typeof document === "undefined" || typeof Image === "undefined") {
      resolve(null);
      return;
    }
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(ctx.getImageData(0, 0, width, height).data);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

function pixelRmse(a, b) {
  if (!a || !b || a.length !== b.length) return 999;
  let sumSq = 0;
  const count = a.length / 4;
  for (let i = 0; i < a.length; i += 4) {
    const dr = a[i] - b[i];
    const dg = a[i + 1] - b[i + 1];
    const db = a[i + 2] - b[i + 2];
    sumSq += (dr * dr + dg * dg + db * db) / 3;
  }
  return Math.sqrt(sumSq / Math.max(1, count));
}

async function resolveVisuallyVerifiedTrickMap(code, svgText) {
  const upper = String(code || "").toUpperCase();
  if (trickResolvedCache.has(upper)) return trickResolvedCache.get(upper);

  const trueUrl = assetUrl(`/flags/${upper.toLowerCase()}.svg`);
  const deterministic = selectFiveTrickVariants(upper, svgText);
  const initialMap = { true: { url: trueUrl } };
  for (const item of deterministic) {
    initialMap[item.variantType] = {
      url: svgToDataUrl(item.svg),
      badge: item.badge,
      hint: item.hint,
    };
  }

  if (typeof document === "undefined") {
    return initialMap;
  }

  const pool = generateFlagTrickVariants(upper, svgText);
  const origPixels = await rasterizeDataUrlPixels(svgToDataUrl(svgText));
  if (!origPixels) {
    trickResolvedCache.set(upper, initialMap);
    return initialMap;
  }

  const poolWithPixels = await Promise.all(
    pool.map(async (item) => {
      const url = svgToDataUrl(item.svg);
      const pixels = await rasterizeDataUrlPixels(url);
      return { ...item, url, pixels };
    })
  );

  const chosenPixels = [origPixels];
  const usedUrls = new Set();
  const verifiedMap = { true: { url: trueUrl } };
  const targetTypes = ["type2", "type3", "type4", "type5", "type6"];

  for (const targetType of targetTypes) {
    const sameType = poolWithPixels.filter(
      (c) => c.variantType === targetType && !usedUrls.has(c.url)
    );
    let best = null;
    let bestScore = -1;
    for (const cand of sameType) {
      const minDist = cand.pixels
        ? Math.min(...chosenPixels.map((p) => pixelRmse(cand.pixels, p)))
        : 50;
      if (minDist > bestScore) {
        bestScore = minDist;
        best = cand;
      }
    }
    // If same-type candidates were somehow nearly identical (<6 RMSE), pick most distinct unused candidate
    if (!best || bestScore < 6) {
      for (const cand of poolWithPixels) {
        if (usedUrls.has(cand.url)) continue;
        const minDist = cand.pixels
          ? Math.min(...chosenPixels.map((p) => pixelRmse(cand.pixels, p)))
          : 50;
        if (minDist > bestScore) {
          bestScore = minDist;
          best = cand;
        }
      }
    }
    if (best) {
      usedUrls.add(best.url);
      if (best.pixels) chosenPixels.push(best.pixels);
      verifiedMap[targetType] = {
        url: best.url,
        badge: best.badge,
        hint: best.hint,
      };
    } else if (initialMap[targetType]) {
      verifiedMap[targetType] = initialMap[targetType];
    }
  }

  trickResolvedCache.set(upper, verifiedMap);
  return verifiedMap;
}

export default function FlagGridQuizAnswers({
  question,
  status = "idle",
  selectedId = "",
  language = "ko",
  onAnswer,
  correctText,
  wrongText,
}) {
  const options = question?.options || [];
  const code = String(question?.code || "").toUpperCase();
  const isTrick = question?.variantMode === "trick";

  const [trickMap, setTrickMap] = useState(() =>
    isTrick && code && trickResolvedCache.has(code) ? trickResolvedCache.get(code) : null
  );
  const [loadError, setLoadError] = useState(false);
  const [retryTick, setRetryTick] = useState(0);

  useEffect(() => {
    if (!isTrick || !code) {
      setTrickMap(null);
      setLoadError(false);
      return;
    }
    if (trickResolvedCache.has(code)) {
      setTrickMap(trickResolvedCache.get(code));
      setLoadError(false);
      return;
    }

    let cancelled = false;
    setLoadError(false);

    const loadTrickVariants = async () => {
      try {
        let svgText = svgTextCache.get(code);
        if (!svgText) {
          const response = await fetch(assetUrl(`/flags/${code.toLowerCase()}.svg`));
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          svgText = await response.text();
          svgTextCache.set(code, svgText);
        }
        if (cancelled) return;

        // Render deterministic variants immediately while pixel verification completes
        const quick = { true: { url: assetUrl(`/flags/${code.toLowerCase()}.svg`) } };
        for (const item of selectFiveTrickVariants(code, svgText)) {
          quick[item.variantType] = {
            url: svgToDataUrl(item.svg),
            badge: item.badge,
            hint: item.hint,
          };
        }
        setTrickMap(quick);

        const verified = await resolveVisuallyVerifiedTrickMap(code, svgText);
        if (!cancelled) setTrickMap(verified);
      } catch {
        if (!cancelled) setLoadError(true);
      }
    };

    loadTrickVariants();
    return () => {
      cancelled = true;
    };
  }, [isTrick, code, retryTick]);

  const selectedIndex = options.findIndex((o) => o.id === selectedId);
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : null;
  const activeEntry =
    isTrick && selectedOption && trickMap ? trickMap[selectedOption.variantType] : null;
  const activeBadge = activeEntry?.badge || selectedOption?.badge;
  const activeHintText =
    activeEntry?.hint?.[language] || wrongCapitalHint(selectedOption, language);

  if (isTrick && loadError) {
    return (
      <div className="flag-quiz-load-error" role="alert">
        <p>
          {language === "ko"
            ? "국기 보기를 불러오지 못했어요. 다시 시도해 주세요."
            : "Could not load the flag choices. Please try again."}
        </p>
        <button
          type="button"
          onClick={() => {
            setLoadError(false);
            setRetryTick((n) => n + 1);
          }}
        >
          <ArrowCounterClockwise size={16} weight="bold" />
          <span>{language === "ko" ? "다시 불러오기" : "Retry"}</span>
        </button>
      </div>
    );
  }

  return (
    <>
      <div
        className="flag-quiz-grid"
        role="group"
        aria-label={language === "ko" ? "국기 보기 6개" : "6 flag choices"}
      >
        {options.map((option, index) => {
          const num = index + 1;
          const result = quizOptionResult(status, selectedId, option);
          const imgSrc = isTrick
            ? option.variantType === "true"
              ? assetUrl(`/flags/${code.toLowerCase()}.svg`)
              : trickMap?.[option.variantType]?.url || ""
            : assetUrl(`/flags/${option.code.toLowerCase()}.svg`);

          const choiceLabel =
            language === "ko" ? `${num}번 국기 보기` : `Flag choice ${num}`;

          return (
            <button
              key={option.id}
              type="button"
              className={`flag-quiz-choice ${result}`}
              onClick={() => onAnswer(option.id)}
              disabled={!canAnswerQuiz(status) || (isTrick && !imgSrc)}
              aria-label={choiceLabel}
              aria-describedby={
                result === "wrong" ? "flag-quiz-wrong-hint" : undefined
              }
            >
              <span className="flag-quiz-num" aria-hidden="true">
                {num}
              </span>
              <span className="flag-quiz-frame">
                {imgSrc ? (
                  <img
                    src={imgSrc}
                    alt=""
                    draggable={false}
                    decoding="async"
                  />
                ) : (
                  <span className="flag-quiz-skeleton" aria-hidden="true" />
                )}
              </span>
              {result === "correct" && (
                <span className="flag-quiz-mark is-correct" aria-hidden="true">
                  <CheckCircle size={20} weight="fill" />
                </span>
              )}
              {result === "wrong" && (
                <span className="flag-quiz-mark is-wrong" aria-hidden="true">
                  <XCircle size={20} weight="fill" />
                </span>
              )}
            </button>
          );
        })}
      </div>

      {status === "wrong" && selectedOption && (
        <div
          className="flag-quiz-hint"
          id="flag-quiz-wrong-hint"
          role="note"
        >
          <div className="flag-quiz-hint-head">
            <strong>
              {language === "ko"
                ? `${selectedIndex + 1}번 보기`
                : `Choice ${selectedIndex + 1}`}
            </strong>
            {activeBadge?.[language] && (
              <span className="flag-quiz-hint-badge">
                {activeBadge[language]}
              </span>
            )}
          </div>
          <p>{activeHintText}</p>
        </div>
      )}

      {status === "correct" && (
        <div className="quiz-celebration" aria-hidden="true">
          {Array.from({ length: 7 }, (_, i) => (
            <span key={i} style={{ "--star-index": i }}>
              ✦
            </span>
          ))}
        </div>
      )}

      {status !== "idle" && (
        <div className={`quiz-feedback ${status}`} role="status">
          {status === "correct" ? (
            <CheckCircle size={19} weight="fill" />
          ) : (
            <XCircle size={19} weight="fill" />
          )}
          <span>
            {status === "correct" ? (
              correctText
            ) : (
              <>
                {wrongText}
                {activeHintText ? (
                  <span className="sr-only"> {activeHintText}</span>
                ) : null}
              </>
            )}
          </span>
        </div>
      )}
    </>
  );
}
