"use client";
import Link from "next/link";
import type { SiteSettings } from "@/lib/types";

function Sparkle({ color }: { color: string }) {
  return (
    <svg
      width="36"
      height="36"
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <path
        d="M18 0C18.9 10.6 25.4 17.1 36 18C25.4 18.9 18.9 25.4 18 36C17.1 25.4 10.6 18.9 0 18C10.6 17.1 17.1 10.6 18 0Z"
        fill={color}
      />
    </svg>
  );
}

export function Footer({ settings }: { settings: SiteSettings }) {
  const topPhrases = ["MOHAMMAD MAAZ WASI", "ENTC ENGINEERING", "WASI PORTFOLIO"];
  const bottomPhrases = ["ROBOTICS & EDGE AI", "EMBEDDED SYSTEMS", "SENSOR FUSION"];

  return (
    <div className="closing-band">
      {/* Dual kinetic typography marquee matching reference screenshot */}
      <div style={{ display: "grid", gap: 6, paddingBottom: "clamp(36px, 5vw, 60px)" }}>
        <div className="marquee-viewport" aria-hidden="true">
          <div className="marquee-track marquee-track-left">
            {[...topPhrases, ...topPhrases].map((phrase, idx) => (
              <span className="marquee-item marquee-filled" key={`top-${idx}`}>
                <span>{phrase}</span>
                <Sparkle color="#D9541E" />
              </span>
            ))}
          </div>
        </div>

        <div className="marquee-viewport" aria-hidden="true">
          <div className="marquee-track marquee-track-right">
            {[...bottomPhrases, ...bottomPhrases].map((phrase, idx) => (
              <span className="marquee-item marquee-outline" key={`bot-${idx}`}>
                <span>{phrase}</span>
                <Sparkle color="#F3EEE3" />
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Station Plate Bar */}
      <footer className="site-footer">
        <div
          className="shell"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 20,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 18, flexWrap: "wrap" }}>
            <Link className="brand" href="/">
              <span>
                WASI<span className="brand-mark">.</span>
              </span>
            </Link>
            <span className="mono" style={{ fontSize: "0.7rem", letterSpacing: "0.14em" }}>
              ENTC / ROBOTICS / EDGE AI / SYSTEMS
            </span>
          </div>

          <div
            className="mono"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
              flexWrap: "wrap",
              fontSize: "0.72rem",
              letterSpacing: "0.08em",
            }}
          >
            <span>© {new Date().getFullYear()} {settings.display_name} · MOHAMMAD MAAZ WASI</span>
            <span aria-hidden="true">·</span>
            <Link href="/about">About</Link>
            <Link href="/projects">Projects</Link>
            <Link href="/contact">Contact</Link>
          </div>

          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="mono"
            style={{
              background: "transparent",
              border: 0,
              color: "var(--rail-muted)",
              fontSize: "0.72rem",
              letterSpacing: "0.14em",
              padding: "4px 0",
            }}
          >
            BACK TO THE START ↑
          </button>
        </div>
      </footer>
    </div>
  );
}
