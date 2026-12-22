"use client";

import { useEffect, useState, type ReactNode } from "react";

export function AnalystResponse({ pending = false, children }: {
  pending?: boolean;
  children: ReactNode;
}) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 1100);
    return () => clearTimeout(timer);
  }, []);
  if (!ready || pending) {
    return (
      <div className="typing-indicator" role="status" aria-label="Analyst is typing">
        <span aria-hidden="true" /><span aria-hidden="true" /><span aria-hidden="true" />
        <small>Typing…</small>
      </div>
    );
  }
  return <>{children}</>;
}
