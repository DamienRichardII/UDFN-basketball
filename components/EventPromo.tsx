import Link from "next/link";
import Image from "next/image";
import type { UdfnEvent } from "@/lib/types";
import { formatDate, startIso, endIso } from "@/lib/content";
import Countdown from "./Countdown";
import { Arrow } from "./Icons";

/** Homepage ticket push for the next event, built around the event's own campaign graphic. */
export default function EventPromo({ e }: { e: UdfnEvent }) {
  return (
    <section className="promo" aria-labelledby="promo-title">
      <div className="promo__bg" aria-hidden="true"><Image src={e.image} alt="" fill sizes="100vw" /></div>
      <div className="wrap promo__inner">
        <Link href={`/events/${e.property}/${e.slug}`} className="promo__poster">
          <Image src={e.image} alt={`${e.title} poster`} width={1400} height={1732} sizes="(max-width: 760px) 80vw, 420px" />
        </Link>
        <div className="promo__info">
          <p className="promo__kicker">
            <span className="pill pill--red">Next event</span>
            {e.status === "draft" && <span className="pill pill--draft">Draft · preview only</span>}
          </p>
          {e.kicker && <p className="eyebrow">{e.kicker}</p>}
          <h2 id="promo-title" className="promo__title">{e.title}</h2>
          <dl className="promo__facts">
            <div><dt>Date</dt><dd>{formatDate(e.date)}</dd></div>
            <div><dt>Time</dt><dd>{e.time}</dd></div>
            <div><dt>Venue</dt><dd>{e.venue}</dd></div>
            <div><dt>Entry</dt><dd>{e.priceLabel}</dd></div>
          </dl>
          <Countdown iso={startIso(e)} end={endIso(e)} />
          <div className="promo__cta">
            <Link href={`/tickets?event=${e.slug}`} className="btn btn-primary btn-lg">{e.ctaLabel} <Arrow /></Link>
            <Link href={`/events/${e.property}/${e.slug}`} className="btn btn-ghost">Event details</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
