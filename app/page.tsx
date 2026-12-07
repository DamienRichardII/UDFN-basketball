import Link from "next/link";
import Image from "next/image";
import { getSite, upcoming } from "@/lib/content";
import PropertyCard from "@/components/PropertyCard";
import VideoPlayer from "@/components/VideoPlayer";
import EventPromo from "@/components/EventPromo";
import RoadToTheTop from "@/components/RoadToTheTop";
import WatchGrid from "@/components/WatchGrid";
import { Arrow, YouTube } from "@/components/Icons";

export default async function Home() {
  const site = await getSite();
  const props = [...site.properties].sort((a, b) => a.order - b.order);
  const next = upcoming(site.events)[0];
  const trailer = site.trailers.find((t) => t.id === site.settings.featuredTrailerId);
  const latest = (site.latestGames?.length ? site.latestGames : props.map((p) => p.videos?.[0]).filter((v): v is NonNullable<typeof v> => !!v)).slice(0, 3);

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero__media" aria-hidden="true">
          <Image src="/images/photos/hero-duel.jpg" alt="" fill priority sizes="100vw" className="hero__img" />
        </div>
        <div className="wrap hero__content">
          <h1 id="hero-title" className="hero__title">
            <span className="line"><span>Every Player</span></span>
            <span className="line"><span>Has A Road To</span></span>
            <span className="line line--accent"><span>The Top</span></span>
          </h1>
          <p className="hero__home">
            <Image src="/images/brand/udfn-logo-white-rings.png" alt="UDFN Basketball" width={1200} height={319} sizes="150px" className="hero__logo" />
            <span>{site.settings.signature}</span>
          </p>
          <div className="hero__cta">
            {next && <Link href={`/tickets?event=${next.slug}`} className="btn btn-primary">Get tickets <Arrow /></Link>}
            <Link href="/events" className="btn btn-outline">Explore events <Arrow /></Link>
          </div>
        </div>
      </section>

      <div className="ticker" aria-hidden="true">
        <div className="ticker__track">
          {[0, 1].map((k) => (
            <span key={k}>{props.map((p) => <span key={p.slug} className={`ticker__item accent-${p.accent || "yellow"}`}>{p.shortName || p.name}<em>{p.tagline}</em></span>)}</span>
          ))}
        </div>
      </div>

      {next && <EventPromo e={next} />}

      <section className="section" aria-labelledby="props-title">
        <div className="wrap">
          <h2 id="props-title" className="eyebrow-title">Our properties</h2>
          <div className="prop-grid">
            {props.map((p) => <PropertyCard key={p.slug} p={p} />)}
          </div>
        </div>
      </section>

      <RoadToTheTop properties={props} />

      <section className="section" aria-labelledby="watch-title">
        <div className="wrap">
          <div className="section-head">
            <h2 id="watch-title" className="eyebrow-title">Watch the games</h2>
            <a className="link" href={site.settings.youtube} target="_blank" rel="noopener noreferrer"><YouTube /> All games on YouTube <Arrow /></a>
          </div>
          {trailer && (trailer.src || trailer.youtubeId) ? (
            <div className="feature-trailer"><VideoPlayer title={trailer.title} src={trailer.src} youtubeId={trailer.youtubeId} poster={trailer.poster} fallbackHref={site.settings.youtube} /></div>
          ) : null}
          <WatchGrid videos={latest} youtube={site.settings.youtube} />
          {!next && (
            <p className="muted small">Next event: announcement coming soon. Follow <a className="link" href={site.settings.instagram} target="_blank" rel="noopener noreferrer">{site.settings.instagramHandle}</a> to hear first.</p>
          )}
        </div>
      </section>
    </>
  );
}
