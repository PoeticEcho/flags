import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { learningData } from "../src/learning-data.js";
import { storyClues } from "../src/story-clues.js";
import references from "../sources/explorer-references.json" with { type: "json" };

test("each added keyword and clue matches one bilingual source review row", () => {
  const expected = new Map();
  for (const [code, card] of Object.entries(learningData)) {
    for (const [index, {ko, en}] of card.keywords.entries()) {
      if (index >= 10) expected.set(code + (index + 1), [ko, en]);
    }
  }
  assert.equal(expected.size, 995);
  for (const [code, [, clue]] of Object.entries(storyClues)) {
    expected.set(code + "단서", clue);
  }
  assert.equal(expected.size, 1145);

  const table = readFileSync(new URL("../sources/explorer-review.tsv", import.meta.url), "utf8");
  for (const line of table.trimEnd().split(/\r?\n/).slice(1)) {
    const fields = line.split("\t");
    assert.equal(fields.length, 7, line);
    const [code, slot, ko, en, review, citations, note] = fields;
    const key = code + slot;
    assert.deepEqual(expected.get(key), [ko, en], key);
    expected.delete(key);
    assert.ok(["대조", "보조 자료", "부분 대조"].includes(review), key);
    if (review === "부분 대조") assert.ok(note && note !== "—", key);
    for (const citation of citations.split(" | ")) {
      const [id, ...location] = citation.split(" / ");
      assert.ok(location.length && location.every(part => part.trim()), citation);
      assert.ok(references[id]?.name, citation);
      assert.equal(new URL(references[id].url).protocol, "https:", citation);
    }
  }
  assert.deepEqual([...expected.keys()], []);
});
