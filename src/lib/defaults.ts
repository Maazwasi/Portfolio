import type { SiteSettings } from "@/lib/types";

export const defaultSettings: SiteSettings = {
  id: true,
  display_name: "WASI",
  professional_introduction: "Engineering ideas, thoughtfully built.",
  about_description: "This portfolio is taking shape. Explore the projects and technical interests here, and check back as the case studies develop.",
  email: null,
  social_links: {}, skills: [], programming_languages: [], tools: [], education: [], learning_interests: [],
  technical_interests: ["Robotics and Autonomous Systems", "Artificial Intelligence and Edge AI", "Embedded Systems and IoT", "Navigation and Sensor Fusion", "Software Engineering", "Full-stack Development"],
  availability_status: null, updated_at: "",
};

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://maaz.wasi.co.in";
export const isConfigured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
