"""
Generates a synthetic hospital-network operations dataset (no real patient data).

Produces two tables in data/hospital_ops.db:
  - encounters: one row per patient encounter (ER visits + inpatient stays)
  - staffing:   one row per site/department/day staffing snapshot

Business patterns are deliberately seeded into the data generation so that the
SQL queries in data/queries/*.sql surface *real* findings, not fabricated prose:
  - ER wait times spike on Mondays and during flu season (Dec-Feb), driven by
    understaffing on those same days (staffing_ratio feeds directly into wait time).
  - Riverside Medical Center is a deliberately underperforming site: higher cost
    per case, longer length of stay, and higher 30-day readmission rate.
  - Cardiology and Medicaid patients have elevated 30-day readmission rates.
  - Cost per case rises over the two years (medical inflation) while length of
    stay improves in Orthopedics and General Medicine (process improvements).
"""

import sqlite3
from pathlib import Path

import numpy as np
import pandas as pd

RNG = np.random.default_rng(42)

OUT_DB = Path(__file__).parent / "hospital_ops.db"

START_DATE = pd.Timestamp("2024-07-01")
END_DATE = pd.Timestamp("2026-06-30")

SITES = ["Lakeside General", "Northgate Regional", "Mercy Heights", "Riverside Medical Center"]

# >1.0 = worse than baseline (higher cost/LOS/readmit). Riverside is the deliberate laggard site.
SITE_EFFICIENCY_MULT = {
    "Lakeside General": 0.95,
    "Northgate Regional": 1.00,
    "Mercy Heights": 0.98,
    "Riverside Medical Center": 1.22,
}
SITE_READMIT_MULT = {
    "Lakeside General": 0.90,
    "Northgate Regional": 1.00,
    "Mercy Heights": 0.95,
    "Riverside Medical Center": 1.45,
}

DEPARTMENTS = {
    # name: (base_daily_volume_per_site, base_wait_minutes, base_los_days, base_cost, readmit_base_rate, is_er)
    "Emergency": dict(volume=18, wait=45, los=0.25, cost=1800, readmit=0.05, is_er=True),
    "Cardiology": dict(volume=6, wait=20, los=4.5, cost=9500, readmit=0.16, is_er=False),
    "Orthopedics": dict(volume=5, wait=15, los=3.0, cost=8200, readmit=0.09, is_er=False),
    "ICU": dict(volume=3, wait=10, los=6.5, cost=15000, readmit=0.12, is_er=False),
    "General Medicine": dict(volume=8, wait=25, los=3.5, cost=6000, readmit=0.10, is_er=False),
    "Pediatrics": dict(volume=5, wait=18, los=2.0, cost=4500, readmit=0.05, is_er=False),
    "Oncology": dict(volume=4, wait=22, los=4.0, cost=12000, readmit=0.11, is_er=False),
}

# Departments that get a genuine LOS-efficiency improvement over the two years.
LOS_IMPROVING_DEPTS = {"Orthopedics", "General Medicine"}

PAYER_WEIGHTS_DEFAULT = {"Medicare": 0.32, "Private": 0.42, "Medicaid": 0.19, "Self-pay": 0.07}
PAYER_WEIGHTS_PEDS = {"Medicare": 0.02, "Private": 0.55, "Medicaid": 0.35, "Self-pay": 0.08}
PAYER_WEIGHTS_OLDER = {"Medicare": 0.50, "Private": 0.32, "Medicaid": 0.12, "Self-pay": 0.06}
OLDER_SKEWING_DEPTS = {"ICU", "Cardiology", "Oncology"}

MEDICAID_READMIT_MULT = 1.3


def weekday_volume_mult(dept: str, weekday: int) -> float:
    # weekday: 0=Mon ... 6=Sun
    if dept in ("Emergency", "General Medicine"):
        if weekday == 0:
            return 1.35  # Monday surge (weekend backlog)
        if weekday >= 5:
            return 0.9
        return 1.0
    # elective/scheduled departments quiet down on weekends
    if weekday >= 5:
        return 0.5
    return 1.0


def season_volume_mult(dept: str, month: int) -> float:
    if dept in ("Emergency", "General Medicine", "Pediatrics") and month in (12, 1, 2):
        return 1.4  # flu season
    return 1.0


def build_day_dept_site_frame() -> pd.DataFrame:
    dates = pd.date_range(START_DATE, END_DATE, freq="D")
    rows = []
    for site in SITES:
        for dept, p in DEPARTMENTS.items():
            df = pd.DataFrame({"date": dates})
            df["site"] = site
            df["department"] = dept
            df["weekday"] = df["date"].dt.weekday
            df["month"] = df["date"].dt.month
            df["day_index"] = (df["date"] - START_DATE).dt.days
            rows.append(df)
    frame = pd.concat(rows, ignore_index=True)

    frame["wk_mult"] = frame.apply(lambda r: weekday_volume_mult(r["department"], r["weekday"]), axis=1)
    frame["season_mult"] = frame.apply(lambda r: season_volume_mult(r["department"], r["month"]), axis=1)

    base_volume = frame["department"].map(lambda d: DEPARTMENTS[d]["volume"])
    growth = 1.0 + 0.10 * (frame["day_index"] / frame["day_index"].max())  # mild network-wide growth
    expected_volume = base_volume * frame["wk_mult"] * frame["season_mult"] * growth
    frame["expected_volume"] = expected_volume

    # --- staffing: scheduled roughly tracks typical (non-surge) demand; actual dips on the
    # same high-demand days (Mondays / flu season) for ER & General Medicine, creating the
    # understaffing -> long wait correlation the analysis is meant to surface.
    scheduled = np.maximum(2, np.round(base_volume / 2.2)).astype(int)
    frame["scheduled_staff"] = scheduled

    dip = np.zeros(len(frame))
    is_strained_dept = frame["department"].isin(["Emergency", "General Medicine"])
    dip += np.where(is_strained_dept & (frame["weekday"] == 0), RNG.uniform(0.15, 0.30, len(frame)), 0.0)
    dip += np.where(is_strained_dept & frame["month"].isin([12, 1, 2]), RNG.uniform(0.10, 0.25, len(frame)), 0.0)
    absence_noise = RNG.normal(0, 0.08, len(frame))
    staffing_ratio = np.clip(1.0 - dip + absence_noise, 0.45, 1.15)
    frame["staffing_ratio"] = staffing_ratio
    frame["actual_staff"] = np.maximum(1, np.round(frame["scheduled_staff"] * staffing_ratio)).astype(int)

    shortfall = np.maximum(0, frame["scheduled_staff"] - frame["actual_staff"])
    frame["overtime_hours"] = np.round(shortfall * RNG.uniform(1.5, 3.5, len(frame)) + np.where(
        is_strained_dept & frame["month"].isin([12, 1, 2]), RNG.uniform(1, 4, len(frame)), 0.0
    ), 1)

    return frame


def expand_to_encounters(day_frame: pd.DataFrame) -> pd.DataFrame:
    sampled_volume = RNG.poisson(day_frame["expected_volume"].clip(lower=0.1).to_numpy())
    day_frame = day_frame.loc[day_frame.index.repeat(sampled_volume)].reset_index(drop=True)
    n = len(day_frame)

    dept_series = day_frame["department"]
    site_series = day_frame["site"]

    base_wait = dept_series.map(lambda d: DEPARTMENTS[d]["wait"]).to_numpy(dtype=float)
    base_los = dept_series.map(lambda d: DEPARTMENTS[d]["los"]).to_numpy(dtype=float)
    base_cost = dept_series.map(lambda d: DEPARTMENTS[d]["cost"]).to_numpy(dtype=float)
    readmit_base = dept_series.map(lambda d: DEPARTMENTS[d]["readmit"]).to_numpy(dtype=float)
    is_er = dept_series.map(lambda d: DEPARTMENTS[d]["is_er"]).to_numpy(dtype=bool)

    site_eff = site_series.map(SITE_EFFICIENCY_MULT).to_numpy(dtype=float)
    site_readmit_mult = site_series.map(SITE_READMIT_MULT).to_numpy(dtype=float)

    wk_mult = day_frame["wk_mult"].to_numpy(dtype=float)
    season_mult = day_frame["season_mult"].to_numpy(dtype=float)
    staffing_ratio = day_frame["staffing_ratio"].to_numpy(dtype=float)
    day_index = day_frame["day_index"].to_numpy(dtype=float)
    max_day_index = day_index.max()

    # wait time: scales with weekday/season surge and inversely with staffing ratio
    wait_noise = RNG.lognormal(mean=0.0, sigma=0.28, size=n)
    wait_time_minutes = base_wait * wk_mult * season_mult * (1.0 / staffing_ratio) * wait_noise
    wait_time_minutes = np.round(np.clip(wait_time_minutes, 2, None), 1)

    # LOS: worse at Riverside; improves over time for select departments
    los_trend = np.ones(n)
    improving = dept_series.isin(LOS_IMPROVING_DEPTS).to_numpy()
    los_trend[improving] = 1.0 - 0.18 * (day_index[improving] / max_day_index)
    los_noise = RNG.lognormal(mean=0.0, sigma=0.25, size=n)
    length_of_stay_days = np.clip(base_los * site_eff * los_trend * los_noise, 0.05, None)
    length_of_stay_days = np.round(length_of_stay_days, 2)

    # cost: inflates over time, worse at Riverside, scales with actual LOS relative to base
    inflation = 1.0 + 0.06 * (day_index / max_day_index) * 2  # ~6%/yr over 2yr -> ~12% total
    cost_noise = RNG.lognormal(mean=0.0, sigma=0.20, size=n)
    cost = base_cost * site_eff * inflation * (length_of_stay_days / base_los) ** 0.5 * cost_noise
    cost = np.round(cost, 2)

    # payer type
    payer_type = np.empty(n, dtype=object)
    for dept in DEPARTMENTS:
        mask = (dept_series == dept).to_numpy()
        if mask.sum() == 0:
            continue
        weights = PAYER_WEIGHTS_PEDS if dept == "Pediatrics" else (
            PAYER_WEIGHTS_OLDER if dept in OLDER_SKEWING_DEPTS else PAYER_WEIGHTS_DEFAULT
        )
        choices = RNG.choice(list(weights.keys()), size=mask.sum(), p=list(weights.values()))
        payer_type[mask] = choices

    # readmission
    readmit_p = readmit_base * site_readmit_mult
    readmit_p = np.where(payer_type == "Medicaid", readmit_p * MEDICAID_READMIT_MULT, readmit_p)
    readmit_p = np.clip(readmit_p, 0.01, 0.6)
    readmit_p = np.where(is_er, 0.0, readmit_p)  # readmission only tracked for inpatient stays
    readmitted = RNG.random(n) < readmit_p

    # satisfaction: hurt by long relative waits and by readmission
    wait_z = (wait_time_minutes - base_wait) / base_wait
    satisfaction = 4.3 - 0.6 * np.clip(wait_z, 0, None) - 0.5 * readmitted.astype(float) + RNG.normal(0, 0.4, n)
    satisfaction = np.clip(np.round(satisfaction), 1, 5).astype(int)

    admit_seconds_offset = RNG.integers(0, 24 * 3600, n)
    admit_datetime = day_frame["date"].to_numpy() + admit_seconds_offset.astype("timedelta64[s]")
    discharge_datetime = admit_datetime + (length_of_stay_days * 24 * 3600).astype("timedelta64[s]")

    encounters = pd.DataFrame({
        "site": site_series.to_numpy(),
        "department": dept_series.to_numpy(),
        "is_er_visit": is_er,
        "admit_datetime": admit_datetime,
        "discharge_datetime": discharge_datetime,
        "wait_time_minutes": wait_time_minutes,
        "length_of_stay_days": length_of_stay_days,
        "cost": cost,
        "payer_type": payer_type,
        "readmitted_within_30_days": readmitted,
        "satisfaction_score": satisfaction,
    })
    encounters.insert(0, "encounter_id", np.arange(1, len(encounters) + 1))
    return encounters


def main():
    day_frame = build_day_dept_site_frame()

    staffing = day_frame[[
        "date", "site", "department", "scheduled_staff", "actual_staff", "overtime_hours",
    ]].copy()

    encounters = expand_to_encounters(day_frame)

    if OUT_DB.exists():
        OUT_DB.unlink()
    conn = sqlite3.connect(OUT_DB)
    encounters.to_sql("encounters", conn, index=False)
    staffing.to_sql("staffing", conn, index=False)
    conn.execute("CREATE INDEX idx_encounters_site_dept ON encounters(site, department)")
    conn.execute("CREATE INDEX idx_encounters_admit ON encounters(admit_datetime)")
    conn.execute("CREATE INDEX idx_staffing_site_dept_date ON staffing(site, department, date)")
    conn.commit()
    conn.close()

    print(f"encounters: {len(encounters):,} rows")
    print(f"staffing:   {len(staffing):,} rows")
    print(f"wrote {OUT_DB}")


if __name__ == "__main__":
    main()
