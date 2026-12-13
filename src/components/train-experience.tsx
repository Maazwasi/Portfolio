"use client";
import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import {
  ArrowDown,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Cpu,
  ExternalLink,
  FolderGit2,
  GraduationCap,
  Mail,
  Sparkles,
  TrainFront,
  User,
  Wrench,
} from "lucide-react";
import type { ProjectFull, SiteSettings } from "@/lib/types";
import { ANCHOR_INDEX, scrollToTrainAnchor, type TrainAnchorId } from "@/lib/train-scroll";
import { TrainSceneCanvas } from "@/components/train-scene-canvas";
import { ContactForm } from "@/components/contact-form";
import { WizardingBackdrop } from "@/components/wizarding-backdrop";

interface ShowcaseProject {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  short_description: string;
  category: string;
  techs: string[];
  websiteUrl: string | null;
  isDraftPreview?: boolean;
}

/**
 * External website URLs per project slug.
 * Add URLs for SWARMX and Intelligent Dead Reckoning here anytime,
 * or set "live_demo_url" / "project_links" in the Admin CMS.
 */
const PROJECT_WEBSITE_LINKS: Record<string, string> = {
  spin: "https://spin.niketandoes.me/",
  swarmx: "",
  "intelligent-dead-reckoning": "",
};

const FALLBACK_PROJECTS: ShowcaseProject[] = [
  {
    id: "swarmx-preview",
    slug: "swarmx",
    title: "SWARMX",
    subtitle: "Intelligent Multi-AMR Fleet Coordination System",
    short_description:
      "ROS 2 multi-agent autonomous mobile robot fleet coordination with deterministic A* warehouse routing, LiDAR obstacle avoidance, and peer-to-peer negotiation.",
    category: "Robotics",
    techs: ["ROS 2", "Python", "Gazebo", "A* Planning", "LiDAR", "TF2"],
    websiteUrl: PROJECT_WEBSITE_LINKS["swarmx"] || null,
    isDraftPreview: true,
  },
  {
    id: "idr-preview",
    slug: "intelligent-dead-reckoning",
    title: "Intelligent Dead Reckoning",
    subtitle: "Edge AI-Based GNSS-IMU Sensor Fusion",
    short_description:
      "Maintains reliable positioning during GNSS outages by fusing IMU dead reckoning through an adaptive Extended Kalman Filter and Edge AI MLP classifier.",
    category: "Navigation",
    techs: ["Python", "ROS 2", "GNSS", "IMU", "EKF", "Edge AI"],
    websiteUrl: PROJECT_WEBSITE_LINKS["intelligent-dead-reckoning"] || null,
    isDraftPreview: true,
  },
  {
    id: "spin-preview",
    slug: "spin",
    title: "SPIN",
    subtitle: "Symbiotic Public Infrastructure Network",
    short_description:
      "AI-assisted civic infrastructure intelligence layer for multilingual issue reporting, public demand aggregation, and automated department routing.",
    category: "Civic Tech",
    techs: ["Python", "Firebase", "Firestore", "AI/NLP", "Web Dev"],
    websiteUrl: PROJECT_WEBSITE_LINKS["spin"] || null,
    isDraftPreview: true,
  },
];

function computeCardVisibility(u: number, inIdx: number, psIdx: number): number {
  // Popup only begins unrolling AFTER doors are 100% open and camera is inside (inIdx)
  const fadeStart = inIdx - 0.02;
  const fullStart = inIdx + 0.32;
  const fullEnd = psIdx + 0.05;
  // Finishes rolling shut BEFORE doors start closing (psIdx + 0.40)
  const fadeEnd = psIdx + 0.35;

  if (u <= fadeStart || u >= fadeEnd) return 0;
  if (u < fullStart) return (u - fadeStart) / Math.max(0.01, fullStart - fadeStart);
  if (u <= fullEnd) return 1;
  return 1 - (u - fullEnd) / Math.max(0.01, fadeEnd - fullEnd);
}

function resolveProjectWebsite(p: ProjectFull): string | null {
  if (PROJECT_WEBSITE_LINKS[p.slug]) return PROJECT_WEBSITE_LINKS[p.slug];
  if (p.live_demo_url) return p.live_demo_url;
  const links = p.project_links || [];
  const preferred =
    links.find((l) => /live|web|site|demo|app/i.test(l.label)) || links[0];
  return preferred?.url || p.github_url || null;
}

function HogwartsCrest({ subtitle }: { subtitle: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", marginBottom: 14 }}>
      <svg width="56" height="62" viewBox="0 0 64 72" fill="none" aria-hidden="true">
        {/* Outer Shield */}
        <path
          d="M8 6 H56 V34 C56 50 32 62 32 62 C32 62 8 50 8 34 Z"
          fill="#F3EEE3"
          stroke="#111111"
          strokeWidth="2.4"
        />
        {/* 4 Quarter Divisions */}
        <line x1="32" y1="6" x2="32" y2="61" stroke="#111111" strokeWidth="1.5" />
        <line x1="8" y1="30" x2="56" y2="30" stroke="#111111" strokeWidth="1.5" />
        {/* Corner Quadrant Accents */}
        <circle cx="20" cy="18" r="4.5" fill="#D9541E" />
        <path d="M44 13 L48 22 L40 22 Z" fill="#111111" />
        <rect x="16" y="36" width="8" height="8" fill="#111111" />
        <path d="M44 35 L48 40 L44 45 L40 40 Z" fill="#D9541E" />
        {/* Center 'W' Medallion */}
        <circle cx="32" cy="30" r="10.5" fill="#111111" stroke="#F3EEE3" strokeWidth="1.5" />
        <text
          x="32"
          y="34.5"
          textAnchor="middle"
          fill="#F3EEE3"
          fontSize="12"
          fontWeight="800"
          fontFamily="var(--font-serif), Georgia, serif"
        >
          W
        </text>
        {/* Bottom Motto Scroll */}
        <path d="M4 58 Q32 68 60 58 L57 67 Q32 74 7 67 Z" fill="#D9541E" stroke="#111111" strokeWidth="1.5" />
      </svg>
      <div className="serif-magic" style={{ fontSize: "0.72rem", fontWeight: 700, color: "#111111", letterSpacing: "0.14em", marginTop: 4 }}>
        {subtitle}
      </div>
    </div>
  );
}

function ScrollRoller({
  position,
  rollerRef,
}: {
  position: "top" | "bottom";
  rollerRef: React.RefObject<HTMLDivElement | null>;
}) {
  return (
    <div
      ref={rollerRef}
      className="scroll-roller"
      data-roller={position}
      aria-hidden="true"
      style={{
        marginBottom: position === "top" ? -8 : 0,
        marginTop: position === "bottom" ? -8 : 0,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
        <span className="scroll-roller-cap" />
        <span className="scroll-roller-ring" />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
        <span className="scroll-roller-ring" />
        <span className="scroll-roller-cap" />
      </div>
    </div>
  );
}

function WaxSealFooter({ label }: { label: string }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: 12,
        marginTop: 18,
        paddingTop: 14,
        borderTop: "1px solid rgba(17, 17, 17, 0.2)",
      }}
    >
      <div>
        <div className="serif-magic" style={{ fontSize: "0.86rem", fontWeight: 700, color: "#111111" }}>
          Yours sincerely,
        </div>
        <div className="serif-magic" style={{ fontSize: "1.02rem", fontWeight: 800, color: "#D9541E", marginTop: 2 }}>
          Mohammad Maaz Wasi
        </div>
        <div className="mono" style={{ fontSize: "0.66rem", color: "rgba(17,17,17,0.65)", marginTop: 2 }}>
          {label}
        </div>
      </div>

      {/* Burnt Orange Wax Seal */}
      <div
        aria-hidden="true"
        style={{
          width: 44,
          height: 44,
          borderRadius: "999px",
          background: "radial-gradient(circle at 35% 35%, #ee6b36 0%, #D9541E 65%, #9d370f 100%)",
          border: "2px solid #111111",
          display: "grid",
          placeItems: "center",
          boxShadow: "0 4px 10px rgba(17,17,17,0.28)",
          color: "#F3EEE3",
          fontFamily: "var(--font-serif), Georgia, serif",
          fontWeight: 800,
          fontSize: "1.1rem",
        }}
      >
        W
      </div>
    </div>
  );
}

export function TrainExperience({
  settings,
  projects,
}: {
  settings: SiteSettings;
  projects: ProjectFull[];
}) {
  const [activeStation, setActiveStation] = useState<"hero" | "d1in" | "d2in" | "d3in">("hero");
  const [projectIndex, setProjectIndex] = useState(0);

  const heroWrapRef = useRef<HTMLDivElement>(null);
  const car1WrapRef = useRef<HTMLDivElement>(null);
  const car1Ref = useRef<HTMLDivElement>(null);
  const car1TopRollerRef = useRef<HTMLDivElement>(null);
  const car1BotRollerRef = useRef<HTMLDivElement>(null);

  const car2WrapRef = useRef<HTMLDivElement>(null);
  const car2Ref = useRef<HTMLDivElement>(null);
  const car2TopRollerRef = useRef<HTMLDivElement>(null);
  const car2BotRollerRef = useRef<HTMLDivElement>(null);

  const car3WrapRef = useRef<HTMLDivElement>(null);
  const car3Ref = useRef<HTMLDivElement>(null);
  const car3TopRollerRef = useRef<HTMLDivElement>(null);
  const car3BotRollerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroWrapRef,
    offset: ["start start", "end start"],
  });
  const heroBgOpacity = useTransform(heroScroll, [0, 0.55, 0.92], [1, 0.65, 0]);
  const heroContentOpacity = useTransform(heroScroll, [0, 0.45, 0.8], [1, 0.85, 0]);
  const heroContentScale = useTransform(heroScroll, [0, 0.8], [1, 0.94]);
  const heroContentY = useTransform(heroScroll, [0, 0.8], [0, -48]);

  const educationList = settings.education.length
    ? settings.education
    : ["B.E. Electronics & Telecommunication (ENTC)"];
  const availabilityLabel = settings.availability_status || "Open to Engineering Roles & Collabs";

  const technicalInterests = settings.technical_interests.length
    ? settings.technical_interests
    : [
        "Robotics & Autonomous Systems",
        "Edge AI & Sensor Fusion",
        "Embedded Systems & IoT",
        "Full-Stack Engineering",
      ];

  const skills = settings.skills.length
    ? settings.skills
    : [
        "Autonomous Navigation",
        "Sensor Fusion (EKF)",
        "Embedded C / C++",
        "ROS 2 Architecture",
        "Edge AI / MLP",
        "Full-Stack Web Systems",
      ];

  const languages = settings.programming_languages.length
    ? settings.programming_languages
    : ["Python", "C / C++", "TypeScript", "SQL"];

  const tools = settings.tools.length
    ? settings.tools
    : ["ROS 2", "Gazebo", "Linux", "Next.js", "Supabase", "Git"];

  const showcaseItems: ShowcaseProject[] = projects.length
    ? projects.map((p) => ({
        id: p.id,
        slug: p.slug,
        title: p.title,
        subtitle: p.subtitle ?? "",
        short_description: p.short_description ?? "",
        category: p.category ?? "Engineering",
        techs: p.project_technologies.map((t) => t.technology_name),
        websiteUrl: resolveProjectWebsite(p),
      }))
    : FALLBACK_PROJECTS;

  const totalProjects = showcaseItems.length;
  const safeIndex = ((projectIndex % totalProjects) + totalProjects) % totalProjects;
  const prevIndex = (safeIndex - 1 + totalProjects) % totalProjects;
  const nextIndex = (safeIndex + 1) % totalProjects;

  const activeProj = showcaseItems[safeIndex];
  const prevProj = showcaseItems[prevIndex];
  const nextProj = showcaseItems[nextIndex];

  const rotatePrev = () => setProjectIndex((i) => (i - 1 + totalProjects) % totalProjects);
  const rotateNext = () => setProjectIndex((i) => (i + 1) % totalProjects);

  const socials = Object.entries(settings.social_links).filter(([, url]) => Boolean(url));

  const applyScrollParchmentStyle = (
    wrapEl: HTMLDivElement | null,
    sheetEl: HTMLDivElement | null,
    topRollerEl: HTMLDivElement | null,
    botRollerEl: HTMLDivElement | null,
    vis: number,
  ) => {
    const clamped = Math.max(0, Math.min(1, vis));
    const fade = Math.min(1, clamped * 1.85);
    const clipInset = (1 - clamped) * 44;
    const rollerTravel = (1 - clamped) * 130;

    if (wrapEl) {
      wrapEl.style.visibility = clamped <= 0.01 ? "hidden" : "visible";
      wrapEl.style.opacity = String(fade);
      wrapEl.style.transform = `translate3d(0, ${(1 - clamped) * 14}px, 0) scale(${0.95 + clamped * 0.05})`;
      wrapEl.style.pointerEvents = clamped > 0.35 ? "auto" : "none";
    }
    if (sheetEl) {
      sheetEl.style.clipPath = `inset(${clipInset}% 0% ${clipInset}% 0%)`;
    }
    if (topRollerEl) {
      topRollerEl.style.transform = `translate3d(0, ${rollerTravel}px, 0)`;
    }
    if (botRollerEl) {
      botRollerEl.style.transform = `translate3d(0, ${-rollerTravel}px, 0)`;
    }
  };

  const handleTimelineChange = useCallback((u: number) => {
    const v1 = computeCardVisibility(u, ANCHOR_INDEX.d1in, ANCHOR_INDEX.d1ps);
    const v2 = computeCardVisibility(u, ANCHOR_INDEX.d2in, ANCHOR_INDEX.d2ps);
    const v3 = computeCardVisibility(u, ANCHOR_INDEX.d3in, ANCHOR_INDEX.d3ps);

    applyScrollParchmentStyle(
      car1WrapRef.current,
      car1Ref.current,
      car1TopRollerRef.current,
      car1BotRollerRef.current,
      v1,
    );
    applyScrollParchmentStyle(
      car2WrapRef.current,
      car2Ref.current,
      car2TopRollerRef.current,
      car2BotRollerRef.current,
      v2,
    );
    applyScrollParchmentStyle(
      car3WrapRef.current,
      car3Ref.current,
      car3TopRollerRef.current,
      car3BotRollerRef.current,
      v3,
    );

    const nextStation =
      u < ANCHOR_INDEX.d1 - 0.3
        ? "hero"
        : u < ANCHOR_INDEX.d2 - 0.4
          ? "d1in"
          : u < ANCHOR_INDEX.d3 - 0.4
            ? "d2in"
            : "d3in";

    setActiveStation((prev) => (prev === nextStation ? prev : nextStation));
  }, []);

  const railNodes: Array<{ id: TrainAnchorId; key: "hero" | "d1in" | "d2in" | "d3in"; label: string }> = [
    { id: "hero", key: "hero", label: "INTRO" },
    { id: "d1ps", key: "d1in", label: "ABOUT ME" },
    { id: "d2ps", key: "d2in", label: "PROJECTS" },
    { id: "d3ps", key: "d3in", label: "CONTACT" },
  ];

  const getProjectHref = (proj: ShowcaseProject): string | null => {
    if (proj.websiteUrl) return proj.websiteUrl;
    if (!proj.isDraftPreview) return `/projects/${proj.slug}`;
    return null;
  };

  return (
    <div style={{ position: "relative" }}>
      {/* Fixed 3D WebGL Hogwarts Express on Stone Viaduct */}
      <TrainSceneCanvas key="hogwarts-viaduct-v4" onTimelineChange={handleTimelineChange} />

      {/* Right-side Vertical Track Progress HUD */}
      <aside className="vertical-rail-hud" aria-label="Section progress track">
        {railNodes.map((node) => {
          const active = activeStation === node.key;
          return (
            <button
              key={node.key}
              type="button"
              className="rail-node-btn"
              data-active={active}
              onClick={() => scrollToTrainAnchor(node.id)}
              aria-label={`Jump to ${node.label}`}
            >
              <span className="rail-node-label mono">{node.label}</span>
              <span className="rail-node-dot" aria-hidden="true" />
            </button>
          );
        })}
      </aside>

      {/* ============================================================ */}
      {/* LANDING HERO WITH SMOOTH DISSOLVE INTO THE 3D TRAIN          */}
      {/* ============================================================ */}
      <div
        ref={heroWrapRef}
        data-anchor="hero"
        data-align="0.25"
        style={{ position: "relative", height: "145vh", zIndex: 25 }}
      >
        <div
          style={{
            position: "sticky",
            top: 72,
            height: "calc(100vh - 72px)",
            display: "flex",
            alignItems: "center",
            overflow: "hidden",
          }}
        >
          {/* Translucent Cream #F3EEE3 Marauder's Map wash so Hogwarts Express & Viaduct show clearly behind Hero */}
          <motion.div
            style={{
              position: "absolute",
              inset: 0,
              opacity: heroBgOpacity,
              background:
                "linear-gradient(90deg, rgba(243, 238, 227, 0.72) 0%, rgba(243, 238, 227, 0.40) 52%, rgba(243, 238, 227, 0.12) 100%)",
              pointerEvents: "none",
            }}
          >
            <WizardingBackdrop />
          </motion.div>

          <motion.div
            className="shell hero-grid"
            style={{
              position: "relative",
              zIndex: 2,
              opacity: heroContentOpacity,
              scale: heroContentScale,
              y: heroContentY,
            }}
          >
            <div>
              <div className="platform-pill mono">
                <span className="signal-dot" aria-hidden="true" />
                <span>PLATFORM 9¾ · ENTC ENGINEERING ARCHIVE</span>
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
                  : "I design and build autonomous robotics, GNSS-IMU sensor fusion, edge AI pipelines, and full-stack engineering software—from embedded hardware signals to crisp web systems."}
              </p>

              <div className="hero-specs">
                <div className="hero-spec-card">
                  <span className="mono">DISCIPLINE</span>
                  <strong>{educationList[0]}</strong>
                </div>
                <div className="hero-spec-card">
                  <span className="mono">CORE DOMAINS</span>
                  <strong>Robotics · Edge AI · Embedded</strong>
                </div>
                <div className="hero-spec-card">
                  <span className="mono">STATUS</span>
                  <strong>{availabilityLabel}</strong>
                </div>
              </div>

              <div className="actions">
                <button
                  type="button"
                  className="button button-primary"
                  onClick={() => scrollToTrainAnchor("d1ps")}
                >
                  Board Hogwarts Express <ArrowDown size={16} />
                </button>
                <Link className="button button-quiet" href="/projects">
                  Explore Projects <ArrowUpRight size={16} />
                </Link>
              </div>
            </div>

            <aside className="telemetry-board" aria-label="Route manifest">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  paddingBottom: 14,
                  borderBottom: "1px solid #111111",
                  marginBottom: 18,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <TrainFront size={16} color="#D9541E" />
                  <span className="mono" style={{ fontSize: "0.74rem", fontWeight: 700, color: "#111111" }}>
                    EXPRESS 5972 // 3 CARRIAGES
                  </span>
                </div>
                <span className="mono" style={{ fontSize: "0.7rem", color: "#D9541E", fontWeight: 700 }}>
                  SCROLL TO BOARD
                </span>
              </div>

              <div style={{ display: "grid", gap: 12 }}>
                {[
                  {
                    anchor: "d1ps" as TrainAnchorId,
                    num: "01",
                    title: "Car 01 · About Me",
                    desc: "Full ENTC profile, skills, languages & details",
                  },
                  {
                    anchor: "d2ps" as TrainAnchorId,
                    num: "02",
                    title: "Car 02 · My Projects",
                    desc: "Circular project showcase + external live links",
                  },
                  {
                    anchor: "d3ps" as TrainAnchorId,
                    num: "03",
                    title: "Car 03 · Contact Us",
                    desc: "Send a direct dispatch or connect online",
                  },
                ].map((car) => (
                  <button
                    key={car.num}
                    type="button"
                    onClick={() => scrollToTrainAnchor(car.anchor)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 14,
                      width: "100%",
                      textAlign: "left",
                      padding: "14px 16px",
                      border: "1px solid #111111",
                      background: "rgba(243, 238, 227, 0.76)",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <span
                        className="mono"
                        style={{
                          fontSize: "0.7rem",
                          fontWeight: 700,
                          padding: "4px 8px",
                          border: "1px solid #D9541E",
                          color: "#D9541E",
                        }}
                      >
                        {car.num}
                      </span>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: "0.95rem", color: "#111111" }}>
                          {car.title}
                        </div>
                        <div className="mono" style={{ fontSize: "0.7rem", color: "rgba(17,17,17,0.68)", marginTop: 2 }}>
                          {car.desc}
                        </div>
                      </div>
                    </div>
                    <ArrowUpRight size={15} color="#D9541E" />
                  </button>
                ))}
              </div>
            </aside>
          </motion.div>
        </div>
      </div>

      {/* ============================================================ */}
      {/* 3D TRAIN STAGE STARTS HERE                                   */}
      {/* ============================================================ */}
      <div style={{ position: "relative", zIndex: 10 }}>
        {/* Camera Sweep: Train Pulls Into Focus */}
        <div
          data-anchor="departed"
          data-align="0.5"
          style={{
            height: "55vh",
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
            paddingBottom: 32,
            pointerEvents: "none",
          }}
        >
          <div
            className="mono"
            style={{
              padding: "8px 16px",
              background: "#111111",
              border: "1px solid #D9541E",
              fontSize: "0.72rem",
              fontWeight: 700,
              color: "#F3EEE3",
              letterSpacing: "0.14em",
            }}
          >
            BOARDING CAR 01 // ABOUT ME ↓
          </div>
        </div>

        {/* CAR 01: ABOUT ME — RICH STRUCTURED PROFILE WITH HEADLINES */}
        <div data-anchor="d1" data-align="0.5" style={{ height: "42vh" }} aria-hidden="true" />

        <section style={{ position: "relative", minHeight: "140vh" }}>
          <div
            style={{
              position: "sticky",
              top: 82,
              minHeight: "calc(100vh - 104px)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              paddingInline: 24,
              pointerEvents: "none",
            }}
          >
            <div ref={car1WrapRef} className="parchment-wrap" style={{ opacity: 0, visibility: "hidden", pointerEvents: "none" }}>
              <ScrollRoller position="top" rollerRef={car1TopRollerRef} />
              <div ref={car1Ref} className="cabin-panel">
                <div className="parchment-inner-border">
                  <HogwartsCrest subtitle="CARRIAGE 01 · SCHOOL OF ENTC & SYSTEMS" />

                  <div style={{ display: "grid", gap: 18 }}>
                    {/* Letter Header */}
                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        justifyContent: "space-between",
                        alignItems: "flex-end",
                        gap: 14,
                        paddingBottom: 14,
                        borderBottom: "1px solid rgba(17,17,17,0.22)",
                      }}
                    >
                      <div>
                        <span className="eyebrow mono">CAR 01 // ABOUT ME</span>
                        <h2
                          className="serif-magic"
                          style={{
                            margin: "6px 0 4px",
                            fontSize: "clamp(1.6rem, 2.6vw, 2.3rem)",
                            lineHeight: 1.08,
                            fontWeight: 800,
                            color: "#111111",
                          }}
                        >
                          Mohammad Maaz Wasi
                        </h2>
                        <div
                          className="mono"
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 8,
                            fontSize: "0.76rem",
                            fontWeight: 700,
                            color: "#D9541E",
                          }}
                        >
                          <GraduationCap size={15} /> {educationList.join(" · ")}
                        </div>
                      </div>
                      <Link className="button" href="/about">
                        Full ENTC Dossier <ArrowUpRight size={15} />
                      </Link>
                    </div>

                    {/* Detailed Info + Structured Skill Headlines */}
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
                        gap: 18,
                        alignItems: "start",
                      }}
                    >
                      <div style={{ display: "grid", gap: 14 }}>
                        <div
                          style={{
                            padding: 16,
                            border: "1px solid #111111",
                            background: "rgba(234, 227, 212, 0.72)",
                          }}
                        >
                          <div
                            className="mono"
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 8,
                              fontSize: "0.72rem",
                              fontWeight: 700,
                              color: "#D9541E",
                              marginBottom: 8,
                            }}
                          >
                            <User size={14} /> PROFILE &amp; BACKGROUND
                          </div>
                          <p style={{ margin: "0 0 10px", color: "#111111", lineHeight: 1.65, fontSize: "0.93rem" }}>
                            {settings.about_description !==
                            "This portfolio is taking shape. Explore the projects and technical interests here, and check back as the case studies develop."
                              ? settings.about_description
                              : "I am Mohammad Maaz Wasi, an Electronics & Telecommunication (ENTC) engineering student focused on building intelligent, reliable systems where hardware signals meet software logic."}
                          </p>
                          <p style={{ margin: 0, color: "rgba(17,17,17,0.74)", lineHeight: 1.6, fontSize: "0.88rem" }}>
                            My engineering work spans multi-robot fleet coordination in ROS 2 and Gazebo, GNSS-denied inertial dead reckoning with Extended Kalman Filters and Edge AI, embedded IoT architectures, and full-stack web dashboards.
                          </p>
                        </div>

                        <div
                          style={{
                            padding: 16,
                            border: "1px solid #111111",
                            background: "rgba(234, 227, 212, 0.72)",
                          }}
                        >
                          <div
                            className="mono"
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 8,
                              fontSize: "0.72rem",
                              fontWeight: 700,
                              color: "#D9541E",
                              marginBottom: 10,
                            }}
                          >
                            <Sparkles size={14} /> FOCUS AREAS &amp; INTERESTS
                          </div>
                          <div className="tags">
                            {technicalInterests.slice(0, 6).map((interest) => (
                              <span className="tag mono" style={{ background: "#F3EEE3" }} key={interest}>
                                {interest}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div style={{ display: "grid", gap: 14 }}>
                        <div
                          style={{
                            padding: 16,
                            border: "1px solid #111111",
                            background: "rgba(234, 227, 212, 0.72)",
                          }}
                        >
                          <div
                            className="mono"
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 8,
                              fontSize: "0.72rem",
                              fontWeight: 700,
                              color: "#D9541E",
                              marginBottom: 10,
                            }}
                          >
                            <Cpu size={14} /> ENGINEERING SKILLS
                          </div>
                          <div className="tags">
                            {skills.map((item) => (
                              <span className="tag mono" style={{ background: "#F3EEE3" }} key={item}>
                                {item}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div
                          style={{
                            padding: 16,
                            border: "1px solid #111111",
                            background: "rgba(234, 227, 212, 0.72)",
                          }}
                        >
                          <div
                            className="mono"
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 8,
                              fontSize: "0.72rem",
                              fontWeight: 700,
                              color: "#D9541E",
                              marginBottom: 10,
                            }}
                          >
                            <Wrench size={14} /> LANGUAGES &amp; HARDWARE / SOFTWARE TOOLS
                          </div>
                          <div className="tags">
                            {[...languages, ...tools].map((item) => (
                              <span className="tag mono" style={{ background: "#F3EEE3" }} key={item}>
                                {item}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    <WaxSealFooter label="ENTC Engineering Student · Platform 9¾" />
                  </div>
                </div>
              </div>
              <ScrollRoller position="bottom" rollerRef={car1BotRollerRef} />
            </div>
          </div>

          <div data-anchor="d1in" data-align="0.5" style={{ position: "absolute", top: "18%", height: 10 }} />
          <div data-anchor="d1ps" data-align="0.5" style={{ position: "absolute", top: "68%", height: 10 }} />
        </section>

        <div data-anchor="d1out" data-align="0.5" style={{ height: "48vh" }} aria-hidden="true" />

        {/* CAR 02: MY PROJECTS — CIRCULAR INTERCHANGING CAROUSEL + CLICKABLE WEBSITE LINKS + MORE PROJECTS */}
        <div data-anchor="d2" data-align="0.5" style={{ height: "42vh" }} aria-hidden="true" />

        <section style={{ position: "relative", minHeight: "140vh" }}>
          <div
            style={{
              position: "sticky",
              top: 82,
              minHeight: "calc(100vh - 104px)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              paddingInline: 24,
              pointerEvents: "none",
            }}
          >
            <div ref={car2WrapRef} className="parchment-wrap" style={{ opacity: 0, visibility: "hidden", pointerEvents: "none" }}>
              <ScrollRoller position="top" rollerRef={car2TopRollerRef} />
              <div ref={car2Ref} className="cabin-panel">
                <div className="parchment-inner-border">
                  <HogwartsCrest subtitle="CARRIAGE 02 · ARCHIVE OF ENGINEERING BUILDS" />

                  <div style={{ display: "grid", gap: 16 }}>
                    {/* Header with Circular Controls & More Projects */}
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-end",
                        flexWrap: "wrap",
                        gap: 12,
                      }}
                    >
                      <div>
                        <span className="eyebrow mono">CAR 02 // MY PROJECTS (CIRCULAR ARCHIVE)</span>
                        <h2
                          className="serif-magic"
                          style={{
                            margin: "6px 0 0",
                            fontSize: "clamp(1.5rem, 2.5vw, 2.2rem)",
                            lineHeight: 1.08,
                            fontWeight: 800,
                            color: "#111111",
                          }}
                        >
                          Click a project to open its site.
                        </h2>
                      </div>

                      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                        <button
                          type="button"
                          className="button"
                          onClick={rotatePrev}
                          aria-label="Previous project in circular order"
                          style={{ minHeight: 40, padding: "8px 12px" }}
                        >
                          <ChevronLeft size={16} /> Prev
                        </button>
                        <button
                          type="button"
                          className="button"
                          onClick={rotateNext}
                          aria-label="Next project in circular order"
                          style={{ minHeight: 40, padding: "8px 12px" }}
                        >
                          Next <ChevronRight size={16} />
                        </button>
                        <Link className="button button-primary" href="/projects" style={{ minHeight: 40 }}>
                          <FolderGit2 size={15} /> More Projects <ArrowUpRight size={15} />
                        </Link>
                      </div>
                    </div>

                    {/* Circular 3-Slot Ring */}
                    <div className="project-ring-stage">
                      <div className="project-ring-cards">
                        {totalProjects > 1 && (
                          <button
                            type="button"
                            onClick={rotatePrev}
                            style={{
                              textAlign: "left",
                              padding: 16,
                              border: "1px solid rgba(17,17,17,0.3)",
                              background: "rgba(234, 227, 212, 0.72)",
                              display: "flex",
                              flexDirection: "column",
                              justifyContent: "space-between",
                              gap: 10,
                            }}
                          >
                            <div>
                              <span className="mono" style={{ fontSize: "0.66rem", color: "rgba(17,17,17,0.62)", fontWeight: 700 }}>
                                ← PREV // 0{prevIndex + 1}
                              </span>
                              <h3 style={{ margin: "8px 0 6px", fontSize: "1.08rem", fontWeight: 700, color: "#111111" }}>
                                {prevProj.title}
                              </h3>
                              <p style={{ margin: 0, fontSize: "0.78rem", color: "rgba(17,17,17,0.68)", lineHeight: 1.45 }}>
                                {prevProj.subtitle || prevProj.category}
                              </p>
                            </div>
                            <span className="mono" style={{ fontSize: "0.68rem", color: "#D9541E", fontWeight: 700 }}>
                              Rotate into view →
                            </span>
                          </button>
                        )}

                        <AnimatePresence mode="wait">
                          <motion.div
                            key={activeProj.id}
                            initial={{ opacity: 0, scale: 0.94, x: 24 }}
                            animate={{ opacity: 1, scale: 1, x: 0 }}
                            exit={{ opacity: 0, scale: 0.94, x: -24 }}
                            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                            style={{
                              border: "2px solid #111111",
                              background: "#111111",
                              color: "#F3EEE3",
                              padding: 20,
                              display: "flex",
                              flexDirection: "column",
                              justifyContent: "space-between",
                              gap: 14,
                              boxShadow: "0 18px 40px rgba(17, 17, 17, 0.2)",
                            }}
                          >
                            <div>
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "center",
                                  gap: 10,
                                  marginBottom: 10,
                                }}
                              >
                                <span className="mono" style={{ fontSize: "0.72rem", color: "#D9541E", fontWeight: 700 }}>
                                  0{safeIndex + 1} / 0{totalProjects} · {activeProj.category.toUpperCase()}
                                </span>
                                <span
                                  className="mono"
                                  style={{
                                    fontSize: "0.66rem",
                                    padding: "3px 8px",
                                    border: `1px solid ${activeProj.websiteUrl ? "#D9541E" : "rgba(243,238,227,0.35)"}`,
                                    color: activeProj.websiteUrl ? "#F3EEE3" : "rgba(243,238,227,0.75)",
                                    background: activeProj.websiteUrl ? "#D9541E" : "transparent",
                                    fontWeight: 700,
                                  }}
                                >
                                  {activeProj.websiteUrl ? "LIVE WEBSITE" : "LINK PENDING"}
                                </span>
                              </div>

                              {(() => {
                                const href = getProjectHref(activeProj);
                                const body = (
                                  <>
                                    <h3
                                      style={{
                                        margin: "0 0 6px",
                                        fontSize: "clamp(1.3rem, 2vw, 1.7rem)",
                                        fontWeight: 800,
                                        letterSpacing: "-0.03em",
                                        color: "#F3EEE3",
                                      }}
                                    >
                                      {activeProj.title}
                                    </h3>
                                    <div className="mono" style={{ fontSize: "0.78rem", color: "#D9541E", marginBottom: 10, fontWeight: 700 }}>
                                      {activeProj.subtitle}
                                    </div>
                                    <p style={{ margin: 0, fontSize: "0.9rem", lineHeight: 1.6, color: "rgba(243, 238, 227, 0.8)" }}>
                                      {activeProj.short_description}
                                    </p>
                                  </>
                                );
                                return href ? (
                                  <a
                                    href={href}
                                    target={activeProj.websiteUrl ? "_blank" : undefined}
                                    rel={activeProj.websiteUrl ? "noopener noreferrer" : undefined}
                                    style={{ display: "block" }}
                                  >
                                    {body}
                                  </a>
                                ) : (
                                  <div>{body}</div>
                                );
                              })()}
                            </div>

                            <div style={{ display: "grid", gap: 12 }}>
                              <div className="tags">
                                {activeProj.techs.slice(0, 6).map((t) => (
                                  <span
                                    className="tag mono"
                                    key={t}
                                    style={{
                                      padding: "4px 8px",
                                      fontSize: "0.68rem",
                                      background: "rgba(243,238,227,0.08)",
                                      borderColor: "rgba(243,238,227,0.24)",
                                      color: "#F3EEE3",
                                    }}
                                  >
                                    {t}
                                  </span>
                                ))}
                              </div>

                              <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                                {(() => {
                                  const href = getProjectHref(activeProj);
                                  if (href) {
                                    return (
                                      <a
                                        className="button button-primary"
                                        href={href}
                                        target={activeProj.websiteUrl ? "_blank" : undefined}
                                        rel={activeProj.websiteUrl ? "noopener noreferrer" : undefined}
                                        style={{ minHeight: 40, padding: "8px 16px" }}
                                      >
                                        {activeProj.websiteUrl ? "Visit Project Website" : "Open Case Study"}
                                        <ExternalLink size={14} />
                                      </a>
                                    );
                                  }
                                  return (
                                    <button
                                      type="button"
                                      disabled
                                      className="button"
                                      title="Add external URL in PROJECT_WEBSITE_LINKS or Admin CMS"
                                      style={{
                                        minHeight: 40,
                                        padding: "8px 16px",
                                        opacity: 0.6,
                                        cursor: "not-allowed",
                                        background: "transparent",
                                        borderColor: "rgba(243,238,227,0.3)",
                                        color: "#F3EEE3",
                                      }}
                                    >
                                      Website Link Pending
                                    </button>
                                  );
                                })()}
                                <Link
                                  className="button"
                                  href="/projects"
                                  style={{
                                    minHeight: 40,
                                    padding: "8px 16px",
                                    background: "#F3EEE3",
                                    color: "#111111",
                                    borderColor: "#F3EEE3",
                                  }}
                                >
                                  More Projects <ArrowUpRight size={14} />
                                </Link>
                              </div>
                            </div>
                          </motion.div>
                        </AnimatePresence>

                        {totalProjects > 1 && (
                          <button
                            type="button"
                            onClick={rotateNext}
                            style={{
                              textAlign: "left",
                              padding: 16,
                              border: "1px solid rgba(17,17,17,0.3)",
                              background: "rgba(234, 227, 212, 0.72)",
                              display: "flex",
                              flexDirection: "column",
                              justifyContent: "space-between",
                              gap: 10,
                            }}
                          >
                            <div>
                              <span className="mono" style={{ fontSize: "0.66rem", color: "rgba(17,17,17,0.62)", fontWeight: 700 }}>
                                NEXT // 0{nextIndex + 1} →
                              </span>
                              <h3 style={{ margin: "8px 0 6px", fontSize: "1.08rem", fontWeight: 700, color: "#111111" }}>
                                {nextProj.title}
                              </h3>
                              <p style={{ margin: 0, fontSize: "0.78rem", color: "rgba(17,17,17,0.68)", lineHeight: 1.45 }}>
                                {nextProj.subtitle || nextProj.category}
                              </p>
                            </div>
                            <span className="mono" style={{ fontSize: "0.68rem", color: "#D9541E", fontWeight: 700 }}>
                              ← Rotate into view
                            </span>
                          </button>
                        )}
                      </div>

                      <div style={{ display: "flex", justifyContent: "center", gap: 8 }}>
                        {showcaseItems.map((item, idx) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setProjectIndex(idx)}
                            className="mono"
                            aria-label={`Select project ${item.title}`}
                            style={{
                              padding: "4px 10px",
                              fontSize: "0.68rem",
                              fontWeight: 700,
                              border: `1px solid ${idx === safeIndex ? "#D9541E" : "rgba(17,17,17,0.3)"}`,
                              background: idx === safeIndex ? "#D9541E" : "transparent",
                              color: idx === safeIndex ? "#F3EEE3" : "#111111",
                            }}
                          >
                            0{idx + 1}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <ScrollRoller position="bottom" rollerRef={car2BotRollerRef} />
            </div>
          </div>

          <div data-anchor="d2in" data-align="0.5" style={{ position: "absolute", top: "18%", height: 10 }} />
          <div data-anchor="d2ps" data-align="0.5" style={{ position: "absolute", top: "68%", height: 10 }} />
        </section>

        <div data-anchor="d2out" data-align="0.5" style={{ height: "48vh" }} aria-hidden="true" />

        {/* CAR 03: CONTACT US */}
        <div data-anchor="d3" data-align="0.5" style={{ height: "42vh" }} aria-hidden="true" />

        <section style={{ position: "relative", minHeight: "140vh" }}>
          <div
            style={{
              position: "sticky",
              top: 82,
              minHeight: "calc(100vh - 104px)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              paddingInline: 24,
              pointerEvents: "none",
            }}
          >
            <div ref={car3WrapRef} className="parchment-wrap" style={{ opacity: 0, visibility: "hidden", pointerEvents: "none" }}>
              <ScrollRoller position="top" rollerRef={car3TopRollerRef} />
              <div ref={car3Ref} className="cabin-panel">
                <div className="parchment-inner-border">
                  <HogwartsCrest subtitle="CARRIAGE 03 · OWL POST & DIRECT DISPATCH" />

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(270px, 1fr))",
                      gap: 24,
                      alignItems: "start",
                    }}
                  >
                    <div>
                      <span className="eyebrow mono">CAR 03 // CONTACT US</span>
                      <h2
                        className="serif-magic"
                        style={{
                          margin: "8px 0 12px",
                          fontSize: "clamp(1.6rem, 2.7vw, 2.3rem)",
                          lineHeight: 1.06,
                          fontWeight: 800,
                          color: "#111111",
                        }}
                      >
                        We await your owl.
                      </h2>
                      <p style={{ margin: "0 0 16px", color: "rgba(17,17,17,0.78)", lineHeight: 1.6, fontSize: "0.94rem" }}>
                        Dear Visitor — looking for an ENTC engineer for robotics, embedded AI, or full-stack builds? Send a dispatch below and it will arrive directly in my private dashboard.
                      </p>

                      <div style={{ display: "grid", gap: 10, marginBottom: 18 }}>
                        {settings.email && (
                          <a
                            href={`mailto:${settings.email}`}
                            className="mono"
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 8,
                              fontSize: "0.82rem",
                              fontWeight: 700,
                              color: "#D9541E",
                            }}
                          >
                            <Mail size={14} /> {settings.email}
                          </a>
                        )}
                        {socials.length > 0 && (
                          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                            {socials.map(([name, url]) => (
                              <a
                                key={name}
                                href={url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="tag mono"
                              >
                                {name} ↗
                              </a>
                            ))}
                          </div>
                        )}
                      </div>

                      <Link className="button button-quiet" href="/contact">
                        Open Full Contact Page <ArrowUpRight size={15} />
                      </Link>
                    </div>

                    <div
                      style={{
                        padding: 18,
                        border: "1px solid #111111",
                        background: "rgba(234, 227, 212, 0.78)",
                      }}
                    >
                      <ContactForm compact />
                    </div>
                  </div>

                  <WaxSealFooter label="Reply Owl Post · Private Dashboard Dispatch" />
                </div>
              </div>
              <ScrollRoller position="bottom" rollerRef={car3BotRollerRef} />
            </div>
          </div>

          <div data-anchor="d3in" data-align="0.5" style={{ position: "absolute", top: "18%", height: 10 }} />
          <div data-anchor="d3ps" data-align="0.5" style={{ position: "absolute", top: "68%", height: 10 }} />
        </section>

        {/* Terminal Exit */}
        <div data-anchor="d3out" data-align="0.5" style={{ height: "55vh" }} aria-hidden="true" />
      </div>
    </div>
  );
}
