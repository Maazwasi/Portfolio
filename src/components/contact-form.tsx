"use client";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { submitContact } from "@/lib/actions/contact";

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button className="button button-primary" disabled={pending}>
      {pending ? "Dispatching…" : "Send message"}
    </button>
  );
}

export function ContactForm({ compact = false }: { compact?: boolean }) {
  const [state, action] = useActionState(submitContact, { status: "idle", message: "" });
  return (
    <form action={action} className="form-grid">
      <div className="form-row">
        <label htmlFor={compact ? "car-name" : "name"}>Name</label>
        <input className="field" id={compact ? "car-name" : "name"} name="name" required minLength={2} maxLength={120} placeholder="Your name" />
      </div>
      <div className="form-row">
        <label htmlFor={compact ? "car-email" : "email"}>Email</label>
        <input className="field" type="email" id={compact ? "car-email" : "email"} name="email" required maxLength={320} placeholder="you@domain.com" />
      </div>
      <div className="form-row full">
        <label htmlFor={compact ? "car-subject" : "subject"}>Subject</label>
        <input className="field" id={compact ? "car-subject" : "subject"} name="subject" required minLength={3} maxLength={180} placeholder="Project, collaboration, or role" />
      </div>
      <div className="form-row full">
        <label htmlFor={compact ? "car-message" : "message"}>Message</label>
        <textarea
          className="textarea"
          id={compact ? "car-message" : "message"}
          name="message"
          required
          minLength={10}
          maxLength={5000}
          rows={compact ? 4 : 7}
          style={compact ? { minHeight: 96 } : undefined}
          placeholder="Tell me what we're building..."
        />
      </div>
      <div aria-hidden="true" style={{ position: "absolute", left: "-10000px" }}>
        <label htmlFor={compact ? "car-website" : "website"}>Website</label>
        <input id={compact ? "car-website" : "website"} name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="full">
        <Submit />
      </div>
      {state.message && (
        <div className={`full notice ${state.status === "error" ? "error" : ""}`} role="status">
          {state.message}
        </div>
      )}
    </form>
  );
}
