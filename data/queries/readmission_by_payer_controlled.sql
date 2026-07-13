-- Department-controlled readmission rate by payer type. Within every single
-- department, Medicaid patients have the highest 30-day readmission rate --
-- the effect the naive network-wide breakdown (readmission_by_payer_naive.sql) hides.
select
  department,
  payer_type,
  count(*) as inpatient_encounters,
  round(100.0 * avg(readmitted_within_30_days), 1) as readmission_rate_pct
from encounters
where is_er_visit = 0
group by department, payer_type
order by department, readmission_rate_pct desc;
