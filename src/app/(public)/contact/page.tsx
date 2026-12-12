import type { Metadata } from "next";
import { getSettings } from "@/lib/data";
import { ContactForm } from "@/components/contact-form";

export const metadata: Metadata = { title: "Contact", description: "Contact WASI about engineering projects and collaboration.", alternates: { canonical: "/contact" }, openGraph: { url: "/contact" } };
export default async function ContactPage() {
  const settings = await getSettings();
  return <div className="shell"><header className="page-head"><span className="eyebrow mono">CONTACT / START A CONVERSATION</span><h1>Get in touch.</h1><p>Have a project, question or idea to discuss? Send a note below.</p></header><div className="contact-layout"><div><h2>Good work starts with a conversation.</h2><p>Use the form and I’ll receive your message in the private dashboard.</p>{settings.email && <p><a href={`mailto:${settings.email}`}>{settings.email}</a></p>}{Object.entries(settings.social_links).filter(([,url]) => Boolean(url)).map(([name,url]) => <p key={name}><a href={url} target="_blank" rel="noopener noreferrer">{name}</a></p>)}</div><ContactForm/></div></div>;
}
