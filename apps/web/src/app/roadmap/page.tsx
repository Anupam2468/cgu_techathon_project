'use client';

import React, { Suspense } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { RoadmapBoard } from '@/components/prescribe/RoadmapBoard';
import { KpiBulletCharts } from '@/components/prescribe/KpiBulletCharts';
import { useI18n } from '@/i18n/I18nProvider';

function RoadmapBoardFallback() {
  return (
    <div className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-6 text-xs text-[var(--ink-3)]">
      Loading H1–H3 reform roadmap…
    </div>
  );
}

export default function RoadmapPage() {
  const { locale } = useI18n();

  return (
    <div className="space-y-8">
      <header className="border-b border-[var(--line)] pb-4 space-y-2">
        <p className="font-mono text-xs uppercase tracking-wider text-[var(--ink-3)]">
          {locale === 'hi'
            ? 'भाग II · समयबद्ध सुधार रोडमैप और लागत'
            : 'Act II · Sequenced Reform Roadmap & 2031 Targets'}
        </p>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1 max-w-3xl">
            <h1 className="text-2xl font-extrabold tracking-tight text-[var(--ink)]">
              {locale === 'hi'
                ? 'H1–H3 सुधार रोडमैप और 2026 बनाम 2031 KPI लक्ष्य'
                : 'H1–H3 Reform Sequencing & 2031 KPI Targets'}
            </h1>
            <p className="text-sm text-[var(--ink-2)]">
              Filter all 18 interventions across Horizon 1 (0–12 mo, ahead of the 2027 FATF Plenary),
              Horizon 2 (1–3 yrs), and Horizon 3 (3–5 yrs) by domain or legal lever, and track
              baseline-to-target KPI gaps.
            </p>
          </div>
          <Link
            href="/accountability"
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--navy-700)]/30 bg-[var(--navy-100)] px-3 py-1.5 text-xs font-semibold text-[var(--navy-900)] transition hover:bg-[var(--navy-700)] hover:text-[var(--paper)]"
          >
            <span>Simulate Court Capacity</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </header>

      <Suspense fallback={<RoadmapBoardFallback />}>
        <RoadmapBoard />
      </Suspense>

      <KpiBulletCharts />
    </div>
  );
}
