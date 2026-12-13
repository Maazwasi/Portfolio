import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const db = await createClient();
  const { data: userData, error: userError } = await db.auth.getUser();
  if (userError || !userData.user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { data: membership, error: membershipError } = await db.from("portfolio_admins")
    .select("user_id").eq("user_id", userData.user.id).maybeSingle();
  if (membershipError || !membership) return Response.json({ error: "Forbidden" }, { status: 403 });

  const [unreadResult, latestResult] = await Promise.all([
    db.from("contact_messages").select("id", { count: "exact", head: true }).eq("read_status", false),
    db.from("contact_messages").select("id,created_at").order("created_at", { ascending: false }).limit(1).maybeSingle(),
  ]);
  if (unreadResult.error || latestResult.error) return Response.json({ error: "Inbox unavailable" }, { status: 503 });

  return Response.json(
    { unread: unreadResult.count ?? 0, latest: latestResult.data },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
