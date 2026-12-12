import { createClient } from "@/lib/supabase/server";
import { isConfigured } from "@/lib/defaults";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isConfigured) return new Response("Not found", { status: 404 });
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new Response("Not found", { status: 404 });
  const db = await createClient();
  const { data: media } = await db.from("project_media").select("storage_path").eq("id", id).maybeSingle();
  if (!media) return new Response("Not found", { status: 404 });
  const { data, error } = await db.storage.from("project-media").download(media.storage_path);
  if (error || !data) return new Response("Not found", { status: 404 });
  return new Response(data.stream(), { headers: { "Content-Type": data.type || "application/octet-stream", "Cache-Control": "private, max-age=60", "X-Content-Type-Options": "nosniff" } });
}
