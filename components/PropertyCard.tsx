import Link from "next/link";
import Image from "next/image";
import type { Property } from "@/lib/types";
import { Arrow } from "./Icons";

export default function PropertyCard({ p, size = "sm", priority = false }: { p: Property; size?: "sm" | "lg"; priority?: boolean }) {
  const name = p.shortName || p.name;
  return (
    <Link href={`/events/${p.slug}`} className={`prop-card prop-card--${size} accent-${p.accent || "yellow"}`}>
      <span className="prop-card__media">
        <Image src={p.image} alt="" fill sizes={size === "lg" ? "(max-width: 760px) 100vw, 50vw" : "(max-width: 760px) 50vw, 25vw"}
          style={{ objectPosition: p.imagePosition || "50% 50%" }} priority={priority} />
      </span>
      <span className="prop-card__body">
        <span className="prop-card__title">{name}{p.slug === "sfas" && <span className="star" aria-hidden="true">★</span>}</span>
        <span className="prop-card__tag">{p.tagline}</span>
        <span className="prop-card__cta">Learn more <Arrow /></span>
      </span>
    </Link>
  );
}
