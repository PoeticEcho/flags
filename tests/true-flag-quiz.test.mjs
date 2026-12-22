import test, { after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { capitalQuizRoster, countryByCode } from "../src/data.js";
import { priorityCountryCodes } from "../src/priority-countries.js";
import {
  createQuizQuestion,
  quizQuestionText,
  wrongCapitalHint,
} from "../src/quiz-data.js";
import {
  extractFlagPalette,
  generateFlagTrickVariants,
  isCuratedTrickFlag,
  selectFiveTrickVariants,
  svgToDataUrl,
} from "../src/flag-trick-variants.js";
import { readExplorerSettings, saveExplorerSettings } from "../src/explorer-settings.js";

const tempBundle = new URL(`.true-flag-render-${process.pid}.mjs`, import.meta.url);
const built = await build({
  stdin: {
    contents: "export { default as FlagGridQuizAnswers } from './src/FlagGridQuizAnswers.jsx';",
    resolveDir: fileURLToPath(new URL("..", import.meta.url)),
  },
  bundle: true,
  platform: "node",
  format: "esm",
  packages: "external",
  jsx: "automatic",
  write: false,
  define: { "import.meta.env.BASE_URL": '"/"' },
});
fs.writeFileSync(tempBundle, built.outputFiles[0].text);
after(() => {
  try {
    fs.unlinkSync(tempBundle);
  } catch {}
});
const { FlagGridQuizAnswers } = await import(tempBundle.href);

test("#유형1 (true-flag-real) builds 6 distinct real flag choices with 1 correct flag across all 198 places", () => {
  for (const country of capitalQuizRoster) {
    const q = createQuizQuestion(country.code, "true-flag-real");
    assert.equal(q.type, "true-flag", country.code);
    assert.equal(q.variantMode, "real", country.code);
    assert.equal(q.code, country.code);
    assert.equal(q.options.length, 6, country.code);
    assert.equal(q.options.filter((o) => o.correct).length, 1, country.code);
    assert.equal(new Set(q.options.map((o) => o.code)).size, 6, country.code);
    assert.equal(q.options.find((o) => o.correct).code, country.code);
    assert.ok(quizQuestionText(q, country, "ko").includes(country.nameKo), country.code);
    assert.ok(quizQuestionText(q, country, "en").includes(country.name), country.code);

    for (const opt of q.options) {
      if (!opt.correct) {
        const other = countryByCode.get(opt.code);
        assert.ok(wrongCapitalHint(opt, "ko").includes(other.nameKo), country.code);
        assert.ok(wrongCapitalHint(opt, "en").includes(other.name), country.code);
      }
    }
  }
});

test("#유형2~#유형6 (true-flag-trick) generates 5 distinct, valid SVG trick variants for all 198 flags", () => {
  for (const country of capitalQuizRoster) {
    const svgPath = path.join("public", "flags", `${country.code.toLowerCase()}.svg`);
    const origSvg = fs.readFileSync(svgPath, "utf8");

    const q = createQuizQuestion(country.code, "true-flag-trick");
    assert.equal(q.type, "true-flag", country.code);
    assert.equal(q.variantMode, "trick", country.code);
    assert.equal(q.options.length, 6, country.code);
    assert.equal(q.options.filter((o) => o.correct).length, 1, country.code);
    assert.deepEqual(
      new Set(q.options.map((o) => o.variantType)),
      new Set(["true", "type2", "type3", "type4", "type5", "type6"]),
      country.code
    );

    const five = selectFiveTrickVariants(country.code, origSvg);
    assert.equal(five.length, 5, `Expected 5 trick variants for ${country.code}`);
    assert.deepEqual(
      new Set(five.map((v) => v.variantType)),
      new Set(["type2", "type3", "type4", "type5", "type6"]),
      `Expected all 5 types for ${country.code}`
    );

    const uniqueSvgs = new Set([origSvg.trim(), ...five.map((v) => v.svg.trim())]);
    assert.equal(uniqueSvgs.size, 6, `Duplicate SVG detected for ${country.code}`);

    for (const v of five) {
      assert.match(v.svg, /^<svg\b[^>]*viewBox="0 0 640 480"[^>]*>[\s\S]+<\/svg>$/, `${country.code} ${v.variantType}`);
      assert.ok(svgToDataUrl(v.svg).startsWith("data:image/svg+xml;charset=utf-8,"), country.code);
      assert.ok(v.badge?.ko && v.badge?.en, `${country.code} badge`);
      assert.ok(v.hint?.ko && v.hint?.en, `${country.code} hint`);

      // Verify no duplicate element IDs, balanced XML tags, and no dangling #id references
      const ids = [...v.svg.matchAll(/\bid=["']([^"']+)["']/g)].map((m) => m[1]);
      const duplicates = ids.filter((id, idx) => ids.indexOf(id) !== idx);
      assert.deepEqual(duplicates, [], `Duplicate XML id in ${country.code} ${v.variantType}`);
      const definedSet = new Set(ids);
      for (const ref of v.svg.matchAll(/(?:xlink:href|href)=["']#([^"']+)["']/g)) {
        assert.equal(definedSet.has(ref[1]), true, `Dangling href="#${ref[1]}" in ${country.code}`);
      }
      for (const ref of v.svg.matchAll(/url\(#([^)]+)\)/g)) {
        assert.equal(definedSet.has(ref[1]), true, `Dangling url(#${ref[1]}) in ${country.code}`);
      }
    }
  }

  // All 48 priority learning countries use dedicated textbook-grade curated vector archetypes
  assert.equal(priorityCountryCodes.length, 48);
  for (const code of priorityCountryCodes) {
    assert.equal(isCuratedTrickFlag(code), true, `Priority country ${code} must be curated`);
  }

  // Verify invisible <clipPath> dummy fills (Benin gray, Zimbabwe #00f) never leak into palette
  const bjSvg = fs.readFileSync(path.join("public", "flags", "bj.svg"), "utf8");
  const bjColors = extractFlagPalette(bjSvg).map((c) => c.canonical);
  assert.equal(bjColors.includes("#808080"), false, "Benin clipPath gray must be ignored");

  const zwSvg = fs.readFileSync(path.join("public", "flags", "zw.svg"), "utf8");
  const zwColors = extractFlagPalette(zwSvg).map((c) => c.canonical);
  assert.equal(zwColors.includes("#0000ff"), false, "Zimbabwe clipPath blue must be ignored");

  // Verify implicit-black flags (Palestine, Syria, Kenya) include #000000 in their extracted palette
  for (const code of ["ps", "sy", "ke"]) {
    const raw = fs.readFileSync(path.join("public", "flags", `${code}.svg`), "utf8");
    const cols = extractFlagPalette(raw).map((c) => c.canonical);
    assert.equal(cols.includes("#000000"), true, `${code} should include explicit black #000000`);
  }

  // Textbook-photo curated flags provide rich multi-type pools (>= 6 distinct trick variants)
  for (const code of ["TN", "TZ", "GB", "FI", "CM", "ZA"]) {
    const raw = fs.readFileSync(path.join("public", "flags", `${code.toLowerCase()}.svg`), "utf8");
    assert.ok(generateFlagTrickVariants(code, raw).length >= 6, `${code} curated pool`);
  }
});

test("combined true-flag mode mixes real (#유형1) and trick (#유형2~6), preserves Antarctica knowledge quiz, and persists settings", () => {
  const realQ = createQuizQuestion("KR", "true-flag", () => 0.2);
  assert.equal(realQ.type, "true-flag");
  assert.equal(realQ.variantMode, "real");
  assert.equal(realQ.options.length, 6);

  const trickQ = createQuizQuestion("KR", "true-flag", () => 0.8);
  assert.equal(trickQ.type, "true-flag");
  assert.equal(trickQ.variantMode, "trick");
  assert.equal(trickQ.options.length, 6);

  const aqQ = createQuizQuestion("AQ", "true-flag");
  assert.equal(aqQ.type, "knowledge");

  for (const difficulty of ["true-flag", "true-flag-real", "true-flag-trick"]) {
    let stored = "{}";
    const storage = {
      getItem: () => stored,
      setItem: (_k, v) => {
        stored = v;
      },
    };
    const settings = { language: "ko", selectedCode: "TN", mode: "explore", poolSize: 48, difficulty };
    assert.equal(saveExplorerSettings(storage, settings), true);
    assert.deepEqual(readExplorerSettings(storage, countryByCode), settings);
  }
});

test("FlagGridQuizAnswers renders 2x3 numbered flag choices and educational trap hints on wrong selection", () => {
  const qReal = createQuizQuestion("CM", "true-flag-real");
  const wrongOpt = qReal.options.find((o) => !o.correct);
  const wrongHtml = renderToStaticMarkup(
    React.createElement(FlagGridQuizAnswers, {
      question: qReal,
      status: "wrong",
      selectedId: wrongOpt.id,
      language: "ko",
      onAnswer: () => {},
      correctText: "정답!",
      wrongText: "다시 골라보세요.",
    })
  );
  assert.equal((wrongHtml.match(/class="flag-quiz-choice/g) || []).length, 6);
  assert.match(wrongHtml, /#유형1/);
  assert.ok(wrongHtml.includes(countryByCode.get(wrongOpt.code).nameKo));

  const qTrick = createQuizQuestion("FI", "true-flag-trick");
  const trickWrong = qTrick.options.find((o) => o.variantType === "type5");
  const trickHtml = renderToStaticMarkup(
    React.createElement(FlagGridQuizAnswers, {
      question: qTrick,
      status: "wrong",
      selectedId: trickWrong.id,
      language: "ko",
      onAnswer: () => {},
      correctText: "정답!",
      wrongText: "다시 골라보세요.",
    })
  );
  assert.equal((trickHtml.match(/class="flag-quiz-choice/g) || []).length, 6);
  assert.match(trickHtml, /#유형5/);
  assert.match(trickHtml, /2배 이상/);
});
