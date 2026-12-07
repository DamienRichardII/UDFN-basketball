"use client";
import { useState } from "react";

const REASONS = ["Player", "Sponsor", "Partner", "Media", "General"];

const SB_URL = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
const SB_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/**
 * With Supabase connected, the message is stored in contact_enquiries (insert-only for the public)
 * and shows up in the admin inbox. Without it, or if saving fails, the form prepares an email
 * in the visitor's own mail app, so it never claims a message was delivered when it was not.
 */
export default function ContactForm({ email }: { email: string }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "mail">("idle");

  function openMail(f: FormData) {
    const subject = `[${f.get("reason")}] Message from ${f.get("name")}`;
    const body = `${f.get("message")}\n\n— ${f.get("name")} (${f.get("email")})`;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setState("mail");
  }

  async function submit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const form = ev.currentTarget;
    const f = new FormData(form);
    if (f.get("company")) return; // honeypot: bots fill every field
    if (!SB_URL || !SB_KEY) return openMail(f);
    setState("sending");
    try {
      const enquiry = { name: String(f.get("name")).trim(), email: String(f.get("email")).trim(), topic: f.get("reason"), message: String(f.get("message")).trim() };
      const res = await fetch(`${SB_URL}/rest/v1/contact_enquiries`, {
        method: "POST",
        headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, "Content-Type": "application/json", Prefer: "return=minimal" },
        body: JSON.stringify(enquiry),
      });
      if (!res.ok) throw new Error(String(res.status));
      // Email copy via Resend (no-op until RESEND_API_KEY is set); the stored enquiry is what counts.
      fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(enquiry) }).catch(() => {});
      form.reset();
      setState("sent");
    } catch {
      openMail(f);
    }
  }

  return (
    <form className="form" onSubmit={submit}>
      <label>Name<input name="name" required autoComplete="name" maxLength={120} /></label>
      <label>Email<input name="email" type="email" required autoComplete="email" maxLength={200} /></label>
      <label>Reason
        <select name="reason" required defaultValue=""><option value="" disabled>Choose a reason</option>{REASONS.map((r) => <option key={r}>{r}</option>)}</select>
      </label>
      <label>Message<textarea name="message" required rows={5} maxLength={4000} /></label>
      <input name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="sr-only" />
      <button className="btn btn-primary" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send Email"}</button>
      <div aria-live="polite">
        {state === "sent" && <p className="notice notice--ok">Thanks, your message has reached UDFN. We will reply by email.</p>}
        {state === "mail" && <p className="notice">Your email app should now be open with your message. Press send there to reach UDFN. Nothing opened? Email us at <a href={`mailto:${email}`}>{email}</a>.</p>}
        {state === "idle" && !(SB_URL && SB_KEY) && <p className="muted">This opens your email app with your message ready to send to <a href={`mailto:${email}`}>{email}</a>.</p>}
      </div>
    </form>
  );
}
