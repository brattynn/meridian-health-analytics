"use client";

import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import siteSummaryData from "@/app/data/site_summary.json";
import siteCostTrendData from "@/app/data/site_cost_trend.json";
import { FilterBar } from "@/components/FilterBar";
import { ChartCard } from "@/components/ChartCard";
import { ChartTooltip } from "@/components/ChartTooltip";
import { ChartLegend } from "@/components/ChartLegend";
import { DataTable } from "@/components/DataTable";
import { DateRangeKey, filterByDateRange } from "@/lib/filters";
import { SITE_COLOR, SITES } from "@/lib/palette";
import { formatCurrency, formatMonthLabel, formatPercent } from "@/lib/format";
import type { InsightPayload, SiteCostTrendRow, SiteSummaryRow } from "@/lib/types";

const siteSummary = siteSummaryData as InsightPayload<SiteSummaryRow>;
const siteCostTrend = siteCostTrendData as InsightPayload<SiteCostTrendRow>;

function MiniBar({
  data,
  dataKey,
  formatValue,
}: {
  data: SiteSummaryRow[];
  dataKey: keyof SiteSummaryRow;
  formatValue: (v: number) => string;
}) {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
        <CartesianGrid stroke="var(--gridline)" vertical={false} />
        <XAxis
          dataKey="site"
          tick={{ fontSize: 10, fill: "var(--text-muted)" }}
          tickLine={false}
          axisLine={{ stroke: "var(--baseline)" }}
          tickFormatter={(v: string) => v.split(" ")[0]}
        />
        <YAxis tick={{ fontSize: 11, fill: "var(--text-muted)" }} tickLine={false} axisLine={false} width={40} />
        <Tooltip cursor={{ fill: "var(--gridline)" }} content={<ChartTooltip formatValue={(v) => formatValue(Number(v))} />} />
        <Bar dataKey={dataKey} radius={[4, 4, 0, 0]} maxBarSize={40}>
          {data.map((row) => (
            <Cell key={row.site} fill={SITE_COLOR[row.site]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export default function SiteComparisonPage() {
  const [dateRange, setDateRange] = useState<DateRangeKey>("all");

  const summaryRows = useMemo(() => [...siteSummary.rows].sort((a, b) => b.avg_cost_per_case - a.avg_cost_per_case), []);

  const costTrendRows = useMemo(() => {
    const ranged = filterByDateRange(siteCostTrend.rows, "month", "month", dateRange);
    const byMonth = new Map<string, Record<string, string | number>>();
    for (const row of ranged) {
      const entry = byMonth.get(row.month) ?? { month: row.month, monthLabel: formatMonthLabel(row.month) };
      entry[row.site] = row.avg_cost_per_case;
      byMonth.set(row.month, entry);
    }
    return Array.from(byMonth.values()).sort((a, b) => String(a.month).localeCompare(String(b.month)));
  }, [dateRange]);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--text-primary)]">Site Comparison</h1>
        <p className="mt-1 max-w-2xl text-[var(--text-secondary)]">
          Riverside Medical Center runs {formatPercent(((summaryRows[0]?.avg_cost_per_case ?? 0) / (summaryRows[summaryRows.length - 1]?.avg_cost_per_case ?? 1) - 1) * 100)} higher
          cost per case than the network&apos;s most efficient site, with a longer average length of stay and a higher readmission rate.
        </p>
      </div>

      <FilterBar dateRange={dateRange} onDateRangeChange={setDateRange} site="" onSiteChange={() => {}} showSite={false} />

      <ChartCard
        title="Site benchmark summary"
        sql={siteSummary.sql}
        table={
          <DataTable
            rows={summaryRows}
            columns={[
              { key: "site", label: "Site" },
              { key: "total_encounters", label: "Encounters", align: "right" },
              { key: "avg_cost_per_case", label: "Avg cost/case", align: "right", format: (v) => formatCurrency(Number(v)) },
              { key: "avg_los_days", label: "Avg LOS (days)", align: "right" },
              { key: "readmission_rate_pct", label: "Readmission rate", align: "right", format: (v) => `${v}%` },
              { key: "avg_satisfaction", label: "Avg satisfaction (1-5)", align: "right" },
            ]}
          />
        }
      >
        <ChartLegend mark="rect" items={SITES.map((s) => ({ label: s, color: SITE_COLOR[s] }))} />
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <p className="mb-1 text-center text-xs text-[var(--text-muted)]">Avg. cost per case</p>
            <MiniBar data={summaryRows} dataKey="avg_cost_per_case" formatValue={formatCurrency} />
          </div>
          <div>
            <p className="mb-1 text-center text-xs text-[var(--text-muted)]">Avg. length of stay (days)</p>
            <MiniBar data={summaryRows} dataKey="avg_los_days" formatValue={(v) => `${v.toFixed(2)}d`} />
          </div>
          <div>
            <p className="mb-1 text-center text-xs text-[var(--text-muted)]">30-day readmission rate</p>
            <MiniBar data={summaryRows} dataKey="readmission_rate_pct" formatValue={formatPercent} />
          </div>
        </div>
      </ChartCard>

      <ChartCard
        title="Monthly avg. cost per case by site"
        subtitle="Network-wide cost inflation, with Riverside's persistent premium"
        sql={siteCostTrend.sql}
        table={
          <DataTable
            rows={siteCostTrend.rows}
            columns={[
              { key: "month", label: "Month" },
              { key: "site", label: "Site" },
              { key: "avg_cost_per_case", label: "Avg cost/case", align: "right", format: (v) => formatCurrency(Number(v)) },
            ]}
          />
        }
      >
        <ChartLegend items={SITES.map((s) => ({ label: s, color: SITE_COLOR[s] }))} />
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={costTrendRows} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
            <CartesianGrid stroke="var(--gridline)" vertical={false} />
            <XAxis
              dataKey="monthLabel"
              tick={{ fontSize: 11, fill: "var(--text-muted)" }}
              tickLine={false}
              axisLine={{ stroke: "var(--baseline)" }}
              minTickGap={24}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "var(--text-muted)" }}
              tickLine={false}
              axisLine={false}
              width={48}
              tickFormatter={(v) => formatCurrency(Number(v))}
            />
            <Tooltip content={<ChartTooltip formatValue={(v) => formatCurrency(Number(v))} />} />
            {SITES.map((s) => (
              <Line key={s} type="monotone" dataKey={s} name={s} stroke={SITE_COLOR[s]} strokeWidth={2} dot={false} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  );
}
