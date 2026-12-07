"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import type { Settings } from "@/lib/types";
import { Instagram, YouTube } from "./Icons";

export default function Footer({ settings }: { settings: Settings }) {
  const path = usePathname() || "/";
    return (
    <footer className="site-footer">
      <div className="wrap footer-inner">
        <div>
          <Image src="/images/brand/udfn-logo-white-rings.png" alt="UDFN Basketball" width={150} height={40} />
          <p className="signature">{settings.signature}</p>
        </div>
        <nav aria-label="Footer" className="footer-nav">
          <Link href="/events">Events</Link>
          <Link href="/leaderboard">Leaderboard</Link>
          <Link href="/about">About</Link>
          <Link href="/tickets">Tickets</Link>
          <Link href="/contact">Contact</Link>
        </nav>
        <div className="footer-social">
          <span className="eyebrow">Follow UDFN</span>
          <a href={settings.instagram} target="_blank" rel="noopener noreferrer"><Instagram /> {settings.instagramHandle}</a>
          <a href={settings.youtube} target="_blank" rel="noopener noreferrer"><YouTube /> {settings.youtubeHandle}</a>
          <a href={`mailto:${settings.email}`}>{settings.email}</a>
        </div>
      </div>
      <div className="wrap footer-legal">© {new Date().getFullYear()} UDFN Basketball · London</div>
    </footer>
  );
}
