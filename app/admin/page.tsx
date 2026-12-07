import AdminApp from "@/components/admin/AdminApp";

// Private back office. Sign-in with Supabase Auth; only emails in public.admins can change anything (RLS).
export default function AdminPage() {
  return <AdminApp />;
}
