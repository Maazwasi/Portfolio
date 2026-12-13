"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { ArrowUpRight, Cpu, Mail, Radio, TrainFront, Wrench } from "lucide-react";
import type { ProjectFull, SiteSettings } from "@/lib/types";
import { ContactForm } from "@/components/contact-form";

interface ShowcaseProject {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  short_description: string;
  category: string;
  techs: string[];
  isDraftPreview?: boolean;
}

const FALLBACK_PROJECTS: ShowcaseProject[] = [
  {
    id: "swarmx-preview",
    slug: "swarmx",
    title: "SWARMX",
    subtitle: "Intelligent Multi-AMR Fleet Coordination System",
    short_description:
      "ROS 2 multi-agent autonomous mobile robot fleet coordination with deterministic A* warehouse routing, LiDAR obstacle avoidance, and peer negotiation.",
    category: "Robotics",
    techs: ["ROS 2", "Python", "Gazebo", "A* Planning", "LiDAR", "TF2"],
    isDraftPreview: true,
  },
  {
    id: "idr-preview",
    slug: "intelligent-dead-reckoning",
    title: "Intelligent Dead Reckoning",
    subtitle: "Edge AI-Based GNSS-IMU Sensor Fusion",
    short_description:
      "Maintains positioning capability during GNSS outages by combining IMU dead reckoning, adaptive Extended Kalman Filter fusion, and Edge AI MLP classification.",
    category: "Navigation",
    techs: ["Python", "ROS 2", "GNSS", "IMU", "EKF", "Edge AI"],
    isDraftPreview: true,
  },
  {
    id: "spin-preview",
    slug: "spin",
    title: "SPIN",
    subtitle: "Symbiotic Public Infrastructure Network",
    short_description:
      "AI-assisted civic infrastructure intelligence layer for multilingual issue reporting, demand aggregation, and department routing.",
    category: "Civic Tech",
    techs: ["Python", "Firebase", "Firestore", "AI/NLP", "Web Dev"],
    isDraftPreview: true,
  },
];

function BogieWheels({ rotate }: { rotate: ReturnType<typeof useTransform<number, number>> }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        paddingInline: "clamp(24px, 4vw, 56px)",
        marginTop: -6,
        pointerEvents: "none",
      }}
      aria-hidden="true"
    >
      {[0, 1, 2, 3].map((wheel) => (
        <motion.div
          key={wheel}
          style={{
            rotate,
            width: 34,
            height: 34,
            borderRadius: "999px",
            border: "4px solid #4b5563",
            background: "#16181c",
            display: "grid",
            placeItems: "center",
            boxShadow: "0 4px 10px rgba(0,0,0,0.5)",
          }}
        >
          <div
            style={{
              width: 14,
              height: 2,
              background: "var(--rail-amber)",
              borderRadius: 2,
            }}
          />
        </motion.div>
      ))}
    </div>
  );
}

function CarAboutContent({ settings }: { settings: SiteSettings }) {
  const skills = settings.skills.length
    ? settings.skills
    : ["Embedded Systems", "Sensor Fusion", "ROS 2", "Edge AI", "Full-Stack Web"];
  const languages = settings.programming_languages.length
    ? settings.programming_languages
    : ["Python", "C / C++", "TypeScript", "SQL"];
  const tools = settings.tools.length
    ? settings.tools
    : ["Gazebo", "Linux", "Next.js", "Supabase", "Git"];

  return (
    <div style={{ display: "grid", gap: 22 }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: 24,
          alignItems: "start",
        }}
      >
        <div>
          <span className="eyebrow mono" style={{ color: "var(--rail-amber)" }}>
            01 // PASSENGER CAR · ABOUT ME
          </span>
          <h2
            style={{
              margin: "10px 0 14px",
              fontSize: "clamp(1.8rem, 3vw, 2.8rem)",
              lineHeight: 1.02,
              letterSpacing: "-0.04em",
              fontWeight: 800,
            }}
          >
            Engineering from signal to system.
          </h2>
          <p
            style={{
              margin: 0,
              color: "var(--rail-muted)",
              lineHeight: 1.65,
              fontSize: "0.98rem",
            }}
          >
            {settings.about_description !==
            "This portfolio is taking shape. Explore the projects and technical interests here, and check back as the case studies develop."
              ? settings.about_description
              : "I’m Mohammad Maaz Wasi, an Electronics & Telecommunication (ENTC) engineering student focused on where hardware meets intelligence—autonomous mobile robots, GNSS-denied navigation, embedded sensors, and clean software architecture."}
          </p>
          <div style={{ marginTop: 20 }}>
            <Link className="button" href="/about">
              Full ENTC Dossier <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>

        <div style={{ display: "grid", gap: 14 }}>
          <div
            style={{
              padding: 16,
              border: "1px solid var(--rail-line)",
              background: "var(--rail-bg)",
            }}
          >
            <div
              className="mono"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                fontSize: "0.72rem",
                color: "var(--rail-amber)",
                marginBottom: 10,
              }}
            >
              <Cpu size={14} /> CORE SKILLS &amp; INTERESTS
            </div>
            <div className="tags">
              {skills.slice(0, 6).map((item) => (
                <span className="tag mono" key={item}>
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div
            style={{
              padding: 16,
              border: "1px solid var(--rail-line)",
              background: "var(--rail-bg)",
            }}
          >
            <div
              className="mono"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                fontSize: "0.72rem",
                color: "var(--rail-cyan)",
                marginBottom: 10,
              }}
            >
              <Wrench size={14} /> LANGUAGES &amp; TOOLCHAIN
            </div>
            <div className="tags">
              {[...languages, ...tools].slice(0, 8).map((item) => (
                <span className="tag mono" key={item}>
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function CarProjectsContent({ items }: { items: ShowcaseProject[] }) {
  return (
    <div style={{ display: "grid", gap: 18 }}>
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
          <span className="eyebrow mono" style={{ color: "var(--rail-cyan)" }}>
            02 // FREIGHT CAR · MY PROJECTS
          </span>
          <h2
            style={{
              margin: "8px 0 0",
              fontSize: "clamp(1.8rem, 3vw, 2.7rem)",
              lineHeight: 1.02,
              letterSpacing: "-0.04em",
              fontWeight: 800,
            }}
          >
            Selected engineering builds.
          </h2>
        </div>
        <Link className="button" href="/projects">
          View Archive <ArrowUpRight size={15} />
        </Link>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: 14,
        }}
      >
        {items.map((proj, idx) => (
          <Link
            key={proj.id}
            href={proj.isDraftPreview ? "/projects" : `/projects/${proj.slug}`}
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 12,
              padding: 18,
              border: "1px solid var(--rail-line)",
              background: "var(--rail-bg)",
              transition: "border-color 0.2s, transform 0.2s",
            }}
          >
            <div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 10,
                }}
              >
                <span className="mono" style={{ fontSize: "0.7rem", color: "var(--rail-cyan)" }}>
                  0{idx + 1} · {proj.category.toUpperCase()}
                </span>
                {proj.isDraftPreview && (
                  <span
                    className="mono"
                    style={{
                      fontSize: "0.64rem",
                      padding: "2px 6px",
                      border: "1px solid var(--rail-amber)",
                      color: "var(--rail-amber)",
                    }}
                  >
                    SYSTEM SPEC
                  </span>
                )}
              </div>
              <h3 style={{ margin: "0 0 6px", fontSize: "1.28rem", fontWeight: 800, letterSpacing: "-0.03em" }}>
                {proj.title}
              </h3>
              <p
                style={{
                  margin: 0,
                  fontSize: "0.86rem",
                  lineHeight: 1.55,
                  color: "var(--rail-muted)",
                }}
              >
                {proj.short_description}
              </p>
            </div>
            <div className="tags">
              {proj.techs.slice(0, 4).map((t) => (
                <span className="tag mono" key={t} style={{ padding: "4px 8px", fontSize: "0.68rem" }}>
                  {t}
                </span>
              ))}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

function CarContactContent({ settings }: { settings: SiteSettings }) {
  const socials = Object.entries(settings.social_links).filter(([, url]) => Boolean(url));
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
        gap: 28,
        alignItems: "start",
      }}
    >
      <div>
        <span className="eyebrow mono" style={{ color: "var(--rail-green)" }}>
          03 // CABOOSE · CONTACT US
        </span>
        <h2
          style={{
            margin: "10px 0 12px",
            fontSize: "clamp(1.8rem, 3vw, 2.7rem)",
            lineHeight: 1.02,
            letterSpacing: "-0.04em",
            fontWeight: 800,
          }}
        >
          Send a dispatch.
        </h2>
        <p style={{ margin: "0 0 18px", color: "var(--rail-muted)", lineHeight: 1.6, fontSize: "0.95rem" }}>
          Looking for an ENTC engineer for robotics, embedded AI, or full-stack builds? Drop a message directly here—it routes straight to my private dashboard.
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
                color: "var(--rail-amber)",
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
          border: "1px solid var(--rail-line)",
          background: "var(--rail-bg)",
        }}
      >
        <ContactForm compact />
      </div>
    </div>
  );
}

export function TrainJourney({
  settings,
  projects,
}: {
  settings: SiteSettings;
  projects: ProjectFull[];
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeCar, setActiveCar] = useState(0);

  const showcaseItems: ShowcaseProject[] = projects.length
    ? projects.slice(0, 3).map((p) => ({
        id: p.id,
        slug: p.slug,
        title: p.title,
        subtitle: p.subtitle ?? "",
        short_description: p.short_description ?? "",
        category: p.category ?? "Engineering",
        techs: p.project_technologies.map((t) => t.technology_name),
      }))
    : FALLBACK_PROJECTS;

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 115,
    damping: 24,
    mass: 0.55,
  });

  useMotionValueEvent(smoothProgress, "change", (latest) => {
    if (latest < 0.34) setActiveCar(0);
    else if (latest < 0.68) setActiveCar(1);
    else setActiveCar(2);
  });

  // Consist glides horizontally across 3 cars as the user scrolls vertically
  const consistX = useTransform(smoothProgress, [0, 0.5, 1], ["0%", "-33.3333%", "-66.6667%"]);
  const railX = useTransform(smoothProgress, [0, 1], ["0px", "-280px"]);
  const wheelRotate = useTransform(smoothProgress, [0, 1], [0, 1080]);
  const progressWidth = useTransform(smoothProgress, [0, 1], ["8%", "100%"]);

  // Distinct per-car scroll motion transitions
  const car1Scale = useTransform(smoothProgress, [0, 0.35, 0.55], [1, 0.94, 0.9]);
  const car1Opacity = useTransform(smoothProgress, [0, 0.35, 0.55], [1, 0.45, 0.25]);

  const car2Scale = useTransform(smoothProgress, [0.15, 0.5, 0.85], [0.91, 1, 0.91]);
  const car2Opacity = useTransform(smoothProgress, [0.15, 0.5, 0.85], [0.35, 1, 0.35]);

  const car3Scale = useTransform(smoothProgress, [0.45, 0.65, 1], [0.9, 0.94, 1]);
  const car3Opacity = useTransform(smoothProgress, [0.45, 0.65, 1], [0.25, 0.45, 1]);

  const jumpToCar = (carIndex: number) => {
    if (!trackRef.current) return;
    const top = trackRef.current.getBoundingClientRect().top + window.scrollY;
    const scrollable = Math.max(1, trackRef.current.offsetHeight - window.innerHeight);
    const targetProgress = carIndex === 0 ? 0.02 : carIndex === 1 ? 0.5 : 0.98;
    window.scrollTo({ top: top + scrollable * targetProgress, behavior: "smooth" });
  };

  const stations = [
    { label: "01 · ABOUT ME", accent: "var(--rail-amber)" },
    { label: "02 · MY PROJECTS", accent: "var(--rail-cyan)" },
    { label: "03 · CONTACT US", accent: "var(--rail-green)" },
  ];

  return (
    <section id="train-track" aria-label="Three-car portfolio train">
      {/* DESKTOP SCROLL-CHOREOGRAPHED 3-CAR TRAIN */}
      <div ref={trackRef} className="train-scroll-track hidden md:block">
        <div className="train-sticky-stage">
          {/* Top Dispatch & Station Bar */}
          <div className="shell">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 16,
                marginBottom: 10,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <TrainFront size={16} color={stations[activeCar].accent} />
                <span className="mono" style={{ fontSize: "0.74rem", fontWeight: 700 }}>
                  ACTIVE CARRIAGE: {stations[activeCar].label}
                </span>
              </div>

              <div style={{ display: "flex", gap: 8 }}>
                {stations.map((st, idx) => {
                  const isActive = activeCar === idx;
                  return (
                    <button
                      key={st.label}
                      type="button"
                      onClick={() => jumpToCar(idx)}
                      className="mono"
                      style={{
                        padding: "6px 12px",
                        fontSize: "0.7rem",
                        fontWeight: 700,
                        border: `1px solid ${isActive ? st.accent : "var(--rail-line)"}`,
                        background: isActive ? "var(--rail-elevated)" : "var(--rail-surface)",
                        color: isActive ? st.accent : "var(--rail-muted)",
                        transition: "all 0.2s",
                      }}
                    >
                      {st.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Steel Progress Rail */}
            <div
              style={{
                height: 4,
                background: "var(--rail-line)",
                position: "relative",
                overflow: "hidden",
              }}
            >
              <motion.div
                style={{
                  width: progressWidth,
                  height: "100%",
                  background: "linear-gradient(90deg, var(--rail-amber), var(--rail-cyan), var(--rail-green))",
                }}
              />
            </div>
          </div>

          {/* Horizontal 3-Car Consist */}
          <div style={{ width: "100%", overflow: "hidden", flex: 1, display: "flex", alignItems: "center" }}>
            <motion.div
              style={{
                x: consistX,
                display: "flex",
                width: "300%",
                alignItems: "stretch",
              }}
            >
              {/* CAR 01: ABOUT ME */}
              <div style={{ width: "33.3333%", flexShrink: 0, display: "flex", alignItems: "center" }}>
                <div className="shell" style={{ display: "flex", alignItems: "center" }}>
                  <motion.article
                    className="train-car-frame"
                    style={{
                      width: "100%",
                      scale: car1Scale,
                      opacity: car1Opacity,
                      transformOrigin: "center center",
                    }}
                  >
                    <div className="train-car-roof" />
                    <div style={{ padding: "clamp(20px, 3vw, 34px)" }}>
                      <CarAboutContent settings={settings} />
                    </div>
                    <BogieWheels rotate={wheelRotate} />
                  </motion.article>
                  <div className="train-coupler" aria-hidden="true" />
                </div>
              </div>

              {/* CAR 02: MY PROJECTS */}
              <div style={{ width: "33.3333%", flexShrink: 0, display: "flex", alignItems: "center" }}>
                <div className="shell" style={{ display: "flex", alignItems: "center" }}>
                  <motion.article
                    className="train-car-frame"
                    style={{
                      width: "100%",
                      scale: car2Scale,
                      opacity: car2Opacity,
                      transformOrigin: "center center",
                    }}
                  >
                    <div className="train-car-roof" />
                    <div style={{ padding: "clamp(20px, 3vw, 34px)" }}>
                      <CarProjectsContent items={showcaseItems} />
                    </div>
                    <BogieWheels rotate={wheelRotate} />
                  </motion.article>
                  <div className="train-coupler" aria-hidden="true" />
                </div>
              </div>

              {/* CAR 03: CONTACT US */}
              <div style={{ width: "33.3333%", flexShrink: 0, display: "flex", alignItems: "center" }}>
                <div className="shell" style={{ display: "flex", alignItems: "center" }}>
                  <motion.article
                    className="train-car-frame"
                    style={{
                      width: "100%",
                      scale: car3Scale,
                      opacity: car3Opacity,
                      transformOrigin: "center center",
                    }}
                  >
                    <div className="train-car-roof" />
                    <div style={{ padding: "clamp(20px, 3vw, 34px)" }}>
                      <CarContactContent settings={settings} />
                    </div>
                    <BogieWheels rotate={wheelRotate} />
                  </motion.article>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Moving Steel Track Sleepers */}
          <div style={{ overflow: "hidden", width: "100%" }} aria-hidden="true">
            <motion.div className="rail-sleepers" style={{ x: railX, width: "calc(100% + 320px)" }} />
          </div>
        </div>
      </div>

      {/* MOBILE STACKED TRAIN CARS (< 768px) */}
      <div className="shell md:hidden" style={{ paddingBlock: 48, display: "grid", gap: 28 }}>
        <motion.article
          className="train-car-frame"
          initial={{ opacity: 0, x: -24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.45 }}
        >
          <div className="train-car-roof" />
          <div style={{ padding: 20 }}>
            <CarAboutContent settings={settings} />
          </div>
        </motion.article>

        <motion.article
          className="train-car-frame"
          initial={{ opacity: 0, x: 24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.45 }}
        >
          <div className="train-car-roof" />
          <div style={{ padding: 20 }}>
            <CarProjectsContent items={showcaseItems} />
          </div>
        </motion.article>

        <motion.article
          className="train-car-frame"
          initial={{ opacity: 0, x: -24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.45 }}
        >
          <div className="train-car-roof" />
          <div style={{ padding: 20 }}>
            <CarContactContent settings={settings} />
          </div>
        </motion.article>
      </div>
    </section>
  );
}
