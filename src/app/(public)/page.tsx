import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getPublishedProjects, getSettings } from "@/lib/data";
import { Schematic } from "@/components/schematic";
import { ProjectRow } from "@/components/project-row";
import { Reveal } from "@/components/reveal";
import { InviteLanding } from "@/components/admin/invite-landing";

export default async function Home() {
  const [settings, projects] = await Promise.all([getSettings(), getPublishedProjects()]);
  const featured = projects.filter(p => p.featured).slice(0, 3);
  return <><InviteLanding />
    <section className="shell hero"><div className="hero-copy"><div className="hero-top"><span className="eyebrow mono">INDEPENDENT ENGINEERING PORTFOLIO</span><span className="mono" style={{ fontSize: ".7rem", color: "var(--muted)" }}>SYSTEMS / DIGITAL</span></div><h1 className="hero-title">Ideas into<br/><em>systems.</em></h1><div className="hero-bottom"><p className="hero-description">{settings.professional_introduction}</p><div className="actions"><Link className="button button-primary" href="/projects">Explore projects</Link><Link className="button button-quiet" href="/about">About me</Link></div></div></div><Schematic/></section>
    <section className="shell section"><Reveal className="section-heading"><span className="eyebrow mono">01 / SELECTED WORK</span><div><h2>Projects &<br/>investigations.</h2><p>Case studies from engineering, intelligent systems and software. Published work appears here as it is ready.</p></div></Reveal><div className="project-list">{featured.length ? featured.map((project, index) => <ProjectRow key={project.id} project={project} index={index}/>) : <div className="empty"><h3>Case studies are being prepared.</h3><p>Projects are currently in draft. Explore the technical interests below or get in touch.</p></div>}</div><div style={{ marginTop: 30 }}><Link className="button" href="/projects">View all projects</Link></div></section>
    <section className="shell section rule"><div className="section-heading"><span className="eyebrow mono">02 / FIELDS OF INTEREST</span><div><h2>Across disciplines.</h2><p>Areas that shape the work and questions explored in this portfolio.</p></div></div><div className="interest-grid">{settings.technical_interests.map((interest, index) => <div className="interest" key={`${interest}-${index}`}><span className="eyebrow mono">{String(index + 1).padStart(2, "0")}</span><strong>{interest}</strong></div>)}</div></section>
    <section className="about-band"><div className="shell about-grid"><span className="eyebrow mono">03 / ABOUT</span><div><h2>Curiosity, built into practice.</h2><p>{settings.about_description}</p><Link className="button" href="/about">More about me</Link></div></div></section>
    <section className="shell contact-band"><div><span className="eyebrow mono">04 / CONTACT</span><h2>Let’s connect.</h2></div><Link className="button button-primary" href="/contact">Start a conversation <ArrowUpRight size={16} style={{ marginLeft: 12 }}/></Link></section>
  </>;
}
