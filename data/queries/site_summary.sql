-- Per-site benchmark: cost, length of stay, readmission rate, satisfaction, volume.
-- Surfaces Riverside Medical Center as the network's cost/efficiency laggard.
select
  site,
  count(*) as total_encounters,
  round(avg(cost), 0) as avg_cost_per_case,
  round(avg(length_of_stay_days), 2) as avg_los_days,
  round(100.0 * avg(case when is_er_visit = 0 then readmitted_within_30_days end), 1) as readmission_rate_pct,
  round(avg(satisfaction_score), 2) as avg_satisfaction
from encounters
group by site
order by avg_cost_per_case desc;
