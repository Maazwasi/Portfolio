import Link from "next/link";
import type { SiteSettings } from "@/lib/types";

export function Footer({ settings }: { settings: SiteSettings }) {
  return <footer className="shell site-footer"><div><Link className="brand" href="/">WASI<span className="brand-mark">.</span></Link><p className="mono">ENGINEERING / EXPLORATION / SYSTEMS</p></div><div>© {new Date().getFullYear()} {settings.display_name}</div><div><Link href="/projects">Projects</Link> · <Link href="/about">About</Link> · <Link href="/contact">Contact</Link></div></footer>;
}
