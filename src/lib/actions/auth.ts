"use server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isConfigured } from "@/lib/defaults";

type State = { error: string };
export async function login(_state: State, form: FormData): Promise<State> {
  if (!isConfigured) return { error: "Supabase is not configured. Add the environment variables first." };
  const email = String(form.get("email") || "");
  const password = String(form.get("password") || "");
  if (!email || !password) return { error: "Enter your email and password." };
  const db = await createClient();
  const { data, error } = await db.auth.signInWithPassword({ email, password });
  if (error || !data.user) return { error: "Invalid credentials." };
  const { data: membership } = await db.from("portfolio_admins").select("user_id").eq("user_id", data.user.id).maybeSingle();
  if (!membership) { await db.auth.signOut(); return { error: "This account is not authorized for the dashboard." }; }
  redirect("/admin");
}

export async function logout() {
  const db = await createClient();
  await db.auth.signOut();
  redirect("/admin/login");
}
