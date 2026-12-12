"use client";
import { useFormStatus } from "react-dom";
export function SubmitButton({ label, pendingLabel = "Saving…" }: { label: string; pendingLabel?: string }) { const { pending } = useFormStatus(); return <button className="button button-primary" type="submit" disabled={pending}>{pending ? pendingLabel : label}</button>; }
