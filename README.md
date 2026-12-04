# UDFN Basketball — official website (frontend)

Next.js 15 (App Router) + TypeScript + plain CSS, British English.

This is the **frontend-only** version: all content (events, players, results, partners,
trailers) is read from `data/seed.json`. There is no admin, database, contact sending or
password gate yet; those come with the backend later.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

Production: `npm run build` then `npm start` (listens on `$PORT`, default 3000).
Checks: `npm run typecheck` and `npm test` (leaderboard ranking rules).

## Content rules

- Edit content in `data/seed.json`, then rebuild.
- Events with `"status": "draft"` are never shown (pages, sitemap, share metadata).
  Hunting Grounds stays draft until Dolapo confirms all matchups. Nothing publishes itself
  when a date passes; past events are hidden.
- Leaderboard: players with `"eligible": true` (green cell in the spreadsheet), Dolapo
  excluded; sorted by wins, then games played; equal on both = joint position.
  `scripts/import_spreadsheet.py` re-imports the spreadsheet.
- Contact form opens the visitor's email app addressed to udfn.basketball@gmail.com;
  the site never claims a message was sent.
- Tickets: the official Ticket Tailor widget is embedded once on `/tickets`, with a fallback link.

## Search engines

`SITE_MODE` defaults to `preview`: `X-Robots-Tag: noindex` on every response and
`robots.txt` disallows all. Set `SITE_MODE=live` only after Dolapo signs off.
