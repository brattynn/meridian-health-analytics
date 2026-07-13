"use client";

import { useState, type ReactNode } from "react";

export function FindingBlock({
  number,
  title,
  sql,
  children,
}: {
  number: number;
  title: string;
  sql: string;
  children: ReactNode;
}) {
  const [showSql, setShowSql] = useState(false);

  return (
    <div className="rounded-lg border border-[var(--border-ring)] bg-[var(--surface-1)] p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex gap-3">
          <span className="tabular-nums text-sm font-semibold text-[var(--text-muted)]">
            {String(number).padStart(2, "0")}
          </span>
          <h3 className="text-base font-semibold text-[var(--text-primary)]">{title}</h3>
        </div>
        <button
          type="button"
          onClick={() => setShowSql((v) => !v)}
          className={
            "shrink-0 rounded-md border px-2.5 py-1 text-xs transition-colors " +
            (showSql
              ? "border-[var(--text-primary)] text-[var(--text-primary)]"
              : "border-[var(--border-ring)] text-[var(--text-muted)] hover:text-[var(--text-secondary)]")
          }
        >
          {showSql ? "Hide SQL" : "View SQL"}
        </button>
      </div>
      <div className="mt-3 space-y-3 text-sm leading-relaxed text-[var(--text-secondary)]">{children}</div>
      {showSql && (
        <pre className="tabular-nums mt-4 max-h-96 overflow-auto rounded-md bg-[var(--page-plane)] p-4 text-xs leading-relaxed text-[var(--text-secondary)]">
          <code>{sql}</code>
        </pre>
      )}
    </div>
  );
}
