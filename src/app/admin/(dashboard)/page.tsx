import Link from "next/link";
import { getAdminProjects, getMessages } from "@/lib/data";

export default async function AdminHome() {
  const [projects, messages] = await Promise.all([getAdminProjects(), getMessages()]);
  return <><p className="eyebrow mono">CONTROL ROOM / OVERVIEW</p><h1>Dashboard.</h1><div className="admin-stats"><div className="admin-stat"><span className="eyebrow mono">PROJECTS</span><strong>{projects.length}</strong></div><div className="admin-stat"><span className="eyebrow mono">PUBLISHED</span><strong>{projects.filter(p => p.published).length}</strong></div><div className="admin-stat"><span className="eyebrow mono">UNREAD MESSAGES</span><strong>{messages.filter(m => !m.read_status).length}</strong></div></div><section className="admin-panel"><h2>Editorial workflow</h2><p className="form-note">Draft projects stay private. Add authentic screenshots, complete the case study and publish when ready.</p><div className="actions"><Link className="button button-primary" href="/admin/projects">Manage projects</Link><Link className="button" href="/admin/messages">Review messages</Link></div></section></>;
}
