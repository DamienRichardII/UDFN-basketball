import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getSite, formatDate, upcoming } from "@/lib/content";
import Tabs, { type Tab } from "@/components/Tabs";
import VideoPlayer from "@/components/VideoPlayer";
import MatchList from "@/components/MatchList";
import WatchGrid from "@/components/WatchGrid";
import { Arrow } from "@/components/Icons";

type Params = { params: Promise<{ property: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { property } = await params;
  const site = await getSite();
  const p = site.properties.find((x) => x.slug === property);
  return p ? { title: p.name, description: `${p.tagline} ${p.intro}`, openGraph: { images: [p.image] } } : {};
}

export default async function PropertyPage({ params }: Params) {
  const { property } = await params;
  const site = await getSite();
  const p = site.properties.find((x) => x.slug === property);
  if (!p) notFound();

  const games = site.matches.filter((m) => m.eventType === p.eventType);
  const trailers = site.trailers.filter((t) => t.property === p.slug);
  const events = upcoming(site.events.filter((e) => e.property === p.slug));

  const tabs: Tab[] = [{
    id: "overview", label: "Overview",
    content: (
      <div className="split split--wide">
        <div className="prose"><p className="lead">{p.intro}</p><p className="muted">Stage on the UDFN pathway: <strong>{p.stage}</strong>.</p></div>
        <aside className="side-card">
          <h3 className="eyebrow-title">Upcoming events</h3>
          {events.length ? events.map((e) => (
            <Link key={e.id} href={`/events/${p.slug}/${e.slug}`} className="mini-event">
              <span className="mini-event__title">{e.title}{e.status === "draft" && <span className="pill pill--draft">Draft</span>}</span>
              <span className="meta">{formatDate(e.date)} · {e.venue}</span>
              <span className="link">View event <Arrow /></span>
            </Link>
          )) : <p className="muted">Next date to be announced.</p>}
        </aside>
      </div>
    ),
  }];
  if (p.videos?.length) tabs.push({ id: "watch", label: "Watch", content: <WatchGrid videos={p.videos} youtube={site.settings.youtube} /> });
  if (games.length) tabs.push({ id: "games", label: `Results (${games.length})`, content: <MatchList matches={games} players={site.players} /> });
  if (trailers.length) tabs.push({
    id: "highlights", label: "Highlights",
    content: <div className="video-grid">{trailers.map((t) => <VideoPlayer key={t.id} title={t.title} src={t.src} youtubeId={t.youtubeId} poster={t.poster} fallbackHref={site.settings.youtube} />)}</div>,
  });
  if (site.interviews.length) tabs.push({ id: "interviews", label: "Interviews", content: <div className="video-grid">{site.interviews.map((v) => <VideoPlayer key={v.title} title={v.title} src={v.src} youtubeId={v.youtubeId} poster={v.poster || p.image} />)}</div> });
  const hg = events.find((e) => e.slug === "hunting-grounds");
  if (p.slug === "sfas" && hg) tabs.push({
    id: "hunting-grounds", label: "Hunting Grounds",
    content: (
      <Link href={`/events/sfas/${hg.slug}`} className="next-card">
        <span className="next-card__media"><Image src={hg.image} alt="" fill sizes="200px" /></span>
        <span className="next-card__body">
          <span className="eyebrow">{hg.kicker}</span><span className="next-card__title">{hg.title}</span>
          <span className="meta">{formatDate(hg.date)} · {hg.time} · {hg.venue}</span>
          <span className="pill">{hg.priceLabel}</span>
        </span>
      </Link>
    ),
  });
  const featured = p.trailerId ? site.trailers.find((t) => t.id === p.trailerId) : undefined;

  return (
    <>
      <section className={`prop-hero accent-${p.accent || "yellow"}`}>
        <div className="prop-hero__media" aria-hidden="true">
          <Image src={p.image} alt="" fill priority sizes="100vw" style={{ objectPosition: p.imagePosition }} />
        </div>
        <div className="wrap prop-hero__content">
          <Link href="/events" className="back"><span aria-hidden="true">←</span> Back to events</Link>
          <h1 className="display">{p.shortName || p.name}{p.slug === "sfas" && <span className="star" aria-hidden="true">★</span>}</h1>
          {p.shortName && <p className="eyebrow">{p.name}</p>}
          <p className="prop-hero__tag">{p.tagline}</p>
          <div className="hero__cta">
            <Link href={events[0] ? `/tickets?event=${events[0].slug}` : "/tickets"} className="btn btn-primary">Book tickets <Arrow /></Link>
            {p.videos?.length ? <a href="#watch" className="btn btn-ghost">Watch games</a> : null}
          </div>
        </div>
      </section>
      {featured && (
        <section className="section section--tight">
          <div className="wrap"><VideoPlayer title={featured.title} src={featured.src} youtubeId={featured.youtubeId} poster={featured.poster} fallbackHref={site.settings.youtube} /></div>
        </section>
      )}
      <section className="section section--tight">
        <div className="wrap"><Tabs tabs={tabs} label={`${p.name} sections`} /></div>
      </section>
    </>
  );
}
