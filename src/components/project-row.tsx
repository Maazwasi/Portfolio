import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ProjectFull } from "@/lib/types";

export function ProjectRow({ project, index }: { project: ProjectFull; index: number }) {
  return <Link href={`/projects/${project.slug}`} className="project-row">
    <span className="eyebrow mono">{String(index + 1).padStart(2, "0")}</span>
    <div><h3>{project.title}</h3><p>{project.subtitle || project.short_description}</p></div>
    <span className="category mono">{project.category || "Project"}</span><span className="open"><ArrowUpRight size={24}/></span>
  </Link>;
}
