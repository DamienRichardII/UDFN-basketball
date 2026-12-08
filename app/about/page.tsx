import type { Metadata } from "next";
import PageBackdrop from "@/components/PageBackdrop";
import Image from "next/image";
import Link from "next/link";
import { getSite } from "@/lib/content";
import { Arrow } from "@/components/Icons";
import RoadToTheTop from "@/components/RoadToTheTop";
import { DEFAULT_RULEBOOK_PDF, DEFAULT_RULEBOOK_TEXT, parseRulebook } from "@/lib/rulebook";

export const metadata: Metadata = { title: "About", description: "The UK's 1v1 basketball league, founded in London on 29 September 2024." };

export default async function About() {
  const site = await getSite();
  const parsed = parseRulebook(site.settings.rulebookText || "");
  const rules = parsed.length ? parsed : parseRulebook(DEFAULT_RULEBOOK_TEXT);
  const pdf = site.settings.rulebookPdf || DEFAULT_RULEBOOK_PDF;
  return (
    <>
      <PageBackdrop src="/images/photos/sfas-vol1-bench.jpg" position="55% 40%" />
      <section className="section page-top">
        <div className="wrap split split--wide">
          <div>
            <h1 className="display">About UDFN</h1>
            <p className="lead">UDFN is built around a 1v1 competitive pathway designed to take players from unknown talent to the international stage.</p>
            <p>We are the home of 1v1 in the UK, also featuring top European and US talent. The 1v1 league has been active since <strong>29 September 2024</strong>, with London as our base.</p>
            <p className="ambition"><span className="eyebrow">Our ambition</span>Build the biggest competitive 1v1 league in Europe.</p>
          </div>
          <div className="about-visual">
            <Image src="/images/photos/sfas-vol1-red-vs-black-wide.jpg" alt="A UDFN 1v1 game: a player in red drives past his defender in front of a packed sideline." width={2000} height={1500} sizes="(max-width: 760px) 100vw, 45vw" />
            <Image src="/images/photos/undisputed-03-winner.jpg" alt="An Undisputed winner receives the cheque on court." width={2048} height={1363} sizes="(max-width: 760px) 50vw, 22vw" />
          </div>
        </div>
      </section>

      <RoadToTheTop properties={[...site.properties].sort((a, b) => a.order - b.order)} />

      <section className="section" aria-labelledby="rules">
        <div className="wrap">
          <h2 id="rules" className="eyebrow-title">Official 1v1 rules — key points</h2>
          <div className="rules">
            {rules.map(([h, items]) => (
              <details key={h}><summary>{h}</summary><ul>{items.map((i) => <li key={i}>{i}</li>)}</ul></details>
            ))}
          </div>
          <a className="btn btn-outline" href={pdf} target="_blank" rel="noopener">Read the full rulebook (PDF) <Arrow /></a>
        </div>
      </section>

      <section className="section" aria-labelledby="partners">
        <div className="wrap">
          <h2 id="partners" className="eyebrow-title">Partners</h2>
          <ul className="partners">
            {site.partners.map((p) => (
              <li key={p.name}>
                <Image src={p.logo} alt={p.name} width={160} height={80} sizes="160px" unoptimized={p.logo.startsWith("/uploads/")} />
              </li>
            ))}
          </ul>
          <p className="muted">Want to partner with UDFN? <Link href="/contact" className="link">Get in touch <Arrow /></Link></p>
        </div>
      </section>
    </>
  );
}
