"use client";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useState } from "react";

export function Navigation() {
  const [open, setOpen] = useState(false);
  return <header className="site-header"><nav className="shell nav" aria-label="Main navigation">
    <Link className="brand" href="/" onClick={() => setOpen(false)}>WASI<span className="brand-mark">.</span></Link>
    <button className="mobile-menu" type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X size={23}/> : <Menu size={23}/>}</button>
    <div className={`nav-links ${open ? "open" : ""}`}>
      <Link href="/projects" onClick={() => setOpen(false)}><span className="nav-index mono">01</span> Projects</Link>
      <Link href="/about" onClick={() => setOpen(false)}><span className="nav-index mono">02</span> About</Link>
      <Link className="nav-contact" href="/contact" onClick={() => setOpen(false)}>Get in touch</Link>
    </div>
  </nav></header>;
}
