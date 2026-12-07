import type { Metadata } from "next";
import PageBackdrop from "@/components/PageBackdrop";
import { getSite } from "@/lib/content";
import PropertyCard from "@/components/PropertyCard";
import WatchGrid from "@/components/WatchGrid";
import { Arrow } from "@/components/Icons";
import Link from "next/link";

export const metadata: Metadata = { title: "Events", description: "Four UDFN properties: The League, Undisputed, City Tours and Search For A Star. Watch the games on YouTube." };

export default async function Events() {
  const site = await getSite();
  const props = [...site.properties].sort((a, b) => a.order - b.order);
  return (
    <>
      <PageBackdrop src="/images/photos/sfas-vol1-street-starz.jpg" position="50% 30%" />
      <section className="section page-top">
        <div className="wrap">
          <header className="page-head">
            <h1 className="display">Events</h1>
            <p className="lead">Four properties. One platform. A road to the top.</p>
          </header>
          <div className="events-grid">
            {props.map((p, i) => <PropertyCard key={p.slug} p={{ ...p, image: p.eventsImage || p.image, imagePosition: p.eventsImagePosition || p.imagePosition }} size="lg" priority={i < 2} />)}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="watch-title">
        <div className="wrap">
          <h2 id="watch-title" className="display display--md">Watch the games</h2>
          <p className="lead">Full 1v1 games from every UDFN property. Press play to watch here.</p>
          {props.filter((p) => p.videos?.length).map((p) => (
            <div key={p.slug} className={`watch-block accent-${p.accent || "yellow"}`}>
              <div className="section-head">
                <h3 className="watch-block__title">{p.shortName || p.name}<span>{p.tagline}</span></h3>
                <Link href={`/events/${p.slug}#watch`} className="link">More {p.shortName || p.name} <Arrow /></Link>
              </div>
              <WatchGrid videos={p.videos!.slice(0, 3)} youtube={site.settings.youtube} />
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
