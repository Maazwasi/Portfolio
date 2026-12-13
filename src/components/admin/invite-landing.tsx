"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/browser";

/** Supabase's default invite email returns an implicit session in the URL fragment. */
export function InviteLanding() {
  useEffect(() => {
    const fragment = new URLSearchParams(window.location.hash.slice(1));
    if (fragment.get("type") !== "invite") return;

    const accessToken = fragment.get("access_token");
    const refreshToken = fragment.get("refresh_token");
    // Remove credentials from the visible URL before creating the cookie-backed client.
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
    if (!accessToken || !refreshToken) {
      window.location.replace("/admin/login?invite=invalid");
      return;
    }

    const db = createClient();
    void db.auth.setSession({ access_token: accessToken, refresh_token: refreshToken }).then(({ error }) => {
      window.location.replace(error ? "/admin/login?invite=invalid" : "/admin/setup-password");
    });
  }, []);

  return null;
}
