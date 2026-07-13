-- Executive Overview KPI tiles: network-wide headline numbers, plus the same
-- rollup per site so the site filter can re-scope the tiles without a re-query.
select
  'All Sites' as site,
  count(*) as total_encounters,
  round(avg(case when is_er_visit = 1 then wait_time_minutes end), 1) as avg_er_wait_minutes,
  round(100.0 * avg(case when is_er_visit = 0 then readmitted_within_30_days end), 1) as readmission_rate_pct,
  round(avg(cost), 0) as avg_cost_per_case,
  round(sum(cost), 0) as total_network_cost,
  round(avg(satisfaction_score), 2) as avg_satisfaction
from encounters
union all
select
  site,
  count(*) as total_encounters,
  round(avg(case when is_er_visit = 1 then wait_time_minutes end), 1) as avg_er_wait_minutes,
  round(100.0 * avg(case when is_er_visit = 0 then readmitted_within_30_days end), 1) as readmission_rate_pct,
  round(avg(cost), 0) as avg_cost_per_case,
  round(sum(cost), 0) as total_network_cost,
  round(avg(satisfaction_score), 2) as avg_satisfaction
from encounters
group by site;
