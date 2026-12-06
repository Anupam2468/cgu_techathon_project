'use client';

import React, { useMemo } from 'react';
import { parseAsInteger, useQueryState } from 'nuqs';
import { RotateCcw, Scale } from 'lucide-react';
import {
  ConfidenceBadge,
  FactChip,
  GlossaryTerm,
} from '@/components/ledger';
import { FUNNELS_BY_ID, METRICS_BY_ID } from '@/data';
import { formatIndianNumber, formatMetricValue } from '@/lib/format';
import { useI18n } from '@/i18n/I18nProvider';
import { useAtlasStore } from '@/store/atlasStore';

const PMLA_MIN = 20;
const PMLA_MAX = 100;
const PMLA_DEFAULT = 50;
const PMLA_TRIALS_PER_COURT_YR = 20;

const CBI_MIN = 40;
const CBI_MAX = 200;
const CBI_DEFAULT = 100;
const CBI_GROSS_TRIALS_PER_COURT_YR = 30;
const CBI_FRESH_CASES_PER_YR = 800;
const HORIZON_YEARS = 5;

function clamp(val: number, min: number, max: number): number {
  return Math.min(Math.max(val, min), max);
}

export function CourtSimulator() {
  const { locale } = useI18n();
  const viewMode = useAtlasStore((s) => s.viewMode);

  const [rawPmla, setPmla] = useQueryState(
    'pmla',
    parseAsInteger.withDefault(PMLA_DEFAULT)
  );
  const [rawCbi, setCbi] = useQueryState(
    'cbi',
    parseAsInteger.withDefault(CBI_DEFAULT)
  );

  const pmlaCourts = clamp(rawPmla, PMLA_MIN, PMLA_MAX);
  const cbiCourts = clamp(rawCbi, CBI_MIN, CBI_MAX);

  const unitCostMetric = METRICS_BY_ID['ftsc_unit_cost'];
  const blueprintMetric = METRICS_BY_ID['ftsc_150_5yr_blueprint'];
  const gstMetric = METRICS_BY_ID['gst_itc_fy26'];
  const cbiPendingMetric = METRICS_BY_ID['cbi_pending_trials'];
  const edFunnel = FUNNELS_BY_ID['ed_pmla'];

  const unitCostCr = unitCostMetric?.value ?? 0.891;
  const blueprintCostCr = blueprintMetric?.value ?? 668.5;
  const gstItcCr = gstMetric?.value ?? 74782;
  const cbiBacklog = cbiPendingMetric?.value ?? 7229;

  // Pending PMLA prosecution complaints = filed complaints minus concluded trials
  const pmlaBacklog = useMemo(() => {
    const filed =
      edFunnel?.stages.find((s) => s.stage === 'prosecution_complaints')?.count ??
      0;
    const concluded =
      edFunnel?.stages.find((s) => s.stage === 'trials_concluded')?.count ?? 0;
    return Math.max(filed - concluded, 0);
  }, [edFunnel]);

  const totalCourts = pmlaCourts + cbiCourts;
  const pmlaAnnualCapacity = pmlaCourts * PMLA_TRIALS_PER_COURT_YR;
  const cbiGrossCapacity = cbiCourts * CBI_GROSS_TRIALS_PER_COURT_YR;
  const cbiNetClearance = Math.max(cbiGrossCapacity - CBI_FRESH_CASES_PER_YR, 0);
  const cbiNetPerCourt = cbiNetClearance / cbiCourts;
  const totalAnnualCapacity = pmlaAnnualCapacity + cbiGrossCapacity;

  const fiveYearComputedCost = totalCourts * unitCostCr * HORIZON_YEARS;
  const pctOfFakeGstItc = (fiveYearComputedCost / gstItcCr) * 100;

  const yearsToClearPmla =
    pmlaAnnualCapacity > 0 ? pmlaBacklog / pmlaAnnualCapacity : Infinity;
  const yearsToClearCbi =
    cbiNetClearance > 0 ? cbiBacklog / cbiNetClearance : Infinity;

  const isDefault = pmlaCourts === PMLA_DEFAULT && cbiCourts === CBI_DEFAULT;

  const handleReset = () => {
    void setPmla(PMLA_DEFAULT);
    void setCbi(CBI_DEFAULT);
  };

  return (
    <section
      aria-label="FTSC Court Capacity and Cost Simulator"
      className="flex flex-col gap-4 rounded-xl border border-[var(--line)] bg-[var(--card)] p-4 sm:p-5 shadow-xs"
    >
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[var(--line)] pb-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Scale className="h-4 w-4 text-[var(--navy-700)]" aria-hidden="true" />
            <h2 className="text-base font-bold tracking-tight text-[var(--ink)]">
              {locale === 'hi'
                ? 'एफटीएससी क्षमता और लागत सिम्युलेटर'
                : 'Anti-Corruption Court Capacity Simulator'}
            </h2>
            <ConfidenceBadge confidence="derived" compact />
          </div>
          <p className="text-xs text-[var(--ink-2)]">
            Model dedicated <GlossaryTerm termId="ftsc">FTSC</GlossaryTerm> benches over{' '}
            {HORIZON_YEARS} years using DoJ unit cost{' '}
            <FactChip metricId="ftsc_unit_cost" variant="inline" />.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          disabled={isDefault}
          className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md border border-[var(--line)] bg-[var(--paper-2)] px-2.5 py-1 text-xs font-semibold text-[var(--ink-2)] transition hover:border-[var(--navy-700)] hover:text-[var(--ink)] disabled:opacity-45"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset ({PMLA_DEFAULT}/{CBI_DEFAULT})</span>
        </button>
      </div>

      {/* Sliders */}
      <div className="space-y-4 rounded-lg border border-[var(--line)] bg-[var(--paper)] p-3.5">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="sim-pmla-courts"
              className="text-xs font-semibold text-[var(--ink)]"
            >
              Exclusive PMLA Courts
            </label>
            <span className="font-mono text-sm font-bold text-[var(--navy-900)] tabular-nums">
              {pmlaCourts} courts
            </span>
          </div>
          <input
            id="sim-pmla-courts"
            type="range"
            min={PMLA_MIN}
            max={PMLA_MAX}
            step={5}
            value={pmlaCourts}
            onChange={(e) => void setPmla(Number(e.target.value))}
            className="w-full accent-[var(--navy-900)] cursor-pointer"
          />
          <div className="flex justify-between font-mono text-[10px] text-[var(--ink-3)]">
            <span>{PMLA_MIN}</span>
            <span>{PMLA_TRIALS_PER_COURT_YR} complex trials / court-yr</span>
            <span>{PMLA_MAX}</span>
          </div>
        </div>

        <div className="space-y-1.5 border-t border-[var(--line)]/70 pt-3">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="sim-cbi-courts"
              className="text-xs font-semibold text-[var(--ink)]"
            >
              Exclusive CBI / PC Act Courts
            </label>
            <span className="font-mono text-sm font-bold text-[var(--navy-900)] tabular-nums">
              {cbiCourts} courts
            </span>
          </div>
          <input
            id="sim-cbi-courts"
            type="range"
            min={CBI_MIN}
            max={CBI_MAX}
            step={5}
            value={cbiCourts}
            onChange={(e) => void setCbi(Number(e.target.value))}
            className="w-full accent-[var(--navy-900)] cursor-pointer"
          />
          <div className="flex justify-between font-mono text-[10px] text-[var(--ink-3)]">
            <span>{CBI_MIN}</span>
            <span>
              {CBI_GROSS_TRIALS_PER_COURT_YR} gross ({cbiNetPerCourt.toFixed(1)} net after ~{CBI_FRESH_CASES_PER_YR} fresh/yr)
            </span>
            <span>{CBI_MAX}</span>
          </div>
        </div>
      </div>

      {/* Primary Outputs Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-lg border border-[var(--line)] bg-[var(--paper)] p-3">
          <p className="text-[11px] font-medium text-[var(--ink-3)]">
            Total Dedicated Courts
          </p>
          <p className="mt-1 font-mono text-xl font-bold text-[var(--ink)] tabular-nums">
            {formatIndianNumber(totalCourts, 0)}
          </p>
          <p className="font-mono text-[10px] text-[var(--ink-3)]">
            {pmlaCourts} PMLA + {cbiCourts} CBI
          </p>
        </div>

        <div className="rounded-lg border border-[var(--line)] bg-[var(--paper)] p-3">
          <p className="text-[11px] font-medium text-[var(--ink-3)]">
            Annual Trial Capacity
          </p>
          <p className="mt-1 font-mono text-xl font-bold text-[var(--ink)] tabular-nums">
            {formatIndianNumber(totalAnnualCapacity, 0)}
          </p>
          <p className="font-mono text-[10px] text-[var(--ink-3)]">
            {formatIndianNumber(pmlaAnnualCapacity, 0)} PMLA + {formatIndianNumber(cbiGrossCapacity, 0)} CBI gross
          </p>
        </div>

        <div className="rounded-lg border border-[var(--navy-700)]/25 bg-[var(--navy-100)] p-3">
          <p className="text-[11px] font-semibold text-[var(--navy-900)]">
            {HORIZON_YEARS}-Year Computed Cost
          </p>
          <p className="mt-1 font-mono text-xl font-bold text-[var(--navy-900)] tabular-nums">
            {formatMetricValue(fiveYearComputedCost, 'INR_CR')}
          </p>
          <p className="font-mono text-[10px] text-[var(--navy-700)]">
            Blueprint figure: {formatMetricValue(blueprintCostCr, 'INR_CR')}
          </p>
        </div>

        <div className="rounded-lg border border-[var(--easing)]/30 bg-[var(--easing-tint)] p-3">
          <p className="text-[11px] font-semibold text-[var(--easing)]">
            % of FY26 Fake GST ITC
          </p>
          <p className="mt-1 font-mono text-xl font-bold text-[var(--easing)] tabular-nums">
            {pctOfFakeGstItc.toFixed(2)}%
          </p>
          <p className="font-mono text-[10px] text-[var(--ink-2)]">
            vs {formatMetricValue(gstItcCr, 'INR_CR')} annual ITC
          </p>
        </div>
      </div>

      {/* Cost vs Fake GST ITC Asymmetry Bar */}
      <div className="rounded-lg border border-[var(--line)] bg-[var(--paper)] p-3 space-y-2">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-semibold text-[var(--ink-2)]">
            5-Year Court Cost vs. Single-Year Fake GST ITC
          </span>
          <span className="font-mono font-bold text-[var(--easing)]">
            {pctOfFakeGstItc.toFixed(2)}%
          </span>
        </div>
        <div className="h-3 w-full overflow-hidden rounded-full bg-[var(--worsening-tint)] border border-[var(--worsening)]/20">
          <div
            className="h-full rounded-full bg-[var(--easing)] transition-all"
            style={{ width: `${Math.min(Math.max(pctOfFakeGstItc, 1.5), 100)}%` }}
            aria-hidden="true"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-[var(--ink-3)]">
          <span>
            5-yr FTSC: {formatMetricValue(fiveYearComputedCost, 'INR_CR')}
          </span>
          <span>
            FY26 Fake GST ITC: <FactChip metricId="gst_itc_fy26" variant="inline" />
          </span>
        </div>
      </div>

      {/* Backlog Clearance Estimates */}
      <div className="rounded-lg border border-[var(--line)] bg-[var(--paper)] p-3.5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-[var(--ink)]">
            Estimated Backlog Clearance Horizon
          </span>
          <ConfidenceBadge confidence="derived" />
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          <div className="rounded-md border border-[var(--line)] bg-[var(--card)] p-2.5">
            <p className="text-[11px] font-medium text-[var(--ink-2)]">
              ED PMLA Active Complaints ({formatIndianNumber(pmlaBacklog, 0)})
            </p>
            <p className="mt-0.5 font-mono text-base font-bold text-[var(--ink)] tabular-nums">
              {Number.isFinite(yearsToClearPmla)
                ? `${yearsToClearPmla.toFixed(1)} yrs`
                : 'Stalled'}
            </p>
            <p className="text-[10px] text-[var(--ink-3)]">
              At {formatIndianNumber(pmlaAnnualCapacity, 0)} trials/yr
            </p>
          </div>

          <div className="rounded-md border border-[var(--line)] bg-[var(--card)] p-2.5">
            <p className="text-[11px] font-medium text-[var(--ink-2)]">
              CBI Pending Trials (<FactChip metricId="cbi_pending_trials" variant="inline" />)
            </p>
            <p className="mt-0.5 font-mono text-base font-bold text-[var(--ink)] tabular-nums">
              {Number.isFinite(yearsToClearCbi)
                ? `${yearsToClearCbi.toFixed(1)} yrs`
                : 'Net deficit'}
            </p>
            <p className="text-[10px] text-[var(--ink-3)]">
              Net {formatIndianNumber(cbiNetClearance, 0)}/yr after ~{CBI_FRESH_CASES_PER_YR} fresh
            </p>
          </div>
        </div>

        {viewMode === 'analyst' && (
          <p className="text-[11px] leading-relaxed text-[var(--ink-3)] border-t border-[var(--line)]/60 pt-2">
            Formula: {totalCourts} courts × {formatMetricValue(unitCostCr, 'INR_CR')}/yr ×{' '}
            {HORIZON_YEARS} yrs = {formatMetricValue(fiveYearComputedCost, 'INR_CR')} (blueprint
            reference <FactChip metricId="ftsc_150_5yr_blueprint" variant="inline" /> rounds the
            CSS operational envelope).
          </p>
        )}
      </div>
    </section>
  );
}
