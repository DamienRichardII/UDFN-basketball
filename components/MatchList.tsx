import Link from "next/link";
import type { Match, Player } from "@/lib/types";

export default function MatchList({ matches, players, perspective }: { matches: Match[]; players: Player[]; perspective?: string }) {
  const name = (s: string) => players.find((p) => p.slug === s)?.name || s;
  const link = (s: string) => <Link href={`/players/${s}`}>{name(s)}</Link>;
  if (!matches.length) return <p className="muted">No results recorded yet.</p>;
  return (
    <table className="results">
      <caption className="sr-only">Match results</caption>
      <thead>
        <tr>{perspective ? <><th scope="col">Opponent</th><th scope="col">Event</th><th scope="col" className="num">Score</th><th scope="col" className="num">Result</th></> : <><th scope="col">Winner</th><th scope="col">Loser</th><th scope="col" className="num">Score</th></>}</tr>
      </thead>
      <tbody>
        {[...matches].sort((a, b) => b.order - a.order).map((m) => {
          if (!perspective) return <tr key={m.id}><td>{link(m.winner)}</td><td>{link(m.loser)}</td><td className="num">{m.score}</td></tr>;
          const won = m.winner === perspective;
          return (
            <tr key={m.id}>
              <td>vs {link(won ? m.loser : m.winner)}</td>
              <td>{m.eventType}</td>
              <td className="num">{m.score}</td>
              <td className={`num result ${won ? "w" : "l"}`}><abbr title={won ? "Win" : "Loss"}>{won ? "W" : "L"}</abbr></td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
