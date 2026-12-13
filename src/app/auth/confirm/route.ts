import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isConfigured } from "@/lib/defaults";

export async function GET(request: NextRequest) {
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const type = request.nextUrl.searchParams.get("type");
  const failure = new URL("/admin/login?invite=invalid", request.url);

  if (!isConfigured || !tokenHash || type !== "invite") return NextResponse.redirect(failure);

  const db = await createClient();
  const { error } = await db.auth.verifyOtp({ token_hash: tokenHash, type: "invite" });
  if (error) return NextResponse.redirect(failure);

  return NextResponse.redirect(new URL("/admin/setup-password", request.url));
}
