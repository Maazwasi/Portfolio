import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isConfigured } from "@/lib/defaults";

export async function requireAdmin() {
  if (!isConfigured) redirect("/admin/login");
  const db = await createClient();
  const { data: claims, error } = await db.auth.getClaims();
  if (error || !claims?.claims?.sub) redirect("/admin/login");
  const { data: membership, error: membershipError } = await db.from("portfolio_admins").select("user_id").eq("user_id", claims.claims.sub).maybeSingle();
  if (membershipError || !membership) redirect("/admin/login?denied=1");
  return db;
}
