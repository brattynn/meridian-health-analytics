interface StatTileProps {
  label: string;
  value: string;
  hint?: string;
  status?: "good" | "warning" | "serious" | "critical";
}

const STATUS_COLOR: Record<NonNullable<StatTileProps["status"]>, string> = {
  good: "var(--status-good)",
  warning: "var(--status-warning)",
  serious: "var(--status-serious)",
  critical: "var(--status-critical)",
};

export function StatTile({ label, value, hint, status }: StatTileProps) {
  return (
    <div className="rounded-lg border border-[var(--border-ring)] bg-[var(--surface-1)] p-5">
      <p className="text-sm text-[var(--text-secondary)]">{label}</p>
      <p className="mt-2 text-3xl font-semibold text-[var(--text-primary)]">{value}</p>
      {hint && (
        <p
          className="mt-1 text-sm"
          style={{ color: status ? STATUS_COLOR[status] : "var(--text-muted)" }}
        >
          {hint}
        </p>
      )}
    </div>
  );
}
