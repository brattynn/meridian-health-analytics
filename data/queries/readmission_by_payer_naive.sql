-- Naive network-wide readmission rate by payer type -- NOT department-controlled.
-- Included deliberately to contrast with readmission_by_payer_controlled.sql on the
-- Methodology page: this view masks the Medicaid effect because Medicare-heavy
-- departments (Cardiology, ICU, Oncology) happen to also run higher base readmission rates.
select
  payer_type,
  count(*) as inpatient_encounters,
  round(100.0 * avg(readmitted_within_30_days), 1) as readmission_rate_pct
from encounters
where is_er_visit = 0
group by payer_type
order by readmission_rate_pct desc;
