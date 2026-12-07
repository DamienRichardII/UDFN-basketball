import Link from "next/link";
import Image from "next/image";
import type { Property } from "@/lib/types";
import { Arrow } from "./Icons";

const LEVELS = [
  { n: "01", stage: "Discover & Develop", line: "Where it starts. New players get discovered and earn their name.", slugs: ["the-league"] },
  { n: "02", stage: "Elite Competition", line: "Prove it against London's best and represent your city.", slugs: ["undisputed", "city-tours"] },
  { n: "03", stage: "The Pinnacle", line: "UK vs the World. Compete against the best 1v1 talent on the planet.", slugs: ["sfas"] },
];

/**
 * Pathway visualiser: The League → Undisputed / City Tours → SFAS.
 * Built in HTML/CSS (not an image) so it stays sharp, readable and accessible on every screen.
 * The list is in climbing order for screen readers; CSS shows it bottom-to-top like a road.
 */
export default function RoadToTheTop({ properties, compact = false }: { properties: Property[]; compact?: boolean }) {
  const bySlug = Object.fromEntries(properties.map((p) => [p.slug, p]));
  return (
    <section className={`road${compact ? " road--compact" : ""}`} aria-labelledby="road-title">
      <div className="wrap">
        <header className="road__head">
          <h2 id="road-title" className="road__logo">
            <Image src="/images/brand/road-to-the-top-white.png" alt="Every player has a Road to the Top" width={1200} height={977} sizes="(max-width: 760px) 60vw, 300px" />
          </h2>
          <p className="road__intro">UDFN is built around a 1v1 competitive pathway designed to take players from unknown talent to the international stage.</p>
        </header>
        <ol className="road__levels">
          {LEVELS.map((lv, i) => (
            <li key={lv.n} className={`road__level road__level--${i + 1}`}>
              {i > 0 && (
                <svg className="road__link" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
                  {i === 1
                    ? <><path d="M50 40 C50 20, 27 20, 27 0" /><path d="M50 40 C50 20, 73 20, 73 0" /></>
                    : <><path d="M27 40 C27 20, 50 20, 50 0" /><path d="M73 40 C73 20, 50 20, 50 0" /></>}
                </svg>
              )}
              <div className="road__label">
                <span className="road__n">Level {lv.n}</span>
                <h3 className="road__stage">{lv.stage}</h3>
                <p className="road__line">{lv.line}</p>
              </div>
              <div className={`road__nodes road__nodes--${lv.slugs.length}`}>
                {lv.slugs.map((s) => bySlug[s]).filter(Boolean).map((p) => (
                  <Link key={p.slug} href={`/events/${p.slug}`} className={`road__node accent-${p.accent || "yellow"}`}>
                    <span className="road__node-media" aria-hidden="true">
                      <Image src={p.image} alt="" fill sizes="(max-width: 760px) 45vw, 260px" style={{ objectPosition: p.imagePosition || "50% 50%" }} />
                    </span>
                    <span className="road__node-body">
                      <span className="road__node-name">{p.shortName || p.name}{p.slug === "sfas" && <span className="star" aria-hidden="true">★</span>}</span>
                      <span className="road__node-tag">{p.tagline}</span>
                    </span>
                    <Arrow />
                  </Link>
                ))}
              </div>
            </li>
          ))}
        </ol>
        <p className="road__foot">Earn your name. Climb the rankings. Reach SFAS.</p>
      </div>
    </section>
  );
}
