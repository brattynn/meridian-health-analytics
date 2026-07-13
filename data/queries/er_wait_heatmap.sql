-- Average ER wait time by weekday x month. 'All Sites' rollup plus per-site rows
-- for the global site filter. Surfaces the Monday + flu-season pattern.
select
  'All Sites' as site,
  case cast(strftime('%w', admit_datetime) as integer)
    when 0 then 'Sun' when 1 then 'Mon' when 2 then 'Tue' when 3 then 'Wed'
    when 4 then 'Thu' when 5 then 'Fri' else 'Sat'
  end as weekday,
  cast(strftime('%w', admit_datetime) as integer) as weekday_index,
  cast(strftime('%m', admit_datetime) as integer) as month_index,
  round(avg(wait_time_minutes), 1) as avg_wait_minutes
from encounters
where is_er_visit = 1
group by weekday, weekday_index, month_index
union all
select
  site,
  case cast(strftime('%w', admit_datetime) as integer)
    when 0 then 'Sun' when 1 then 'Mon' when 2 then 'Tue' when 3 then 'Wed'
    when 4 then 'Thu' when 5 then 'Fri' else 'Sat'
  end as weekday,
  cast(strftime('%w', admit_datetime) as integer) as weekday_index,
  cast(strftime('%m', admit_datetime) as integer) as month_index,
  round(avg(wait_time_minutes), 1) as avg_wait_minutes
from encounters
where is_er_visit = 1
group by site, weekday, weekday_index, month_index
order by site, weekday_index, month_index;
