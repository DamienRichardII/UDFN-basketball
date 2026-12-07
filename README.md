# UDFN Basketball — official website (frontend)

Next.js 15 (App Router) + TypeScript + plain CSS, British English.

This is the **frontend-only** version: all content (events, players, results, partners,
trailers, YouTube games) is read from `data/seed.json`. There is no admin, database or contact
sending yet; those come with the backend later. A password gate protects the private preview
(see below).

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

Production: `npm run build` then `npm start` (listens on `$PORT`, default 3000).
Checks: `npm run typecheck` and `npm test` (leaderboard ranking rules).

## Content rules

- Edit content in `data/seed.json`, then rebuild.
- Events with `"status": "draft"` appear only on the private preview (`SITE_MODE=preview`),
  labelled "Draft". With `SITE_MODE=live` they are never shown (pages, sitemap, share metadata).
  Hunting Grounds was published on 7 Dec 2026 after Dolapo approved the launch. Nothing publishes itself
  when a date passes; past events are hidden.
- Leaderboard: players with `"eligible": true` (green cell in the spreadsheet), Dolapo
  excluded; shows wins, losses and win %; sorted by wins, then games played; equal on both =
  joint position.
  `scripts/import_spreadsheet.py` re-imports the spreadsheet.
- Contact form opens the visitor's email app addressed to info@udfnbasketball.com;
  the site never claims a message was sent.
- Tickets: the official Ticket Tailor widget is embedded once on `/tickets`, with a fallback link.

- YouTube games: each property in `data/seed.json` has a `videos` list (`title`, `youtubeId`).
  They play inside the site (youtube-nocookie) only when the visitor presses play.
- Property colours: `accent` = `yellow` | `red` | `teal` | `gold`.

## Supabase (optional)

Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` to read content from Supabase; otherwise, or if Supabase
is unreachable, the site reads `data/seed.json`. Create the tables with `supabase/schema.sql`, then load `supabase/seed.sql`.
Row Level Security lets the public key read published content only and insert contact enquiries. `SUPABASE_SECRET_KEY`
(server-only) lets the private preview show Draft events. Regenerate the seed after editing the JSON:
`python3 supabase/gen_seed.py data/seed.json > supabase/seed.sql`.

## Private preview gate

With `SITE_MODE=preview` and `PREVIEW_PASSWORD` set, every request needs HTTP Basic auth
(`PREVIEW_USER`, default `udfn`). Switching to `SITE_MODE=live` removes the gate.

## Domain

`udfnbasketball.com` and `www.udfnbasketball.com` must both reach the site. Add both as custom
domains on the host, then create at the registrar the DNS records the host gives you (see
the PR description for the exact steps).

## Search engines

`SITE_MODE` defaults to `preview`: `X-Robots-Tag: noindex` on every response and
`robots.txt` disallows all. Live since 7 Dec 2026 (Dolapo approved): Vercel production runs `SITE_MODE=live`.
