export type Status = "draft" | "published";

export interface Settings {
  siteName: string; slogan: string; signature: string; email: string;
  instagram: string; instagramHandle: string; youtube: string; youtubeHandle: string;
  ticketTailorWidgetUrl: string; ticketTailorFallbackUrl: string; featuredTrailerId: string;
  /** Rulebook PDF link and the key points shown on the About page (edited in the admin). */
  rulebookPdf?: string; rulebookText?: string;
}
export interface Property {
  slug: string; name: string; shortName?: string; tagline: string; short: string; intro: string;
  image: string; imagePosition?: string; eventsImage?: string; eventsImagePosition?: string; eventType: string; order: number; stage: string; trailerId?: string;
  /** Colour theme for cards, pathway and property page: yellow | red | teal | gold. */
  accent?: string;
  /** YouTube games to watch from the site. */
  videos?: Video[];
}
export interface Matchup { a: string; b: string }
export interface UdfnEvent {
  id: string; slug: string; property: string; title: string; kicker?: string;
  date: string; time: string; venue: string; entry: "free" | "paid"; priceLabel: string; ctaLabel: string;
  bookingUrl: string; summary: string; image: string; schedule?: string;
  matchups: Matchup[]; matchupsComplete: boolean; status: Status; publishedAt: string | null;
}
export interface Video { title: string; src?: string; youtubeId?: string; poster?: string }
export interface Player {
  slug: string; name: string; eligible: boolean; excluded: boolean; sheetColour: string | null;
  portrait: string; portraitCandidate: string; portraitFile: string;
  portraitStatus: "confirmed" | "pending" | "missing" | "none"; videos: Video[];
}
export interface Match { id: string; order: number; winner: string; loser: string; score: string; eventType: string }
export interface Trailer { id: string; title: string; property: string; src: string; youtubeId: string; poster: string; note: string }
export interface Partner { name: string; logo: string; url?: string }
export interface SiteData {
  version: number; settings: Settings; properties: Property[]; events: UdfnEvent[];
  players: Player[]; matches: Match[]; trailers: Trailer[]; interviews: Video[]; partners: Partner[];
  /** Most recent UDFN games on YouTube, shown first under "Watch the games" on the home page. */
  latestGames?: Video[];
}
