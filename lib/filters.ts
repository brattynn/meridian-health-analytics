export type DateRangeKey = "6m" | "12m" | "24m" | "all";

export const DATE_RANGE_OPTIONS: { key: DateRangeKey; label: string }[] = [
  { key: "6m", label: "Last 6 months" },
  { key: "12m", label: "Last 12 months" },
  { key: "24m", label: "Last 24 months" },
  { key: "all", label: "All time" },
];

export type PeriodGranularity = "month" | "quarter" | "week";

const PERIODS_PER_MONTH: Record<PeriodGranularity, number> = {
  month: 1,
  quarter: 1 / 3,
  week: 52 / 12,
};

/** Keeps rows whose period field is within the last N months, counted in distinct
 * period buckets rather than wall-clock time (robust to month/quarter/week granularity
 * and to the dataset's own date range rather than the real-world clock). */
export function filterByDateRange<T>(
  rows: T[],
  field: keyof T,
  granularity: PeriodGranularity,
  range: DateRangeKey
): T[] {
  if (range === "all") return rows;
  const months = range === "6m" ? 6 : range === "12m" ? 12 : 24;
  const periodCount = Math.ceil(months * PERIODS_PER_MONTH[granularity]);

  const uniquePeriods = Array.from(new Set(rows.map((r) => String(r[field])))).sort();
  const cutoffSet = new Set(uniquePeriods.slice(-periodCount));
  return rows.filter((r) => cutoffSet.has(String(r[field])));
}

export const SITE_FILTER_ALL = "All Sites";

/** Keeps rows matching the selected site, or all rows tagged 'All Sites' when no
 * specific site is selected. Only applies to rows that carry a `site` field. */
export function filterBySite<T>(
  rows: T[],
  site: string,
  field: keyof T = "site" as keyof T
): T[] {
  return rows.filter((r) => String(r[field]) === site);
}
