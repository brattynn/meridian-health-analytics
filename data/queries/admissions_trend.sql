-- Monthly encounter volume, split ER vs. inpatient. 'All Sites' rollup plus per-site
-- rows so the global site filter can re-scope this chart client-side.
select
  'All Sites' as site,
  strftime('%Y-%m', admit_datetime) as month,
  sum(case when is_er_visit = 1 then 1 else 0 end) as er_encounters,
  sum(case when is_er_visit = 0 then 1 else 0 end) as inpatient_encounters
from encounters
group by month
union all
select
  site,
  strftime('%Y-%m', admit_datetime) as month,
  sum(case when is_er_visit = 1 then 1 else 0 end) as er_encounters,
  sum(case when is_er_visit = 0 then 1 else 0 end) as inpatient_encounters
from encounters
group by site, month
order by site, month;
