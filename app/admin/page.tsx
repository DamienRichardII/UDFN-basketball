import { notFound } from "next/navigation";
import AdminApp from "@/components/admin/AdminApp";

export const dynamic = "force-dynamic";

// Private back office, served from Vercel only (VERCEL=1 is set by Vercel). Other hosts (Railway) answer 404.
// Sign-in with Supabase Auth; only emails in public.admins can change anything (RLS).
export default function AdminPage() {
  const allowed = process.env.VERCEL === "1" || process.env.ADMIN_ENABLED === "1" || process.env.NODE_ENV !== "production";
  if (!allowed) notFound();
  return <AdminApp />;
}
