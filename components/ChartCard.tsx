"use client";

import { useState, type ReactNode } from "react";

interface ChartCardProps {
  title: string;
  subtitle?: string;
  sql: string;
  table?: ReactNode;
  children: ReactNode;
}

export function ChartCard({ title, subtitle, sql, table, children }: ChartCardProps) {
  const [view, setView] = useState<"chart" | "sql" | "table">("chart");

  return (
    <div className="rounded-lg border border-[var(--border-ring)] bg-[var(--surface-1)] p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-[var(--text-primary)]">{title}</h3>
          {subtitle && <p className="mt-0.5 text-sm text-[var(--text-secondary)]">{subtitle}</p>}
        </div>
        <div className="flex gap-1 text-xs">
          <ToggleButton active={view === "chart"} onClick={() => setView("chart")}>
            Chart
          </ToggleButton>
          {table && (
            <ToggleButton active={view === "table"} onClick={() => setView("table")}>
              Table
            </ToggleButton>
          )}
          <ToggleButton active={view === "sql"} onClick={() => setView("sql")}>
            View SQL
          </ToggleButton>
        </div>
      </div>

      {view === "chart" && children}
      {view === "table" && table}
      {view === "sql" && (
        <pre className="tabular-nums max-h-96 overflow-auto rounded-md bg-[var(--page-plane)] p-4 text-xs leading-relaxed text-[var(--text-secondary)]">
          <code>{sql}</code>
        </pre>
      )}
    </div>
  );
}

function ToggleButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        "rounded-md border px-2.5 py-1 transition-colors " +
        (active
          ? "border-[var(--text-primary)] text-[var(--text-primary)]"
          : "border-[var(--border-ring)] text-[var(--text-muted)] hover:text-[var(--text-secondary)]")
      }
    >
      {children}
    </button>
  );
}
