import Link from "next/link";
import { EmailCodeForm } from "@/components/admin/email-code-form";

export const metadata = { title: "Admin email code | WASI", robots: { index: false, follow: false } };

export default function EmailCodePage() {
  return <main className="shell" style={{ minHeight: "100vh", display: "grid", alignItems: "center", gridTemplateColumns: "minmax(0, 480px)", justifyContent: "center" }}>
    <div><p className="eyebrow mono">WASI / PRIVATE ACCESS</p><h1 style={{ fontSize: "clamp(3rem, 8vw, 5rem)", letterSpacing: "-.08em", margin: "15px 0 30px" }}>Sign in with email.</h1>
      <div className="admin-panel"><EmailCodeForm /></div>
      <p className="form-note"><Link href="/admin/login">Use a password instead</Link></p>
    </div>
  </main>;
}
