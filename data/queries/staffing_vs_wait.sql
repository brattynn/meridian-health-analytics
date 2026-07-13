-- Weekly ER staffing ratio vs. average ER wait time, network-wide.
-- One row per (site, ISO week): relates the staffing shortfall directly to the wait-time outcome.
with weekly_staffing as (
  select
    site,
    strftime('%Y-%W', date) as week,
    avg(1.0 * actual_staff / scheduled_staff) as staffing_ratio,
    sum(overtime_hours) as overtime_hours
  from staffing
  where department = 'Emergency'
  group by site, week
),
weekly_wait as (
  select
    site,
    strftime('%Y-%W', admit_datetime) as week,
    avg(wait_time_minutes) as avg_wait_minutes
  from encounters
  where is_er_visit = 1
  group by site, week
)
select
  s.site,
  s.week,
  round(s.staffing_ratio, 2) as staffing_ratio,
  round(s.overtime_hours, 1) as overtime_hours,
  round(w.avg_wait_minutes, 1) as avg_wait_minutes
from weekly_staffing s
join weekly_wait w on s.site = w.site and s.week = w.week
order by s.site, s.week;
