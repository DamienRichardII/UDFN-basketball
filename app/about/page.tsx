import type { Metadata } from "next";
import PageBackdrop from "@/components/PageBackdrop";
import Image from "next/image";
import Link from "next/link";
import { getSite } from "@/lib/content";
import { Arrow } from "@/components/Icons";
import RoadToTheTop from "@/components/RoadToTheTop";

export const metadata: Metadata = { title: "About", description: "The UK's 1v1 basketball league, founded in London on 29 September 2024." };

const RULES: [string, string[]][] = [
  ["Scoring", ["Inside the arc: 2 points. Outside the arc: 3 points. Free throws: 1 point.", "First to 30 wins — no game clock. Games may end on a free throw.", "Halftime when a player reaches 15 points (2-minute break)."]],
  ["Check-ups & possession", ["Every possession starts with a referee-controlled check-up, both feet behind the three-point line.", "7–10 seconds to shoot or dribble after receiving the ball.", "Coin flip decides the first possession. Rules follow FIBA standards adapted for 1v1."]],
  ["Dribbles", ["Maximum four dribbles per possession — a fifth is a turnover.", "Once dribbles are used, shoot within five seconds."]],
  ["Fouls", ["Shooting, and-one and back-to-back non-shooting fouls: 1 free throw.", "Intentional, unsportsmanlike or technical fouls: 1 free throw and the offence keeps the ball.", "Physicality refereed to FIBA 3x3 standards. Basketball trash talk is allowed."]],
  ["Timeouts", ["Two timeouts per half (60–90 seconds).", "Up to two medical timeouts of five minutes each."]],
];

export default async function About() {
  const site = await getSite();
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
            {RULES.map(([h, items]) => (
              <details key={h}><summary>{h}</summary><ul>{items.map((i) => <li key={i}>{i}</li>)}</ul></details>
            ))}
          </div>
          <a className="btn btn-outline" href="/media/udfn-rulebook.pdf" target="_blank" rel="noopener">Read the full rulebook (PDF) <Arrow /></a>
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
