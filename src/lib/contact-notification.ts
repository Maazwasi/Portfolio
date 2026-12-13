import "server-only";
import { siteUrl } from "@/lib/defaults";

export async function notifyContactByEmail(messageId: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_NOTIFICATION_TO;
  const from = process.env.CONTACT_NOTIFICATION_FROM;
  if (!apiKey || !to || !from) return;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `contact-${messageId}`,
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject: "New message on your WASI portfolio",
        text: `A visitor sent a new contact message.\n\nOpen your private inbox: ${siteUrl}/admin/messages`,
      }),
      signal: AbortSignal.timeout(8_000),
    });
    if (!response.ok) console.error("Contact notification email failed", { messageId, status: response.status });
  } catch (error) {
    console.error("Contact notification email failed", { messageId, error });
  }
}
