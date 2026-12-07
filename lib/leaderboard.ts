import type { Match, Player } from "./types";

export interface Row {
  player: Player; wins: number; losses: number; games: number; winPct: number;
  position: number; tied: boolean;
}
export interface Board { rows: Row[]; tieAtCutoff: Row[] | null }

export function recordFor(slug: string, matches: Match[]) {
  let wins = 0, losses = 0;
  for (const m of matches) {
    if (m.winner === slug) wins++;
    else if (m.loser === slug) losses++;
  }
  const games = wins + losses;
  return { wins, losses, games, winPct: games ? Math.round((wins / games) * 100) : 0 };
}

/**
 * Brief rules: only "green" (eligible) players, Dolapo excluded, most wins first,
 * then most games played. Equal wins AND games = joint position (ex aequo).
 * If a joint position straddles the cut-off, every tied player is kept and the tie is reported.
 */
export function buildLeaderboard(players: Player[], matches: Match[], size = 10): Board {
  const rows = players
    .filter((p) => p.eligible && !p.excluded)
    .map((player) => ({ player, ...recordFor(player.slug, matches), position: 0, tied: false }))
    .sort((a, b) => b.wins - a.wins || b.games - a.games || a.player.name.localeCompare(b.player.name));

  rows.forEach((r, i) => {
    const prev = rows[i - 1];
    const same = prev && prev.wins === r.wins && prev.games === r.games;
    r.position = same ? prev.position : i + 1;
    if (same) { r.tied = true; prev.tied = true; }
  });

  const top = rows.filter((r) => r.position <= size);
  const last = top[top.length - 1];
  const cutoffGroup = last ? rows.filter((r) => r.position === last.position) : [];
  const tieAtCutoff = last && cutoffGroup.length > 1 && last.position + cutoffGroup.length - 1 > size ? cutoffGroup : null;
  return { rows: top, tieAtCutoff };
}
