"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

type Summary = { unread: number; latest: { id: string; created_at: string } | null };

export function InboxNotifier() {
  const [unread, setUnread] = useState(0);
  const [newMessage, setNewMessage] = useState(false);
  const latestSeen = useRef<number | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    let active = true;
    async function checkInbox() {
      try {
        const response = await fetch("/api/admin/inbox-summary", { cache: "no-store" });
        if (!response.ok || !active) return;
        const summary = await response.json() as Summary;
        if (!active) return;
        setUnread(summary.unread);
        const newest = summary.latest ? Date.parse(summary.latest.created_at) : 0;
        if (latestSeen.current !== null && newest > latestSeen.current) {
          setNewMessage(true);
          if (pathname === "/admin/messages") router.refresh();
        }
        latestSeen.current = Math.max(latestSeen.current ?? 0, newest);
      } catch { /* Keep the dashboard usable if a poll fails. */ }
    }

    void checkInbox();
    const interval = window.setInterval(() => void checkInbox(), 20_000);
    return () => { active = false; window.clearInterval(interval); };
  }, [pathname, router]);

  useEffect(() => {
    if (!newMessage) return;
    const timeout = window.setTimeout(() => setNewMessage(false), 10_000);
    return () => window.clearTimeout(timeout);
  }, [newMessage]);

  return <>
    <Link className="admin-inbox-link" href="/admin/messages">
      Contact messages {unread > 0 && <span className="admin-unread-count" aria-label={`${unread} unread messages`}>{unread}</span>}
    </Link>
    {newMessage && typeof document !== "undefined" && createPortal(
      <div className="admin-inbox-toast" role="status" aria-live="polite">
        <span>New contact message</span>
        <Link href="/admin/messages" onClick={() => setNewMessage(false)}>Open inbox</Link>
        <button type="button" aria-label="Dismiss notification" onClick={() => setNewMessage(false)}>×</button>
      </div>, document.body,
    )}
  </>;
}
