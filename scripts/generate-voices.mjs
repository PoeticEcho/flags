// Start typhoon-lab/tools/tts-api/server.mjs first. Only fixed curriculum text is sent.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { explorationRoster } from "../src/data.js";
import { createQuizQuestion, quizQuestionText } from "../src/quiz-data.js";
import { antarcticQuestions } from "../src/polar-data.js";
import { storyQuestions } from "../src/story-questions.js";
import { voicePath, spokenPrompt } from "../src/narration.js";

const recordings = new Map();
function add(text) {
  const path = voicePath("quiz", text);
  if (recordings.has(path) && recordings.get(path) !== text) throw Error("Collision: " + path);
  recordings.set(path, text);
}

for (const country of explorationRoster) {
  const questions = country.code === "AQ" ? antarcticQuestions :
    ["mixed", "word", "flag", "true-flag-real", "true-flag-trick"].map(type => createQuizQuestion(country.code, type));
  for (const question of questions) add(quizQuestionText(question, country, "ko"));
}

const extraQuestions = [
  ...Object.values(storyQuestions).flat(),
  createQuizQuestion("KR","postcard"),
  ...explorationRoster.map(({code})=>createQuizQuestion(code,"continent"))
];
const extraClips = extraQuestions.map(({prompt}) => {
  add(prompt.ko);
  return voicePath("quiz", prompt.ko);
});
const work = recordings.entries();
async function generate(port) {
  if (!/^\d+$/.test(port)) throw Error("Use a numeric TTS port");
  for (const [path, text] of work) {
    const file = new URL("../public/" + path, import.meta.url);
    const current = await readFile(file).catch(error => {
      if (error.code !== "ENOENT") throw error;
    });
    if (current?.length > 3000 && !process.argv.includes("--force")) continue;
    const response = await fetch("http://127.0.0.1:" + port + "/api/tts", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({text: spokenPrompt(text,"ko"), voice: "mongsil", speed: 0.97})
    });
    if (!response.ok || !response.headers.get("content-type")?.startsWith("audio/mpeg"))
      throw Error(path + " " + response.status + " " + await response.text());
    const bytes = new Uint8Array(await response.arrayBuffer());
    if (bytes.length < 3000) throw Error("Short audio: " + path);
    await mkdir(new URL(".", file), {recursive: true});
    await writeFile(file, bytes);
    console.log(path, bytes.length, text);
  }
}
console.log(recordings.size, "unique lines");
await Promise.all((process.env.TTS_PORT || "8787").split(",").map(generate));
await writeFile(new URL("../src/extra-quiz-voices.json", import.meta.url), JSON.stringify(extraClips, null, 2) + "\n");
