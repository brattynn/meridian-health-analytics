# Meridian Health Network — Operations Analytics

A portfolio project simulating an end-to-end business/data analyst workflow: define
a realistic operational problem, generate a synthetic dataset built to match it,
analyze it in SQL, and present the findings in a dashboard an operations team would
actually use to make decisions.

**All data is synthetically generated.** There is no real patient, provider, or
hospital data anywhere in this project — see [Data & privacy](#data--privacy).

You can [view the working dashboard here](https://meridian-health-analytics.vercel.app/) on Vercel.

## The story

Meridian Health Network operates four hospital sites. This project analyzes two
years of encounter-level operational data (~151k encounters, ~20k daily staffing
records) to answer: where is the network losing time and money, and which of those
losses are actually fixable? Every claim below is backed by a visible SQL query on
the [Methodology](/methodology) page.

- **ER wait times track staffing shortfalls**, not just patient volume — waits spike
  on Mondays and during flu season, exactly when the ER staffing ratio dips.
- **Cardiology has the network's highest 30-day readmission rate** (17.7% vs. an
  11.7% network average) — the department worth investigating first.
- **Medicaid's elevated readmission risk is invisible in a naive network-wide
  breakdown** — it only appears once you control for department (a Simpson's
  paradox case worth knowing how to catch).
- **Riverside Medical Center is the network's cost and quality laggard** — ~40%
  higher cost per case than its peer sites, consistently, for two years running.
- **Process improvements are already offsetting cost inflation** in the two
  departments that adopted them — a template for the rest of the network.

## Architecture

```
data/
  generate.py           synthetic dataset generator (Python/pandas/numpy -> SQLite)
  queries/*.sql          one query per chart/insight
  build_insights.py      runs the queries, exports JSON + SQL text
app/
  data/*.json             precomputed chart data + SQL text (generated, do not edit)
  page.tsx                 Executive Overview
  er-operations/           ER wait times, staffing correlation
  readmissions/            30-day readmissions, Simpson's paradox finding
  site-comparison/         cross-site cost/efficiency benchmarking
  methodology/             full narrative write-up
components/               shared chart/UI components
lib/                      palette, formatting, filtering utilities
```

The pipeline is one-directional and each stage is independently inspectable:

```
generate.py  -->  hospital_ops.db  -->  build_insights.py  -->  app/data/*.json  -->  Next.js
 (synthesis)        (SQLite)          (SQL queries)         (build artifacts)     (static site)
```

**Stack:** Next.js 16 (App Router) + TypeScript + Tailwind CSS 4 + Recharts on the
frontend; Python (pandas/numpy) + SQLite + hand-written SQL on the data side.

## Engineering decisions

**Data generation is pattern-first, not values-first.** `generate.py` doesn't sample
each column independently — wait time is computed *as a function of* staffing ratio,
staffing ratio dips deterministically on Mondays and in flu-season months, cost
scales with actual length-of-stay and a per-site efficiency multiplier, and
Medicaid's readmission multiplier is layered on top of each department's own base
rate. The goal was to seed real, discoverable relationships into the data so the SQL
queries could find genuine signal rather than the analysis narrating numbers that
were arbitrary from the start. The Simpson's paradox in the readmissions story
(`readmission_by_payer_naive.sql` vs. `readmission_by_payer_controlled.sql`) is a
direct result of this: Medicaid's risk is real but only visible once department mix
is controlled for, which is exactly the kind of trap a network-wide rollup sets in
real operational data.

**SQL is precomputed at build time, not queried at runtime.** `build_insights.py`
runs every query in `data/queries/` against the SQLite database once, and writes
each result set to `app/data/*.json` — with the literal query text embedded
alongside the rows. This means the dashboard has zero database dependency at
runtime (`next build` emits a fully static site), and the "View SQL" toggle on every
chart is guaranteed to show the exact query that produced what's on screen, because
they're written from the same object in the same build step. There's no separate
"here's the SQL for reference" doc that can drift from what's actually running.

**Charts are typed by role, not by chart library defaults.** `lib/palette.ts` fixes
color to entity identity (Riverside is always red, everywhere it appears) instead of
assigning colors by array position, which is what most chart libraries do by
default and what causes the same site to render in different colors across
different charts. Sequential color is reserved for magnitude, categorical for
identity, and a single emphasis color for outlier stories — chosen to hold up under
colorblind simulation.

**Static-first over a database-backed frontend.** Because the analysis is a fixed,
point-in-time investigation (not a live operational tool), a static export removes
an entire category of production concerns — no API layer, no database credentials
to manage, no runtime query performance to reason about — while still supporting
client-side filtering (date range, site) over the precomputed JSON. Regenerating
the dataset or adding a query is a two-command local step (`generate.py` then
`build_insights.py`); the committed JSON is what ships.

**Scope was deliberately narrowed to operational/financial data.** The dataset
covers staffing, wait times, cost, and readmission rates — not clinical or
diagnostic data — both to keep the project unambiguously outside PHI-adjacent
territory and because operational analytics is what a hospital-system Business
Analyst is actually tasked with, as distinct from a clinical data scientist's
remit. See [Data & privacy](#data--privacy).

## What this demonstrates

This project exists to show a specific, narrow slice of skill: turning a vague
business question ("where is the network losing money?") into a data model, a set
of SQL queries that actually answer it, and a presentation layer that doesn't
misrepresent what the data says. Concretely:

- **Data modeling** — designing an encounter/staffing schema that supports the
  analysis, and generating data with real internal structure rather than random
  noise dressed up with plausible column names.
- **SQL analysis** — every headline finding traces to a single, readable, indexed
  query in `data/queries/`, including one deliberately built to expose a Simpson's
  paradox rather than just reporting an average.
- **Statistical care** — catching a confound (department mix) before presenting a
  network-wide breakdown as the whole story, and calling it out explicitly rather
  than picking whichever aggregation looks more interesting.
- **Dashboard engineering** — a component system (`components/`) and shared
  formatting/color/filtering utilities (`lib/`) built for consistency across four
  distinct report pages, not four one-off pages copy-pasted from each other.
- **Judgment about scope and risk** — choosing a dataset and domain that
  demonstrates the analysis skill without wandering into PHI-adjacent territory,
  and being explicit about that choice rather than leaving it implicit.

## Running locally

Regenerate the dataset and analysis (only needed if you change `generate.py` or
the SQL queries — the JSON outputs are already committed):

```bash
python -m venv .venv
.venv/Scripts/activate        # .venv/bin/activate on macOS/Linux
pip install pandas numpy
python data/generate.py
python data/build_insights.py
```

Run the dashboard:

```bash
npm install
npm run dev      # http://localhost:3000
```

Production build (static export, deploy-ready):

```bash
npm run build
npm start
```

## Deployment

This is a standalone Next.js app with no server dependency — deploy it to Vercel
(recommended) or any static host, then link or `<iframe>` it from your main
portfolio site.

## Data & privacy

Every row in this project is synthetically generated by `data/generate.py`.
Patient identifiers, dates, costs, and outcomes are all randomly sampled — no real
patient records, hospital data, or PHI were used or referenced. The project
deliberately covers *operational and financial* analytics (staffing, wait times,
cost, readmission rates) rather than clinical/diagnostic data, both to avoid any
PHI-adjacent territory and because that's the analysis a hospital-system Business
Analyst — not a clinical data scientist — is actually asked to do.
