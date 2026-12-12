"use client";
import { useActionState, useState } from "react";
import { saveProject } from "@/lib/actions/projects";
import { SubmitButton } from "@/components/admin/submit-button";
import { slugify } from "@/lib/utils";
import type { ProjectFull } from "@/lib/types";

const textFields: [string, string, string][] = [
  ["overview", "Overview", "What is the project?"], ["problem_statement", "Problem statement", "What problem does it address?"],
  ["proposed_solution", "Proposed solution", "How does the approach work?"], ["architecture", "System architecture", "Components and their relationships"],
  ["technical_workflow", "Technical workflow", "A concrete flow through the system"], ["my_contribution", "My contribution", "Your verified role"],
  ["implementation_details", "Implementation details", "Important implementation choices"], ["technical_challenges", "Technical challenges", "What was difficult?"],
  ["results", "Results", "Verified outcomes only"], ["learnings", "Learnings", "What did you learn?"],
];
function Row({ name, label, value, placeholder, multiline = false, type = "text" }: { name: string; label: string; value?: string | number | null; placeholder?: string; multiline?: boolean; type?: string }) {
  return <div className={`form-row ${multiline ? "full" : ""}`}><label htmlFor={name}>{label}</label>{multiline ? <textarea className="textarea" id={name} name={name} defaultValue={value ?? ""} placeholder={placeholder} rows={5}/> : <input className="field" id={name} name={name} type={type} defaultValue={value ?? ""} placeholder={placeholder}/>}</div>;
}
export function ProjectEditor({ project }: { project?: ProjectFull }) {
  const [state, action] = useActionState(saveProject, { error: "" });
  const [title, setTitle] = useState(project?.title || ""); const [slug, setSlug] = useState(project?.slug || ""); const [slugEdited, setSlugEdited] = useState(Boolean(project));
  return <form action={action}>{project && <input type="hidden" name="id" value={project.id}/>}
    <section className="admin-panel"><h2>01 / Identity</h2><div className="form-grid"><div className="form-row"><label htmlFor="title">Title *</label><input className="field" id="title" name="title" required value={title} onChange={e => { setTitle(e.target.value); if (!slugEdited) setSlug(slugify(e.target.value)); }}/></div><div className="form-row"><label htmlFor="slug">Slug *</label><input className="field" id="slug" name="slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" value={slug} onChange={e => { setSlug(e.target.value); setSlugEdited(true); }}/></div><Row name="subtitle" label="Subtitle" value={project?.subtitle}/><Row name="category" label="Category" value={project?.category} placeholder="e.g. Robotics"/><Row name="status" label="Project status" value={project?.status} placeholder="Only enter a verified status"/><Row name="sort_order" label="Display order" value={project?.sort_order ?? 0} type="number"/><Row name="short_description" label="Short description" value={project?.short_description} multiline/></div></section>
    <section className="admin-panel"><h2>02 / Case study</h2><p className="form-note">Leave sections empty to hide them publicly.</p><div className="form-grid">{textFields.map(([name,label,placeholder]) => <Row key={name} name={name} label={label} value={project?.[name as keyof ProjectFull] as string | null | undefined} placeholder={placeholder} multiline/>)}</div></section>
    <section className="admin-panel"><h2>03 / Technologies, dates & links</h2><div className="form-grid"><Row name="technologies" label="Technologies — comma or line separated" value={project?.project_technologies.map(t => t.technology_name).join(", ")} multiline/><Row name="start_date" label="Start date" value={project?.start_date} type="date"/><Row name="end_date" label="End date" value={project?.end_date} type="date"/><Row name="github_url" label="GitHub URL" value={project?.github_url} type="url"/><Row name="live_demo_url" label="Live demo URL" value={project?.live_demo_url} type="url"/><Row name="extra_links" label="Other links — one Label | https://url per line" value={project?.project_links.map(l => `${l.label} | ${l.url}`).join("\n")} multiline/></div></section>
    <section className="admin-panel"><h2>04 / Publishing</h2><div className="form-grid"><label><input type="checkbox" name="featured" defaultChecked={project?.featured}/> Featured project</label><label><input type="checkbox" name="published" defaultChecked={project?.published}/> Published</label></div><p className="form-note">Publishing makes the case study and attached images public. Check the content and imagery first.</p></section>
    {state.error && <div className="notice error" role="alert">{state.error}</div>}<div style={{ margin: "30px 0 80px" }}><SubmitButton label={project ? "Save project" : "Create project"}/></div>
  </form>;
}
