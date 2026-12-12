import type { Metadata } from "next";
import { Suspense } from "react";
import { getPublishedProjects } from "@/lib/data";
import { ProjectFilters } from "@/components/project-filters";

export const metadata: Metadata = { title: "Projects", description: "Explore published engineering case studies from WASI.", alternates: { canonical: "/projects" }, openGraph: { url: "/projects" } };
async function Archive() {
  const projects = await getPublishedProjects();
  return <ProjectFilters projects={projects}/>;
}
export default function ProjectsPage() { return <div className="shell"><header className="page-head"><span className="eyebrow mono">INDEX / ENGINEERING WORK</span><h1>Projects.</h1><p>Systems, experiments and applied ideas across robotics, navigation, AI and software.</p></header><Suspense fallback={<div className="empty" role="status">Loading project archive…</div>}><Archive/></Suspense></div>; }
