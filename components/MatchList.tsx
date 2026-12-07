import Link from "next/link";
import type { Match, Player } from "@/lib/types";
import Portrait from "./Portrait";

function split(score: string): [string, string] {
  const m = score.match(/(\d+)\s*[-–]\s*(\d+)/);
  return m ? [m[1], m[2]] : [score, ""];
}

/** Game cards: winner on the left in colour, score in the middle, newest first. */
export default function MatchList({ matches, players, perspective }: { matches: Match[]; players: Player[]; perspective?: string }) {
  const find = (s: string) => players.find((p) => p.slug === s);
  if (!matches.length) return <p className="muted">No results recorded yet.</p>;
  const sorted = [...matches].sort((a, b) => b.order - a.order);
  return (
    <ol className="games" aria-label="Match results, newest first">
      {sorted.map((m) => {
        const [ws, ls] = split(m.score);
        const won = perspective ? m.winner === perspective : undefined;
        const side = (slug: string, win: boolean) => {
          const p = find(slug);
          return (
            <div className={`game__side ${win ? "game__side--win" : "game__side--loss"}`}>
              <span className="game__avatar">{p ? <Portrait player={p} sizes="44px" avatar /> : null}</span>
              <span className="game__who">
                {p ? <Link href={`/players/${slug}`}>{p.name}</Link> : slug}
                <span className="game__res">{win ? "Win" : "Loss"}</span>
              </span>
            </div>
          );
        };
        return (
          <li key={m.id} className={`game${won === undefined ? "" : won ? " game--w" : " game--l"}`}>
            <span className="game__meta"><span>Game {m.order}</span><span>{m.eventType}</span></span>
            {side(m.winner, true)}
            <span className="game__score" aria-label={`Score ${ws} to ${ls}`}><b>{ws}</b><i aria-hidden="true">–</i><span>{ls}</span></span>
            {side(m.loser, false)}
          </li>
        );
      })}
    </ol>
  );
}
