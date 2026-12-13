import Link from "next/link";
import { LoginForm } from "@/components/admin/login-form";

export const metadata = { title: "Admin sign in | WASI", robots: { index: false, follow: false } };
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ denied?: string; invite?: string }> }) {
  const { denied, invite } = await searchParams;
  return <main className="shell" style={{ minHeight: "100vh", display: "grid", alignItems: "center", gridTemplateColumns: "minmax(0, 480px)", justifyContent: "center" }}><div><p className="eyebrow mono">WASI / PRIVATE ACCESS</p><h1 style={{ fontSize: "clamp(3rem, 8vw, 5rem)", letterSpacing: "-.08em", margin: "15px 0 30px" }}>Admin sign in.</h1>{invite === "invalid" && <div className="notice error" role="alert">This invitation link is invalid or expired. Request a new password link.</div>}<div className="admin-panel"><LoginForm denied={denied === "1"}/></div><p className="form-note"><Link href="/admin/email-code">Sign in with an email code</Link> · <Link href="/admin/forgot-password">Forgot your password?</Link></p><p className="form-note">Administrator accounts are created privately in Supabase. Public registration is unavailable.</p></div></main>;
}
