-- Monthly average cost per case by site -- shows the network-wide inflation trend
-- and Riverside's persistent cost gap versus the other three sites.
select
  strftime('%Y-%m', admit_datetime) as month,
  site,
  round(avg(cost), 0) as avg_cost_per_case
from encounters
group by month, site
order by month, site;
