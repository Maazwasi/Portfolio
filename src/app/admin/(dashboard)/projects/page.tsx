import Link from "next/link";
import { getAdminProjects } from "@/lib/data";
import { reorderProject, deleteProject } from "@/lib/actions/projects";
import { ConfirmButton } from "@/components/admin/confirm-button";

export default async function AdminProjects() {
  const projects = await getAdminProjects();
  return <><p className="eyebrow mono">CONTENT / PROJECTS</p><h1>Projects.</h1><div className="actions"><Link className="button button-primary" href="/admin/projects/new">Add project</Link></div><div className="admin-panel"><div style={{ overflowX: "auto" }}><table className="admin-table"><thead><tr><th>Project</th><th>Category</th><th>Visibility</th><th>Order</th><th>Actions</th></tr></thead><tbody>{projects.map(project => <tr key={project.id}><td><strong>{project.title}</strong><div className="form-note">/{project.slug}</div></td><td>{project.category || "—"}</td><td>{project.published ? "Published" : "Draft"}{project.featured ? " · Featured" : ""}</td><td><form action={reorderProject} className="admin-tools"><input type="hidden" name="id" value={project.id}/><input className="field" style={{ width: 75 }} type="number" name="sort_order" defaultValue={project.sort_order}/><button className="button" type="submit">Set</button></form></td><td><div className="admin-tools"><Link className="button" href={`/admin/projects/${project.id}`}>Edit</Link><form action={deleteProject}><input type="hidden" name="id" value={project.id}/><ConfirmButton label="Delete" message={`Delete ${project.title} and its images permanently?`}/></form></div></td></tr>)}</tbody></table>{!projects.length && <p>No projects yet.</p>}</div></div></>;
}
