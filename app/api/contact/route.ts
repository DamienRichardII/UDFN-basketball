import { NextResponse } from "next/server";

/**
 * Email notification for a contact enquiry, sent with Resend once it is configured.
 * The enquiry itself is already stored in Supabase by the form; this only emails a copy.
 * Needs RESEND_API_KEY (server-only) and CONTACT_FROM, an address on a domain verified in Resend.
 * CONTACT_TO defaults to info@udfnbasketball.com. Without a key it does nothing.
 */
export async function POST(req: Request) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM;
  if (!key || !from) return NextResponse.json({ emailed: false, reason: "not-configured" });

  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return NextResponse.json({ emailed: false }, { status: 400 }); }
  const s = (v: unknown, n: number) => String(v ?? "").trim().slice(0, n);
  const name = s(b.name, 120), email = s(b.email, 200), topic = s(b.topic, 40), message = s(b.message, 4000);
  if (b.company || !name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ emailed: false }, { status: 400 });

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from, to: [process.env.CONTACT_TO || "info@udfnbasketball.com"], reply_to: email,
      subject: `[${topic || "General"}] Website message from ${name}`,
      text: `${message}\n\n— ${name} (${email})\nSent from the UDFN website contact form.`,
    }),
  });
  return NextResponse.json({ emailed: res.ok }, { status: res.ok ? 200 : 502 });
}
