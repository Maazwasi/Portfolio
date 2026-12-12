"use client";
export function ConfirmButton({ label, message }: { label: string; message: string }) { return <button type="submit" className="button danger" onClick={event => { if (!window.confirm(message)) event.preventDefault(); }}>{label}</button>; }
