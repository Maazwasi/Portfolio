"use client";
import { useActionState } from "react";
import { login } from "@/lib/actions/auth";
import { SubmitButton } from "@/components/admin/submit-button";

export function LoginForm({ denied }: { denied: boolean }) {
  const [state, action] = useActionState(login, { error: "" });
  return <form action={action} className="form-grid"><div className="form-row full"><label htmlFor="email">Email</label><input id="email" className="field" type="email" name="email" required autoComplete="username"/></div><div className="form-row full"><label htmlFor="password">Password</label><input id="password" className="field" type="password" name="password" required autoComplete="current-password"/></div><div className="full"><SubmitButton label="Sign in" pendingLabel="Signing in…"/></div>{(state.error || denied) && <div className="full notice error" role="alert">{state.error || "This account is not authorized for the dashboard."}</div>}</form>;
}
