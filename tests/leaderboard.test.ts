import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildLeaderboard } from "../lib/leaderboard.ts";
import type { Player, Match } from "../lib/types.ts";

const P = (slug: string, eligible = true, excluded = false): Player => ({ slug, name: slug, eligible, excluded, sheetColour: null, portrait: "", portraitCandidate: "", portraitFile: "", portraitStatus: "none", videos: [] });
let n = 0;
const M = (winner: string, loser: string): Match => ({ id: `m${++n}`, order: n, winner, loser, score: "", eventType: "The League" });

test("same wins: more games played ranks higher", () => {
  const players = [P("a"), P("b"), P("x", false)];
  const matches = [M("a", "x"), M("b", "x"), M("x", "b")]; // a: 1W/1GP, b: 1W/2GP
  const { rows } = buildLeaderboard(players, matches);
  assert.deepEqual(rows.map((r) => [r.player.slug, r.position, r.tied]), [["b", 1, false], ["a", 2, false]]);
});

test("same wins and same games: joint position", () => {
  const { rows } = buildLeaderboard([P("a"), P("b"), P("x", false)], [M("a", "x"), M("b", "x")]);
  assert.deepEqual(rows.map((r) => [r.position, r.tied]), [[1, true], [1, true]]);
});

test("ineligible and excluded players never appear", () => {
  const { rows } = buildLeaderboard([P("a"), P("dolapo", true, true), P("red", false)], [M("dolapo", "a"), M("red", "a")]);
  assert.deepEqual(rows.map((r) => r.player.slug), ["a"]);
});

test("tie straddling 10th place is kept and reported", () => {
  const players = Array.from({ length: 12 }, (_, i) => P(`p${i}`));
  const matches: Match[] = [];
  for (let i = 0; i < 9; i++) for (let w = 0; w < 10 - i; w++) matches.push(M(`p${i}`, "p11"));
  matches.push(M("p9", "p11"), M("p10", "p11")); // p9 and p10 both 1W/1GP at position 10
  const board = buildLeaderboard(players, matches);
  assert.equal(board.rows.length, 11);
  assert.deepEqual(board.tieAtCutoff?.map((r) => r.player.slug), ["p10", "p9"]);
});

test("seed data matches the brief's top 10", () => {
  const seed = JSON.parse(readFileSync(new URL("../data/seed.json", import.meta.url), "utf8"));
  const { rows, tieAtCutoff } = buildLeaderboard(seed.players, seed.matches);
  assert.equal(rows.length, 10);
  assert.ok(!rows.some((r) => r.player.slug === "dolapo"));
  assert.deepEqual(rows.map((r) => `${r.position}${r.tied ? "=" : ""} ${r.player.name} ${r.wins}/${r.games}`), [
    "1 Jordan 10/11", "2 Mo 5/8", "3 Lanrehoopz 4/6", "4 Jai 3/3", "5 Hesi 1/4", "6 Shaq 1/3",
    "7= Emmy 1/2", "7= Ongu 1/2", "9 Bode 1/1", "10 Louis Norton 0/2",
  ]);
  assert.equal(tieAtCutoff, null);
});

test("rows carry wins, losses and a rounded win percentage", () => {
  const { rows } = buildLeaderboard([P("a"), P("x", false)], [M("a", "x"), M("a", "x"), M("x", "a")]);
  assert.deepEqual([rows[0].wins, rows[0].losses, rows[0].winPct], [2, 1, 67]);
});
