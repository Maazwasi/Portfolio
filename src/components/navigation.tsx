"use client";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useState } from "react";

export function Navigation() {
  const [open, setOpen] = useState(false);

  return (
    <header className="site-header">
      <nav className="shell nav" aria-label="Main navigation">
        <Link className="brand" href="/" onClick={() => setOpen(false)} style={{ fontSize: "1.45rem", letterSpacing: "0.02em" }}>
          <span className="signal-dot" aria-hidden="true" />
          <span className="serif-magic" style={{ fontWeight: 800 }}>
            PLATFORM <span className="brand-mark">9¾</span>
          </span>
        </Link>

        <button
          className="mobile-menu"
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={23} /> : <Menu size={23} />}
        </button>

        <div className={`nav-links ${open ? "open" : ""}`}>
          <Link href="/" onClick={() => setOpen(false)}>
            <span className="nav-index mono">00</span> Train
          </Link>
          <Link href="/about" onClick={() => setOpen(false)}>
            <span className="nav-index mono">01</span> About
          </Link>
          <Link href="/projects" onClick={() => setOpen(false)}>
            <span className="nav-index mono">02</span> Projects
          </Link>
          <Link className="nav-contact mono" href="/contact" onClick={() => setOpen(false)}>
            03 // Contact
          </Link>
        </div>
      </nav>
    </header>
  );
}
