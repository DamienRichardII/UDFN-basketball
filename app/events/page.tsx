import type { Metadata } from "next";
import { getSite } from "@/lib/content";
import PropertyCard from "@/components/PropertyCard";

export const metadata: Metadata = { title: "Events", description: "Four UDFN properties: The League, City Tours, Undisputed and Search For A Star." };

export default async function Events() {
  const site = await getSite();
  const props = [...site.properties].sort((a, b) => a.order - b.order);
  return (
    <section className="section page-top">
      <div className="wrap">
        <header className="page-head">
          <h1 className="display">Events</h1>
          <p className="lead">Four properties. One platform. A road to the top.</p>
        </header>
        <div className="events-grid">
          {props.map((p, i) => <PropertyCard key={p.slug} p={p} size="lg" priority={i < 2} />)}
        </div>
      </div>
    </section>
  );
}
