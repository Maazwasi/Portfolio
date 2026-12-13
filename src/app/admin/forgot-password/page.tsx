import Link from "next/link";
import { ForgotPasswordForm } from "@/components/admin/forgot-password-form";

export const metadata = { title: "Reset admin password | WASI", robots: { index: false, follow: false } };

export default function ForgotPasswordPage() {
  return <main className="shell" style={{ minHeight: "100vh", display: "grid", alignItems: "center", gridTemplateColumns: "minmax(0, 480px)", justifyContent: "center" }}>
    <div><p className="eyebrow mono">WASI / PRIVATE ACCESS</p><h1 style={{ fontSize: "clamp(3rem, 8vw, 5rem)", letterSpacing: "-.08em", margin: "15px 0 30px" }}>Reset your password.</h1>
      <div className="admin-panel"><ForgotPasswordForm /></div>
      <p className="form-note"><Link href="/admin/login">Back to sign in</Link></p>
    </div>
  </main>;
}
