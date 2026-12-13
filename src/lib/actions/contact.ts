"use server";
import { contactSchema } from "@/lib/validation";
import { createClient } from "@/lib/supabase/server";
import { isConfigured } from "@/lib/defaults";
import { notifyContactByEmail } from "@/lib/contact-notification";

type State = { status: string; message: string };
export async function submitContact(_state: State, form: FormData): Promise<State> {
  if (String(form.get("website") || "").trim()) return { status: "success", message: "Message received." };
  const parsed = contactSchema.safeParse(Object.fromEntries(["name", "email", "subject", "message"].map(key => [key, String(form.get(key) || "")])));
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message || "Please check your message." };
  if (!isConfigured) return { status: "error", message: "Contact is not configured yet. Please try again later." };
  const db = await createClient();
  const { data: messageId, error } = await db.rpc("submit_contact", { p_name: parsed.data.name, p_email: parsed.data.email, p_subject: parsed.data.subject, p_message: parsed.data.message });
  if (error) return { status: "error", message: "The message could not be sent. Please try again." };
  if (messageId) await notifyContactByEmail(String(messageId));
  return { status: "success", message: "Message sent. Thank you for reaching out." };
}
