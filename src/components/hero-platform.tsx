"use client";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, Cpu, Radio, TrainFront } from "lucide-react";
import { motion } from "motion/react";
import type { SiteSettings } from "@/lib/types";

export function HeroPlatform({ settings, projectCount }: { settings: SiteSettings; projectCount: number }) {
  const educationLabel = settings.education.length
    ? settings.education[0]
    : "B.E. Electronics & Telecommunication (ENTC)";

  const availabilityLabel = settings.availability_status || "Open to Engineering Roles & Collabs";

  return (
    <section className="hero-platform rail-grid-bg">
      <div className="shell hero-grid">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="platform-pill mono">
            <span className="signal-dot" aria-hidden="true" />
            <span>PLATFORM 01 · ENTC STUDENT · SYSTEMS & EMBEDDED</span>
          </div>

          <h1 className="hero-name">
            Mohammad
            <br />
            Maaz <em>Wasi.</em>
          </h1>

          <p className="hero-role mono">
            Electronics &amp; Telecommunication (ENTC) Engineering Student
          </p>

          <p className="hero-bio">
            {settings.professional_introduction !== "Engineering ideas, thoughtfully built."
              ? settings.professional_introduction
              : "Building autonomous robotics, GNSS-IMU sensor fusion, edge AI pipelines, and full-stack engineering software—engineered from hardware signals up to clean interfaces."}
          </p>

          <div className="hero-specs">
            <div className="hero-spec-card">
              <span className="mono">DISCIPLINE</span>
              <strong>{educationLabel}</strong>
            </div>
            <div className="hero-spec-card">
              <span className="mono">CORE DOMAINS</span>
              <strong>Robotics · Edge AI · Embedded</strong>
            </div>
            <div className="hero-spec-card">
              <span className="mono">DISPATCH STATUS</span>
              <strong>{availabilityLabel}</strong>
            </div>
          </div>

          <div className="actions">
            <a className="button button-primary" href="#train-track">
              Board the Train <ArrowDown size={16} />
            </a>
            <Link className="button button-quiet" href="/projects">
              All Projects <ArrowUpRight size={16} />
            </Link>
          </div>
        </motion.div>

        <motion.aside
          className="telemetry-board"
          aria-label="Train Consist Dispatch Board"
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              paddingBottom: 14,
              borderBottom: "1px solid var(--rail-line)",
              marginBottom: 18,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <TrainFront size={16} color="var(--rail-amber)" />
              <span className="mono" style={{ fontSize: "0.74rem", fontWeight: 700 }}>
                CONSIST // WASI-EXP
              </span>
            </div>
            <span className="mono" style={{ fontSize: "0.7rem", color: "var(--rail-cyan)" }}>
              SCROLL TO ADVANCE
            </span>
          </div>

          <div style={{ display: "grid", gap: 12 }}>
            {[
              {
                car: "CAR 01",
                title: "About Me",
                meta: "ENTC Profile · Skills · Stack",
                accent: "var(--rail-amber)",
                icon: Cpu,
              },
              {
                car: "CAR 02",
                title: "My Projects",
                meta: `${projectCount > 0 ? projectCount : 3} Engineering Systems`,
                accent: "var(--rail-cyan)",
                icon: TrainFront,
              },
              {
                car: "CAR 03",
                title: "Contact Us",
                meta: "Direct Dispatch & Links",
                accent: "var(--rail-green)",
                icon: Radio,
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.car}
                  href="#train-track"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 14,
                    padding: "14px 16px",
                    border: "1px solid var(--rail-line)",
                    background: "var(--rail-bg)",
                    transition: "border-color 0.2s",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <span
                      className="mono"
                      style={{
                        fontSize: "0.7rem",
                        padding: "4px 8px",
                        border: `1px solid ${item.accent}`,
                        color: item.accent,
                      }}
                    >
                      0{idx + 1}
                    </span>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: "0.95rem" }}>{item.title}</div>
                      <div className="mono" style={{ fontSize: "0.7rem", color: "var(--rail-muted)", marginTop: 2 }}>
                        {item.meta}
                      </div>
                    </div>
                  </div>
                  <Icon size={16} color={item.accent} />
                </a>
              );
            })}
          </div>

          <div
            style={{
              marginTop: 18,
              paddingTop: 14,
              borderTop: "1px solid var(--rail-line)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontSize: "0.7rem",
              color: "var(--rail-muted)",
            }}
            className="mono"
          >
            <span>TRACK: MAINLINE-01</span>
            <span style={{ color: "var(--rail-green)" }}>● SIGNAL CLEAR</span>
          </div>
        </motion.aside>
      </div>
    </section>
  );
}
