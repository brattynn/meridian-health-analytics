export interface InsightPayload<T> {
  sql: string;
  rows: T[];
}

export interface KpiSummaryRow {
  site: string;
  total_encounters: number;
  avg_er_wait_minutes: number;
  readmission_rate_pct: number;
  avg_cost_per_case: number;
  total_network_cost: number;
  avg_satisfaction: number;
}

export interface AdmissionsTrendRow {
  site: string;
  month: string;
  er_encounters: number;
  inpatient_encounters: number;
}

export interface ErWaitTrendRow {
  site: string;
  month: string;
  avg_wait_minutes: number;
  long_wait_pct: number;
}

export interface ErWaitHeatmapRow {
  site: string;
  weekday: string;
  weekday_index: number;
  month_index: number;
  avg_wait_minutes: number;
}

export interface StaffingVsWaitRow {
  site: string;
  week: string;
  staffing_ratio: number;
  overtime_hours: number;
  avg_wait_minutes: number;
}

export interface ReadmissionByDepartmentRow {
  site: string;
  department: string;
  inpatient_encounters: number;
  readmission_rate_pct: number;
}

export interface ReadmissionByPayerNaiveRow {
  payer_type: string;
  inpatient_encounters: number;
  readmission_rate_pct: number;
}

export interface ReadmissionByPayerControlledRow {
  department: string;
  payer_type: string;
  inpatient_encounters: number;
  readmission_rate_pct: number;
}

export interface ReadmissionTrendRow {
  site: string;
  quarter: string;
  inpatient_encounters: number;
  readmission_rate_pct: number;
}

export interface SiteSummaryRow {
  site: string;
  total_encounters: number;
  avg_cost_per_case: number;
  avg_los_days: number;
  readmission_rate_pct: number;
  avg_satisfaction: number;
}

export interface SiteCostTrendRow {
  month: string;
  site: string;
  avg_cost_per_case: number;
}
