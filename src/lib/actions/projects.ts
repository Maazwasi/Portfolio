"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { projectSchema } from "@/lib/validation";
import { splitLines } from "@/lib/utils";

export type SaveState = { error: string };
const fields = ["title", "slug", "subtitle", "short_description", "overview", "problem_statement", "proposed_solution", "architecture", "technical_workflow", "implementation_details", "my_contribution", "technical_challenges", "results", "learnings", "category", "status", "sort_order", "start_date", "end_date", "github_url", "live_demo_url"];

export async function saveProject(_state: SaveState, form: FormData): Promise<SaveState> {
  const db = await requireAdmin();
  const raw = Object.fromEntries(fields.map(key => [key, String(form.get(key) || "")]));
  const parsed = projectSchema.safeParse({ ...raw, featured: form.get("featured") === "on", published: form.get("published") === "on", technologies: splitLines(String(form.get("technologies") || "")) });
  if (!parsed.success) return { error: parsed.error.issues.map(i => `${i.path.join(".")}: ${i.message}`).join("; ") };
  const linkLines = String(form.get("extra_links") || "").split("\n").map(v => v.trim()).filter(Boolean);
  const links = linkLines.map(line => { const pos = line.indexOf("|"); return { label: line.slice(0, pos).trim(), url: line.slice(pos + 1).trim() }; });
  if (links.some(l => !l.label || !/^https:\/\//.test(l.url))) return { error: "Extra links need Label | https://url format." };
  const id = String(form.get("id") || "");
  if (id && !/^[0-9a-f-]{36}$/i.test(id)) return { error: "Invalid project identifier." };
  const { technologies, ...project } = parsed.data;
  const result = id
    ? await db.from("projects").update(project).eq("id", id).select("id").single()
    : await db.from("projects").insert(project).select("id").single();
  if (result.error || !result.data) return { error: result.error?.code === "23505" ? "That slug is already in use." : result.error?.message || "Could not save project." };
  const projectId = result.data.id as string;
  const { error: deleteError } = await db.from("project_technologies").delete().eq("project_id", projectId);
  if (deleteError) return { error: `Project saved, but tags could not be updated: ${deleteError.message}` };
  if (technologies.length) {
    const { error: tagError } = await db.from("project_technologies").insert(technologies.map(technology_name => ({ project_id: projectId, technology_name })));
    if (tagError) return { error: `Project saved, but tags could not be updated: ${tagError.message}` };
  }
  const { error: linksDeleteError } = await db.from("project_links").delete().eq("project_id", projectId);
  if (linksDeleteError) return { error: `Project saved, but links could not be updated: ${linksDeleteError.message}` };
  if (links.length) {
    const { error: linksError } = await db.from("project_links").insert(links.map(link => ({ ...link, project_id: projectId })));
    if (linksError) return { error: `Project saved, but links could not be updated: ${linksError.message}` };
  }
  revalidatePath("/"); revalidatePath("/projects"); revalidatePath(`/projects/${project.slug}`); revalidatePath("/admin/projects");
  redirect(`/admin/projects/${projectId}?saved=1`);
}

export async function deleteProject(form: FormData) {
  const db = await requireAdmin();
  const id = String(form.get("id") || "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) return;
  const { data: media } = await db.from("project_media").select("storage_path").eq("project_id", id);
  if (media?.length) {
    const { error } = await db.storage.from("project-media").remove(media.map(m => m.storage_path));
    if (error) throw new Error("Could not remove project media. Project was preserved.");
  }
  const { error } = await db.from("projects").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/"); revalidatePath("/projects"); revalidatePath("/admin/projects");
  redirect("/admin/projects");
}

export async function reorderProject(form: FormData) {
  const db = await requireAdmin();
  const id = String(form.get("id") || ""); const order = Number(form.get("sort_order"));
  if (!/^[0-9a-f-]{36}$/i.test(id) || !Number.isInteger(order) || Math.abs(order) > 10000) return;
  const { error } = await db.from("projects").update({ sort_order: order }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/projects"); revalidatePath("/projects"); revalidatePath("/");
}
