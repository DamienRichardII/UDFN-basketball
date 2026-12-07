import type { Metadata } from "next";
import PageBackdrop from "@/components/PageBackdrop";
import Link from "next/link";
import { getSite } from "@/lib/content";
import { buildLeaderboard } from "@/lib/leaderboard";
import Portrait from "@/components/Portrait";

export const metadata: Metadata = { title: "Leaderboard", description: "UDFN 1v1 leaderboard: wins, losses and win percentage." };

export default async function Leaderboard() {
  const site = await getSite();
  const { rows } = buildLeaderboard(site.players, site.matches);
  return (
    <>
    <PageBackdrop src="/images/photos/sfas-vol2-portrait.jpg" position="50% 20%" side mono />
    <section className="section page-top">
      <div className="wrap lb-wrap">
        <header className="page-head">
          <h1 className="display">Leaderboard</h1>
          <p className="lead">See where you stand.</p>
          <p className="muted small">Official UDFN rankings are announced on <a href={site.settings.instagram} target="_blank" rel="noopener noreferrer">Instagram {site.settings.instagramHandle}</a>.</p>
        </header>
        <table className="lb">
          <caption className="sr-only">UDFN 1v1 leaderboard, top 10</caption>
          <thead><tr><th scope="col" className="num">#</th><th scope="col">Player</th><th scope="col" className="num"><abbr title="Wins">W</abbr></th><th scope="col" className="num"><abbr title="Losses">L</abbr></th><th scope="col" className="num">Win %</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.player.slug}>
                <td className="num pos">{r.tied ? <abbr title="Joint position">={r.position}</abbr> : r.position}</td>
                <td>
                  <Link href={`/players/${r.player.slug}`} className="lb-player">
                    <span className="lb-avatar"><Portrait player={r.player} sizes="40px" /></span>
                    <span>{r.player.name}</span>
                  </Link>
                </td>
                <td className="num lb-w">{r.wins}</td>
                <td className="num lb-l">{r.losses}</td>
                <td className="num lb-pct"><span className="lb-bar" aria-hidden="true"><span style={{ width: `${r.winPct}%` }} /></span>{r.winPct}%</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="muted small">= joint position. 1v1 results only.</p>
      </div>
    </section>
    </>
  );
}
