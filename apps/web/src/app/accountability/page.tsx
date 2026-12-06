'use client';

import React, { Suspense } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { FactChip } from '@/components/ledger';
import { FunnelChart } from '@/components/prescribe/FunnelChart';
import { CourtSimulator } from '@/components/prescribe/CourtSimulator';
import { useI18n } from '@/i18n/I18nProvider';

function SimulatorFallback() {
  return (
    <div className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-5 text-xs text-[var(--ink-3)]">
      Loading court capacity simulator…
    </div>
  );
}

export default function AccountabilityPage() {
  const { locale } = useI18n();

  return (
    <div className="space-y-6">
      <header className="border-b border-[var(--line)] pb-4 space-y-2">
        <p className="font-mono text-xs uppercase tracking-wider text-[var(--ink-3)]">
          {locale === 'hi'
            ? 'भाग I → भाग II सेतु · जवाबदेही अवरोध'
            : 'Act I → Act II Bridge · Accountability Bottlenecks'}
        </p>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1 max-w-3xl">
            <h1 className="text-2xl font-extrabold tracking-tight text-[var(--ink)]">
              {locale === 'hi'
                ? 'प्रवर्तन फ़नल और न्यायालय क्षमता सिम्युलेटर'
                : 'Enforcement Funnels & Court Capacity Simulator'}
            </h1>
            <p className="text-sm text-[var(--ink-2)]">
              Compare multi-stage case attrition across ED PMLA (<FactChip metricId="ed_convictions" variant="inline" />),
              Lokpal (<FactChip metricId="lokpal_prosecutions" variant="inline" />), NCRP cyber fraud (
              <FactChip metricId="ncrp_fir_rate" variant="inline" />), and CBI/judicial vacancies, then model how
              dedicated FTSCs clear pending dockets.
            </p>
          </div>
          <Link
            href="/blueprint/d3"
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--navy-700)]/30 bg-[var(--navy-100)] px-3 py-1.5 text-xs font-semibold text-[var(--navy-900)] transition hover:bg-[var(--navy-700)] hover:text-[var(--paper)]"
          >
            <span>Domain 3 Judicial Blueprint</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-7">
          <FunnelChart />
        </div>
        <div className="lg:col-span-5">
          <Suspense fallback={<SimulatorFallback />}>
            <CourtSimulator />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
