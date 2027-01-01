import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { explorationRoster } from "../src/data.js";
import { createQuizQuestion, quizQuestionText } from "../src/quiz-data.js";
import { antarcticQuestions } from "../src/polar-data.js";
import { playNarration, spokenPrompt, voicePath } from "../src/narration.js";

import { storyQuestions } from "../src/story-questions.js";
import extraClips from "../src/extra-quiz-voices.json" with {type:"json"};

test("pre-recorded quiz questions have matching MP3 files, with one shared mystery flag question", () => {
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
  const expected = Object.values(storyQuestions).flat().map(({prompt}) => voicePath("quiz",prompt.ko));
  assert.equal(new Set(expected).size, 990);
  expected.push(voicePath("quiz",createQuizQuestion("KR","postcard").prompt.ko));
  for (const {code} of explorationRoster) {
    expected.push(voicePath("quiz",createQuizQuestion(code,"continent").prompt.ko));
  }
  assert.equal(new Set(expected).size,1190);
  assert.deepEqual(extraClips, expected);
  for (const path of extraClips) clips.set(path,path);
  assert.equal(clips.size,1790);
  assert.equal(mystery.size, 1);
  for (const [path, text] of clips) {
    const bytes = readFileSync(new URL("../public/" + path, import.meta.url));
    assert.ok(bytes.length > 3000 && (bytes.readUInt16BE(0) & 0xffe0) === 0xffe0, text);
  }
});

test("new MongSil recordings have complete 44.1 kHz mono 64 kbps MPEG-1 layer III frames", () => {
  for (const path of extraClips) {
    const bytes=readFileSync(new URL("../public/"+path,import.meta.url));
    let offset=0, frames=0;
    while(offset < bytes.length) {
      // At this bitrate a frame contains 208 bytes plus an optional padding byte.
      assert.equal(bytes.readUInt16BE(offset),0xfffb,path);
      assert.equal(bytes[offset+2] >>> 2,0x14,path);
      assert.equal(bytes[offset+3] >>> 6,3,path);
      offset+=208+((bytes[offset+2] >>> 1) & 1);
      frames++;
    }
    assert.equal(offset,bytes.length,path);
    assert.ok(frames*1152>44100,path);
  }
});

test("narration speaks the gap without revealing a story answer",()=>{
  assert.equal(spokenPrompt("_____는 _____을 지나가요.","ko"),"네모는 빈칸을 지나가요.");
  assert.equal(spokenPrompt("Find _____.","en"),"Find blank.");
  for(const {prompt} of Object.values(storyQuestions).flat()) {
    for(const lang of ["ko","en"]){
      const spoken=spokenPrompt(prompt[lang],lang);
      assert.ok(!spoken.includes("_"));
      if(!prompt[lang].includes("_"))assert.equal(spoken,prompt[lang]);
    }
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
