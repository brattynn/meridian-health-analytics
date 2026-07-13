"use client";

import { DATE_RANGE_OPTIONS, DateRangeKey, SITE_FILTER_ALL } from "@/lib/filters";
import { SITES } from "@/lib/palette";

interface FilterBarProps {
  dateRange: DateRangeKey;
  onDateRangeChange: (range: DateRangeKey) => void;
  site: string;
  onSiteChange: (site: string) => void;
  showSite?: boolean;
}

function Pill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={
        "flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors " +
        (active
          ? "border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--surface-1)]"
          : "border-[var(--border-ring)] text-[var(--text-secondary)] hover:border-[var(--text-secondary)]")
      }
    >
      {active && <span aria-hidden>&#10003;</span>}
      {children}
    </button>
  );
}

export function FilterBar({ dateRange, onDateRangeChange, site, onSiteChange, showSite = true }: FilterBarProps) {
  return (
    <div className="mb-6 flex flex-col gap-3 border-b border-[var(--gridline)] pb-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
          Date range
        </span>
        {DATE_RANGE_OPTIONS.map((opt) => (
          <Pill key={opt.key} active={dateRange === opt.key} onClick={() => onDateRangeChange(opt.key)}>
            {opt.label}
          </Pill>
        ))}
      </div>
      {showSite && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">Site</span>
          <Pill active={site === SITE_FILTER_ALL} onClick={() => onSiteChange(SITE_FILTER_ALL)}>
            {SITE_FILTER_ALL}
          </Pill>
          {SITES.map((s) => (
            <Pill key={s} active={site === s} onClick={() => onSiteChange(s)}>
              {s}
            </Pill>
          ))}
        </div>
      )}
    </div>
  );
}
