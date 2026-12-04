import seed from "@/data/seed.json";
import type { SiteData, UdfnEvent } from "./types";

// Frontend-only for now: content is read from data/seed.json at build/request time.
// The admin, persistence and publishing workflow will be added with the backend later.
export const isPreviewMode = () => (process.env.SITE_MODE || "preview") !== "live";

export function readData(): SiteData {
  return seed as unknown as SiteData;
}

/** Public view of the data: draft and past events are never shown. */
export function getSite(): SiteData {
  const data = readData();
  const today = new Date().toISOString().slice(0, 10);
  return { ...data, events: data.events.filter((e) => e.status === "published" && e.date >= today) };
}

export function upcoming(events: UdfnEvent[]): UdfnEvent[] {
  return [...events].sort((a, b) => a.date.localeCompare(b.date));
}

export function formatDate(iso: string): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Europe/London" });
}
