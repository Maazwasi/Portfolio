import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { logout } from "@/lib/actions/auth";
import { InboxNotifier } from "@/components/admin/inbox-notifier";

export const metadata = { robots: { index: false, follow: false } };
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return <div className="admin-shell"><aside className="admin-sidebar"><Link className="brand" href="/admin">WASI<span className="brand-mark">.</span><span className="mono" style={{ fontSize: ".65rem", marginLeft: 8, letterSpacing: 0 }}>ADMIN</span></Link><nav aria-label="Dashboard"><Link href="/admin">Overview</Link><Link href="/admin/projects">Projects</Link><Link href="/admin/projects/new">Add project</Link><InboxNotifier /><Link href="/admin/settings">Site settings</Link><Link href="/">View site</Link><form action={logout}><button type="submit">Logout</button></form></nav></aside><main className="admin-main">{children}</main></div>;
}
