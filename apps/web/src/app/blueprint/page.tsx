'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { ArrowRight, Route as RouteIcon } from 'lucide-react';
import { ActionabilityChip, FactChip } from '@/components/ledger';
import { CrosswalkMatrix } from '@/components/prescribe/CrosswalkMatrix';
import { DOMAINS, REFORMS } from '@/data';
import { formatMetricValue } from '@/lib/format';
import { useI18n } from '@/i18n/I18nProvider';

export default function BlueprintPage() {
  const { locale } = useI18n();

  const stats = useMemo(() => {
    const totalCost = DOMAINS.reduce((acc, d) => acc + d.estimatedCostInrCr, 0);
    const totalUpside = DOMAINS.reduce(
      (acc, d) => acc + d.estimatedUpsideInrCr,
      0
    );
    const executiveNowCount = REFORMS.filter(
      (r) => r.actionability === 'executive_now'
    ).length;
    return {
      totalCost,
      totalUpside,
      executiveNowCount,
      roiMultiple: Math.round(totalUpside / Math.max(totalCost, 1)),
    };
  }, []);

  return (
    <div className="space-y-8">
      <header className="border-b border-[var(--line)] pb-4 space-y-3">
        <p className="font-mono text-xs uppercase tracking-wider text-[var(--ink-3)]">
          {locale === 'hi'
            ? 'भाग II · 6-आयामी संस्थागत सुधार खाका'
            : 'Act II · Prescribe — 6-Domain Institutional Blueprint'}
        </p>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1 max-w-3xl">
            <h1 className="text-2xl font-extrabold tracking-tight text-[var(--ink)]">
              {locale === 'hi'
                ? '6-आयामी भ्रष्टाचार-रोधी सुधार खाका (2026–2031)'
                : 'Six-Domain Anti-Corruption Reform Blueprint (2026–2031)'}
            </h1>
            <p className="text-sm text-[var(--ink-2)]">
              Every diagnostic pathology in Act I maps to costed institutional reforms across{' '}
              {DOMAINS.length} domains and {REFORMS.length} interventions—{stats.executiveNowCount}{' '}
              executable immediately via executive order without waiting for statutory overhaul.
            </p>
          </div>
          <Link
            href="/roadmap"
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[var(--navy-900)] px-3.5 py-2 text-xs font-semibold text-[var(--paper)] transition hover:bg-[var(--navy-700)]"
          >
            <RouteIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>H1–H3 Roadmap &amp; KPIs</span>
          </Link>
        </div>

        {/* Summary Strip */}
        <div className="grid gap-3 pt-2 sm:grid-cols-4">
          <div className="rounded-lg border border-[var(--line)] bg-[var(--card)] p-3">
            <p className="text-[11px] font-medium text-[var(--ink-3)]">
              Blueprint Domains
            </p>
            <p className="mt-0.5 font-mono text-xl font-bold text-[var(--ink)]">
              {DOMAINS.length} Domains · {REFORMS.length} Reforms
            </p>
          </div>
          <div className="rounded-lg border border-[var(--line)] bg-[var(--card)] p-3">
            <p className="text-[11px] font-medium text-[var(--ink-3)]">
              Executive Now Levers
            </p>
            <p className="mt-0.5 font-mono text-xl font-bold text-[var(--easing)]">
              {stats.executiveNowCount} / {REFORMS.length}
            </p>
          </div>
          <div className="rounded-lg border border-[var(--navy-700)]/25 bg-[var(--navy-100)] p-3">
            <p className="text-[11px] font-semibold text-[var(--navy-900)]">
              Combined 5-Yr Cost
            </p>
            <p className="mt-0.5 font-mono text-xl font-bold text-[var(--navy-900)]">
              {formatMetricValue(stats.totalCost, 'INR_CR')}
            </p>
          </div>
          <div className="rounded-lg border border-[var(--easing)]/30 bg-[var(--easing-tint)] p-3">
            <p className="text-[11px] font-semibold text-[var(--easing)]">
              Est. 5-Yr Upside ({stats.roiMultiple}x)
            </p>
            <p className="mt-0.5 font-mono text-xl font-bold text-[var(--easing)]">
              {formatMetricValue(stats.totalUpside, 'INR_CR', { compactLakhCr: true })}
            </p>
          </div>
        </div>
      </header>

      {/* 6 Domain Cards Grid */}
      <section aria-label="Six Reform Domains" className="space-y-3">
        <h2 className="text-lg font-bold text-[var(--ink)]">
          Explore Each Reform Domain
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {DOMAINS.map((domain) => {
            const domainReforms = REFORMS.filter((r) => r.domainId === domain.id);
            const firstActionability =
              domainReforms[0]?.actionability ?? 'executive_now';
            return (
              <article
                key={domain.id}
                className="flex flex-col justify-between rounded-xl border border-[var(--line)] bg-[var(--card)] p-4 shadow-xs transition hover:border-[var(--navy-700)]/60"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-[var(--navy-900)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--paper)]">
                      DOMAIN {domain.number}
                    </span>
                    <ActionabilityChip actionability={firstActionability} />
                  </div>
                  <h3 className="text-base font-bold text-[var(--ink)] leading-snug">
                    <Link
                      href={`/blueprint/${domain.id}`}
                      className="hover:text-[var(--navy-700)] hover:underline"
                    >
                      {locale === 'hi' ? domain.titleHi : domain.title}
                    </Link>
                  </h3>
                  <p className="text-xs text-[var(--ink-2)] leading-relaxed">
                    {domain.tagline}
                  </p>
                </div>

                <div className="mt-4 space-y-2.5 border-t border-[var(--line)]/70 pt-3">
                  <div className="flex items-center justify-between gap-2">
                    <FactChip metricId={domain.headlineMetricId} variant="inline" />
                    <span className="font-mono text-[11px] text-[var(--ink-3)]">
                      {domainReforms.length} reforms
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-[11px] text-[var(--ink-3)]">
                      {formatMetricValue(domain.estimatedCostInrCr, 'INR_CR')} →{' '}
                      {formatMetricValue(domain.estimatedUpsideInrCr, 'INR_CR')}
                    </span>
                    <Link
                      href={`/blueprint/${domain.id}`}
                      className="inline-flex items-center gap-1 font-semibold text-[var(--navy-700)] hover:underline"
                    >
                      <span>Deep Dive</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* ROI Chart + Crosswalk Matrix */}
      <CrosswalkMatrix />
    </div>
  );
}
