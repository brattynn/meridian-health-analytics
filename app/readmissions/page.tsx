"use client";

import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import byDepartmentData from "@/app/data/readmission_by_department.json";
import byPayerNaiveData from "@/app/data/readmission_by_payer_naive.json";
import byPayerControlledData from "@/app/data/readmission_by_payer_controlled.json";
import trendData from "@/app/data/readmission_trend.json";
import { FilterBar } from "@/components/FilterBar";
import { ChartCard } from "@/components/ChartCard";
import { ChartTooltip } from "@/components/ChartTooltip";
import { ChartLegend } from "@/components/ChartLegend";
import { DataTable } from "@/components/DataTable";
import { DateRangeKey, filterByDateRange, filterBySite, SITE_FILTER_ALL } from "@/lib/filters";
import { PAYER_COLOR, PAYER_TYPES } from "@/lib/palette";
import { formatPercent } from "@/lib/format";
import type {
  InsightPayload,
  ReadmissionByDepartmentRow,
  ReadmissionByPayerControlledRow,
  ReadmissionByPayerNaiveRow,
  ReadmissionTrendRow,
} from "@/lib/types";

const byDepartment = byDepartmentData as InsightPayload<ReadmissionByDepartmentRow>;
const byPayerNaive = byPayerNaiveData as InsightPayload<ReadmissionByPayerNaiveRow>;
const byPayerControlled = byPayerControlledData as InsightPayload<ReadmissionByPayerControlledRow>;
const trend = trendData as InsightPayload<ReadmissionTrendRow>;

const HIGHLIGHT_DEPARTMENT = "Cardiology";

export default function ReadmissionsPage() {
  const [dateRange, setDateRange] = useState<DateRangeKey>("all");
  const [site, setSite] = useState<string>(SITE_FILTER_ALL);

  const departmentRows = useMemo(() => {
    const rows = filterBySite(byDepartment.rows, site);
    return [...rows].sort((a, b) => b.readmission_rate_pct - a.readmission_rate_pct);
  }, [site]);

  const trendRows = useMemo(() => {
    const bySite = filterBySite(trend.rows, site);
    return filterByDateRange(bySite, "quarter", "quarter", dateRange);
  }, [site, dateRange]);

  const controlledRows = useMemo(() => {
    const byDept = new Map<string, Record<string, string | number>>();
    for (const row of byPayerControlled.rows) {
      const entry = byDept.get(row.department) ?? { department: row.department };
      entry[row.payer_type] = row.readmission_rate_pct;
      byDept.set(row.department, entry);
    }
    return Array.from(byDept.values()).sort(
      (a, b) => (Number(b.Medicaid) || 0) - (Number(a.Medicaid) || 0)
    );
  }, []);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--text-primary)]">Readmissions &amp; Quality</h1>
        <p className="mt-1 max-w-2xl text-[var(--text-secondary)]">
          Cardiology carries the network&apos;s highest 30-day readmission rate, and Medicaid patients
          are readmitted at a higher rate than any other payer &mdash; in every single department.
        </p>
      </div>

      <FilterBar dateRange={dateRange} onDateRangeChange={setDateRange} site={site} onSiteChange={setSite} showSite />

      <ChartCard
        title="30-day readmission rate by department"
        subtitle="Cardiology is the outlier worth investigating first"
        sql={byDepartment.sql}
        table={
          <DataTable
            rows={departmentRows}
            columns={[
              { key: "department", label: "Department" },
              { key: "inpatient_encounters", label: "Encounters", align: "right" },
              { key: "readmission_rate_pct", label: "Readmission rate", align: "right", format: (v) => `${v}%` },
            ]}
          />
        }
      >
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={departmentRows} layout="vertical" margin={{ left: 8, right: 24, top: 8, bottom: 0 }}>
            <CartesianGrid stroke="var(--gridline)" horizontal={false} />
            <XAxis
              type="number"
              tick={{ fontSize: 11, fill: "var(--text-muted)" }}
              tickLine={false}
              axisLine={{ stroke: "var(--baseline)" }}
              tickFormatter={(v) => `${v}%`}
            />
            <YAxis
              type="category"
              dataKey="department"
              width={120}
              tick={{ fontSize: 12, fill: "var(--text-secondary)" }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              cursor={{ fill: "var(--gridline)" }}
              content={<ChartTooltip formatValue={(v) => formatPercent(Number(v))} />}
            />
            <Bar dataKey="readmission_rate_pct" name="Readmission rate" radius={[0, 4, 4, 0]} maxBarSize={22}>
              {departmentRows.map((row) => (
                <Cell
                  key={row.department}
                  fill={row.department === HIGHLIGHT_DEPARTMENT ? "var(--series-6)" : "var(--baseline)"}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard
        title="Quarterly readmission rate trend"
        sql={trend.sql}
        table={
          <DataTable
            rows={trendRows}
            columns={[
              { key: "quarter", label: "Quarter" },
              { key: "inpatient_encounters", label: "Encounters", align: "right" },
              { key: "readmission_rate_pct", label: "Readmission rate", align: "right", format: (v) => `${v}%` },
            ]}
          />
        }
      >
        <ResponsiveContainer width="100%" height={240}>
          <AreaChart data={trendRows} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
            <CartesianGrid stroke="var(--gridline)" vertical={false} />
            <XAxis
              dataKey="quarter"
              tick={{ fontSize: 11, fill: "var(--text-muted)" }}
              tickLine={false}
              axisLine={{ stroke: "var(--baseline)" }}
            />
            <YAxis tick={{ fontSize: 11, fill: "var(--text-muted)" }} tickLine={false} axisLine={false} width={36} />
            <Tooltip content={<ChartTooltip formatValue={(v) => formatPercent(Number(v))} />} />
            <Area
              type="monotone"
              dataKey="readmission_rate_pct"
              name="Readmission rate"
              stroke="var(--series-1)"
              fill="var(--series-1)"
              fillOpacity={0.1}
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard
        title="Readmission rate by payer type — naive vs. department-controlled"
        subtitle="Network-wide, Medicaid looks unremarkable. Controlled for department, it's the highest-risk payer everywhere."
        sql={`-- naive (network-wide)\n${byPayerNaive.sql}\n\n-- department-controlled\n${byPayerControlled.sql}`}
        table={
          <DataTable
            rows={byPayerControlled.rows}
            columns={[
              { key: "department", label: "Department" },
              { key: "payer_type", label: "Payer" },
              { key: "inpatient_encounters", label: "Encounters", align: "right" },
              { key: "readmission_rate_pct", label: "Readmission rate", align: "right", format: (v) => `${v}%` },
            ]}
          />
        }
      >
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
              Naive — network-wide
            </p>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={byPayerNaive.rows} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
                <CartesianGrid stroke="var(--gridline)" vertical={false} />
                <XAxis
                  dataKey="payer_type"
                  tick={{ fontSize: 11, fill: "var(--text-muted)" }}
                  tickLine={false}
                  axisLine={{ stroke: "var(--baseline)" }}
                />
                <YAxis tick={{ fontSize: 11, fill: "var(--text-muted)" }} tickLine={false} axisLine={false} width={30} />
                <Tooltip cursor={{ fill: "var(--gridline)" }} content={<ChartTooltip formatValue={(v) => formatPercent(Number(v))} />} />
                <Bar dataKey="readmission_rate_pct" name="Readmission rate" fill="var(--baseline)" radius={[4, 4, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
              Controlled — by department
            </p>
            <ChartLegend mark="rect" items={PAYER_TYPES.map((p) => ({ label: p, color: PAYER_COLOR[p] }))} />
            <ResponsiveContainer width="100%" height={188}>
              <BarChart data={controlledRows} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
                <CartesianGrid stroke="var(--gridline)" vertical={false} />
                <XAxis
                  dataKey="department"
                  tick={{ fontSize: 10, fill: "var(--text-muted)" }}
                  tickLine={false}
                  axisLine={{ stroke: "var(--baseline)" }}
                  interval={0}
                  angle={-20}
                  textAnchor="end"
                  height={50}
                />
                <YAxis tick={{ fontSize: 11, fill: "var(--text-muted)" }} tickLine={false} axisLine={false} width={30} />
                <Tooltip cursor={{ fill: "var(--gridline)" }} content={<ChartTooltip formatValue={(v) => formatPercent(Number(v))} />} />
                {PAYER_TYPES.map((p) => (
                  <Bar key={p} dataKey={p} name={p} fill={PAYER_COLOR[p]} maxBarSize={10} radius={[2, 2, 0, 0]} />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </ChartCard>
    </div>
  );
}
