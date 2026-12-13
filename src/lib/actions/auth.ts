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

export async function setAdminPassword(_state: State, form: FormData): Promise<State> {
  if (!isConfigured) return { error: "Supabase is not configured." };
  const password = String(form.get("password") || "");
  const confirmation = String(form.get("confirmPassword") || "");
  if (password.length < 12) return { error: "Use at least 12 characters." };
  if (password !== confirmation) return { error: "Passwords do not match." };

  const db = await createClient();
  const { data: userData } = await db.auth.getUser();
  if (!userData.user) return { error: "Your invitation session has expired. Request a new invite." };
  const { data: membership } = await db.from("portfolio_admins").select("user_id").eq("user_id", userData.user.id).maybeSingle();
  if (!membership) return { error: "This account is not authorized for the dashboard." };
  const { error } = await db.auth.updateUser({ password });
  if (error) return { error: error.message };
  redirect("/admin");
}
