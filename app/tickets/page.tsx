import type { Metadata } from "next";
import PageBackdrop from "@/components/PageBackdrop";
import Link from "next/link";
import { getSite, upcoming, formatDate } from "@/lib/content";
import TicketTailorWidget from "@/components/TicketTailorWidget";

export const metadata: Metadata = { title: "Tickets", description: "Book tickets for UDFN Basketball events." };

export default async function Tickets({ searchParams }: { searchParams: Promise<{ event?: string }> }) {
  const site = await getSite();
  const want = (await searchParams).event;
  const events = upcoming(site.events);
  const e = events.find((x) => x.slug === want) || events[0];
  const fallback = e?.bookingUrl || site.settings.ticketTailorFallbackUrl;
  return (
    <>
    <PageBackdrop src="/images/photos/undisputed-03-drive-2.jpg" position="50% 40%" />
    <section className="section page-top tickets">
      <div className="wrap">
        <h1 className="display display--md">Tickets</h1>
        {e ? (
          <div className="ticket-context">
            <p className="ticket-context__title"><strong>{e.title}</strong> · {formatDate(e.date)} · {e.time} · {e.venue}</p>
            {e.entry === "free" && <p><span className="pill">{e.priceLabel}</span> Reserve your free ticket below.</p>}
          </div>
        ) : (
          <p className="muted">No event is on sale right now. Upcoming dates appear here as soon as they are announced.</p>
        )}
        <TicketTailorWidget url={site.settings.ticketTailorWidgetUrl} />
        <p className="small muted">Widget not loading? <a href={fallback} target="_blank" rel="noopener noreferrer" className="link">Book directly on Ticket Tailor</a>. Questions: <Link href="/contact" className="link">contact us</Link>.</p>
      </div>
    </section>
    </>
  );
}
