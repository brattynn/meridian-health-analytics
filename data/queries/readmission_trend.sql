-- Quarterly 30-day readmission rate trend (inpatient only). 'All Sites' rollup
-- plus per-site rows for the global site filter.
select
  'All Sites' as site,
  strftime('%Y', admit_datetime) || '-Q' || ((cast(strftime('%m', admit_datetime) as integer) - 1) / 3 + 1) as quarter,
  count(*) as inpatient_encounters,
  round(100.0 * avg(readmitted_within_30_days), 1) as readmission_rate_pct
from encounters
where is_er_visit = 0
group by quarter
union all
select
  site,
  strftime('%Y', admit_datetime) || '-Q' || ((cast(strftime('%m', admit_datetime) as integer) - 1) / 3 + 1) as quarter,
  count(*) as inpatient_encounters,
  round(100.0 * avg(readmitted_within_30_days), 1) as readmission_rate_pct
from encounters
where is_er_visit = 0
group by site, quarter
order by site, quarter;
