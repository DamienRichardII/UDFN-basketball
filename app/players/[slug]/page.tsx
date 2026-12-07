import type { Metadata } from "next";
import PageBackdrop from "@/components/PageBackdrop";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSite } from "@/lib/content";
import { buildLeaderboard, recordFor } from "@/lib/leaderboard";
import Portrait from "@/components/Portrait";
import MatchList from "@/components/MatchList";
import VideoPlayer from "@/components/VideoPlayer";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const p = (await getSite()).players.find((x) => x.slug === slug);
  return p ? { title: p.name, description: `${p.name} — UDFN 1v1 record and results.` } : {};
}

export default async function PlayerPage({ params }: Params) {
  const { slug } = await params;
  const site = await getSite();
  const player = site.players.find((x) => x.slug === slug);
  if (!player) notFound();
  const rec = recordFor(slug, site.matches);
  const row = buildLeaderboard(site.players, site.matches).rows.find((r) => r.player.slug === slug);
  const games = site.matches.filter((m) => m.winner === slug || m.loser === slug);
  const pct = rec.games ? Math.round((rec.wins / rec.games) * 100) : 0;

  return (
    <>
    <PageBackdrop src={player.portrait || "/images/photos/undisputed-03-kervy-shaq.jpg"} position={player.portrait ? "50% 25%" : "50% 40%"} side={!!player.portrait} blur={!!player.portrait} />
    <section className="section page-top">
      <div className="wrap">
        <Link href="/leaderboard" className="back"><span aria-hidden="true">←</span> Back to leaderboard</Link>
        <div className="player">
          <div className="player__portrait"><Portrait player={player} sizes="(max-width: 760px) 100vw, 40vw" priority /></div>
          <div className="player__info">
            <h1 className="display">{player.name}</h1>
            {row && <p className="player__rank">{row.tied ? "Joint " : ""}#{row.position} on the leaderboard</p>}
            <dl className="stats">
              <div><dt>Record</dt><dd>{rec.wins}–{rec.losses}</dd></div>
              <div><dt>Games</dt><dd>{rec.games}</dd></div>
              <div><dt>Win %</dt><dd>{pct}%</dd></div>
            </dl>
            <h2 className="eyebrow-title">Latest results</h2>
            <MatchList matches={games} players={site.players} perspective={slug} />
            {player.videos.length > 0 && (
              <>
                <h2 className="eyebrow-title">Videos</h2>
                <div className="video-grid">{player.videos.map((v) => <VideoPlayer key={v.title} title={v.title} src={v.src} youtubeId={v.youtubeId} poster={v.poster || "/images/photos/crowd-hype.jpg"} />)}</div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
    </>
  );
}
