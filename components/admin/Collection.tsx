"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { FieldInput, type Field, type Row } from "./fields";

type Props = {
  sb: SupabaseClient;
  table: string;
  pk: string;
  title: string;
  fields: Field[];
  order: { column: string; ascending?: boolean };
  label: (r: Row) => React.ReactNode;
  sub?: (r: Row) => React.ReactNode;
  blank?: () => Row;
  /** Last chance to fill or check a row before it is saved. Return a string to refuse with that message. */
  prepare?: (r: Row, isNew: boolean, all: Row[]) => Row | string;
  actions?: (r: Row, reload: () => Promise<void>, notify: (m: string, err?: boolean) => void) => React.ReactNode;
  badge?: (r: Row) => React.ReactNode;
  allowNew?: boolean;
  allowDelete?: boolean;
  newLabel?: string;
  onChange?: (rows: Row[]) => void;
  intro?: React.ReactNode;
  /** Display order for the list, when it differs from the database order. */
  sortRows?: (rows: Row[]) => Row[];
};

export default function Collection(p: Props) {
  const { sb, table, pk } = p;
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [edit, setEdit] = useState<Row | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [msg, setMsg] = useState<{ text: string; err?: boolean } | null>(null);
  const [saving, setSaving] = useState(false);
  const [q, setQ] = useState("");

  const notify = useCallback((text: string, err = false) => setMsg({ text, err }), []);

  const reload = useCallback(async () => {
    const { data, error } = await sb.from(table).select("*").order(p.order.column, { ascending: p.order.ascending ?? true });
    setLoading(false);
    if (error) return notify(`Could not load ${p.title.toLowerCase()}: ${error.message}`, true);
    setRows(data ?? []);
    p.onChange?.(data ?? []);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sb, table, p.order.column, p.order.ascending]);

  useEffect(() => { reload(); }, [reload]);

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    const base = p.sortRows ? p.sortRows(rows) : rows;
    if (!s) return base;
    return base.filter((r) => JSON.stringify(r).toLowerCase().includes(s));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, q]);

  function open(r: Row | null) {
    setMsg(null);
    if (r) { setEdit(structuredClone(r)); setIsNew(false); }
    else { setEdit(p.blank ? p.blank() : {}); setIsNew(true); }
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!edit) return;
    const prepared = p.prepare ? p.prepare({ ...edit }, isNew, rows) : edit;
    if (typeof prepared === "string") return notify(prepared, true);
    setSaving(true);
    const res = isNew
      ? await sb.from(table).insert(prepared).select().single()
      : await sb.from(table).update(Object.fromEntries(Object.entries(prepared).filter(([k]) => k !== pk))).eq(pk, edit[pk]).select().single();
    setSaving(false);
    if (res.error) return notify(friendly(res.error.message), true);
    notify("Saved. The website shows the change within about a minute.");
    setEdit(res.data); setIsNew(false);
    await reload();
  }

  async function remove() {
    if (!edit || isNew) return;
    if (!window.confirm(`Delete "${typeof p.label(edit) === "string" ? p.label(edit) : edit[pk]}"? This cannot be undone.`)) return;
    const { error } = await sb.from(table).delete().eq(pk, edit[pk]);
    if (error) return notify(friendly(error.message), true);
    setEdit(null); notify("Deleted.");
    await reload();
  }

  return (
    <section className="adm-coll">
      <div className="adm-coll__head">
        <h2 className="eyebrow-title">{p.title} <span className="muted adm-count">{rows.length}</span></h2>
        <div className="adm-coll__tools">
          {rows.length > 6 && <input className="adm-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" aria-label={`Search ${p.title}`} />}
          {p.allowNew !== false && <button className="btn btn-primary btn-sm" onClick={() => open(null)}>{p.newLabel || "+ New"}</button>}
        </div>
      </div>
      {p.intro}
      {msg && <p className={`notice ${msg.err ? "notice--err" : "notice--ok"}`} role="status">{msg.text}</p>}
      <div className="adm-coll__body">
        <ul className="adm-rows" aria-busy={loading}>
          {loading && <li className="muted">Loading…</li>}
          {!loading && shown.length === 0 && <li className="muted">Nothing here yet.</li>}
          {shown.map((r) => (
            <li key={r[pk]}>
              <button className={`adm-row${edit && !isNew && edit[pk] === r[pk] ? " is-active" : ""}`} onClick={() => open(r)}>
                <span className="adm-row__main">{p.label(r)}{p.sub && <small className="muted">{p.sub(r)}</small>}</span>
                {p.badge?.(r)}
              </button>
            </li>
          ))}
        </ul>
        <div className="adm-panel">
          {!edit ? (
            <p className="muted">Pick an item on the left to edit it{p.allowNew !== false ? ", or create a new one" : ""}.</p>
          ) : (
            <form className="adm-form" onSubmit={save}>
              <div className="adm-form__head">
                <h3>{isNew ? (p.newLabel || "New").replace("+ ", "") : p.label(edit)}</h3>
                {!isNew && p.badge?.(edit)}
              </div>
              {!isNew && p.actions && <div className="adm-actions">{p.actions(edit, async () => { await reload(); const { data } = await sb.from(table).select("*").eq(pk, edit[pk]).single(); if (data) setEdit(data); }, notify)}</div>}
              <div className="adm-grid">
                {p.fields.map((f) => (
                  <FieldInput key={f.k} f={f} sb={sb} isNew={isNew} value={edit[f.k]} onChange={(v) => setEdit((cur) => ({ ...cur!, [f.k]: v }))} setField={(k, v) => setEdit((cur) => ({ ...cur!, [k]: v }))} />
                ))}
              </div>
              <div className="adm-form__foot">
                <button className="btn btn-primary" disabled={saving}>{saving ? "Saving…" : isNew ? "Create" : "Save changes"}</button>
                <button type="button" className="btn btn-ghost" onClick={() => { setEdit(null); setMsg(null); }}>Cancel</button>
                {!isNew && p.allowDelete !== false && <button type="button" className="btn adm-danger" onClick={remove}>Delete</button>}
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

export function friendly(m: string): string {
  if (/row-level security|permission denied/i.test(m)) return "Not allowed: this account is not an administrator, or your session has expired. Sign out and in again.";
  if (/duplicate key/i.test(m)) return "That id or slug is already used. Choose another one.";
  if (/foreign key/i.test(m)) return "This item is still used elsewhere (for example a player in a match, or a property used by an event).";
  if (/JWT expired/i.test(m)) return "Your session has expired. Sign in again.";
  return m;
}
