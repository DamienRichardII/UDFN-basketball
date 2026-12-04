import Link from "next/link";
import Image from "next/image";
import { getSite, upcoming, formatDate } from "@/lib/content";
import PropertyCard from "@/components/PropertyCard";
import VideoPlayer from "@/components/VideoPlayer";
import { Arrow } from "@/components/Icons";

export default async function Home() {
  const site = await getSite();
  const props = [...site.properties].sort((a, b) => a.order - b.order);
  const next = upcoming(site.events)[0];
  const trailer = site.trailers.find((t) => t.id === site.settings.featuredTrailerId);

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
          <p className="hero__signature">{site.settings.signature}</p>
          <Link href="/events" className="btn btn-outline">Explore events <Arrow /></Link>
        </div>
      </section>

      <section className="section section--tight" aria-labelledby="props-title">
        <div className="wrap">
          <h2 id="props-title" className="eyebrow-title">Our properties</h2>
          <div className="prop-grid">
            {props.map((p) => <PropertyCard key={p.slug} p={p} />)}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="next-title">
        <div className="wrap split">
          <div className="next-event">
            <h2 id="next-title" className="eyebrow-title">Next event</h2>
            {next ? (
              <Link href={`/events/${next.property}/${next.slug}`} className="next-card">
                <span className="next-card__media"><Image src={next.image} alt="" fill sizes="(max-width: 760px) 40vw, 200px" /></span>
                <span className="next-card__body">
                  {next.kicker && <span className="eyebrow">{next.kicker}</span>}
                  <span className="next-card__title">{next.title}</span>
                  <span className="meta">{formatDate(next.date)} · {next.venue}</span>
                  {next.entry === "free" && <span className="pill">{next.priceLabel}</span>}
                </span>
              </Link>
            ) : (
              <div className="next-card next-card--empty">
                <span className="next-card__title">Announcement coming soon</span>
                <span className="meta">The next UDFN event is being finalised. Follow us on Instagram to hear first.</span>
                <a href={site.settings.instagram} target="_blank" rel="noopener noreferrer" className="link">{site.settings.instagramHandle} <Arrow /></a>
              </div>
            )}
          </div>
          {trailer && (
            <div className="feature-trailer">
              <h2 className="eyebrow-title">Featured trailer</h2>
              <VideoPlayer title={trailer.title} src={trailer.src} youtubeId={trailer.youtubeId} poster={trailer.poster} fallbackHref={site.settings.youtube} />
            </div>
          )}
        </div>
      </section>
    </>
  );
}
