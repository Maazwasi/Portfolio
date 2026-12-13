"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

type Phase = "idle" | "verifying" | "ready" | "saving" | "error";

/** Handles the URL fragment or query used by Supabase invite and recovery emails. */
export function InviteLanding() {
  const authClient = useRef<SupabaseClient | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fragment = new URLSearchParams(window.location.hash.slice(1));
    const query = new URLSearchParams(window.location.search);
    const accessToken = fragment.get("access_token");
    const refreshToken = fragment.get("refresh_token");
    const tokenHash = query.get("token_hash");
    const code = query.get("code");
    const flow = fragment.get("type") || query.get("type");
    const linkError = fragment.get("error_description") || query.get("error_description");
    const isAuthLink = flow === "invite" || flow === "recovery" || flow === "magiclink" || Boolean(accessToken && refreshToken) || Boolean(code) || Boolean(linkError);
    if (!isAuthLink) return;

    // Remove the one-time credentials from the address bar before any network request.
    window.history.replaceState(null, "", window.location.pathname);
    if (linkError) {
      setMessage(linkError);
      setPhase("error");
      return;
    }
    if ((!accessToken || !refreshToken) && !tokenHash && !code) {
      setMessage("This link is incomplete or expired. Request a new password email.");
      setPhase("error");
      return;
    }

    setPhase("verifying");
    const client = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      { isSingleton: false },
    );
    authClient.current = client;

    void (async () => {
      try {
        const { data, error } = accessToken && refreshToken
          ? await client.auth.setSession({ access_token: accessToken, refresh_token: refreshToken })
          : tokenHash
            ? await client.auth.verifyOtp({ token_hash: tokenHash, type: flow === "invite" ? "invite" : "recovery" })
            : await client.auth.exchangeCodeForSession(code!);
        if (error || !data.user) throw error || new Error("The link could not be verified.");
        const { data: membership, error: membershipError } = await client.from("portfolio_admins")
          .select("user_id").eq("user_id", data.user.id).maybeSingle();
        if (membershipError || !membership) throw new Error("This account is not authorized for the dashboard.");
        if (flow === "magiclink") {
          window.location.replace("/admin");
          return;
        }
        setPhase("ready");
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "The link could not be verified.");
        setPhase("error");
      }
    })();
  }, []);

  async function savePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!authClient.current || phase !== "ready") return;
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") || "");
    const confirmation = String(form.get("confirmPassword") || "");
    if (password.length < 12) { setMessage("Use at least 12 characters."); return; }
    if (password !== confirmation) { setMessage("Passwords do not match."); return; }

    setMessage("");
    setPhase("saving");
    try {
      const { error } = await authClient.current.auth.updateUser({ password });
      if (error) throw error;
      window.location.replace("/admin");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The password could not be saved.");
      setPhase("ready");
    }
  }

  if (phase === "idle") return null;
  return <main className="invite-screen"><div className="invite-card"><p className="eyebrow mono">WASI / PRIVATE ACCESS</p><h1>Set your password.</h1>
    {phase === "verifying" && <p role="status">Verifying your email link…</p>}
    {phase === "error" && <div className="notice error" role="alert">{message}</div>}
    {(phase === "ready" || phase === "saving") && <form onSubmit={savePassword} className="form-grid">
      <div className="form-row full"><label htmlFor="invite-password">New password</label><input className="field" id="invite-password" name="password" type="password" minLength={12} autoComplete="new-password" required /></div>
      <div className="form-row full"><label htmlFor="invite-confirm-password">Confirm password</label><input className="field" id="invite-confirm-password" name="confirmPassword" type="password" minLength={12} autoComplete="new-password" required /></div>
      {message && <div className="full notice error" role="alert">{message}</div>}
      <div className="full"><button className="button button-primary" type="submit" disabled={phase === "saving"}>{phase === "saving" ? "Saving…" : "Set password"}</button></div>
    </form>}
    <p className="form-note">Use a unique password with at least 12 characters.</p>
  </div></main>;
}
