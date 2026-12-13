"use client";

import { useActionState } from "react";
import { sendAdminEmailCode, verifyAdminEmailCode } from "@/lib/actions/auth";
import { SubmitButton } from "@/components/admin/submit-button";

export function EmailCodeForm() {
  const [sendState, sendAction] = useActionState(sendAdminEmailCode, { error: "", sent: false, email: "" });
  const [verifyState, verifyAction] = useActionState(verifyAdminEmailCode, { error: "" });

  if (sendState.sent) return <form action={verifyAction} className="form-grid">
    <p className="full form-note">Enter the six-digit code sent to {sendState.email}.</p>
    <input type="hidden" name="email" value={sendState.email} />
    <div className="form-row full"><label htmlFor="email-code">Email code</label><input id="email-code" className="field" name="token" type="text" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="one-time-code" required /></div>
    <div className="full"><SubmitButton label="Sign in with code" pendingLabel="Verifying…" /></div>
    {verifyState.error && <div className="full notice error" role="alert">{verifyState.error}</div>}
  </form>;

  return <form action={sendAction} className="form-grid">
    <div className="form-row full"><label htmlFor="code-email">Admin email</label><input id="code-email" className="field" type="email" name="email" required autoComplete="email" defaultValue={sendState.email} /></div>
    <div className="full"><SubmitButton label="Send email code" pendingLabel="Sending…" /></div>
    {sendState.error && <div className="full notice error" role="alert">{sendState.error}</div>}
  </form>;
}
