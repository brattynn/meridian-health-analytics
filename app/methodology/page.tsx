import { FindingBlock } from "@/components/FindingBlock";
import staffingVsWaitData from "@/app/data/staffing_vs_wait.json";
import readmissionByDepartmentData from "@/app/data/readmission_by_department.json";
import readmissionByPayerNaiveData from "@/app/data/readmission_by_payer_naive.json";
import readmissionByPayerControlledData from "@/app/data/readmission_by_payer_controlled.json";
import siteSummaryData from "@/app/data/site_summary.json";
import siteCostTrendData from "@/app/data/site_cost_trend.json";
import type { InsightPayload } from "@/lib/types";

const staffingVsWait = staffingVsWaitData as InsightPayload<unknown>;
const readmissionByDepartment = readmissionByDepartmentData as InsightPayload<unknown>;
const readmissionByPayerNaive = readmissionByPayerNaiveData as InsightPayload<unknown>;
const readmissionByPayerControlled = readmissionByPayerControlledData as InsightPayload<unknown>;
const siteSummary = siteSummaryData as InsightPayload<unknown>;
const siteCostTrend = siteCostTrendData as InsightPayload<unknown>;

export default function MethodologyPage() {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--text-primary)]">Methodology</h1>
        <p className="mt-2 max-w-3xl text-[var(--text-secondary)]">
          This is a portfolio project built to demonstrate an end-to-end business/data analyst
          workflow: a realistic operational problem, a dataset built to match it, SQL analysis
          against that dataset, and a dashboard that presents the findings a hospital-network
          operations team would actually act on.
        </p>
      </div>

      <section className="rounded-lg border border-[var(--border-ring)] bg-[var(--surface-1)] p-6">
        <h2 className="text-base font-semibold text-[var(--text-primary)]">The brief</h2>
        <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
          Meridian Health Network operates four hospital sites. Leadership wants to know: where is
          the network losing money and time, and which of those losses are actually fixable? That
          means separating noise from pattern in ER throughput, readmissions, and per-site cost
          efficiency &mdash; and being honest about which findings hold up under scrutiny and which
          don&apos;t.
        </p>
      </section>

      <section className="rounded-lg border border-[var(--border-ring)] bg-[var(--surface-1)] p-6">
        <h2 className="text-base font-semibold text-[var(--text-primary)]">Data &amp; approach</h2>
        <div className="mt-2 space-y-2 text-sm leading-relaxed text-[var(--text-secondary)]">
          <p>
            All data is <strong className="text-[var(--text-primary)]">synthetically generated</strong> &mdash;
            there is no real patient or hospital data anywhere in this project. The generator
            (<code className="rounded bg-[var(--page-plane)] px-1 py-0.5 text-xs">data/generate.py</code>)
            produces ~151,000 encounters and ~20,000 daily staffing records across 4 sites and 7
            departments over a 2-year window, with realistic operational patterns seeded directly
            into the generation logic (weekday/seasonal demand curves, staffing-driven wait times,
            a deliberately inefficient site, medical-cost inflation, and payer-mix effects) rather
            than invented afterward to match a chart.
          </p>
          <p>
            The analysis runs as real SQL (<code className="rounded bg-[var(--page-plane)] px-1 py-0.5 text-xs">data/queries/*.sql</code>)
            against a SQLite database built from that data, executed once at build time
            (<code className="rounded bg-[var(--page-plane)] px-1 py-0.5 text-xs">data/build_insights.py</code>)
            and exported to the JSON this dashboard reads. Every chart on this site links back to
            the exact query that produced it &mdash; use the &ldquo;View SQL&rdquo; toggle on any
            chart, or on the findings below.
          </p>
        </div>
      </section>

      <div>
        <h2 className="mb-4 text-base font-semibold text-[var(--text-primary)]">Findings</h2>
        <div className="flex flex-col gap-4">
          <FindingBlock number={1} title="ER wait times track staffing shortfalls, not just volume" sql={staffingVsWait.sql}>
            <p>
              Average ER wait time roughly doubles on Mondays (network average ~104 min vs. ~52&ndash;58
              min the rest of the week) and rises again through flu season (December&ndash;February).
              Both periods line up with a measurable dip in the ER staffing ratio &mdash; the same
              days the department is short-staffed relative to schedule are the days waits spike.
              That&apos;s a scheduling problem, not just a demand problem.
            </p>
            <p>
              <strong className="text-[var(--text-primary)]">Recommendation:</strong> build a
              flexible/on-call staffing pool specifically for Monday ER shifts and the Dec&ndash;Feb
              window, rather than relying on the standard weekly schedule to absorb a predictable surge.
            </p>
          </FindingBlock>

          <FindingBlock number={2} title="Cardiology carries the network's highest readmission rate" sql={readmissionByDepartment.sql}>
            <p>
              At 17.7%, Cardiology&apos;s 30-day readmission rate is meaningfully above every other
              inpatient department (next-highest is ICU at 13.8%, network average 11.7%). This is
              the single department worth a root-cause review before any network-wide readmission
              initiative.
            </p>
            <p>
              <strong className="text-[var(--text-primary)]">Recommendation:</strong> pilot a
              post-discharge follow-up program (nurse call or remote monitoring in the first 7 days)
              specifically for Cardiology before rolling it out network-wide.
            </p>
          </FindingBlock>

          <FindingBlock
            number={3}
            title="Medicaid's elevated readmission risk is invisible until you control for department"
            sql={`-- naive (network-wide)\n${readmissionByPayerNaive.sql}\n\n-- department-controlled\n${readmissionByPayerControlled.sql}`}
          >
            <p>
              A naive, network-wide breakdown of readmission rate by payer type shows Medicare and
              Medicaid essentially tied (~12.7% each) &mdash; nothing to act on. But that view is
              confounded: Medicare-heavy departments (Cardiology, ICU, Oncology) happen to also run
              higher base readmission rates for clinical reasons unrelated to payer. Once the same
              query is grouped by department first, Medicaid patients have the
              <em> highest</em> readmission rate in every single one of the six inpatient departments
              &mdash; a pattern the aggregate view completely hides (a textbook Simpson&apos;s
              paradox).
            </p>
            <p>
              <strong className="text-[var(--text-primary)]">Recommendation:</strong> report
              readmission-by-payer at the department level, not network-wide, and prioritize
              discharge-planning support (transportation, medication access, follow-up scheduling)
              for Medicaid patients regardless of department.
            </p>
          </FindingBlock>

          <FindingBlock number={4} title="Riverside Medical Center is the network's cost and quality laggard" sql={siteSummary.sql}>
            <p>
              Riverside runs $8,043 average cost per case against a $5,760 average across the other
              three sites &mdash; about 40% higher &mdash; alongside the longest average length of
              stay (2.76 days vs. 2.14&ndash;2.26 elsewhere) and the highest readmission rate (15.8%
              vs. 9.6&ndash;10.8%). The gap is consistent across essentially every month in the
              two-year window (see the Site Comparison page), which rules out a one-time event and
              points to a structural efficiency problem at that site.
            </p>
            <p>
              If Riverside&apos;s cost per case matched its peer average, the network would save
              roughly <strong className="text-[var(--text-primary)]">$43M annually</strong> on
              Riverside&apos;s current volume alone &mdash; illustrative given synthetic data, but
              the kind of number that justifies an operational efficiency review.
            </p>
            <p>
              <strong className="text-[var(--text-primary)]">Recommendation:</strong> commission an
              operations audit at Riverside focused on length-of-stay drivers first, since LOS is
              the most direct lever on both cost and readmission risk.
            </p>
          </FindingBlock>

          <FindingBlock number={5} title="Cost inflation is real, but process improvements are already offsetting it" sql={siteCostTrend.sql}>
            <p>
              Network-wide average cost per case rose over the two-year window, consistent with
              broad medical cost inflation. At the same time, Orthopedics and General Medicine both
              show a genuine downward trend in length of stay over the same period &mdash; the two
              departments where enhanced-recovery-style process changes were introduced. Their
              efficiency gains are partially offsetting the network&apos;s inflation exposure.
            </p>
            <p>
              <strong className="text-[var(--text-primary)]">Recommendation:</strong> treat
              Orthopedics and General Medicine as the internal case study for extending
              length-of-stay process improvements to the departments (and the site) that need it most.
            </p>
          </FindingBlock>
        </div>
      </div>
    </div>
  );
}
