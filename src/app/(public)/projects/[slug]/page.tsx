import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { getPublishedProject, getPublishedProjects } from "@/lib/data";
import { ProjectRow } from "@/components/project-row";
import { siteUrl } from "@/lib/defaults";

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPublishedProject(slug);
  if (!project) return { title: "Project not found" };
  const description = project.short_description || project.subtitle || project.title;
  return { title: project.title, description, alternates: { canonical: `/projects/${slug}` }, openGraph: { title: project.title, description, url: `${siteUrl}/projects/${slug}`, images: project.project_media[0] ? [{ url: `${siteUrl}/api/media/${project.project_media[0].id}` }] : undefined }, twitter: { card: "summary_large_image", title: project.title, description } };
}
export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const [project, all] = await Promise.all([getPublishedProject(slug), getPublishedProjects()]);
  if (!project) notFound();
  const media = [...project.project_media].sort((a,b) => a.sort_order - b.sort_order);
  const sections = [
    ["overview", "Overview", project.overview], ["problem", "Problem statement", project.problem_statement],
    ["solution", "Proposed solution", project.proposed_solution], ["architecture", "System architecture", project.architecture],
    ["workflow", "Technical workflow", project.technical_workflow], ["contribution", "My contribution", project.my_contribution],
    ["implementation", "Implementation details", project.implementation_details], ["challenges", "Technical challenges", project.technical_challenges],
    ["results", "Results", project.results], ["learnings", "Learnings", project.learnings],
  ].filter(([, , content]) => Boolean(content)) as [string, string, string][];
  const related = all.filter(p => p.id !== project.id && p.category === project.category).slice(0, 2);
  return <div className="shell"><header className="case-head"><Link className="eyebrow mono" href="/projects">← ALL PROJECTS</Link><h1>{project.title}</h1>{project.subtitle && <p>{project.subtitle}</p>}</header>
    {media.length ? <div className="case-image"><Image src={`/api/media/${media[0].id}`} alt={media[0].image_alt || project.title} fill priority sizes="(max-width: 1440px) 100vw, 1440px"/></div> : <div className="image-placeholder mono" role="img" aria-label="Project image pending"><span>PROJECT IMAGE / PENDING</span></div>}
    <div className="case-meta"><div><span className="eyebrow mono">CATEGORY</span><span>{project.category || "—"}</span></div>{project.status && <div><span className="eyebrow mono">STATUS</span><span>{project.status}</span></div>}{project.start_date && <div><span className="eyebrow mono">STARTED</span><span>{project.start_date}</span></div>}</div>
    <div className="case-layout"><aside className="case-toc" aria-label="Case study contents"><span className="eyebrow mono">CONTENTS</span>{sections.map(([id, title]) => <a key={id} href={`#${id}`}>{title}</a>)}{media.length > 1 && <a href="#gallery">Gallery</a>}</aside><article>
      {sections.map(([id, title, content]) => <section className="case-section" id={id} key={id}><h2>{title}</h2><p>{content}</p></section>)}
      {project.project_technologies.length > 0 && <section className="case-section"><h2>Technologies</h2><div className="tags">{project.project_technologies.map(t => <span className="tag mono" key={t.id}>{t.technology_name}</span>)}</div></section>}
      {media.length > 1 && <section className="case-section" id="gallery"><h2>Gallery</h2><div className="gallery">{media.slice(1).map(item => <figure key={item.id}><div className="case-image"><Image src={`/api/media/${item.id}`} alt={item.image_alt || project.title} fill sizes="(max-width: 900px) 100vw, 820px"/></div>{item.caption && <figcaption>{item.caption}</figcaption>}</figure>)}</div></section>}
      {(project.github_url || project.live_demo_url || project.project_links.length > 0) && <section className="case-section"><h2>Project links</h2><div className="actions">{project.github_url && <a className="button" href={project.github_url} target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight size={16}/></a>}{project.live_demo_url && <a className="button" href={project.live_demo_url} target="_blank" rel="noopener noreferrer">Live demo <ArrowUpRight size={16}/></a>}{project.project_links.map(link => <a className="button" key={link.id} href={link.url} target="_blank" rel="noopener noreferrer">{link.label} <ArrowUpRight size={16}/></a>)}</div></section>}
    </article></div>{related.length > 0 && <section className="section rule"><div className="section-heading"><span className="eyebrow mono">CONTINUE READING</span><h2>Related projects.</h2></div><div className="project-list">{related.map((p,i) => <ProjectRow key={p.id} project={p} index={i}/>)}</div></section>}</div>;
}
