import seed from "@/data/seed.json";
import type { SiteData, UdfnEvent } from "./types";

// Frontend-only for now: content is read from data/seed.json at build/request time.
// The admin, persistence and publishing workflow will be added with the backend later.
export const isPreviewMode = () => (process.env.SITE_MODE || "preview") !== "live";

export function readData(): SiteData {
  return seed as unknown as SiteData;
}

/**
 * Site view of the data. Past events are never shown.
 * Draft events are only visible on the private preview (SITE_MODE=preview, behind the password),
 * always labelled "Draft". On the live site (SITE_MODE=live) only published events appear.
 */
export function getSite(): SiteData {
  const data = readData();
  const today = new Date().toISOString().slice(0, 10);
  const showDrafts = isPreviewMode();
  return { ...data, events: data.events.filter((e) => (e.status === "published" || showDrafts) && e.date >= today) };
}

export function upcoming(events: UdfnEvent[]): UdfnEvent[] {
  return [...events].sort((a, b) => a.date.localeCompare(b.date));
}

export function formatShortDate(iso: string): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "Europe/London" });
}

export function formatDate(iso: string): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Europe/London" });
}
