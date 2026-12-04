"use client";
import { useState } from "react";

const REASONS = ["Player", "Sponsor", "Partner", "Media", "General"];

// Frontend-only for now: the form prepares an email in the visitor's own mail app.
// Nothing is sent by the website, so it never claims a message was delivered.
export default function ContactForm({ email }: { email: string }) {
  const [opened, setOpened] = useState(false);

  function submit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const f = new FormData(ev.currentTarget);
    const subject = `[${f.get("reason")}] Message from ${f.get("name")}`;
    const body = `${f.get("message")}\n\n— ${f.get("name")} (${f.get("email")})`;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setOpened(true);
  }

  return (
    <form className="form" onSubmit={submit}>
      <label>Name<input name="name" required autoComplete="name" maxLength={120} /></label>
      <label>Email<input name="email" type="email" required autoComplete="email" maxLength={200} /></label>
      <label>Reason
        <select name="reason" required defaultValue=""><option value="" disabled>Choose a reason</option>{REASONS.map((r) => <option key={r}>{r}</option>)}</select>
      </label>
      <label>Message<textarea name="message" required rows={5} maxLength={4000} /></label>
      <button className="btn btn-primary">Write email</button>
      <div aria-live="polite">
        {opened
          ? <p className="notice">Your email app should now be open with your message. Press send there to reach UDFN. Nothing opened? Email us at <a href={`mailto:${email}`}>{email}</a>.</p>
          : <p className="muted">This opens your email app with your message ready to send to <a href={`mailto:${email}`}>{email}</a>.</p>}
      </div>
    </form>
  );
}
