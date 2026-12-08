import type { SiteData } from "./types";

/**
 * Optional Supabase source. When NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY are set,
 * content is read from Supabase (REST, no extra dependency). Any missing table or error falls back to data/seed.json.
 *
 * Drafts: the publishable key can only read published events (Row Level Security).
 * On the private preview (SITE_MODE=preview) events are read with SUPABASE_SECRET_KEY, a server-only variable,
 * so drafts can be shown there labelled "Draft". The secret key is never sent to the browser.
 */
const url = () => process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
const publishableKey = () => process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabaseEnabled = () => Boolean(url() && publishableKey());

type Row = Record<string, any>;

async function select(table: string, query: string, key: string): Promise<Row[]> {
  const res = await fetch(`${url()}/rest/v1/${table}?${query}`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
    next: { revalidate: 60 },
  });
  if (!res.ok) throw new Error(`Supabase ${table}: ${res.status}`);
  return res.json();
}

const orUndef = <T>(v: T | null | undefined) => (v === null || v === "" ? undefined : v ?? undefined);

export async function readFromSupabase(fallback: SiteData, withDrafts: boolean): Promise<SiteData> {
  const pub = publishableKey()!;
  const eventsKey = withDrafts && process.env.SUPABASE_SECRET_KEY ? process.env.SUPABASE_SECRET_KEY : pub;
  const [settings, properties, events, players, matches, trailers, partners] = await Promise.all([
    select("site_settings", "select=*&id=eq.1", pub),
    select("properties", "select=*&order=sort_order", pub),
    select("events", "select=*&order=date", eventsKey),
    select("players", "select=*&order=name", pub),
    select("matches", "select=*&order=sort_order", pub),
    select("trailers", "select=*", pub),
    select("partners", "select=*&order=sort_order", pub),
  ]);
  const s = settings[0];
  return {
    ...fallback,
    settings: s ? {
      siteName: s.site_name, slogan: s.slogan, signature: s.signature, email: s.email,
      instagram: s.instagram, instagramHandle: s.instagram_handle, youtube: s.youtube, youtubeHandle: s.youtube_handle,
      ticketTailorWidgetUrl: s.ticket_tailor_widget_url, ticketTailorFallbackUrl: s.ticket_tailor_fallback_url,
      featuredTrailerId: s.featured_trailer_id ?? "",
      rulebookPdf: orUndef(s.rulebook_pdf), rulebookText: orUndef(s.rulebook_text),
    } : fallback.settings,
    properties: properties.map((p) => ({
      slug: p.slug, name: p.name, shortName: orUndef(p.short_name), tagline: p.tagline, short: p.short, intro: p.intro,
      image: p.image, imagePosition: orUndef(p.image_position), eventType: p.event_type, order: p.sort_order, stage: p.stage,
      trailerId: orUndef(p.trailer_id), accent: orUndef(p.accent), videos: p.videos ?? [],
      eventsImage: orUndef(p.events_image), eventsImagePosition: orUndef(p.events_image_position),
    })),
    events: events.map((e) => ({
      id: e.id, slug: e.slug, property: e.property, title: e.title, kicker: orUndef(e.kicker), date: e.date, time: e.time ?? "",
      venue: e.venue ?? "", entry: e.entry, priceLabel: e.price_label ?? "", ctaLabel: e.cta_label ?? "", bookingUrl: e.booking_url ?? "",
      summary: e.summary ?? "", image: e.image ?? "", schedule: orUndef(e.schedule), matchups: e.matchups ?? [],
      matchupsComplete: e.matchups_complete, status: e.status, publishedAt: e.published_at,
    })),
    players: players.map((p) => {
      // A row saved before the official portraits existed keeps an empty portrait: use the one shipped with the site.
      const shipped = fallback.players.find((f) => f.slug === p.slug);
      const useShipped = !p.portrait && !!shipped?.portrait;
      return {
        slug: p.slug, name: p.name, eligible: p.eligible, excluded: p.excluded, sheetColour: p.sheet_colour,
        portrait: useShipped ? shipped!.portrait : p.portrait ?? "", portraitCandidate: p.portrait_candidate ?? "", portraitFile: p.portrait_file ?? "",
        portraitStatus: useShipped ? shipped!.portraitStatus : p.portrait_status, videos: p.videos ?? [],
      };
    }),
    matches: matches.map((m) => ({ id: m.id, order: m.sort_order, winner: m.winner, loser: m.loser, score: m.score, eventType: m.event_type })),
    trailers: [...trailers].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)).map((t) => ({
      id: t.id, title: t.title, property: t.property ?? "", src: t.src ?? "", youtubeId: t.youtube_id ?? "", poster: t.poster ?? "", note: t.note ?? "",
    })),
    partners: partners.map((p) => ({ name: p.name, logo: p.logo, url: orUndef(p.url) })),
    latestGames: Array.isArray(s?.latest_games) ? s.latest_games : fallback.latestGames,
    interviews: Array.isArray(s?.interviews) ? s.interviews : fallback.interviews,
  };
}
