"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Settings } from "@/lib/types";
import { Instagram, YouTube } from "./Icons";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/events", label: "Events" },
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

function activeIndex(path: string) {
  if (path.startsWith("/players")) return 2;
  const i = NAV.findIndex((n) => (n.href === "/" ? path === "/" : path.startsWith(n.href)));
  return i;
}

export default function Header({ settings }: { settings: Settings }) {
  const path = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const navRef = useRef<HTMLUListElement>(null);
  const [bar, setBar] = useState<{ x: number; w: number } | null>(null);
  const idx = activeIndex(path);

  useEffect(() => setOpen(false), [path]);
  useLayoutEffect(() => {
    const measure = () => {
      const el = navRef.current?.children[idx] as HTMLElement | undefined;
      setBar(el ? { x: el.offsetLeft, w: el.offsetWidth } : null);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [idx]);

  
  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <Link href="/" className="brand" aria-label="UDFN Basketball — home">
          <Image src="/images/brand/udfn-logo-white-rings.png" alt="UDFN Basketball" width={120} height={32} priority />
        </Link>
        <nav aria-label="Main" className={open ? "main-nav is-open" : "main-nav"} id="main-nav">
          <ul ref={navRef}>
            {NAV.map((n, i) => (
              <li key={n.href}>
                <Link href={n.href} aria-current={i === idx ? "page" : undefined}>{n.label}</Link>
              </li>
            ))}
          </ul>
          {bar && <span className="nav-bar" aria-hidden="true" style={{ transform: `translateX(${bar.x}px)`, width: bar.w }} />}
        </nav>
        <div className="header-actions">
          <Link href="/tickets" className="btn btn-primary btn-sm">Book tickets</Link>
          <a href={settings.instagram} className="icon-link" aria-label={`Instagram ${settings.instagramHandle}`} target="_blank" rel="noopener noreferrer"><Instagram /></a>
          <a href={settings.youtube} className="icon-link" aria-label={`YouTube ${settings.youtubeHandle}`} target="_blank" rel="noopener noreferrer"><YouTube /></a>
          <button className="menu-toggle" aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen((o) => !o)}>
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
            <span aria-hidden="true" className="burger" />
          </button>
        </div>
      </div>
    </header>
  );
}
