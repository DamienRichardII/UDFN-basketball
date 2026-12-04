import type { MetadataRoute } from "next";
import { getSite } from "@/lib/content";

export const dynamic = "force-dynamic";

// Only published events and public pages. Drafts never appear here.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.SITE_URL || "https://udfnbasketball.com";
  const site = await getSite();
  const pages = ["", "/events", "/leaderboard", "/about", "/tickets", "/contact"];
  return [
    ...pages.map((p) => ({ url: `${base}${p}` })),
    ...site.properties.map((p) => ({ url: `${base}/events/${p.slug}` })),
    ...site.events.map((e) => ({ url: `${base}/events/${e.property}/${e.slug}` })),
    ...site.players.filter((p) => p.eligible && !p.excluded).map((p) => ({ url: `${base}/players/${p.slug}` })),
  ];
}
