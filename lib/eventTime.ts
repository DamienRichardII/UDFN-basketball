import type { UdfnEvent } from "./types";

/** London's UTC offset on a given day ("+00:00" in winter, "+01:00" in summer). */
function londonOffset(date: string): string {
  const name = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", timeZoneName: "shortOffset" })
    .formatToParts(new Date(`${date}T12:00:00Z`)).find((p) => p.type === "timeZoneName")?.value || "GMT";
  if (name === "GMT") return "+00:00";
  const n = Number(name.replace("GMT", ""));
  return `${n < 0 ? "-" : "+"}${String(Math.abs(n)).padStart(2, "0")}:00`;
}

/**
 * Reads a clock time typed in the admin: "2:00 PM", "2pm", "2.30 pm", "14:00", "14h", "Doors 6PM".
 * Returns [hours, minutes] or null when there is no time (e.g. "TBC").
 */
export function parseClock(text: string): [number, number] | null {
  const ampm = text.match(/(\d{1,2})(?:[:.](\d{2}))?\s*([ap])\.?\s*m\b/i);
  if (ampm) {
    let h = Number(ampm[1]) % 12; if (ampm[3].toLowerCase() === "p") h += 12;
    return h < 24 ? [h, Number(ampm[2] || 0)] : null;
  }
  const h24 = text.match(/\b([01]?\d|2[0-3])(?:[:.h]([0-5]\d))?\s*h?\b/i);
  return h24 && (h24[2] || /h/i.test(h24[0])) ? [Number(h24[1]), Number(h24[2] || 0)] : null;
}

const iso = (date: string, [h, m]: [number, number]) => `${date}T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00${londonOffset(date)}`;

/** Event start in London time. No time given → the start of that day. */
export function startIso(e: UdfnEvent): string {
  return iso(e.date, parseClock(e.time.split(/[–—-]/)[0] || "") ?? [0, 0]);
}

/** Event end in London time: the second time in "2:00 PM – 5:00 PM", else 4 hours after the start (end of day when no time). */
export function endIso(e: UdfnEvent): string {
  const parts = e.time.split(/[–—]|\s-\s|\bto\b/i);
  const end = parts.length > 1 ? parseClock(parts[parts.length - 1]) : null;
  if (end) {
    const s = new Date(startIso(e)).getTime(), t = new Date(iso(e.date, end)).getTime();
    if (t > s) return iso(e.date, end);
  }
  if (!parseClock(parts[0] || "")) return iso(e.date, [23, 59]);
  return new Date(new Date(startIso(e)).getTime() + 4 * 3_600_000).toISOString();
}

/** Events that have not finished yet, soonest first: the first one is "the next event" everywhere on the site. */
export function upcoming(events: UdfnEvent[], now = Date.now()): UdfnEvent[] {
  return events.filter((e) => new Date(endIso(e)).getTime() > now)
    .sort((a, b) => new Date(startIso(a)).getTime() - new Date(startIso(b)).getTime());
}
