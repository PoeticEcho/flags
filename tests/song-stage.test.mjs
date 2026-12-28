import test from "node:test";
import assert from "node:assert/strict";
import {
  CURATED_SONGS,
  SONG_CATEGORIES,
  SONG_CATEGORY_META,
  filterCuratedSongs,
  nextSongInSequence,
  playerMetadata,
  readWatchedSongs,
  saveWatchedSongs,
} from "../src/song-data.js";

test("all 25 curated songs have unique YouTube IDs, sequential numbers 1..25, and valid categories", () => {
  assert.equal(CURATED_SONGS.length, 25);
  assert.deepEqual(
    CURATED_SONGS.map((s) => s.num),
    Array.from({ length: 25 }, (_, i) => i + 1)
  );
  assert.equal(new Set(CURATED_SONGS.map((s) => s.id)).size, 25);
  for (const song of CURATED_SONGS) {
    assert.match(song.id, /^[\w-]{11}$/, `Invalid YouTube ID for #${song.num}`);
    assert.ok(SONG_CATEGORY_META[song.category], `Unknown category for #${song.num}`);
    assert.ok(song.title && song.originalTitle && song.channel && song.duration && song.note);
  }
  assert.equal(SONG_CATEGORIES.length, 6);
});

test("sequential playback advances #1 -> #2 -> ... -> #25 and wraps back to #1", () => {
  let current = CURATED_SONGS[0];
  for (let i = 1; i <= 25; i++) {
    assert.equal(current.num, i);
    current = nextSongInSequence(CURATED_SONGS, current.id, 1);
  }
  assert.equal(current.num, 1, "After #25, sequence should wrap cleanly to #1");

  const prevFromFirst = nextSongInSequence(CURATED_SONGS, CURATED_SONGS[0].id, -1);
  assert.equal(prevFromFirst.num, 25, "Prev from #1 should wrap to #25");
});

test("category filter and quick search accurately filter the 25 curated songs", () => {
  assert.equal(filterCuratedSongs(CURATED_SONGS, { category: "world" }).length, 7);
  assert.equal(filterCuratedSongs(CURATED_SONGS, { category: "continents" }).length, 5);
  assert.equal(filterCuratedSongs(CURATED_SONGS, { category: "regions" }).length, 6);
  assert.equal(filterCuratedSongs(CURATED_SONGS, { category: "classic" }).length, 2);
  assert.equal(filterCuratedSongs(CURATED_SONGS, { category: "korean" }).length, 5);

  const taegeuk = filterCuratedSongs(CURATED_SONGS, { query: "태극기" });
  assert.equal(taegeuk.length, 1);
  assert.equal(taegeuk[0].num, 22);

  const pinkfong = filterCuratedSongs(CURATED_SONGS, { query: "핑크퐁" });
  assert.equal(pinkfong.length, 1);
  assert.equal(pinkfong[0].num, 25);
});

test("watched song progress persists safely and ignores invalid or broken storage", () => {
  const data = new Map();
  const storage = {
    getItem: (k) => data.get(k) || null,
    setItem: (k, v) => data.set(k, v),
  };
  assert.equal(saveWatchedSongs(storage, [CURATED_SONGS[0].id, CURATED_SONGS[0].id, "invalid-id"]), true);
  assert.deepEqual(readWatchedSongs(storage), [CURATED_SONGS[0].id]);
  assert.deepEqual(readWatchedSongs({ getItem: () => "{broken" }), []);
  assert.equal(saveWatchedSongs({ setItem() { throw new Error("quota"); } }, [CURATED_SONGS[0].id]), false);
});

test("song 5 is complete before playback and player times stay tied to the selected video", () => {
  const [fifth, sixth] = CURATED_SONGS.slice(4, 6);
  assert.equal(fifth.id, "jhipskc0q-Q");
  assert.equal(sixth.id, "yvAjxmhn3OM");
  assert.equal(sixth.duration, "2:51");
  assert.equal(fifth.channel, "StateBalls");
  assert.equal(fifth.title, "국가 규모 비교");
  assert.equal(fifth.duration, "10:37");
  const video = {video_id: fifth.id};
  assert.equal(playerMetadata(fifth, video, 0), null);
  assert.deepEqual(playerMetadata(fifth, video, 637), {duration: "10:37"});
  assert.deepEqual(playerMetadata(fifth, video, 638), {duration: "10:38"});
  assert.equal(fifth.duration, "10:37");
  assert.equal(playerMetadata(sixth, video, 125), null);
  assert.equal(playerMetadata(sixth, {video_id: sixth.id}, 0), null);
  assert.equal(playerMetadata(sixth, undefined, 171), null);
  assert.deepEqual(playerMetadata(sixth, { ...video, video_id: sixth.id }, 171), {duration: "2:51"});
  assert.deepEqual(playerMetadata(sixth, {video_id: sixth.id}, 3671), {duration: "1:01:11"});
});
