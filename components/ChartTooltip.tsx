interface TooltipEntry {
  name: string;
  value: string | number;
  color: string;
}

interface ChartTooltipProps {
  active?: boolean;
  label?: string | number;
  formatValue?: (value: string | number, name: string) => string;
  payload?: { name?: string; value?: string | number; color?: string; dataKey?: string | number }[];
}

// Custom Recharts tooltip: value leads (bold), series name follows (secondary),
// series identity carried by a short line key rather than a filled box.
export function ChartTooltip({ active, label, payload, formatValue }: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  const entries: TooltipEntry[] = payload
    .filter((p) => p.value !== undefined)
    .map((p) => ({
      name: String(p.name ?? p.dataKey ?? ""),
      value: p.value as string | number,
      color: p.color ?? "var(--text-primary)",
    }));

  return (
    <div className="rounded-md border border-[var(--border-ring)] bg-[var(--surface-1)] px-3 py-2 shadow-lg">
      {label !== undefined && <p className="mb-1.5 text-xs text-[var(--text-muted)]">{label}</p>}
      <div className="flex flex-col gap-1">
        {entries.map((entry, i) => (
          <div key={i} className="flex items-center gap-2 text-sm">
            <span aria-hidden className="inline-block h-[2px] w-3" style={{ backgroundColor: entry.color }} />
            <span className="tabular-nums font-semibold text-[var(--text-primary)]">
              {formatValue ? formatValue(entry.value, entry.name) : entry.value}
            </span>
            <span className="text-[var(--text-secondary)]">{entry.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
