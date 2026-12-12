"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";

const types = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
async function hasValidSignature(file: File) {
  const bytes = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const ascii = (from: number, to: number) => String.fromCharCode(...bytes.slice(from, to));
  if (file.type === "image/jpeg") return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (file.type === "image/png") return bytes[0] === 0x89 && ascii(1, 4) === "PNG";
  if (file.type === "image/webp") return ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP";
  if (file.type === "image/avif") return ascii(4, 8) === "ftyp" && ["avif", "avis"].includes(ascii(8, 12));
  return false;
}
export async function uploadMedia(form: FormData) {
  const db = await requireAdmin();
  const projectId = String(form.get("project_id") || "");
  const file = form.get("file");
  if (!/^[0-9a-f-]{36}$/i.test(projectId) || !(file instanceof File) || !types.has(file.type) || file.size <= 0 || file.size > 5 * 1024 * 1024) throw new Error("Choose a JPG, PNG, WebP or AVIF image under 5 MB.");
  if (!(await hasValidSignature(file))) throw new Error("The file content does not match its image type.");
  const { data: project } = await db.from("projects").select("id").eq("id", projectId).maybeSingle();
  if (!project) throw new Error("Project not found.");
  const alt = String(form.get("image_alt") || "").trim();
  if (!alt || alt.length > 240) throw new Error("Image alternative text is required (up to 240 characters).");
  const extension = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif" }[file.type] as string;
  const path = `${projectId}/${crypto.randomUUID()}.${extension}`;
  const { error: uploadError } = await db.storage.from("project-media").upload(path, file, { contentType: file.type, upsert: false });
  if (uploadError) throw new Error(uploadError.message);
  const { error } = await db.from("project_media").insert({ project_id: projectId, storage_path: path, image_alt: alt, caption: String(form.get("caption") || "").trim() || null, sort_order: Number(form.get("sort_order")) || 0 });
  if (error) { await db.storage.from("project-media").remove([path]); throw new Error(error.message); }
  revalidatePath(`/admin/projects/${projectId}`); revalidatePath("/projects");
  redirect(`/admin/projects/${projectId}#media`);
}

export async function updateMedia(form: FormData) {
  const db = await requireAdmin();
  const id = String(form.get("id") || ""); const projectId = String(form.get("project_id") || "");
  const alt = String(form.get("image_alt") || "").trim(); const caption = String(form.get("caption") || "").trim();
  const order = Number(form.get("sort_order"));
  if (!/^[0-9a-f-]{36}$/i.test(id) || !/^[0-9a-f-]{36}$/i.test(projectId) || !alt || alt.length > 240 || !Number.isInteger(order)) throw new Error("Invalid image details.");
  const { error } = await db.from("project_media").update({ image_alt: alt, caption: caption || null, sort_order: order }).eq("id", id).eq("project_id", projectId);
  if (error) throw new Error(error.message);
  revalidatePath(`/admin/projects/${projectId}`); revalidatePath("/projects");
}

export async function deleteMedia(form: FormData) {
  const db = await requireAdmin();
  const id = String(form.get("id") || ""); const projectId = String(form.get("project_id") || "");
  if (!/^[0-9a-f-]{36}$/i.test(id) || !/^[0-9a-f-]{36}$/i.test(projectId)) return;
  const { data } = await db.from("project_media").select("storage_path").eq("id", id).eq("project_id", projectId).maybeSingle();
  if (!data) return;
  const { error: storageError } = await db.storage.from("project-media").remove([data.storage_path]);
  if (storageError) throw new Error(storageError.message);
  const { error } = await db.from("project_media").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath(`/admin/projects/${projectId}`); revalidatePath("/projects");
}
