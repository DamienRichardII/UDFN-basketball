"use client";
import { useRef, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { youtubeId, slugify } from "@/lib/supabaseBrowser";

export type Row = Record<string, any>;
export type Option = { value: string; label: string };
export type Field = {
  k: string;
  label: string;
  type?: "text" | "textarea" | "date" | "number" | "select" | "checkbox" | "image" | "url" | "email" | "videos" | "pairs" | "youtube" | "video" | "pdf";
  options?: Option[];
  hint?: string;
  required?: boolean;
  full?: boolean;
  /** Only editable when creating a new row (primary keys). */
  createOnly?: boolean;
  placeholder?: string;
  folder?: string;
  rows?: number;
};

const MAX_UPLOAD = 8 * 1024 * 1024;
/** Supabase's free plan refuses files over 50 MB. */
export const MAX_VIDEO = 50 * 1024 * 1024;

export function ImageField({ value, onChange, sb, folder = "uploads" }: { value: string; onChange: (v: string) => void; sb: SupabaseClient; folder?: string }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function upload(file: File) {
    setErr("");
    if (!file.type.startsWith("image/")) return setErr("Choose an image file (JPG, PNG or WebP).");
    if (file.size > MAX_UPLOAD) return setErr("Image is over 8 MB. Export it smaller (2000 px wide is plenty).");
    setBusy(true);
    const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
    const path = `${folder}/${Date.now()}-${slugify(file.name.replace(/\.[^.]+$/, "")) || "image"}.${ext}`;
    const { error } = await sb.storage.from("media").upload(path, file, { contentType: file.type, upsert: false });
    setBusy(false);
    if (error) return setErr(`Upload failed: ${error.message}`);
    onChange(sb.storage.from("media").getPublicUrl(path).data.publicUrl);
  }
  return (
    <div className="adm-image">
      {value ? <img src={value} alt="" className="adm-image__thumb" /> : <div className="adm-image__thumb adm-image__thumb--empty">No image</div>}
      <div className="adm-image__ctrl">
        <input value={value || ""} onChange={(e) => onChange(e.target.value)} placeholder="/images/… or https://…" />
        <label className="btn btn-ghost btn-sm adm-file">
          {busy ? "Uploading…" : "Upload image"}
          <input type="file" accept="image/jpeg,image/png,image/webp" hidden disabled={busy} onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
        </label>
        {err && <p className="adm-err">{err}</p>}
      </div>
    </div>
  );
}


/** Upload with a progress bar (the Supabase client has no progress events): plain XHR to the Storage API. */
async function uploadWithProgress(sb: SupabaseClient, path: string, file: Blob, type: string, onProgress: (pct: number) => void): Promise<string> {
  const { data } = await sb.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Your session has expired. Sign in again.");
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL!.replace(/\/$/, "");
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${base}/storage/v1/object/media/${path}`);
    xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    xhr.setRequestHeader("apikey", key);
    xhr.setRequestHeader("Content-Type", type);
    xhr.setRequestHeader("x-upsert", "false");
    xhr.setRequestHeader("cache-control", "max-age=31536000");
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) return resolve();
      let msg = xhr.responseText;
      try { msg = JSON.parse(xhr.responseText).message || msg; } catch { /* plain text */ }
      reject(new Error(xhr.status === 413 || /size|large/i.test(msg) ? "The file is over the storage limit (50 MB)." : msg || `error ${xhr.status}`));
    };
    xhr.onerror = () => reject(new Error("Network error. Check the connection and try again."));
    xhr.send(file);
  });
  return sb.storage.from("media").getPublicUrl(path).data.publicUrl;
}

/**
 * Trailer video file: upload an MP4 (max 50 MB) to Supabase Storage with a progress bar, preview it,
 * and optionally turn the current frame into the poster image.
 */
export function VideoField({ value, onChange, sb, onPoster, folder = "trailers" }: { value: string; onChange: (v: string) => void; sb: SupabaseClient; onPoster?: (url: string) => void; folder?: string }) {
  const [pct, setPct] = useState<number | null>(null);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");
  const ref = useRef<HTMLVideoElement>(null);
  async function upload(file: File) {
    setErr(""); setOk("");
    if (!/^video\/(mp4|webm|quicktime)$/.test(file.type)) return setErr("Choose an MP4 video (WebM and MOV also work, MP4 plays everywhere).");
    if (file.size > MAX_VIDEO) return setErr(`This file is ${(file.size / 1048576).toFixed(0)} MB, over the 50 MB limit. Export it smaller (1280×720, H.264), or upload it to YouTube and paste the link instead.`);
    const ext = file.type === "video/webm" ? "webm" : file.type === "video/quicktime" ? "mov" : "mp4";
    const path = `${folder}/${Date.now()}-${slugify(file.name.replace(/\.[^.]+$/, "")) || "video"}.${ext}`;
    setPct(0);
    try {
      onChange(await uploadWithProgress(sb, path, file, file.type, setPct));
      setOk("Uploaded. Press Save to put it on the website.");
    } catch (e) { setErr(`Upload failed: ${(e as Error).message}`); }
    setPct(null);
  }
  async function frameAsPoster() {
    const v = ref.current; if (!v || !onPoster) return;
    setErr(""); setOk("");
    try {
      const c = document.createElement("canvas");
      const w = Math.min(1280, v.videoWidth || 1280);
      c.width = w; c.height = Math.round(w * (v.videoHeight || 720) / (v.videoWidth || 1280));
      c.getContext("2d")!.drawImage(v, 0, 0, c.width, c.height);
      const blob: Blob = await new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("no image"))), "image/jpeg", 0.85));
      setPct(0);
      onPoster(await uploadWithProgress(sb, `${folder}/${Date.now()}-poster.jpg`, blob, "image/jpeg", setPct));
      setOk("Poster set from this frame. Press Save to keep it.");
    } catch (e) { setErr(`Could not make the poster: ${(e as Error).message}`); }
    setPct(null);
  }
  return (
    <div className="adm-video">
      {value ? <video ref={ref} src={value} controls preload="metadata" crossOrigin="anonymous" playsInline className="adm-video__preview" /> : <div className="adm-video__preview adm-image__thumb--empty">No video file</div>}
      <div className="adm-image__ctrl">
        <div className="adm-video__btns">
          <label className={`btn btn-ghost btn-sm adm-file${pct !== null ? " is-busy" : ""}`}>
            {pct !== null ? `Uploading… ${pct}%` : value ? "Replace video file" : "Upload video file"}
            <input type="file" accept="video/mp4,video/webm,video/quicktime" hidden disabled={pct !== null} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) upload(f); }} />
          </label>
          {value && onPoster && <button type="button" className="btn btn-ghost btn-sm" disabled={pct !== null} onClick={frameAsPoster}>Use current frame as poster</button>}
          {value && <button type="button" className="adm-link" disabled={pct !== null} onClick={() => onChange("")}>Remove video file</button>}
        </div>
        {pct !== null && <div className="adm-progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${pct}%` }} /></div>}
        <small className="muted">MP4, up to 50 MB (about 1 minute at 720p). Bigger file? Export it at 1280×720, or put it on YouTube and paste the link below.</small>
        {ok && <p className="adm-ok">{ok}</p>}
        {err && <p className="adm-err">{err}</p>}
      </div>
    </div>
  );
}

/** PDF document (the rulebook): upload to Supabase Storage, max 20 MB, with a progress bar. */
export function PdfField({ value, onChange, sb, folder = "documents" }: { value: string; onChange: (v: string) => void; sb: SupabaseClient; folder?: string }) {
  const [pct, setPct] = useState<number | null>(null);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");
  async function upload(file: File) {
    setErr(""); setOk("");
    if (file.type !== "application/pdf") return setErr("Choose a PDF file.");
    if (file.size > 20 * 1024 * 1024) return setErr("This PDF is over 20 MB. Export it smaller (\u201cReduce file size\u201d in your PDF app).");
    const path = `${folder}/${Date.now()}-${slugify(file.name.replace(/\.[^.]+$/, "")) || "document"}.pdf`;
    setPct(0);
    try { onChange(await uploadWithProgress(sb, path, file, "application/pdf", setPct)); setOk("Uploaded. Press Save changes to put it on the website."); }
    catch (e) { setErr(`Upload failed: ${(e as Error).message}`); }
    setPct(null);
  }
  return (
    <div className="adm-image__ctrl">
      <p className="small">{value ? <>Current file: <a className="link" href={value} target="_blank" rel="noreferrer">open the PDF ↗</a></> : "Using the rulebook PDF that came with the site."}</p>
      <div className="adm-video__btns">
        <label className={`btn btn-ghost btn-sm adm-file${pct !== null ? " is-busy" : ""}`}>
          {pct !== null ? `Uploading… ${pct}%` : "Upload new PDF"}
          <input type="file" accept="application/pdf" hidden disabled={pct !== null} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) upload(f); }} />
        </label>
        {value && <button type="button" className="adm-link" disabled={pct !== null} onClick={() => onChange("")}>Go back to the original PDF</button>}
      </div>
      {pct !== null && <div className="adm-progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${pct}%` }} /></div>}
      {ok && <p className="adm-ok">{ok}</p>}
      {err && <p className="adm-err">{err}</p>}
    </div>
  );
}

/** List of YouTube videos [{title, youtubeId}] stored as jsonb. */
export function VideosField({ value, onChange }: { value: Row[]; onChange: (v: Row[]) => void }) {
  const list = Array.isArray(value) ? value : [];
  const set = (i: number, patch: Row) => onChange(list.map((v, j) => (j === i ? { ...v, ...patch } : v)));
  const move = (i: number, d: number) => {
    const j = i + d; if (j < 0 || j >= list.length) return;
    const next = [...list]; [next[i], next[j]] = [next[j], next[i]]; onChange(next);
  };
  return (
    <div className="adm-list">
      {list.length === 0 && <p className="muted small">No videos yet.</p>}
      {list.map((v, i) => (
        <div className="adm-list__row" key={i}>
          {v.youtubeId ? <img src={`https://i.ytimg.com/vi/${v.youtubeId}/mqdefault.jpg`} alt="" className="adm-yt" /> : <div className="adm-yt adm-image__thumb--empty">?</div>}
          <input value={v.title || ""} onChange={(e) => set(i, { title: e.target.value })} placeholder="Title shown on the site" aria-label="Video title" />
          <input value={v.youtubeId || ""} onChange={(e) => set(i, { youtubeId: youtubeId(e.target.value) || e.target.value })} placeholder="YouTube link or id" aria-label="YouTube link or id" className="adm-yt-input" />
          <div className="adm-list__btns">
            <button type="button" className="adm-icon" onClick={() => move(i, -1)} aria-label="Move up">↑</button>
            <button type="button" className="adm-icon" onClick={() => move(i, 1)} aria-label="Move down">↓</button>
            <button type="button" className="adm-icon adm-icon--danger" onClick={() => onChange(list.filter((_, j) => j !== i))} aria-label="Remove">×</button>
          </div>
        </div>
      ))}
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => onChange([...list, { title: "", youtubeId: "" }])}>+ Add video</button>
      <p className="muted small">Paste a YouTube link: the id is picked out for you. The first videos are shown first on the site.</p>
    </div>
  );
}

/** Matchups [{a, b}] for an event card. */
export function PairsField({ value, onChange }: { value: Row[]; onChange: (v: Row[]) => void }) {
  const list = Array.isArray(value) ? value : [];
  const set = (i: number, patch: Row) => onChange(list.map((v, j) => (j === i ? { ...v, ...patch } : v)));
  return (
    <div className="adm-list">
      {list.map((m, i) => (
        <div className="adm-list__row adm-list__row--pair" key={i}>
          <input value={m.a || ""} onChange={(e) => set(i, { a: e.target.value })} placeholder="Player A" aria-label="Player A" />
          <span className="adm-vs">vs</span>
          <input value={m.b || ""} onChange={(e) => set(i, { b: e.target.value })} placeholder="Player B" aria-label="Player B" />
          <button type="button" className="adm-icon adm-icon--danger" onClick={() => onChange(list.filter((_, j) => j !== i))} aria-label="Remove">×</button>
        </div>
      ))}
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => onChange([...list, { a: "", b: "" }])}>+ Add matchup</button>
    </div>
  );
}

export function FieldInput({ f, value, onChange, sb, isNew, setField }: { f: Field; value: any; onChange: (v: any) => void; sb: SupabaseClient; isNew: boolean; setField?: (k: string, v: any) => void }) {
  const disabled = f.createOnly && !isNew;
  const common = { id: `f-${f.k}`, required: f.required, disabled, placeholder: f.placeholder };
  let input: React.ReactNode;
  switch (f.type) {
    case "textarea": input = <textarea {...common} rows={f.rows ?? 4} value={value ?? ""} onChange={(e) => onChange(e.target.value)} />; break;
    case "date": input = <input {...common} type="date" value={value ?? ""} onChange={(e) => onChange(e.target.value)} />; break;
    case "number": input = <input {...common} type="number" value={value ?? ""} onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))} />; break;
    case "url": input = <input {...common} type="url" value={value ?? ""} onChange={(e) => onChange(e.target.value)} />; break;
    case "email": input = <input {...common} type="email" value={value ?? ""} onChange={(e) => onChange(e.target.value)} />; break;
    case "youtube": input = <input {...common} value={value ?? ""} onChange={(e) => onChange(youtubeId(e.target.value) || e.target.value)} />; break;
    case "select": input = (
      <select {...common} value={value ?? ""} onChange={(e) => onChange(e.target.value)}>
        {!f.required && <option value="">—</option>}
        {f.required && !value && <option value="" disabled>Choose…</option>}
        {f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    ); break;
    case "checkbox": return (
      <label className="adm-check" htmlFor={`f-${f.k}`}>
        <input id={`f-${f.k}`} type="checkbox" checked={Boolean(value)} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
        <span>{f.label}</span>{f.hint && <small className="muted">{f.hint}</small>}
      </label>
    );
    case "image": input = <ImageField value={value ?? ""} onChange={onChange} sb={sb} folder={f.folder} />; break;
    case "pdf": input = <PdfField value={value ?? ""} onChange={onChange} sb={sb} folder={f.folder} />; break;
    case "video": input = <VideoField value={value ?? ""} onChange={onChange} sb={sb} folder={f.folder} onPoster={setField ? (u) => setField("poster", u) : undefined} />; break;
    case "videos": input = <VideosField value={value ?? []} onChange={onChange} />; break;
    case "pairs": input = <PairsField value={value ?? []} onChange={onChange} />; break;
    default: input = <input {...common} value={value ?? ""} onChange={(e) => onChange(e.target.value)} />;
  }
  const block = f.type === "image" || f.type === "pdf" || f.type === "video" || f.type === "videos" || f.type === "pairs";
  return (
    <div className={`adm-field${f.full || block ? " adm-field--full" : ""}`}>
      {block ? <span className="adm-label">{f.label}{f.required && " *"}</span> : <label className="adm-label" htmlFor={`f-${f.k}`}>{f.label}{f.required && " *"}</label>}
      {input}
      {f.hint && <small className="muted">{f.hint}</small>}
    </div>
  );
}
