// Fixed categorical hue order (dataviz skill reference palette). Colors are
// assigned by entity identity, never by rank/position, and never cycled.

export const SERIES = [
  "var(--series-1)",
  "var(--series-2)",
  "var(--series-3)",
  "var(--series-4)",
  "var(--series-5)",
  "var(--series-6)",
  "var(--series-7)",
  "var(--series-8)",
] as const;

export const SITES = [
  "Lakeside General",
  "Northgate Regional",
  "Mercy Heights",
  "Riverside Medical Center",
] as const;

export const SITE_COLOR: Record<string, string> = {
  "Lakeside General": SERIES[0],
  "Northgate Regional": SERIES[1],
  "Mercy Heights": SERIES[2],
  "Riverside Medical Center": SERIES[5], // red -- the network's laggard site
};

export const DEPARTMENTS = [
  "Emergency",
  "Cardiology",
  "Orthopedics",
  "ICU",
  "General Medicine",
  "Pediatrics",
  "Oncology",
] as const;

export const DEPARTMENT_COLOR: Record<string, string> = {
  Emergency: SERIES[0],
  Cardiology: SERIES[5],
  Orthopedics: SERIES[2],
  ICU: SERIES[3],
  "General Medicine": SERIES[4],
  Pediatrics: SERIES[1],
  Oncology: SERIES[6],
};

export const PAYER_TYPES = ["Medicare", "Private", "Medicaid", "Self-pay"] as const;

export const PAYER_COLOR: Record<string, string> = {
  Medicare: SERIES[0],
  Private: SERIES[1],
  Medicaid: SERIES[5],
  "Self-pay": SERIES[2],
};

export const ER_INPATIENT_COLOR = {
  er: SERIES[5],
  inpatient: SERIES[0],
};
