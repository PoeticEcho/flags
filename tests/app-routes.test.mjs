import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { parseAppRoute, routePathFor, languageRoutePath, routeSeoMeta } from "../src/app-routes.js";

test("direct mode routes map cleanly to app modes", () => {
  assert.deepEqual(parseAppRoute("/explore"), { mode: "explore", language: null, matched: true });
  assert.deepEqual(parseAppRoute("/quiz"), { mode: "quiz", language: null, matched: true });
  assert.deepEqual(parseAppRoute("/color"), { mode: "colour", language: null, matched: true });
  assert.deepEqual(parseAppRoute("/colour"), { mode: "colour", language: null, matched: true });
  assert.deepEqual(parseAppRoute("/make"), { mode: "custom", language: null, matched: true });
  assert.deepEqual(parseAppRoute("/custom"), { mode: "custom", language: null, matched: true });
  assert.deepEqual(parseAppRoute("/song"), { mode: "song", language: null, matched: true });
  assert.deepEqual(parseAppRoute("/SONG/"), { mode: "song", language: null, matched: true });
});

test("/ko and /en open the main explore screen in Korean or English, and support optional mode segments", () => {
  assert.deepEqual(parseAppRoute("/ko"), { mode: "explore", language: "ko", matched: true });
  assert.deepEqual(parseAppRoute("/en"), { mode: "explore", language: "en", matched: true });
  assert.deepEqual(parseAppRoute("/en/song"), { mode: "song", language: "en", matched: true });
  assert.deepEqual(parseAppRoute("/ko/quiz"), { mode: "quiz", language: "ko", matched: true });
  assert.deepEqual(parseAppRoute("/en/color"), { mode: "colour", language: "en", matched: true });
  assert.deepEqual(parseAppRoute("/en/make"), { mode: "custom", language: "en", matched: true });
});

test("subpath base URLs (GitHub Pages /flags/) and root paths behave consistently", () => {
  assert.deepEqual(parseAppRoute("/", "/"), { mode: null, language: null, matched: false });
  assert.deepEqual(parseAppRoute("/flags/", "/flags/"), { mode: null, language: null, matched: false });
  assert.deepEqual(parseAppRoute("/flags/song", "/flags/"), { mode: "song", language: null, matched: true });
  assert.deepEqual(parseAppRoute("/flags/en", "/flags/"), { mode: "explore", language: "en", matched: true });

  assert.equal(routePathFor("explore"), "/explore");
  assert.equal(routePathFor("quiz"), "/quiz");
  assert.equal(routePathFor("colour"), "/color");
  assert.equal(routePathFor("custom"), "/make");
  assert.equal(routePathFor("song"), "/song");
  assert.equal(routePathFor("song", "/flags/"), "/flags/song");
  assert.equal(languageRoutePath("ko"), "/ko");
  assert.equal(languageRoutePath("en"), "/en");
  assert.equal(languageRoutePath("en", "/flags/"), "/flags/en");
});

test("Google & Naver SEO assets (robots.txt, sitemap.xml, favicon.ico, site.webmanifest, JSON-LD, keywords) are present and valid", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  for (const kw of ["국기그리기", "어린이국기", "어린이국가", "국기찾기", "국기송듣기", "나라찾기", "나라퀴즈", "국기퀴즈"]) {
    assert.ok(html.includes(kw), `index.html should include SEO keyword: ${kw}`);
  }
  assert.match(html, /rel="canonical" href="https:\/\/makingflag\.vercel\.app\/"/);
  assert.match(html, /rel="icon" href="\/favicon\.ico"/);
  assert.match(html, /rel="manifest" href="\/site\.webmanifest"/);
  assert.match(html, /application\/ld\+json/);

  const robots = readFileSync(new URL("../public/robots.txt", import.meta.url), "utf8");
  assert.match(robots, /User-agent:\s*Googlebot/);
  assert.match(robots, /User-agent:\s*Yeti/);
  assert.match(robots, /Sitemap:\s*https:\/\/makingflag\.vercel\.app\/sitemap\.xml/);

  const sitemap = readFileSync(new URL("../public/sitemap.xml", import.meta.url), "utf8");
  for (const path of ["/", "/explore", "/quiz", "/color", "/make", "/song", "/ko", "/en"]) {
    assert.ok(sitemap.includes(`https://makingflag.vercel.app${path}</loc>`), `sitemap.xml missing ${path}`);
  }

  assert.equal(existsSync(new URL("../public/favicon.ico", import.meta.url)), true);
  assert.equal(existsSync(new URL("../public/site.webmanifest", import.meta.url)), true);

  for (const mode of ["explore", "quiz", "colour", "custom", "song"]) {
    for (const lang of ["ko", "en"]) {
      const meta = routeSeoMeta(mode, lang);
      assert.ok(meta.title && meta.description, `Missing SEO meta for ${mode}/${lang}`);
    }
  }
});
