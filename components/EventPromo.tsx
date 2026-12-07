import Link from "next/link";
import Image from "next/image";
import type { UdfnEvent } from "@/lib/types";
import { formatDate } from "@/lib/content";
import Countdown from "./Countdown";
import { Arrow } from "./Icons";

/** "2:00 PM – 5:00 PM" on 2026-12-20 → ISO start time in London (GMT in winter, BST in summer). */
function startIso(e: UdfnEvent): string {
  const m = e.time.match(/(\d{1,2})(?::(\d{2}))?\s*(AM|PM)/i);
  let h = m ? Number(m[1]) % 12 : 12; if (m && m[3].toUpperCase() === "PM") h += 12;
  const mm = m?.[2] || "00";
  // London's UTC offset on that day (GMT or BST), resolved by the platform's time zone data.
  const name = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", timeZoneName: "shortOffset" })
    .formatToParts(new Date(`${e.date}T12:00:00Z`)).find((p) => p.type === "timeZoneName")?.value || "GMT";
  const offset = name === "GMT" ? "+00:00" : `+${String(Number(name.replace("GMT", ""))).padStart(2, "0")}:00`;
  return `${e.date}T${String(h).padStart(2, "0")}:${mm}:00${offset}`;
}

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
          <Countdown iso={startIso(e)} />
          <div className="promo__cta">
            <Link href={`/tickets?event=${e.slug}`} className="btn btn-primary btn-lg">{e.ctaLabel} <Arrow /></Link>
            <Link href={`/events/${e.property}/${e.slug}`} className="btn btn-ghost">Event details</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
