"use client";
import { useEffect, useMemo, useState } from "react";
import type { Session, SupabaseClient } from "@supabase/supabase-js";
import { browserClient, ADMIN_EMAILS, slugify } from "@/lib/supabaseBrowser";
import { DEFAULT_RULEBOOK_TEXT } from "@/lib/rulebook";
import Collection, { friendly } from "./Collection";
import { FieldInput, type Field, type Row } from "./fields";

const PROPERTY_OPTIONS = [
  { value: "the-league", label: "The League" },
  { value: "undisputed", label: "Undisputed" },
  { value: "city-tours", label: "City Tours" },
  { value: "sfas", label: "SFAS" },
];
const EVENT_TYPES = ["The League", "Undisputed", "City Tours", "SFAS"].map((v) => ({ value: v, label: v }));
const TABS = [
  { id: "events", label: "Events" },
  { id: "videos", label: "Games & videos" },
  { id: "leaderboard", label: "Leaderboard" },
  { id: "partners", label: "Partners" },
  { id: "messages", label: "Messages" },
  { id: "site", label: "Site & texts" },
] as const;
type Tab = (typeof TABS)[number]["id"];

export default function AdminApp() {
  const sb = useMemo(() => browserClient(), []);
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [admin, setAdmin] = useState<boolean | null>(null);
  const [recovery, setRecovery] = useState(false);

  useEffect(() => {
    if (!sb) { setReady(true); return; }
    sb.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true); });
    const { data: sub } = sb.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === "PASSWORD_RECOVERY") setRecovery(true);
    });
    return () => sub.subscription.unsubscribe();
  }, [sb]);

  useEffect(() => {
    if (!sb || !session) { setAdmin(null); return; }
    // The real check is in the database (RLS + is_admin()); this only decides what to show.
    sb.rpc("is_admin").then(({ data, error }) => setAdmin(!error && data === true));
  }, [sb, session]);

  if (!sb) return <NotConfigured />;
  if (!ready) return <Shell><p className="muted">Loading…</p></Shell>;
  if (recovery && session) return <Shell><SetPassword sb={sb} done={() => setRecovery(false)} /></Shell>;
  if (!session) return <Shell><SignIn sb={sb} /></Shell>;
  if (admin === null) return <Shell><p className="muted">Checking access…</p></Shell>;
  if (!admin) return (
    <Shell>
      <div className="adm-card">
        <h2 className="eyebrow-title">Access refused</h2>
        <p>{session.user.email} is not an administrator of this website. Only {ADMIN_EMAILS.join(", ")} can manage the site.</p>
        <button className="btn btn-primary" onClick={() => sb.auth.signOut()}>Sign out</button>
      </div>
    </Shell>
  );
  return <Dashboard sb={sb} email={session.user.email || ""} />;
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <section className="section page-top adm">
      <div className="wrap adm-narrow">
        <span className="eyebrow">Private</span>
        <h1 className="display display--md">UDFN Admin</h1>
        {children}
      </div>
    </section>
  );
}

function NotConfigured() {
  return (
    <Shell>
      <div className="adm-card">
        <h2 className="eyebrow-title">Supabase is not connected yet</h2>
        <p>The admin needs the Supabase project. Set <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> on the hosting, run <code>supabase/schema.sql</code> then <code>supabase/seed.sql</code>, and redeploy.</p>
        <p className="muted small">Until then the website keeps reading its content from data/seed.json.</p>
      </div>
    </Shell>
  );
}

function SignIn({ sb }: { sb: SupabaseClient }) {
  const [email, setEmail] = useState(ADMIN_EMAILS[0]);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ text: string; err?: boolean } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setMsg(null);
    const { error } = await sb.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
    setBusy(false);
    if (error) setMsg({ text: /invalid/i.test(error.message) ? "Wrong email or password." : error.message, err: true });
  }
  async function reset() {
    if (!email) return setMsg({ text: "Type the admin email first.", err: true });
    setBusy(true);
    const { error } = await sb.auth.resetPasswordForEmail(email.trim().toLowerCase(), { redirectTo: `${window.location.origin}/admin` });
    setBusy(false);
    setMsg(error ? { text: error.message, err: true } : { text: `If ${email} is an admin account, a link to choose a new password is on its way. Open it on this device.` });
  }
  return (
    <form className="form adm-signin" onSubmit={submit}>
      <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" /></label>
      <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" /></label>
      <button className="btn btn-primary" disabled={busy}>{busy ? "Please wait…" : "Sign in"}</button>
      <button type="button" className="adm-link" onClick={reset} disabled={busy}>Forgotten or first password? Email me a link</button>
      {msg && <p className={`notice ${msg.err ? "notice--err" : "notice--ok"}`} role="status">{msg.text}</p>}
    </form>
  );
}

function SetPassword({ sb, done }: { sb: SupabaseClient; done: () => void }) {
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [msg, setMsg] = useState<{ text: string; err?: boolean } | null>(null);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (pw.length < 12) return setMsg({ text: "Use at least 12 characters.", err: true });
    if (pw !== pw2) return setMsg({ text: "The two passwords are different.", err: true });
    const { error } = await sb.auth.updateUser({ password: pw });
    if (error) return setMsg({ text: error.message, err: true });
    done();
  }
  return (
    <form className="form adm-signin" onSubmit={submit}>
      <h2 className="eyebrow-title">Choose a new password</h2>
      <label>New password<input type="password" value={pw} onChange={(e) => setPw(e.target.value)} required minLength={12} autoComplete="new-password" /></label>
      <label>Repeat it<input type="password" value={pw2} onChange={(e) => setPw2(e.target.value)} required minLength={12} autoComplete="new-password" /></label>
      <button className="btn btn-primary">Save password</button>
      {msg && <p className={`notice ${msg.err ? "notice--err" : ""}`} role="status">{msg.text}</p>}
    </form>
  );
}

function Dashboard({ sb, email }: { sb: SupabaseClient; email: string }) {
  const [tab, setTab] = useState<Tab>(() => {
    if (typeof window === "undefined") return "events";
    const h = window.location.hash.slice(1);
    return (TABS.some((t) => t.id === h) ? h : "events") as Tab;
  });
  const [unread, setUnread] = useState<number | null>(null);
  useEffect(() => { window.history.replaceState(null, "", `#${tab}`); }, [tab]);
  useEffect(() => {
    sb.from("contact_enquiries").select("id", { count: "exact", head: true }).eq("handled", false).then(({ count }) => setUnread(count ?? 0));
  }, [sb, tab]);

  return (
    <section className="section page-top adm">
      <div className="wrap">
        <div className="adm-top">
          <div>
            <span className="eyebrow">Private · {email}</span>
            <h1 className="display display--md">UDFN Admin</h1>
          </div>
          <div className="adm-top__right">
            <a className="btn btn-ghost btn-sm" href="/" target="_blank" rel="noreferrer">View site ↗</a>
            <button className="btn btn-outline btn-sm" onClick={() => sb.auth.signOut()}>Sign out</button>
          </div>
        </div>
        <nav className="adm-tabs" aria-label="Admin sections">
          {TABS.map((t) => (
            <button key={t.id} className={`adm-tab${tab === t.id ? " is-active" : ""}`} aria-current={tab === t.id ? "page" : undefined} onClick={() => setTab(t.id)}>
              {t.label}{t.id === "messages" && unread ? <span className="adm-pill">{unread}</span> : null}
            </button>
          ))}
        </nav>
        {tab === "events" && <EventsTab sb={sb} />}
        {tab === "videos" && <VideosTab sb={sb} />}
        {tab === "leaderboard" && <LeaderboardTab sb={sb} />}
        {tab === "partners" && <PartnersTab sb={sb} />}
        {tab === "messages" && <MessagesTab sb={sb} onCount={setUnread} />}
        {tab === "site" && <SiteTab sb={sb} />}
      </div>
    </section>
  );
}

/* ---------------- Events ---------------- */

const statusBadge = (r: Row) => <span className={`adm-badge adm-badge--${r.status === "published" ? "pub" : "draft"}`}>{r.status === "published" ? "Published" : "Draft"}</span>;

function EventsTab({ sb }: { sb: SupabaseClient }) {
  const fields: Field[] = [
    { k: "title", label: "Title", required: true, full: true },
    { k: "slug", label: "Web address (slug)", required: true, createOnly: true, hint: "Lowercase letters, numbers and dashes. Cannot be changed later. Filled from the title if left empty." },
    { k: "property", label: "Property", type: "select", required: true, options: PROPERTY_OPTIONS },
    { k: "kicker", label: "Kicker (small line above the title)" },
    { k: "date", label: "Date", type: "date", required: true },
    { k: "time", label: "Time", placeholder: "2:00 PM – 5:00 PM" },
    { k: "venue", label: "Venue", placeholder: "UEL Sportsdocks" },
    { k: "entry", label: "Entry", type: "select", required: true, options: [{ value: "free", label: "Free" }, { value: "paid", label: "Paid" }] },
    { k: "price_label", label: "Price label", placeholder: "Free entry / From £10" },
    { k: "cta_label", label: "Button text", placeholder: "Reserve a free ticket" },
    { k: "booking_url", label: "Ticket link (Ticket Tailor)", type: "url", full: true, placeholder: "https://www.tickettailor.com/events/udfnbasketball/…" },
    { k: "summary", label: "Summary", type: "textarea", full: true },
    { k: "image", label: "Cover image / poster", type: "image", folder: "events" },
    { k: "schedule", label: "Schedule image (optional)", type: "image", folder: "events" },
    { k: "matchups", label: "Matchups", type: "pairs" },
    { k: "matchups_complete", label: "All matchups announced", type: "checkbox" },
  ];
  return (
    <Collection
      sb={sb} table="events" pk="id" title="Events" newLabel="+ New event"
      order={{ column: "date", ascending: false }}
      fields={fields}
      label={(r) => r.title}
      sub={(r) => `${r.date} · ${PROPERTY_OPTIONS.find((o) => o.value === r.property)?.label ?? r.property}${r.venue ? ` · ${r.venue}` : ""}`}
      badge={statusBadge}
      blank={() => ({ title: "", slug: "", property: "sfas", date: "", time: "", venue: "", entry: "free", price_label: "Free entry", cta_label: "Reserve a free ticket", booking_url: "", summary: "", image: "", schedule: "", matchups: [], matchups_complete: false })}
      prepare={(r, isNew) => {
        if (isNew) {
          r.slug = slugify(r.slug || r.title);
          if (!r.slug) return "Give the event a title or a slug.";
          r.id = r.slug;
          r.status = "draft"; // every new event starts as a draft
          r.published_at = null;
        } else {
          delete r.status; delete r.published_at; // publishing only happens with the Publish button
        }
        if (!/^[a-z0-9-]+$/.test(r.slug)) return "The slug can only use lowercase letters, numbers and dashes.";
        if (r.schedule === "") r.schedule = null;
        r.matchups = (r.matchups || []).filter((m: Row) => m.a || m.b);
        return r;
      }}
      intro={<p className="muted small adm-intro">New events are saved as <strong>Draft</strong>: they only appear on the private preview, labelled Draft. They go public only when you press <strong>Publish</strong>.</p>}
      actions={(r, reload, notify) => <PublishButtons sb={sb} r={r} reload={reload} notify={notify} />}
    />
  );
}

function PublishButtons({ sb, r, reload, notify }: { sb: SupabaseClient; r: Row; reload: () => Promise<void>; notify: (m: string, err?: boolean) => void }) {
  const [busy, setBusy] = useState(false);
  async function setStatus(status: "draft" | "published") {
    const text = status === "published"
      ? `Publish "${r.title}"? It becomes visible to everyone on the live website.`
      : `Move "${r.title}" back to Draft? It disappears from the live website.`;
    if (!window.confirm(text)) return;
    setBusy(true);
    const { error } = await sb.from("events").update({ status, published_at: status === "published" ? new Date().toISOString() : null }).eq("id", r.id);
    setBusy(false);
    if (error) return notify(friendly(error.message), true);
    notify(status === "published" ? "Published. It shows on the website within about a minute." : "Back to Draft.");
    await reload();
  }
  return r.status === "published"
    ? <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => setStatus("draft")}>Unpublish (back to Draft)</button>
    : <button type="button" className="btn btn-primary btn-sm" disabled={busy} onClick={() => setStatus("published")}>Publish this event</button>;
}

/* ---------------- Games & videos ---------------- */

function VideosTab({ sb }: { sb: SupabaseClient }) {
  return (
    <>
      <SettingsForm sb={sb} title="Latest games (home page)" fields={[
        { k: "latest_games", label: "Latest games on YouTube, newest first (the first 3 are shown)", type: "videos" },
      ]} />
      <Collection
        sb={sb} table="properties" pk="slug" title="Games per property" allowNew={false} allowDelete={false}
        order={{ column: "sort_order" }}
        label={(r) => r.name}
        sub={(r) => `${(r.videos || []).length} videos`}
        fields={[{ k: "videos", label: "YouTube games shown on the Events page and the property page", type: "videos" }]}
      />
      <Collection
        sb={sb} table="trailers" pk="id" title="Trailers" newLabel="+ New trailer"
        order={{ column: "id" }}
        sortRows={(rows) => [...rows].sort((a, b) => (a.property || "").localeCompare(b.property || "") || (a.sort_order ?? 0) - (b.sort_order ?? 0) || a.id.localeCompare(b.id))}
        label={(r) => r.title}
        sub={(r) => `${PROPERTY_OPTIONS.find((o) => o.value === r.property)?.label ?? "No property"} · ${r.src ? "Video file" : r.youtube_id ? `YouTube ${r.youtube_id}` : "No video yet"}${r.sort_order ? ` · order ${r.sort_order}` : ""}`}
        blank={() => ({ id: "", title: "", property: "sfas", youtube_id: "", src: "", poster: "", note: "", sort_order: 0 })}
        prepare={(r, isNew) => {
          if (isNew) { r.id = slugify(r.id || r.title); if (!r.id) return "Give the trailer a title."; }
          if (r.property === "") r.property = null;
          if (!r.src && !r.youtube_id) return "Add a video: upload a file or paste a YouTube link.";
          if (!r.poster && !r.src && r.youtube_id) r.poster = `https://i.ytimg.com/vi/${r.youtube_id}/maxresdefault.jpg`;
          if (!r.poster) return "Add a poster image (or use “Use current frame as poster” under the video).";
          return r;
        }}
        intro={<p className="muted small adm-intro">Each trailer shows in the <strong>Trailers</strong> tab of its property page. Use <strong>either</strong> an uploaded video file (MP4, up to 50 MB) <strong>or</strong> a YouTube link; if both are filled, the uploaded file plays. Lower <strong>Order</strong> numbers show first. Delete a trailer to take it off the site.</p>}
        fields={[
          { k: "title", label: "Title", required: true, full: true },
          { k: "property", label: "Property", type: "select", required: true, options: PROPERTY_OPTIONS },
          { k: "sort_order", label: "Order (1 = first)", type: "number" },
          { k: "src", label: "Video file", type: "video", folder: "trailers" },
          { k: "youtube_id", label: "…or YouTube link", type: "youtube", placeholder: "https://www.youtube.com/watch?v=…", full: true },
          { k: "poster", label: "Poster image (shown before play)", type: "image", folder: "trailers" },
          { k: "id", label: "Id", createOnly: true, hint: "Filled from the title if left empty." },
          { k: "note", label: "Internal note (not shown)", type: "textarea", full: true },
        ]}
      />
      <SettingsForm sb={sb} title="Interviews" fields={[{ k: "interviews", label: "Interviews on YouTube", type: "videos" }]} />
    </>
  );
}

/* ---------------- Leaderboard ---------------- */

function LeaderboardTab({ sb }: { sb: SupabaseClient }) {
  const [players, setPlayers] = useState<Row[]>([]);
  const [board, setBoard] = useState<Row[]>([]);
  const [tick, setTick] = useState(0);
  useEffect(() => { sb.from("leaderboard").select("*").then(({ data }) => setBoard(data ?? [])); }, [sb, tick]);
  const playerOptions = players.map((p) => ({ value: p.slug, label: p.name }));
  // Same rule as the public leaderboard (lib/leaderboard.ts): equal wins and games played share a position.
  const ranked: Row[] = board.map((b, i): Row => ({ ...b, games: Number(b.wins) + Number(b.losses), pos: i + 1, tied: false }));
  ranked.forEach((r, i) => {
    const prev = ranked[i - 1];
    if (prev && Number(prev.wins) === Number(r.wins) && prev.games === r.games) { r.pos = prev.pos; r.tied = true; prev.tied = true; }
  });
  const name = (slug: string) => players.find((p) => p.slug === slug)?.name ?? slug;

  return (
    <>
      <section className="adm-coll">
        <h2 className="eyebrow-title">Current leaderboard</h2>
        <p className="muted small adm-intro">Calculated automatically from the matches below: wins, losses and win %. Most wins first, then most games played.</p>
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead><tr><th>#</th><th>Player</th><th>W</th><th>L</th><th>Win %</th></tr></thead>
            <tbody>{ranked.map((b) => <tr key={b.slug}><td>{b.pos}</td><td>{b.name}</td><td>{b.wins}</td><td>{b.losses}</td><td>{b.win_pct}%</td></tr>)}</tbody>
          </table>
        </div>
      </section>
      <Collection
        sb={sb} table="matches" pk="id" title="Matches" newLabel="+ New result"
        order={{ column: "sort_order", ascending: false }}
        onChange={() => setTick((t) => t + 1)}
        label={(r) => `${name(r.winner)} beat ${name(r.loser)}`}
        sub={(r) => `${r.score || "no score"} · ${r.event_type}`}
        blank={() => ({ winner: "", loser: "", score: "", event_type: "The League" })}
        prepare={(r, isNew, all) => {
          if (!r.winner || !r.loser) return "Choose the winner and the loser.";
          if (r.winner === r.loser) return "The winner and the loser must be different players.";
          if (isNew) {
            r.id = `m${Date.now().toString(36)}`;
            r.sort_order = Math.max(0, ...all.map((m) => m.sort_order || 0)) + 1;
          }
          return r;
        }}
        fields={[
          { k: "winner", label: "Winner", type: "select", required: true, options: playerOptions },
          { k: "loser", label: "Loser", type: "select", required: true, options: playerOptions },
          { k: "score", label: "Score", placeholder: "24-13" },
          { k: "event_type", label: "Property", type: "select", required: true, options: EVENT_TYPES },
          { k: "sort_order", label: "Order (higher = more recent)", type: "number" },
        ]}
      />
      <Collection
        sb={sb} table="players" pk="slug" title="Players" newLabel="+ New player"
        order={{ column: "name" }}
        onChange={(rows) => { setPlayers(rows); setTick((t) => t + 1); }}
        label={(r) => r.name}
        sub={(r) => [r.excluded ? "hidden from leaderboard" : null, !r.eligible ? "not eligible" : null, r.portrait ? "portrait" : "no portrait"].filter(Boolean).join(" · ")}
        blank={() => ({ name: "", slug: "", eligible: true, excluded: false, portrait: "", portrait_status: "missing", videos: [] })}
        prepare={(r, isNew) => {
          if (isNew) { r.slug = slugify(r.slug || r.name); if (!r.slug) return "Give the player a name."; }
          r.portrait_status = r.portrait ? "confirmed" : (r.portrait_status === "confirmed" ? "missing" : r.portrait_status || "missing");
          return r;
        }}
        fields={[
          { k: "name", label: "Name shown on the site", required: true },
          { k: "slug", label: "Web address (slug)", createOnly: true, hint: "Filled from the name if left empty. Cannot be changed later." },
          { k: "eligible", label: "Eligible for the leaderboard", type: "checkbox" },
          { k: "excluded", label: "Hide from the leaderboard", type: "checkbox" },
          { k: "portrait", label: "Portrait (shown on the player page)", type: "image", folder: "players" },
          { k: "videos", label: "Player's YouTube videos", type: "videos" },
        ]}
      />
    </>
  );
}

/* ---------------- Partners ---------------- */

function PartnersTab({ sb }: { sb: SupabaseClient }) {
  return (
    <Collection
      sb={sb} table="partners" pk="name" title="Partners" newLabel="+ New partner"
      order={{ column: "sort_order" }}
      label={(r) => r.name}
      sub={(r) => r.url || "no link"}
      blank={() => ({ name: "", logo: "", url: "", sort_order: 99 })}
      prepare={(r) => { if (r.url === "") r.url = null; return r; }}
      fields={[
        { k: "name", label: "Name", required: true, createOnly: true },
        { k: "url", label: "Website", type: "url" },
        { k: "sort_order", label: "Order on the About page", type: "number" },
        { k: "logo", label: "Logo (white or light logo on transparent background works best)", type: "image", folder: "partners" },
      ]}
    />
  );
}

/* ---------------- Messages ---------------- */

function MessagesTab({ sb, onCount }: { sb: SupabaseClient; onCount: (n: number) => void }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [filter, setFilter] = useState<"open" | "all">("open");
  const [err, setErr] = useState("");
  async function load() {
    let q = sb.from("contact_enquiries").select("*").order("created_at", { ascending: false }).limit(500);
    if (filter === "open") q = q.eq("handled", false);
    const { data, error } = await q;
    if (error) return setErr(friendly(error.message));
    setRows(data ?? []);
    const { count } = await sb.from("contact_enquiries").select("id", { count: "exact", head: true }).eq("handled", false);
    onCount(count ?? 0);
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, [filter]);
  async function toggle(r: Row) {
    const { error } = await sb.from("contact_enquiries").update({ handled: !r.handled }).eq("id", r.id);
    if (error) return setErr(friendly(error.message));
    load();
  }
  async function remove(r: Row) {
    if (!window.confirm(`Delete the message from ${r.name}? This cannot be undone.`)) return;
    const { error } = await sb.from("contact_enquiries").delete().eq("id", r.id);
    if (error) return setErr(friendly(error.message));
    load();
  }
  return (
    <section className="adm-coll">
      <div className="adm-coll__head">
        <h2 className="eyebrow-title">Messages from the contact form</h2>
        <div className="adm-seg" role="group" aria-label="Filter messages">
          <button className={filter === "open" ? "is-active" : ""} onClick={() => setFilter("open")}>To handle</button>
          <button className={filter === "all" ? "is-active" : ""} onClick={() => setFilter("all")}>All</button>
        </div>
      </div>
      {err && <p className="notice notice--err">{err}</p>}
      {rows.length === 0 && <p className="muted">{filter === "open" ? "No message waiting. Nice." : "No messages yet."}</p>}
      <ul className="adm-msgs">
        {rows.map((r) => (
          <li key={r.id} className={`adm-msg${r.handled ? " is-done" : ""}`}>
            <div className="adm-msg__head">
              <strong>{r.name}</strong>
              {r.topic && <span className="adm-badge">{r.topic}</span>}
              <span className="muted small">{new Date(r.created_at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/London" })}</span>
            </div>
            <p className="adm-msg__body">{r.message}</p>
            <div className="adm-msg__foot">
              <a className="btn btn-primary btn-sm" href={`mailto:${r.email}?subject=${encodeURIComponent(`Re: your message to UDFN${r.topic ? ` (${r.topic})` : ""}`)}`}>Reply to {r.email}</a>
              <button className="btn btn-ghost btn-sm" onClick={() => toggle(r)}>{r.handled ? "Mark as to handle" : "Mark as handled"}</button>
              <button className="btn adm-danger btn-sm" onClick={() => remove(r)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------------- Site & texts ---------------- */

function SettingsForm({ sb, title, fields, intro, defaults }: { sb: SupabaseClient; title: string; fields: Field[]; intro?: React.ReactNode; defaults?: Row }) {
  const [row, setRow] = useState<Row | null>(null);
  const [msg, setMsg] = useState<{ text: string; err?: boolean } | null>(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    sb.from("site_settings").select("*").eq("id", 1).maybeSingle().then(({ data, error }) => {
      if (error) setMsg({ text: friendly(error.message), err: true }); else {
        const r: Row = data ?? { id: 1 };
        for (const [k, v] of Object.entries(defaults ?? {})) if (r[k] == null || r[k] === "") r[k] = v;
        setRow(r);
      }
    });
  }, [sb]);
  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!row) return;
    setSaving(true);
    const patch = Object.fromEntries(fields.map((f) => [f.k, row[f.k] ?? null]));
    const { error } = await sb.from("site_settings").update({ ...patch, updated_at: new Date().toISOString() }).eq("id", 1);
    setSaving(false);
    setMsg(error ? { text: friendly(error.message), err: true } : { text: "Saved. The website shows the change within about a minute." });
  }
  return (
    <section className="adm-coll">
      <h2 className="eyebrow-title">{title}</h2>
      {intro}
      {!row ? <p className="muted">{msg?.text || "Loading…"}</p> : (
        <form className="adm-form adm-form--solo" onSubmit={save}>
          <div className="adm-grid">
            {fields.map((f) => <FieldInput key={f.k} f={f} sb={sb} isNew={false} value={row[f.k]} onChange={(v) => setRow((r) => ({ ...r!, [f.k]: v }))} />)}
          </div>
          <div className="adm-form__foot">
            <button className="btn btn-primary" disabled={saving}>{saving ? "Saving…" : "Save changes"}</button>
            {msg && <p className={`notice ${msg.err ? "notice--err" : "notice--ok"}`} role="status">{msg.text}</p>}
          </div>
        </form>
      )}
    </section>
  );
}

function SiteTab({ sb }: { sb: SupabaseClient }) {
  return (
    <>
      <SettingsForm sb={sb} title="Site details" fields={[
        { k: "site_name", label: "Site name", required: true },
        { k: "slogan", label: "Slogan", full: true },
        { k: "signature", label: "Signature line", full: true },
        { k: "email", label: "Contact email (shown on the site and used by the contact form)", type: "email", required: true },
        { k: "instagram", label: "Instagram link", type: "url" },
        { k: "instagram_handle", label: "Instagram handle" },
        { k: "youtube", label: "YouTube channel link", type: "url" },
        { k: "youtube_handle", label: "YouTube handle" },
        { k: "ticket_tailor_widget_url", label: "Ticket Tailor widget link", type: "url", full: true },
        { k: "ticket_tailor_fallback_url", label: "Ticket Tailor box office link", type: "url", full: true },
        { k: "featured_trailer_id", label: "Featured trailer id (home page)", hint: "The id of a trailer from Games & videos." },
      ]} />
      <SettingsForm sb={sb} title="Rulebook (About page)" defaults={{ rulebook_text: DEFAULT_RULEBOOK_TEXT }}
        intro={<p className="muted small adm-intro">The key points under &ldquo;Official 1v1 rules&rdquo; on the About page, and the PDF behind the &ldquo;Read the full rulebook&rdquo; button. In the text, a line starting with <strong>#</strong> is a section title; every line under it is one point.</p>}
        fields={[
          { k: "rulebook_pdf", label: "Rulebook PDF", type: "pdf", folder: "documents" },
          { k: "rulebook_text", label: "Key points shown on the website", type: "textarea", full: true, rows: 18, hint: "Example: “# Scoring” then “- First to 30 wins”. Leave a blank line between sections." },
        ]} />
      <Collection
        sb={sb} table="properties" pk="slug" title="Property pages" allowNew={false} allowDelete={false}
        order={{ column: "sort_order" }}
        label={(r) => r.name}
        sub={(r) => r.tagline}
        fields={[
          { k: "name", label: "Name", required: true },
          { k: "short_name", label: "Short name" },
          { k: "tagline", label: "Tagline", full: true },
          { k: "short", label: "Card text", type: "textarea", full: true },
          { k: "intro", label: "Page introduction", type: "textarea", full: true },
          { k: "stage", label: "Road to the Top stage" },
          { k: "trailer_id", label: "Trailer id" },
          { k: "image", label: "Card and page photo (home)", type: "image", folder: "properties" },
          { k: "image_position", label: "Photo focus (x% y%)", placeholder: "50% 40%", hint: "Which part of the photo stays visible when cropped. 50% 0% = top, 50% 100% = bottom." },
          { k: "events_image", label: "Photo on the Events page (optional)", type: "image", folder: "properties" },
          { k: "events_image_position", label: "Events photo focus (x% y%)", placeholder: "50% 40%" },
        ]}
      />
    </>
  );
}
