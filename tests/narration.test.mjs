import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { explorationRoster } from "../src/data.js";
import { createQuizQuestion, quizQuestionText } from "../src/quiz-data.js";
import { antarcticQuestions } from "../src/polar-data.js";
import { playNarration, voicePath } from "../src/narration.js";

test("every Korean question has an MP3, with one shared mystery flag question", () => {
  const clips = new Map(), mystery = new Set();
  for (const country of explorationRoster) {
    const questions = country.code === "AQ" ? antarcticQuestions :
      ["mixed", "word", "flag", "true-flag-real", "true-flag-trick"]
        .map(type => createQuizQuestion(country.code, type));
    for (const question of questions) {
      const text = quizQuestionText(question, country, "ko");
      const path = voicePath("quiz", text);
      if (question.type === "flag") mystery.add(path);
      if (clips.has(path)) assert.equal(clips.get(path), text);
      clips.set(path, text);
    }
  }
  assert.equal(mystery.size, 1);
  for (const [path, text] of clips) {
    const bytes = readFileSync(new URL("../public/" + path, import.meta.url));
    assert.ok(bytes.length > 3000 && (bytes.readUInt16BE(0) & 0xffe0) === 0xffe0, text);
  }
});

const text = "이 국기는 어느 나라의 국기일까요?";
function setup(src = "flag.mp3") {
  const spoken = [], finished = [];
  let rejectPlay, cancelled = false;
  const host = {
    Audio: class {
      constructor(url) { this.src = url; host.audio = this; }
      play() { return new Promise((_, reject) => { rejectPlay = reject; }); }
      pause() { this.paused = true; }
      removeAttribute() { this.src = ""; }
      load() {}
    },
    SpeechSynthesisUtterance: class { constructor(value) { this.text = value; } },
    speechSynthesis: { speak: item => spoken.push(item), cancel: () => { cancelled = true; } }
  };
  const stop = playNarration({text, language: "ko", src, onFinish: failed => finished.push(failed)}, host);
  return {audio: host.audio, spoken, finished, stop, rejectPlay, cancelled: () => cancelled};
}

test("recording completes without speaking again", () => {
  const {audio, spoken, finished} = setup();
  assert.equal(audio.src, "flag.mp3");
  audio.onplaying();
  audio.onended();
  assert.deepEqual(spoken, []);
  assert.deepEqual(finished, [false]);
});

test("competing errors speak the same question once and stop on navigation", async () => {
  const {audio, spoken, stop, rejectPlay, cancelled} = setup();
  audio.onerror();
  rejectPlay();
  await Promise.resolve();
  assert.equal(spoken.length, 1);
  assert.equal(spoken[0].text, text);
  assert.equal(spoken[0].lang, "ko-KR");
  stop();
  assert.ok(cancelled());
});

test("stopping while loading never starts an outdated question", async () => {
  const {audio, spoken, finished, stop, rejectPlay} = setup();
  stop();
  rejectPlay();
  await Promise.resolve();
  assert.ok(audio.paused);
  assert.deepEqual(spoken, []);
  assert.deepEqual(finished, []);
});

test("a line without a recording uses device speech directly", () => {
  const {audio, spoken, finished} = setup(null);
  assert.equal(audio, undefined);
  spoken[0].onend();
  assert.deepEqual(finished, [false]);
});
