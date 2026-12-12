import { notFound } from "next/navigation";
import { getAdminProject } from "@/lib/data";
import { ProjectEditor } from "@/components/admin/project-editor";
import { MediaEditor } from "@/components/admin/media-editor";

export default async function EditProject({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const { id } = await params; const { saved } = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const project = await getAdminProject(id); if (!project) notFound();
  return <><p className="eyebrow mono">CONTENT / EDIT PROJECT</p><h1>{project.title}.</h1>{saved && <div className="notice" role="status">Project saved.</div>}<ProjectEditor project={project}/><section id="media" className="admin-section"><h2>05 / Images & gallery</h2><MediaEditor project={project}/></section></>;
}
