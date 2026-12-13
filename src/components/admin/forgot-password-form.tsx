"use client";

import { useActionState } from "react";
import { requestPasswordReset } from "@/lib/actions/auth";
import { SubmitButton } from "@/components/admin/submit-button";

export function ForgotPasswordForm() {
  const [state, action] = useActionState(requestPasswordReset, { error: "", sent: false });
  return <form action={action} className="form-grid">
    <div className="form-row full"><label htmlFor="reset-email">Admin email</label><input id="reset-email" className="field" type="email" name="email" required autoComplete="email" /></div>
    <div className="full"><SubmitButton label="Send reset link" pendingLabel="Sending…" /></div>
    {state.sent && <div className="full notice" role="status">If this address has an account, a password reset link is on its way. Open it in the same browser.</div>}
    {state.error && <div className="full notice error" role="alert">{state.error}</div>}
  </form>;
}
