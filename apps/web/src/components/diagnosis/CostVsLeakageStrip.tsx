'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Scale } from 'lucide-react';
import { METRICS_BY_ID } from '@/data';
import { formatMetricValue } from '@/lib/format';
import { useI18n } from '@/i18n/I18nProvider';
import { FactChip } from '@/components/ledger';

export function CostVsLeakageStrip() {
  const { locale } = useI18n();
  const ftsc5Yr = METRICS_BY_ID['ftsc_150_5yr_blueprint'];
  const ftscUnit = METRICS_BY_ID['ftsc_unit_cost'];
  const gstFy26 = METRICS_BY_ID['gst_itc_fy26'];

  if (!ftsc5Yr || !gstFy26 || !ftscUnit) return null;

  const ratioPct = ((ftsc5Yr.value / gstFy26.value) * 100).toFixed(2);

  return (
    <section
      aria-labelledby="cost-vs-leakage-heading"
      className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-5 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--easing-tint)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--easing)]">
            <Scale className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{locale === 'hi' ? 'लागत बनाम रिसाव तुलना' : 'Cost vs. Leakage Benchmark'}</span>
          </div>
          <h2
            id="cost-vs-leakage-heading"
            className="text-base sm:text-lg font-bold tracking-tight text-[var(--ink)]"
          >
            {locale === 'hi'
              ? `150 समर्पित न्यायालय (5 वर्ष) = एक साल के फर्जी जीएसटी आईटीसी का मात्र ${ratioPct}%`
              : `150 dedicated anti-corruption courts for 5 years cost ${ratioPct}% of a single year of fake GST ITC`}
          </h2>
          <p className="text-xs text-[var(--ink-2)] leading-relaxed">
            {locale === 'hi'
              ? `न्याय विभाग के मानक (${formatMetricValue(ftscUnit.value, ftscUnit.unit)} प्रति न्यायालय/वर्ष) के आधार पर 150 FTSC की 5-वर्षीय लागत बनाम FY26 में पकड़ा गया फर्जी जीएसटी आईटीसी।`
              : `Using Department of Justice unit norms (${formatMetricValue(ftscUnit.value, ftscUnit.unit)} per court-year), 150 FTSCs over 5 years require ${formatMetricValue(ftsc5Yr.value, ftsc5Yr.unit)} compared to ${formatMetricValue(gstFy26.value, gstFy26.unit)} detected in FY26 alone.`}
          </p>
        </div>

        <Link
          href="/roadmap"
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--navy-700)] bg-[var(--navy-900)] px-3.5 py-2 text-xs font-semibold text-[var(--paper)] transition hover:opacity-95"
        >
          <span>{locale === 'hi' ? 'H1–H3 लागत रोडमैप' : 'Inspect H1–H3 Costing'}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--ink-2)]">
          <span>5-Year Outlay (150 FTSCs):</span>
          <FactChip metricId="ftsc_150_5yr_blueprint" variant="inline" />
          <span className="text-[var(--ink-3)]">vs.</span>
          <span>1-Year Fake GST ITC (FY26):</span>
          <FactChip metricId="gst_itc_fy26" variant="inline" />
          <span className="rounded bg-[var(--easing-tint)] px-2 py-0.5 font-mono text-xs font-bold text-[var(--easing)] tabular-nums">
            = {ratioPct}%
          </span>
        </div>

        {/* Visual proportional bar */}
        <div
          className="relative h-5 w-full overflow-hidden rounded-md border border-[var(--line)] bg-[var(--worsening-tint)]"
          role="img"
          aria-label={`Proportional comparison bar: ${ratioPct}% court investment against 100% single-year fake GST ITC detected`}
        >
          <div
            className="h-full bg-[var(--easing)]"
            style={{ width: `${Math.max(1.2, Number(ratioPct))}%` }}
          />
          <span className="absolute right-2 top-0.5 font-mono text-[10px] font-semibold text-[var(--worsening)]">
            {formatMetricValue(gstFy26.value, gstFy26.unit)} (FY26)
          </span>
        </div>
      </div>
    </section>
  );
}
