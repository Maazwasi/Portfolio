"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { settingsSchema } from "@/lib/validation";
import { splitLines } from "@/lib/utils";

export async function saveSettings(_state: { error: string; success: string }, form: FormData) {
  const db = await requireAdmin();
  const socialLines = String(form.get("social_links") || "").split("\n").map(v => v.trim()).filter(Boolean);
  const social_links: Record<string, string> = {};
  for (const line of socialLines) { const split = line.indexOf("|"); if (split < 1) return { error: "Social links need Name | https://url format.", success: "" }; social_links[line.slice(0, split).trim()] = line.slice(split + 1).trim(); }
  const lists = ["skills", "programming_languages", "tools", "education", "learning_interests", "technical_interests"] as const;
  const parsed = settingsSchema.safeParse({ display_name: String(form.get("display_name") || ""), professional_introduction: String(form.get("professional_introduction") || ""), about_description: String(form.get("about_description") || ""), email: String(form.get("email") || ""), availability_status: String(form.get("availability_status") || ""), social_links, ...Object.fromEntries(lists.map(key => [key, splitLines(String(form.get(key) || ""))])) });
  if (!parsed.success) return { error: parsed.error.issues.map(i => i.message).join("; "), success: "" };
  const { error } = await db.from("site_settings").update(parsed.data).eq("id", true);
  if (error) return { error: error.message, success: "" };
  revalidatePath("/"); revalidatePath("/about"); revalidatePath("/contact");
  return { error: "", success: "Settings saved." };
}
