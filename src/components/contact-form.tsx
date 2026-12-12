"use client";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { submitContact } from "@/lib/actions/contact";

function Submit() { const { pending } = useFormStatus(); return <button className="button button-primary" disabled={pending}>{pending ? "Sending…" : "Send message"}</button>; }
export function ContactForm() {
  const [state, action] = useActionState(submitContact, { status: "idle", message: "" });
  return <form action={action} className="form-grid"><div className="form-row"><label htmlFor="name">Name</label><input className="field" id="name" name="name" required minLength={2} maxLength={120}/></div><div className="form-row"><label htmlFor="email">Email</label><input className="field" type="email" id="email" name="email" required maxLength={320}/></div><div className="form-row full"><label htmlFor="subject">Subject</label><input className="field" id="subject" name="subject" required minLength={3} maxLength={180}/></div><div className="form-row full"><label htmlFor="message">Message</label><textarea className="textarea" id="message" name="message" required minLength={10} maxLength={5000} rows={7}/></div><div aria-hidden="true" style={{ position: "absolute", left: "-10000px" }}><label htmlFor="website">Website</label><input id="website" name="website" tabIndex={-1} autoComplete="off"/></div><div className="full"><Submit/></div>{state.message && <div className={`full notice ${state.status === "error" ? "error" : ""}`} role="status">{state.message}</div>}</form>;
}
