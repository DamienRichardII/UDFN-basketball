import type { Metadata } from "next";
import PageBackdrop from "@/components/PageBackdrop";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getSite, formatDate } from "@/lib/content";
import { Arrow } from "@/components/Icons";

type Params = { params: Promise<{ property: string; event: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { event } = await params;
  const e = (await getSite()).events.find((x) => x.slug === event); // drafts never reach share metadata
  return e ? { title: e.title, description: e.summary, openGraph: { images: [e.image] } } : { robots: { index: false } };
}

export default async function EventPage({ params }: Params) {
  const { property, event } = await params;
  const site = await getSite();
  const e = site.events.find((x) => x.slug === event && x.property === property);
  if (!e) notFound();
  const p = site.properties.find((x) => x.slug === e.property)!;
  const showMatchups = e.matchups.length > 0 && e.matchupsComplete;

  return (
    <>
    <PageBackdrop src={e.image} blur />
    <section className="section page-top">
      <div className="wrap">
        <Link href={`/events/${p.slug}`} className="back"><span aria-hidden="true">←</span> Back to {p.shortName || p.name}</Link>
        {e.status === "draft" && <p className="draft-banner">Draft: visible on the private preview only. It will not appear on the live site until it is published.</p>}
        <div className="event-layout">
          <div className="event-poster"><Image src={e.image} alt={`${e.title} poster`} width={1400} height={1732} sizes="(max-width: 760px) 100vw, 40vw" priority /></div>
          <div className="event-info">
            {e.kicker && <p className="eyebrow">{e.kicker}</p>}
            <h1 className="display display--md">{e.title}</h1>
            <dl className="facts">
              <div><dt>Date</dt><dd>{formatDate(e.date)}</dd></div>
              <div><dt>Time</dt><dd>{e.time}</dd></div>
              <div><dt>Venue</dt><dd>{e.venue}</dd></div>
              <div><dt>Entry</dt><dd>{e.priceLabel}</dd></div>
            </dl>
            <p>{e.summary}</p>
            <Link href={`/tickets?event=${e.slug}`} className="btn btn-primary btn-lg">{e.ctaLabel} <Arrow /></Link>
            {showMatchups && (
              <div className="matchups">
                <h2 className="eyebrow-title">Matchups {!e.matchupsComplete && <span className="pill pill--draft">Incomplete</span>}</h2>
                <ul>{e.matchups.map((m) => <li key={m.a + m.b}><span>{m.a}</span><em>vs</em><span>{m.b}</span></li>)}</ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
    </>
  );
}
