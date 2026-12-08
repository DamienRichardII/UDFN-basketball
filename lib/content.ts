import seed from "@/data/seed.json";
import type { SiteData, UdfnEvent } from "./types";
import { supabaseEnabled, readFromSupabase } from "./supabase";

// Content comes from Supabase when its env vars are set, otherwise (or on any error) from data/seed.json.
export const isPreviewMode = () => (process.env.SITE_MODE || "preview") !== "live";

const local = () => seed as unknown as SiteData;

export async function readData(): Promise<SiteData> {
  if (!supabaseEnabled()) return local();
  try {
    return await readFromSupabase(local(), isPreviewMode());
  } catch (err) {
    console.error("Supabase unavailable, using data/seed.json:", err);
    return local();
  }
}

/**
 * Site view of the data. Past events are never shown.
 * Draft events are only visible on the private preview (SITE_MODE=preview, behind the password),
 * always labelled "Draft". On the live site (SITE_MODE=live) only published events appear.
 */
export async function getSite(): Promise<SiteData> {
  const data = await readData();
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

/** "2:00 PM – 5:00 PM" on 2026-12-20 → ISO start time in London (GMT in winter, BST in summer). */
export function startIso(e: UdfnEvent): string {
  const m = e.time.match(/(\d{1,2})(?::(\d{2}))?\s*(AM|PM)/i);
  let h = m ? Number(m[1]) % 12 : 12; if (m && m[3].toUpperCase() === "PM") h += 12;
  const mm = m?.[2] || "00";
  // London's UTC offset on that day (GMT or BST), resolved by the platform's time zone data.
  const name = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", timeZoneName: "shortOffset" })
    .formatToParts(new Date(`${e.date}T12:00:00Z`)).find((p) => p.type === "timeZoneName")?.value || "GMT";
  const offset = name === "GMT" ? "+00:00" : `+${String(Number(name.replace("GMT", ""))).padStart(2, "0")}:00`;
  return `${e.date}T${String(h).padStart(2, "0")}:${mm}:00${offset}`;
}
