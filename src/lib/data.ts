import "server-only";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import { defaultSettings, isConfigured } from "@/lib/defaults";
import type { ContactMessage, ProjectFull, SiteSettings } from "@/lib/types";

const projectSelect = "*, project_technologies(*), project_media(*), project_links(*)";

export async function getSettings(): Promise<SiteSettings> {
  if (!isConfigured) return defaultSettings;
  const db = await createClient();
  const { data, error } = await db.from("site_settings").select("*").eq("id", true).single();
  if (error) throw error;
  return data as SiteSettings;
}

export async function getPublishedProjects(): Promise<ProjectFull[]> {
  if (!isConfigured) return [];
  const db = await createClient();
  const { data, error } = await db.from("projects").select(projectSelect).eq("published", true).order("sort_order").order("created_at", { ascending: false });
  if (error) throw error;
  return (data || []) as unknown as ProjectFull[];
}

export async function getPublishedProject(slug: string): Promise<ProjectFull | null> {
  if (!isConfigured) return null;
  const db = await createClient();
  const { data, error } = await db.from("projects").select(projectSelect).eq("slug", slug).eq("published", true).maybeSingle();
  if (error) throw error;
  return data as unknown as ProjectFull | null;
}

export async function getAdminProjects(): Promise<ProjectFull[]> {
  const db = await requireAdmin();
  const { data, error } = await db.from("projects").select(projectSelect).order("sort_order").order("created_at", { ascending: false });
  if (error) throw error;
  return (data || []) as unknown as ProjectFull[];
}

export async function getAdminProject(id: string): Promise<ProjectFull | null> {
  const db = await requireAdmin();
  const { data, error } = await db.from("projects").select(projectSelect).eq("id", id).maybeSingle();
  if (error) throw error;
  return data as unknown as ProjectFull | null;
}

export async function getMessages(): Promise<ContactMessage[]> {
  const db = await requireAdmin();
  const { data, error } = await db.from("contact_messages").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return (data || []) as ContactMessage[];
}
