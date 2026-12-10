import test from "node:test";
import assert from "node:assert/strict";
import { parseAppRoute, routePathFor, languageRoutePath } from "../src/app-routes.js";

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
