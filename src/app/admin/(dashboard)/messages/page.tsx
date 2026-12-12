import { getMessages } from "@/lib/data";
import { formatDate } from "@/lib/utils";
import { setMessageRead, deleteMessage } from "@/lib/actions/messages";
import { ConfirmButton } from "@/components/admin/confirm-button";

export default async function MessagesPage() {
  const messages = await getMessages();
  return <><p className="eyebrow mono">INBOX / CONTACT</p><h1>Messages.</h1>{messages.length ? messages.map(message => <article className="admin-panel" key={message.id}><div className="admin-tools" style={{ justifyContent: "space-between" }}><div><span className="eyebrow mono">{message.read_status ? "READ" : "UNREAD"} / {formatDate(message.created_at)}</span><h2 style={{ marginTop: 12 }}>{message.subject}</h2><p>{message.name} · <a href={`mailto:${message.email}`}>{message.email}</a></p></div><div className="admin-tools"><form action={setMessageRead}><input type="hidden" name="id" value={message.id}/><input type="hidden" name="read_status" value={String(!message.read_status)}/><button className="button" type="submit">Mark {message.read_status ? "unread" : "read"}</button></form><form action={deleteMessage}><input type="hidden" name="id" value={message.id}/><ConfirmButton label="Delete" message="Delete this message permanently?"/></form></div></div><p style={{ whiteSpace: "pre-wrap", lineHeight: 1.6 }}>{message.message}</p></article>) : <div className="admin-panel"><p>No messages yet.</p></div>}</>;
}
