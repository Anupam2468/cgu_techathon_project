'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { parseAsString, useQueryState } from 'nuqs';
import { CalendarClock, RotateCcw, ShieldCheck } from 'lucide-react';
import { ActionabilityChip } from '@/components/ledger';
import {
  DOMAINS,
  DOMAINS_BY_ID,
  REFORMS,
  type Horizon,
  type Lever,
  type Reform,
} from '@/data';
import { formatMetricValue } from '@/lib/format';
import { useI18n } from '@/i18n/I18nProvider';
import { useAtlasStore } from '@/store/atlasStore';
import { cn } from '@/lib/cn';

const SWIMLANES: {
  horizon: Horizon;
  title: string;
  titleHi: string;
  window: string;
  note: string;
  milestone?: string;
}[] = [
  {
    horizon: 'H1',
    title: 'Horizon 1 · Immediate Executive Sprint',
    titleHi: 'चरण H1 · तत्काल कार्यकारी अभियान',
    window: '0–12 mo (2026–2027)',
    note: 'Deployable via cabinet orders, RBI/GSTN circulars, and Centrally Sponsored Scheme guidelines.',
    milestone: '2027 FATF Plenary Milestone',
  },
  {
    horizon: 'H2',
    title: 'Horizon 2 · Statutory & Federal Bargain',
    titleHi: 'चरण H2 · वैधानिक व केंद्र-राज्य सुधार',
    window: '1–3 yrs (2027–2029)',
    note: 'Requires parliamentary amendments, Lokpal/ECI rule revisions, and grant-linked state compacts.',
  },
  {
    horizon: 'H3',
    title: 'Horizon 3 · Structural Consolidation',
    titleHi: 'चरण H3 · संरचनात्मक सुदृढ़ीकरण',
    window: '3–5 yrs (2029–2031)',
    note: 'Long-cycle judicial cadre expansion, public campaign matching, and institutional permanence.',
  },
];

const LEVER_OPTIONS: { id: 'all' | Lever; label: string }[] = [
  { id: 'all', label: 'All Levers' },
  { id: 'executive', label: 'Executive' },
  { id: 'statute', label: 'Statute' },
  { id: 'federal_bargain', label: 'Federal Bargain' },
  { id: 'judicial', label: 'Judicial' },
  { id: 'tech', label: 'Tech / DPI' },
];

export function RoadmapBoard() {
  const { locale } = useI18n();
  const viewMode = useAtlasStore((s) => s.viewMode);

  const [domainFilter, setDomainFilter] = useQueryState(
    'domain',
    parseAsString.withDefault('all')
  );
  const [leverFilter, setLeverFilter] = useQueryState(
    'lever',
    parseAsString.withDefault('all')
  );

  const activeDomain =
    domainFilter === 'all' || DOMAINS_BY_ID[domainFilter] ? domainFilter : 'all';
  const activeLever = LEVER_OPTIONS.some((l) => l.id === leverFilter)
    ? (leverFilter as 'all' | Lever)
    : 'all';

  const filteredReforms = useMemo(() => {
    return REFORMS.filter((r) => {
      if (activeDomain !== 'all' && r.domainId !== activeDomain) return false;
      if (activeLever !== 'all' && r.lever !== activeLever) return false;
      return true;
    });
  }, [activeDomain, activeLever]);

  const totals = useMemo(() => {
    const cost = filteredReforms.reduce((sum, r) => sum + (r.costInrCr ?? 0), 0);
    const upside = filteredReforms.reduce(
      (sum, r) => sum + (r.upsideInrCr ?? 0),
      0
    );
    return { cost, upside };
  }, [filteredReforms]);

  const isFiltered = activeDomain !== 'all' || activeLever !== 'all';

  const handleReset = () => {
    void setDomainFilter('all');
    void setLeverFilter('all');
  };

  return (
    <section aria-label="H1 to H3 Reform Roadmap Board" className="space-y-4">
      {/* Filter Toolbar */}
      <div className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-4 space-y-3 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-bold text-[var(--ink)]">
              Showing {filteredReforms.length} of {REFORMS.length} reforms
            </span>
            <span className="font-mono text-[var(--ink-3)]">
              · Cost {formatMetricValue(totals.cost, 'INR_CR')} · Upside{' '}
              {formatMetricValue(totals.upside, 'INR_CR', { compactLakhCr: true })}
            </span>
          </div>

          {isFiltered && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[30px] items-center gap-1.5 rounded-md border border-[var(--line)] bg-[var(--paper-2)] px-2.5 py-1 text-xs font-semibold text-[var(--ink-2)] hover:border-[var(--navy-700)] hover:text-[var(--ink)]"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Reset filters</span>
            </button>
          )}
        </div>

        {/* Domain Filter */}
        <div className="space-y-1.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--ink-3)]">
            Filter by Domain
          </p>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              aria-pressed={activeDomain === 'all'}
              onClick={() => void setDomainFilter('all')}
              className={cn(
                'min-h-[32px] rounded-md px-2.5 py-1 text-xs font-semibold transition',
                activeDomain === 'all'
                  ? 'bg-[var(--navy-900)] text-[var(--paper)]'
                  : 'border border-[var(--line)] bg-[var(--paper)] text-[var(--ink-2)] hover:text-[var(--ink)]'
              )}
            >
              All Domains
            </button>
            {DOMAINS.map((d) => {
              const active = activeDomain === d.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => void setDomainFilter(d.id)}
                  className={cn(
                    'min-h-[32px] rounded-md px-2.5 py-1 text-xs font-semibold transition',
                    active
                      ? 'bg-[var(--navy-900)] text-[var(--paper)]'
                      : 'border border-[var(--line)] bg-[var(--paper)] text-[var(--ink-2)] hover:text-[var(--ink)]'
                  )}
                >
                  D{d.number} · {d.title.split('&')[0]?.trim() ?? d.title}
                </button>
              );
            })}
          </div>
        </div>

        {/* Lever Filter */}
        <div className="space-y-1.5 pt-1 border-t border-[var(--line)]/70">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--ink-3)]">
            Filter by Implementation Lever
          </p>
          <div className="flex flex-wrap gap-1.5">
            {LEVER_OPTIONS.map((opt) => {
              const active = activeLever === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => void setLeverFilter(opt.id)}
                  className={cn(
                    'min-h-[30px] rounded-full px-3 py-1 text-xs font-semibold transition',
                    active
                      ? 'bg-[var(--navy-700)] text-[var(--paper)]'
                      : 'border border-[var(--line)] bg-[var(--paper-2)] text-[var(--ink-2)] hover:text-[var(--ink)]'
                  )}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3 Swimlanes */}
      <div className="grid gap-4 lg:grid-cols-3 lg:items-start">
        {SWIMLANES.map((lane) => {
          const items = filteredReforms.filter(
            (r) => r.horizon === lane.horizon
          );
          return (
            <div
              key={lane.horizon}
              className="flex flex-col rounded-xl border border-[var(--line)] bg-[var(--paper-2)] p-3.5 space-y-3"
            >
              <div className="border-b border-[var(--line)] pb-2.5 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-[var(--navy-900)]">
                    <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {lane.horizon} · {lane.window}
                    </span>
                  </span>
                  <span className="rounded-full bg-[var(--card)] border border-[var(--line)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--ink-2)]">
                    {items.length}
                  </span>
                </div>
                <h2 className="text-sm font-bold text-[var(--ink)]">
                  {locale === 'hi' ? lane.titleHi : lane.title}
                </h2>
                <p className="text-[11px] text-[var(--ink-2)] leading-snug">
                  {lane.note}
                </p>
                {lane.milestone && (
                  <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-md border border-[var(--plateau)]/40 bg-[var(--plateau-tint)] px-2 py-1 text-[11px] font-bold text-[var(--plateau)]">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{lane.milestone}</span>
                  </div>
                )}
              </div>

              {items.length === 0 ? (
                <div className="rounded-lg border border-dashed border-[var(--line)] bg-[var(--card)] p-4 text-center text-xs text-[var(--ink-3)]">
                  No reforms match the selected domain &amp; lever filter in {lane.horizon}.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {items.map((ref: Reform) => {
                    const domain = DOMAINS_BY_ID[ref.domainId];
                    return (
                      <article
                        key={ref.id}
                        className="rounded-lg border border-[var(--line)] bg-[var(--card)] p-3 shadow-xs space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <Link
                            href={`/blueprint/${ref.domainId}`}
                            className="rounded bg-[var(--navy-100)] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[var(--navy-900)] hover:bg-[var(--navy-700)] hover:text-[var(--paper)]"
                          >
                            D{domain?.number ?? '?'} · {ref.lever.replace('_', ' ')}
                          </Link>
                          <ActionabilityChip actionability={ref.actionability} />
                        </div>

                        <h3 className="text-xs font-bold text-[var(--ink)] leading-snug">
                          {locale === 'hi' && ref.titleHi ? ref.titleHi : ref.title}
                        </h3>

                        <p className="text-[11px] text-[var(--ink-2)] leading-relaxed">
                          {ref.summary}
                        </p>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-[var(--line)]/60 font-mono text-[10px]">
                          <span className="text-[var(--ink-3)]">
                            Cost:{' '}
                            {ref.costInrCr !== undefined
                              ? formatMetricValue(ref.costInrCr, 'INR_CR')
                              : '—'}
                          </span>
                          <span className="font-semibold text-[var(--easing)]">
                            Upside:{' '}
                            {ref.upsideInrCr !== undefined
                              ? formatMetricValue(ref.upsideInrCr, 'INR_CR')
                              : '—'}
                          </span>
                        </div>

                        {viewMode === 'analyst' && ref.kpiTarget && (
                          <p className="rounded bg-[var(--paper)] px-2 py-1 text-[10px] font-medium text-[var(--navy-900)] border border-[var(--line)]">
                            KPI: {ref.kpiTarget}
                          </p>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
