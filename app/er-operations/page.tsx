"use client";

import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";
import waitTrendData from "@/app/data/er_wait_trend.json";
import heatmapData from "@/app/data/er_wait_heatmap.json";
import staffingVsWaitData from "@/app/data/staffing_vs_wait.json";
import { FilterBar } from "@/components/FilterBar";
import { ChartCard } from "@/components/ChartCard";
import { ChartTooltip } from "@/components/ChartTooltip";
import { ChartLegend } from "@/components/ChartLegend";
import { DataTable } from "@/components/DataTable";
import { Heatmap } from "@/components/Heatmap";
import { DateRangeKey, filterByDateRange, filterBySite, SITE_FILTER_ALL } from "@/lib/filters";
import { SITE_COLOR, SITES } from "@/lib/palette";
import { formatMinutes, formatMonthLabel } from "@/lib/format";
import type { ErWaitHeatmapRow, ErWaitTrendRow, InsightPayload, StaffingVsWaitRow } from "@/lib/types";

const waitTrend = waitTrendData as InsightPayload<ErWaitTrendRow>;
const heatmap = heatmapData as InsightPayload<ErWaitHeatmapRow>;
const staffingVsWait = staffingVsWaitData as InsightPayload<StaffingVsWaitRow>;

const WEEKDAY_ORDER = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function ErOperationsPage() {
  const [dateRange, setDateRange] = useState<DateRangeKey>("all");
  const [site, setSite] = useState<string>(SITE_FILTER_ALL);

  const trendRows = useMemo(() => {
    const bySite = filterBySite(waitTrend.rows, site);
    return filterByDateRange(bySite, "month", "month", dateRange).map((r) => ({
      ...r,
      monthLabel: formatMonthLabel(r.month),
    }));
  }, [site, dateRange]);

  const heatmapRows = useMemo(() => filterBySite(heatmap.rows, site), [site]);
  const heatmapCells = heatmapRows.map((r) => ({
    row: r.weekday,
    col: MONTH_LABELS[r.month_index - 1],
    value: r.avg_wait_minutes,
  }));

  const scatterRows = useMemo(() => {
    const bySite = site === SITE_FILTER_ALL ? staffingVsWait.rows.filter((r) => r.site !== "All Sites") : filterBySite(staffingVsWait.rows, site);
    return filterByDateRange(bySite, "week", "week", dateRange);
  }, [site, dateRange]);

  const scatterBySite = SITES.map((s) => ({
    site: s,
    points: scatterRows.filter((r) => r.site === s),
  })).filter((g) => g.points.length > 0);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--text-primary)]">ER Operations</h1>
        <p className="mt-1 max-w-2xl text-[var(--text-secondary)]">
          Wait times spike on Mondays and during flu season (Dec&ndash;Feb) &mdash; both periods where
          ER staffing consistently falls short of schedule.
        </p>
      </div>

      <FilterBar dateRange={dateRange} onDateRangeChange={setDateRange} site={site} onSiteChange={setSite} />

      <ChartCard
        title="ER wait time trend"
        subtitle="Monthly average wait, and share of visits waiting over 90 minutes"
        sql={waitTrend.sql}
        table={
          <DataTable
            rows={trendRows}
            columns={[
              { key: "monthLabel", label: "Month" },
              { key: "avg_wait_minutes", label: "Avg wait (min)", align: "right" },
              { key: "long_wait_pct", label: "Long waits (>90min)", align: "right", format: (v) => `${v}%` },
            ]}
          />
        }
      >
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={trendRows} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
            <CartesianGrid stroke="var(--gridline)" vertical={false} />
            <XAxis
              dataKey="monthLabel"
              tick={{ fontSize: 11, fill: "var(--text-muted)" }}
              tickLine={false}
              axisLine={{ stroke: "var(--baseline)" }}
              minTickGap={24}
            />
            <YAxis tick={{ fontSize: 11, fill: "var(--text-muted)" }} tickLine={false} axisLine={false} width={36} />
            <Tooltip content={<ChartTooltip formatValue={(v) => formatMinutes(Number(v))} />} />
            <Area
              type="monotone"
              dataKey="avg_wait_minutes"
              name="Avg ER wait"
              stroke="var(--series-1)"
              fill="var(--series-1)"
              fillOpacity={0.1}
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard
        title="Avg. ER wait by weekday &amp; month"
        subtitle="Darker cells = longer waits"
        sql={heatmap.sql}
        table={
          <DataTable
            rows={heatmapRows}
            columns={[
              { key: "weekday", label: "Weekday" },
              { key: "month_index", label: "Month" },
              { key: "avg_wait_minutes", label: "Avg wait (min)", align: "right" },
            ]}
          />
        }
      >
        <div className="overflow-x-auto pb-2">
          <div className="min-w-[600px]">
            <Heatmap
              rows={WEEKDAY_ORDER}
              cols={MONTH_LABELS}
              cells={heatmapCells}
              formatValue={(v) => formatMinutes(v)}
            />
          </div>
        </div>
      </ChartCard>

      <ChartCard
        title="ER staffing ratio vs. average wait time"
        subtitle="One point per site per week — lower staffing ratio (understaffed) tracks with longer waits"
        sql={staffingVsWait.sql}
        table={
          <DataTable
            rows={scatterRows}
            columns={[
              { key: "site", label: "Site" },
              { key: "week", label: "Week" },
              { key: "staffing_ratio", label: "Staffing ratio", align: "right" },
              { key: "avg_wait_minutes", label: "Avg wait (min)", align: "right" },
            ]}
          />
        }
      >
        <ChartLegend mark="rect" items={scatterBySite.map((g) => ({ label: g.site, color: SITE_COLOR[g.site] }))} />
        <ResponsiveContainer width="100%" height={300}>
          <ScatterChart margin={{ left: 8, right: 16, top: 8, bottom: 0 }}>
            <CartesianGrid stroke="var(--gridline)" />
            <XAxis
              type="number"
              dataKey="staffing_ratio"
              name="Staffing ratio"
              domain={["auto", "auto"]}
              tick={{ fontSize: 11, fill: "var(--text-muted)" }}
              tickLine={false}
              axisLine={{ stroke: "var(--baseline)" }}
              tickFormatter={(v) => `${Math.round(v * 100)}%`}
            />
            <YAxis
              type="number"
              dataKey="avg_wait_minutes"
              name="Avg wait"
              tick={{ fontSize: 11, fill: "var(--text-muted)" }}
              tickLine={false}
              axisLine={false}
              width={36}
            />
            <ZAxis range={[36, 36]} />
            <Tooltip
              cursor={{ strokeDasharray: "3 3", stroke: "var(--baseline)" }}
              content={<ChartTooltip formatValue={(v, name) => (name === "Staffing ratio" ? `${Math.round(Number(v) * 100)}%` : formatMinutes(Number(v)))} />}
            />
            {scatterBySite.map((g) => (
              <Scatter key={g.site} name={g.site} data={g.points} fill={SITE_COLOR[g.site]} fillOpacity={0.75} />
            ))}
          </ScatterChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  );
}
