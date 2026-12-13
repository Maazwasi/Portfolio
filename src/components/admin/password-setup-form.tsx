"use client";
import { useActionState } from "react";
import { setAdminPassword } from "@/lib/actions/auth";
import { SubmitButton } from "@/components/admin/submit-button";

export function PasswordSetupForm() {
  const [state, action] = useActionState(setAdminPassword, { error: "" });
  return <form action={action} className="form-grid"><div className="form-row full"><label htmlFor="password">New password</label><input id="password" className="field" type="password" name="password" minLength={12} required autoComplete="new-password"/></div><div className="form-row full"><label htmlFor="confirmPassword">Confirm password</label><input id="confirmPassword" className="field" type="password" name="confirmPassword" minLength={12} required autoComplete="new-password"/></div><div className="full"><SubmitButton label="Set password" pendingLabel="Saving…"/></div>{state.error && <div className="full notice error" role="alert">{state.error}</div>}</form>;
}
