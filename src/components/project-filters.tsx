"use client";
import { useMemo, useState } from "react";
import { ProjectRow } from "@/components/project-row";
import type { ProjectFull } from "@/lib/types";

export function ProjectFilters({ projects }: { projects: ProjectFull[] }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [technology, setTechnology] = useState("");
  const [status, setStatus] = useState("");
  const categories = useMemo(() => [...new Set(projects.map(p => p.category).filter((v): v is string => Boolean(v)))].sort(), [projects]);
  const technologies = useMemo(() => [...new Set(projects.flatMap(p => p.project_technologies.map(t => t.technology_name)))].sort(), [projects]);
  const statuses = useMemo(() => [...new Set(projects.map(p => p.status).filter((v): v is string => Boolean(v)))].sort(), [projects]);
  const filtered = projects.filter(p => p.title.toLowerCase().includes(search.trim().toLowerCase()) && (!category || p.category === category) && (!status || p.status === status) && (!technology || p.project_technologies.some(t => t.technology_name === technology)));
  return <><div className="filters" aria-label="Project filters">
    <input className="field" type="search" placeholder="Search by title" aria-label="Search projects by title" value={search} onChange={e => setSearch(e.target.value)}/>
    <select className="select" aria-label="Filter by category" value={category} onChange={e => setCategory(e.target.value)}><option value="">All categories</option>{categories.map(v => <option key={v}>{v}</option>)}</select>
    <select className="select" aria-label="Filter by technology" value={technology} onChange={e => setTechnology(e.target.value)}><option value="">All technologies</option>{technologies.map(v => <option key={v}>{v}</option>)}</select>
    <select className="select" aria-label="Filter by status" value={status} onChange={e => setStatus(e.target.value)}><option value="">All statuses</option>{statuses.map(v => <option key={v}>{v}</option>)}</select>
  </div><div className="project-list" aria-live="polite">{filtered.length ? filtered.map((p, i) => <ProjectRow key={p.id} project={p} index={i}/>) : <div className="empty"><h3>No projects found.</h3><p>{projects.length ? "Try a different search or filter." : "No projects are published yet. Case studies will appear here when ready."}</p></div>}</div></>;
}
