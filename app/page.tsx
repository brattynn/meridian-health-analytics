"use client";

import { useMemo, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import kpiData from "@/app/data/kpi_summary.json";
import admissionsData from "@/app/data/admissions_trend.json";
import { FilterBar } from "@/components/FilterBar";
import { StatTile } from "@/components/StatTile";
import { ChartCard } from "@/components/ChartCard";
import { ChartTooltip } from "@/components/ChartTooltip";
import { ChartLegend } from "@/components/ChartLegend";
import { DataTable } from "@/components/DataTable";
import { DateRangeKey, filterByDateRange, filterBySite, SITE_FILTER_ALL } from "@/lib/filters";
import { ER_INPATIENT_COLOR } from "@/lib/palette";
import { formatCompactNumber, formatCurrencyCompact, formatMinutes, formatMonthLabel, formatPercent } from "@/lib/format";
import type { AdmissionsTrendRow, InsightPayload, KpiSummaryRow } from "@/lib/types";

const kpi = kpiData as InsightPayload<KpiSummaryRow>;
const admissions = admissionsData as InsightPayload<AdmissionsTrendRow>;

export default function OverviewPage() {
  const [dateRange, setDateRange] = useState<DateRangeKey>("all");
  const [site, setSite] = useState<string>(SITE_FILTER_ALL);

  const kpiRow = useMemo(
    () => kpi.rows.find((r) => r.site === site) ?? kpi.rows[0],
    [site]
  );

  const admissionsRows = useMemo(() => {
    const bySite = filterBySite(admissions.rows, site);
    const ranged = filterByDateRange(bySite, "month", "month", dateRange);
    return ranged.map((r) => ({ ...r, monthLabel: formatMonthLabel(r.month) }));
  }, [site, dateRange]);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--text-primary)]">Executive Overview</h1>
        <p className="mt-1 max-w-2xl text-[var(--text-secondary)]">
          Two years of encounter-level data across Meridian&apos;s four-site network. Headline
          operational and cost metrics for {site === SITE_FILTER_ALL ? "the full network" : site}.
        </p>
      </div>

      <FilterBar dateRange={dateRange} onDateRangeChange={setDateRange} site={site} onSiteChange={setSite} />

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        <StatTile label="Total encounters" value={formatCompactNumber(kpiRow.total_encounters)} />
        <StatTile
          label="Avg. ER wait"
          value={formatMinutes(kpiRow.avg_er_wait_minutes)}
          hint={kpiRow.avg_er_wait_minutes > 60 ? "above 60-min target" : "within target"}
          status={kpiRow.avg_er_wait_minutes > 60 ? "warning" : "good"}
        />
        <StatTile label="30-day readmission rate" value={formatPercent(kpiRow.readmission_rate_pct)} />
        <StatTile label="Avg. cost per case" value={formatCurrencyCompact(kpiRow.avg_cost_per_case)} />
        <StatTile label="Total network cost" value={formatCurrencyCompact(kpiRow.total_network_cost)} />
      </div>

      <ChartCard
        title="Monthly encounter volume"
        subtitle="ER visits vs. inpatient admissions"
        sql={admissions.sql}
        table={
          <DataTable
            rows={admissionsRows}
            columns={[
              { key: "monthLabel", label: "Month" },
              { key: "er_encounters", label: "ER", align: "right" },
              { key: "inpatient_encounters", label: "Inpatient", align: "right" },
            ]}
          />
        }
      >
        <ChartLegend
          items={[
            { label: "ER visits", color: ER_INPATIENT_COLOR.er },
            { label: "Inpatient admissions", color: ER_INPATIENT_COLOR.inpatient },
          ]}
        />
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={admissionsRows} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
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
              width={36}
            />
            <Tooltip content={<ChartTooltip formatValue={(v) => formatCompactNumber(Number(v))} />} />
            <Line
              type="monotone"
              dataKey="er_encounters"
              name="ER visits"
              stroke={ER_INPATIENT_COLOR.er}
              strokeWidth={2}
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="inpatient_encounters"
              name="Inpatient admissions"
              stroke={ER_INPATIENT_COLOR.inpatient}
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  );
}
