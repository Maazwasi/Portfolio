"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";

export async function setMessageRead(form: FormData) {
  const db = await requireAdmin();
  const id = String(form.get("id") || "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) return;
  const { error } = await db.from("contact_messages").update({ read_status: form.get("read_status") === "true" }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/messages"); revalidatePath("/admin");
}
export async function deleteMessage(form: FormData) {
  const db = await requireAdmin();
  const id = String(form.get("id") || "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) return;
  const { error } = await db.from("contact_messages").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/messages"); revalidatePath("/admin");
}
