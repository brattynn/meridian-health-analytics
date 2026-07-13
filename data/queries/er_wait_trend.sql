-- Monthly average ER wait time and the share of visits with a "long wait" (>90 min).
-- 'All Sites' rollup plus per-site rows for the global site filter.
select
  'All Sites' as site,
  strftime('%Y-%m', admit_datetime) as month,
  round(avg(wait_time_minutes), 1) as avg_wait_minutes,
  round(100.0 * avg(case when wait_time_minutes > 90 then 1.0 else 0.0 end), 1) as long_wait_pct
from encounters
where is_er_visit = 1
group by month
union all
select
  site,
  strftime('%Y-%m', admit_datetime) as month,
  round(avg(wait_time_minutes), 1) as avg_wait_minutes,
  round(100.0 * avg(case when wait_time_minutes > 90 then 1.0 else 0.0 end), 1) as long_wait_pct
from encounters
where is_er_visit = 1
group by site, month
order by site, month;
