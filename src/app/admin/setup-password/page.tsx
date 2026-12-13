import { redirect } from "next/navigation";
import { PasswordSetupForm } from "@/components/admin/password-setup-form";
import { createClient } from "@/lib/supabase/server";
import { isConfigured } from "@/lib/defaults";

export const metadata = { title: "Set admin password | WASI", robots: { index: false, follow: false } };

export default async function SetupPasswordPage() {
  if (!isConfigured) redirect("/admin/login");
  const db = await createClient();
  const { data: userData } = await db.auth.getUser();
  if (!userData.user) redirect("/admin/login");
  const { data: membership } = await db.from("portfolio_admins").select("user_id").eq("user_id", userData.user.id).maybeSingle();
  if (!membership) redirect("/admin/login?denied=1");

  return <main className="shell" style={{ minHeight: "100vh", display: "grid", alignItems: "center", gridTemplateColumns: "minmax(0, 480px)", justifyContent: "center" }}><div><p className="eyebrow mono">WASI / PRIVATE ACCESS</p><h1 style={{ fontSize: "clamp(3rem, 8vw, 5rem)", letterSpacing: "-.08em", margin: "15px 0 30px" }}>Set your password.</h1><div className="admin-panel"><PasswordSetupForm /></div><p className="form-note">Use a unique password with at least 12 characters. It will be sent directly to Supabase Auth over HTTPS.</p></div></main>;
}
