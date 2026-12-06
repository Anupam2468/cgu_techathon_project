'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Filter } from 'lucide-react';
import {
  ActionabilityChip,
  ChartFrame,
  FactChip,
} from '@/components/ledger';
import {
  DOMAINS,
  METRICS_BY_ID,
  REFORMS,
  type Actionability,
  type Domain,
} from '@/data';
import { formatMetricValue } from '@/lib/format';
import { useI18n } from '@/i18n/I18nProvider';
import { useAtlasStore } from '@/store/atlasStore';
import { cn } from '@/lib/cn';

export const ACT1_BACKLINKS: Record<
  string,
  { href: string; label: string; arenaLabel: string }
> = {
  d1: {
    href: '/diagnosis/anatomy',
    label: 'Act I · Anatomy of Leakage',
    arenaLabel: 'Tax & Cyber Rails',
  },
  d2: {
    href: '/accountability',
    label: 'Act I/II · Accountability Funnels',
    arenaLabel: 'Enforcement & ACBs',
  },
  d3: {
    href: '/accountability',
    label: 'Act I/II · Court Capacity Simulator',
    arenaLabel: 'Courts & Forensics',
  },
  d4: {
    href: '/diagnosis/arenas',
    label: 'Act I · High-Risk Arenas',
    arenaLabel: 'Political Finance',
  },
  d5: {
    href: '/diagnosis/arenas',
    label: 'Act I · High-Risk Arenas',
    arenaLabel: 'Infra, Health & Welfare',
  },
  d6: {
    href: '/diagnosis/velocity',
    label: 'Act I · Velocity & Citizen Bribery',
    arenaLabel: 'Land & RTI Transparency',
  },
};

const ACTIONABILITY_FILTERS: { id: 'all' | Actionability; label: string }[] = [
  { id: 'all', label: 'All Levers' },
  { id: 'executive_now', label: 'Executive Now' },
  { id: 'needs_statute', label: 'Needs Statute' },
  { id: 'needs_federal_bargain', label: 'Needs Federal Bargain' },
];

export function CrosswalkMatrix() {
  const { locale } = useI18n();
  const viewMode = useAtlasStore((s) => s.viewMode);
  const [selectedDomainId, setSelectedDomainId] = useState<string>('all');
  const [actionabilityFilter, setActionabilityFilter] = useState<
    'all' | Actionability
  >('all');

  const roiData = useMemo(() => {
    return DOMAINS.map((d) => {
      const ratio =
        d.estimatedCostInrCr > 0
          ? d.estimatedUpsideInrCr / d.estimatedCostInrCr
          : 0;
      return {
        domain: d,
        label: `D${d.number} · ${d.title.split('&')[0]?.trim() ?? d.title}`,
        cost: d.estimatedCostInrCr,
        upside: d.estimatedUpsideInrCr,
        ratio,
      };
    });
  }, []);

  const totalCost = useMemo(
    () => DOMAINS.reduce((acc, d) => acc + d.estimatedCostInrCr, 0),
    []
  );
  const totalUpside = useMemo(
    () => DOMAINS.reduce((acc, d) => acc + d.estimatedUpsideInrCr, 0),
    []
  );

  const filteredDomains = useMemo(() => {
    return DOMAINS.filter((d) => {
      if (selectedDomainId !== 'all' && d.id !== selectedDomainId) return false;
      if (actionabilityFilter === 'all') return true;
      return REFORMS.some(
        (r) => r.domainId === d.id && r.actionability === actionabilityFilter
      );
    });
  }, [selectedDomainId, actionabilityFilter]);

  const maxUpside = Math.max(...roiData.map((r) => r.upside), 1);

  return (
    <div className="space-y-8">
      {/* Asymmetric 5-Year ROI Chart */}
      <ChartFrame
        title={
          locale === 'hi'
            ? '6-आयामी सुधार निवेश बनाम संभावित 5-वर्षीय बचत (असममित ROI)'
            : 'Asymmetric 5-Year Reform ROI: Blueprint Outlay vs. Containment Upside'
        }
        subtitle={`Total 6-domain outlay of ${formatMetricValue(totalCost, 'INR_CR')} targets ${formatMetricValue(totalUpside, 'INR_CR', { compactLakhCr: true })} in leakage containment (~${Math.round(totalUpside / totalCost)}x).`}
        confidence="derived"
        sourceIds={['doj_ftsc_2025', 'dggi_gst_fy26', 'mospi_infra_2025']}
        ariaLabel="Asymmetric 5-Year ROI comparison across 6 reform domains"
        tableColumns={[
          { key: 'domain', label: 'Domain' },
          { key: 'cost', label: 'Est. Cost (₹ cr)', align: 'right' },
          { key: 'upside', label: 'Est. 5-Yr Upside (₹ cr)', align: 'right' },
          { key: 'ratio', label: 'ROI Multiple', align: 'right' },
        ]}
        tableRows={roiData.map((r) => ({
          domain: `D${r.domain.number}: ${r.domain.title}`,
          cost: formatMetricValue(r.cost, 'INR_CR'),
          upside: formatMetricValue(r.upside, 'INR_CR'),
          ratio: `${Math.round(r.ratio)}x`,
        }))}
      >
        <svg
          viewBox="0 0 680 286"
          className="w-full h-auto"
          role="img"
          aria-label="5-Year Cost vs Containment Upside bar comparison across 6 domains"
        >
          <text x={16} y={16} fontSize="10.5" fontWeight="600" fill="var(--ink-3)">
            Green bar = Estimated 5-Yr Containment Upside · Navy marker = Reform Cost Outlay
          </text>
          {roiData.map((row, idx) => {
            const y = 32 + idx * 41;
            const barX = 210;
            const barMaxW = 335;
            const upsideW = Math.max((row.upside / maxUpside) * barMaxW, 8);
            const costW = Math.max((row.cost / maxUpside) * barMaxW, 4);

            return (
              <g key={row.domain.id} transform={`translate(0, ${y})`}>
                <text
                  x={16}
                  y={15}
                  fontSize="11"
                  fontWeight="700"
                  fill="var(--ink)"
                >
                  D{row.domain.number}: {row.domain.title.slice(0, 26)}
                </text>
                <text
                  x={16}
                  y={28}
                  fontSize="9.5"
                  fontFamily="var(--font-mono)"
                  fill="var(--ink-3)"
                >
                  Outlay: {formatMetricValue(row.cost, 'INR_CR')}
                </text>

                <rect
                  x={barX}
                  y={4}
                  width={barMaxW}
                  height={16}
                  rx={3}
                  fill="var(--paper-2)"
                />
                <rect
                  x={barX}
                  y={4}
                  width={upsideW}
                  height={16}
                  rx={3}
                  fill="var(--easing)"
                />
                <rect
                  x={barX}
                  y={23}
                  width={costW}
                  height={6}
                  rx={2}
                  fill="var(--navy-900)"
                />

                <text
                  x={barX + barMaxW + 10}
                  y={16}
                  fontSize="11"
                  fontWeight="700"
                  fontFamily="var(--font-mono)"
                  fill="var(--easing)"
                >
                  {formatMetricValue(row.upside, 'INR_CR')}
                </text>
                <text
                  x={barX + barMaxW + 10}
                  y={29}
                  fontSize="10"
                  fontWeight="700"
                  fontFamily="var(--font-mono)"
                  fill="var(--navy-700)"
                >
                  {Math.round(row.ratio)}x upside/cost
                </text>
              </g>
            );
          })}
        </svg>
      </ChartFrame>

      {/* Problem <-> Fix Crosswalk Matrix */}
      <section
        aria-label="Problem to Fix Crosswalk Matrix"
        className="space-y-4 rounded-xl border border-[var(--line)] bg-[var(--card)] p-4 sm:p-5 shadow-xs"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--line)] pb-3">
          <div className="space-y-1">
            <h2 className="text-lg font-bold tracking-tight text-[var(--ink)]">
              {locale === 'hi'
                ? 'समस्या ↔ समाधान क्रॉसवॉक मैट्रिक्स'
                : 'Problem ↔ Fix Crosswalk Matrix'}
            </h2>
            <p className="text-xs text-[var(--ink-2)]">
              Trace each Act I diagnostic pathology directly to its Act II institutional reform package and legal actionability lever.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--ink-3)] mr-1">
              <Filter className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Filter:</span>
            </span>
            {ACTIONABILITY_FILTERS.map((f) => {
              const active = actionabilityFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActionabilityFilter(f.id)}
                  className={cn(
                    'min-h-[30px] rounded-md px-2.5 py-1 text-xs font-semibold transition',
                    active
                      ? 'bg-[var(--navy-900)] text-[var(--paper)]'
                      : 'border border-[var(--line)] bg-[var(--paper)] text-[var(--ink-2)] hover:text-[var(--ink)]'
                  )}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Quick Domain Selector Pills */}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            aria-pressed={selectedDomainId === 'all'}
            onClick={() => setSelectedDomainId('all')}
            className={cn(
              'min-h-[32px] rounded-full px-3 py-1 text-xs font-semibold transition',
              selectedDomainId === 'all'
                ? 'bg-[var(--navy-700)] text-[var(--paper)]'
                : 'border border-[var(--line)] bg-[var(--paper-2)] text-[var(--ink-2)] hover:text-[var(--ink)]'
            )}
          >
            All 6 Domains
          </button>
          {DOMAINS.map((d) => {
            const active = selectedDomainId === d.id;
            return (
              <button
                key={d.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedDomainId(d.id)}
                className={cn(
                  'min-h-[32px] rounded-full px-3 py-1 text-xs font-semibold transition',
                  active
                    ? 'bg-[var(--navy-700)] text-[var(--paper)]'
                    : 'border border-[var(--line)] bg-[var(--paper-2)] text-[var(--ink-2)] hover:text-[var(--ink)]'
                )}
              >
                D{d.number} · {d.title.split('&')[0]?.trim() ?? d.title}
              </button>
            );
          })}
        </div>

        {/* Matrix Rows */}
        <div className="overflow-x-auto rounded-lg border border-[var(--line)]">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="bg-[var(--paper-2)] text-[var(--ink-2)]">
              <tr>
                <th scope="col" className="border-b border-[var(--line)] px-3 py-2.5 font-semibold">
                  Domain &amp; Act I Pain
                </th>
                <th scope="col" className="border-b border-[var(--line)] px-3 py-2.5 font-semibold">
                  Headline Metric
                </th>
                <th scope="col" className="border-b border-[var(--line)] px-3 py-2.5 font-semibold">
                  Act II Fix Reforms
                </th>
                <th scope="col" className="border-b border-[var(--line)] px-3 py-2.5 font-semibold">
                  2031 Target &amp; Blueprint
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredDomains.map((domain: Domain) => {
                const domainReforms = REFORMS.filter(
                  (r) =>
                    r.domainId === domain.id &&
                    (actionabilityFilter === 'all' ||
                      r.actionability === actionabilityFilter)
                );
                const backlink = ACT1_BACKLINKS[domain.id];
                const headlineMetric = METRICS_BY_ID[domain.headlineMetricId];

                return (
                  <tr
                    key={domain.id}
                    className="border-b border-[var(--line)]/70 last:border-b-0 align-top odd:bg-[var(--card)] even:bg-[var(--paper)]/40"
                  >
                    <td className="px-3 py-3 space-y-1.5 min-w-[210px]">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-[var(--navy-900)] font-mono text-[11px] font-bold text-[var(--paper)]">
                          {domain.number}
                        </span>
                        <Link
                          href={`/blueprint/${domain.id}`}
                          className="font-bold text-[var(--navy-900)] hover:underline"
                        >
                          {locale === 'hi' ? domain.titleHi : domain.title}
                        </Link>
                      </div>
                      <p className="text-[11px] text-[var(--ink-2)] leading-snug">
                        {domain.kpiBaseline}
                      </p>
                      {backlink && (
                        <Link
                          href={backlink.href}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--navy-700)] hover:underline"
                        >
                          <span>{backlink.label}</span>
                          <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </Link>
                      )}
                    </td>

                    <td className="px-3 py-3 whitespace-nowrap">
                      {headlineMetric && (
                        <FactChip
                          metricId={headlineMetric.id}
                          variant="inline"
                        />
                      )}
                      <p className="mt-1.5 font-mono text-[10px] text-[var(--ink-3)]">
                        Outlay {formatMetricValue(domain.estimatedCostInrCr, 'INR_CR')}
                      </p>
                    </td>

                    <td className="px-3 py-3 space-y-2 min-w-[260px]">
                      {domainReforms.map((ref) => (
                        <div
                          key={ref.id}
                          className="rounded-md border border-[var(--line)] bg-[var(--paper)] p-2 space-y-1"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <span className="font-mono text-[10px] font-bold text-[var(--navy-700)]">
                              {ref.horizon} · {ref.lever.replace('_', ' ')}
                            </span>
                            <ActionabilityChip actionability={ref.actionability} />
                          </div>
                          <p className="font-semibold text-[var(--ink)] leading-snug">
                            {locale === 'hi' && ref.titleHi ? ref.titleHi : ref.title}
                          </p>
                          {viewMode === 'analyst' && ref.kpiTarget && (
                            <p className="text-[11px] text-[var(--easing)] font-medium">
                              Target: {ref.kpiTarget}
                            </p>
                          )}
                        </div>
                      ))}
                    </td>

                    <td className="px-3 py-3 space-y-2 min-w-[180px]">
                      <p className="text-[11px] font-medium text-[var(--ink)] leading-snug">
                        {domain.kpi2031Target}
                      </p>
                      <Link
                        href={`/blueprint/${domain.id}`}
                        className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-[var(--navy-700)]/30 bg-[var(--navy-100)] px-2.5 py-1 text-[11px] font-semibold text-[var(--navy-900)] transition hover:bg-[var(--navy-700)] hover:text-[var(--paper)]"
                      >
                        <span>Open Domain {domain.number}</span>
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
