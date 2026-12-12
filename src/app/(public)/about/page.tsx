import type { Metadata } from "next";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = { title: "About", description: "Learn about WASI's technical interests and skills.", alternates: { canonical: "/about" }, openGraph: { url: "/about" } };
export default async function AboutPage() {
  const settings = await getSettings();
  const groups: [string, string[]][] = [
    ["Technical interests", settings.technical_interests], ["Skills", settings.skills],
    ["Programming languages", settings.programming_languages], ["Hardware & software tools", settings.tools],
    ["Education", settings.education], ["Learning interests", settings.learning_interests],
  ];
  return <div className="shell"><header className="page-head"><span className="eyebrow mono">PROFILE / WASI</span><h1>About.</h1><p>{settings.professional_introduction}</p></header><div className="case-layout"><aside className="case-toc"><span className="eyebrow mono">PROFILE</span>{settings.availability_status && <span>{settings.availability_status}</span>}</aside><article><section className="case-section"><h2>Introduction</h2><p>{settings.about_description}</p></section>{groups.filter(([, items]) => items.length).map(([title, items]) => <section className="case-section" key={title}><h2>{title}</h2><div className="tags">{items.map((item,i) => <span className="tag" key={`${item}-${i}`}>{item}</span>)}</div></section>)}</article></div></div>;
}
