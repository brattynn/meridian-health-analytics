-- 30-day readmission rate by department (inpatient departments only). 'All Sites'
-- rollup plus per-site rows for the global site filter.
select
  'All Sites' as site,
  department,
  count(*) as inpatient_encounters,
  round(100.0 * avg(readmitted_within_30_days), 1) as readmission_rate_pct
from encounters
where is_er_visit = 0
group by department
union all
select
  site,
  department,
  count(*) as inpatient_encounters,
  round(100.0 * avg(readmitted_within_30_days), 1) as readmission_rate_pct
from encounters
where is_er_visit = 0
group by site, department
order by site, readmission_rate_pct desc;
