'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Clock,
  ExternalLink,
  Wrench,
} from 'lucide-react';
import {
  ActionabilityChip,
  CaveatBanner,
  ChartFrame,
  FactChip,
} from '@/components/ledger';
import {
  CAVEATS,
  DOMAINS,
  KPI_TARGETS,
  METRICS,
  REFORMS,
  SOURCES_BY_ID,
  type Domain,
  type Horizon,
  type Lever,
  type Source,
} from '@/data';
import { formatMetricValue } from '@/lib/format';
import { useI18n } from '@/i18n/I18nProvider';
import { useAtlasStore } from '@/store/atlasStore';
import { cn } from '@/lib/cn';
import { ACT1_BACKLINKS } from './CrosswalkMatrix';

const LEVER_LABELS: Record<Lever, string> = {
  executive: 'Executive Order',
  statute: 'Statutory Amendment',
  federal_bargain: 'Federal Bargain',
  judicial: 'Judicial Reform',
  tech: 'DPI / Tech Rail',
};

const HORIZON_META: {
  id: Horizon;
  window: string;
  label: string;
}[] = [
  { id: 'H1', window: '0–12 mo (2026–27)', label: 'Immediate / Executive' },
  { id: 'H2', window: '1–3 yrs (2027–29)', label: 'Statutory & Federal' },
  { id: 'H3', window: '3–5 yrs (2029–31)', label: 'Structural Consolidation' },
];

export function DomainTemplate({ domain }: { domain: Domain }) {
  const { locale } = useI18n();
  const viewMode = useAtlasStore((s) => s.viewMode);

  const domainMetrics = useMemo(() => {
    const list = METRICS.filter((m) => m.domainIds.includes(domain.id));
    return [...list].sort((a, b) => {
      if (a.id === domain.headlineMetricId) return -1;
      if (b.id === domain.headlineMetricId) return 1;
      return 0;
    });
  }, [domain.id, domain.headlineMetricId]);

  const domainReforms = useMemo(
    () => REFORMS.filter((r) => r.domainId === domain.id),
    [domain.id]
  );

  const domainKpis = useMemo(
    () => KPI_TARGETS.filter((k) => k.domainId === domain.id),
    [domain.id]
  );

  const distinctActionabilities = useMemo(() => {
    const seen = new Set(domainReforms.map((r) => r.actionability));
    return Array.from(seen);
  }, [domainReforms]);

  const primaryActionability =
    distinctActionabilities[0] ?? 'executive_now';

  const domainCaveats = useMemo(() => {
    const metricIdSet = new Set(domainMetrics.map((m) => m.id));
    return CAVEATS.filter((c) => c.metricIds.some((id) => metricIdSet.has(id)));
  }, [domainMetrics]);

  const domainSources = useMemo(() => {
    const ids = new Set<string>();
    for (const m of domainMetrics) {
      for (const sId of m.sourceIds) ids.add(sId);
    }
    for (const k of domainKpis) {
      for (const sId of k.sourceIds) ids.add(sId);
    }
    return Array.from(ids)
      .map((id) => SOURCES_BY_ID[id])
      .filter((s): s is Source => Boolean(s))
      .sort((a, b) => a.refNo - b.refNo);
  }, [domainMetrics, domainKpis]);

  const backlink = ACT1_BACKLINKS[domain.id];
  const prevDomain = DOMAINS.find((d) => d.number === domain.number - 1);
  const nextDomain = DOMAINS.find((d) => d.number === domain.number + 1);

  const roiMultiple =
    domain.estimatedCostInrCr > 0
      ? Math.round(domain.estimatedUpsideInrCr / domain.estimatedCostInrCr)
      : 0;

  // Chart data for Cost vs Upside (domain total + per reform)
  const chartItems = useMemo(() => {
    const rows = domainReforms.map((r) => ({
      label: r.title.length > 34 ? `${r.title.slice(0, 32)}…` : r.title,
      fullTitle: r.title,
      cost: r.costInrCr ?? 0,
      upside: r.upsideInrCr ?? 0,
      horizon: r.horizon,
    }));
    rows.push({
      label: `Domain ${domain.number} Combined Total`,
      fullTitle: `${domain.title} Total`,
      cost: domain.estimatedCostInrCr,
      upside: domain.estimatedUpsideInrCr,
      horizon: 'H1',
    });
    return rows;
  }, [domain, domainReforms]);

  const maxChartVal = Math.max(
    ...chartItems.map((i) => Math.max(i.cost, i.upside)),
    1
  );

  return (
    <div className="space-y-8">
      {/* Breadcrumb & Domain Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <Link
          href="/blueprint"
          className="inline-flex items-center gap-1.5 font-semibold text-[var(--navy-700)] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>All 6 Blueprint Domains</span>
        </Link>

        <div className="flex flex-wrap items-center gap-1">
          {DOMAINS.map((d) => (
            <Link
              key={d.id}
              href={`/blueprint/${d.id}`}
              aria-current={d.id === domain.id ? 'page' : undefined}
              className={cn(
                'inline-flex h-7 w-7 items-center justify-center rounded-md font-mono text-xs font-bold transition',
                d.id === domain.id
                  ? 'bg-[var(--navy-900)] text-[var(--paper)]'
                  : 'border border-[var(--line)] bg-[var(--card)] text-[var(--ink-2)] hover:border-[var(--navy-700)]'
              )}
              title={`Domain ${d.number}: ${d.title}`}
            >
              {d.number}
            </Link>
          ))}
        </div>
      </div>

      {/* 1. Header */}
      <header className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-5 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-md bg-[var(--navy-900)] px-2.5 py-1 font-mono text-xs font-bold text-[var(--paper)]">
            DOMAIN {domain.number} OF {DOMAINS.length}
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            <ActionabilityChip actionability={primaryActionability} />
            {distinctActionabilities.slice(1).map((act) => (
              <ActionabilityChip key={act} actionability={act} />
            ))}
          </div>
        </div>

        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--ink)]">
          {locale === 'hi' ? domain.titleHi : domain.title}
        </h1>
        <p className="text-sm font-medium text-[var(--navy-700)]">
          {domain.tagline}
        </p>
        <p className="text-xs leading-relaxed text-[var(--ink-2)]">
          {domain.summary}
        </p>

        <div className="grid gap-3 pt-2 border-t border-[var(--line)] sm:grid-cols-3 text-xs">
          <div className="rounded-lg bg-[var(--paper)] p-2.5 border border-[var(--line)]">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--ink-3)]">
              2026 Baseline
            </p>
            <p className="mt-0.5 font-medium text-[var(--ink)]">
              {domain.kpiBaseline}
            </p>
          </div>
          <div className="rounded-lg bg-[var(--easing-tint)] p-2.5 border border-[var(--easing)]/30">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--easing)]">
              2031 Blueprint Target
            </p>
            <p className="mt-0.5 font-medium text-[var(--ink)]">
              {domain.kpi2031Target}
            </p>
          </div>
          <div className="rounded-lg bg-[var(--navy-100)] p-2.5 border border-[var(--navy-700)]/25">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--navy-900)]">
              5-Year Cost vs. Upside
            </p>
            <p className="mt-0.5 font-mono font-bold text-[var(--navy-900)]">
              {formatMetricValue(domain.estimatedCostInrCr, 'INR_CR')} →{' '}
              {formatMetricValue(domain.estimatedUpsideInrCr, 'INR_CR')} ({roiMultiple}x)
            </p>
          </div>
        </div>
      </header>

      {/* 2. The Pain */}
      <section aria-labelledby="pain-heading" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="pain-heading" className="text-lg font-bold text-[var(--ink)]">
            The Pain · Empirical Baseline Metrics
          </h2>
          <span className="font-mono text-xs text-[var(--ink-3)]">
            {domainMetrics.length} tracked indicators
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {domainMetrics.map((m) => (
            <FactChip
              key={m.id}
              metricId={m.id}
              compactLakhCr={m.value >= 100000}
            />
          ))}
        </div>
      </section>

      {/* 3. Why It Persists */}
      <section
        aria-labelledby="persists-heading"
        className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-[var(--worsening)]" aria-hidden="true" />
            <h2 id="persists-heading" className="text-lg font-bold text-[var(--ink)]">
              Why It Persists · Structural Bottlenecks
            </h2>
          </div>
          {backlink && (
            <Link
              href={backlink.href}
              className="inline-flex items-center gap-1.5 rounded-md border border-[var(--line)] bg-[var(--paper-2)] px-2.5 py-1 text-xs font-semibold text-[var(--navy-700)] hover:border-[var(--navy-700)]"
            >
              <span>Inspect in {backlink.label}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          )}
        </div>

        <ul className="grid gap-2.5 sm:grid-cols-3">
          {domain.keyRisks.map((risk, idx) => (
            <li
              key={idx}
              className="rounded-lg border border-[var(--worsening)]/25 bg-[var(--worsening-tint)]/60 p-3 text-xs leading-relaxed text-[var(--ink)]"
            >
              <span className="font-mono text-[10px] font-bold uppercase text-[var(--worsening)]">
                Risk {idx + 1}
              </span>
              <p className="mt-1">{risk}</p>
            </li>
          ))}
        </ul>

        {viewMode === 'analyst' && domainCaveats.length > 0 && (
          <div className="grid gap-2.5 md:grid-cols-2 pt-1">
            {domainCaveats.map((cav) => (
              <CaveatBanner key={cav.id} caveat={cav} />
            ))}
          </div>
        )}
      </section>

      {/* 4. The Fix */}
      <section aria-labelledby="fix-heading" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Wrench className="h-4 w-4 text-[var(--easing)]" aria-hidden="true" />
            <h2 id="fix-heading" className="text-lg font-bold text-[var(--ink)]">
              The Fix · Actionable Reform Package
            </h2>
          </div>
          <span className="text-xs text-[var(--ink-3)]">
            {viewMode === 'analyst'
              ? 'Analyst Mode: showing detailed KPI targets'
              : 'Switch to Analyst mode for granular KPI targets'}
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {domainReforms.map((ref) => (
            <article
              key={ref.id}
              className="flex flex-col justify-between rounded-xl border border-[var(--line)] bg-[var(--card)] p-4 shadow-xs space-y-3"
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="rounded bg-[var(--navy-900)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--paper)]">
                    {ref.horizon}
                  </span>
                  <span className="rounded border border-[var(--line)] bg-[var(--paper-2)] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--ink-2)]">
                    {LEVER_LABELS[ref.lever]}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-[var(--ink)] leading-snug">
                  {locale === 'hi' && ref.titleHi ? ref.titleHi : ref.title}
                </h3>

                <p className="text-xs leading-relaxed text-[var(--ink-2)]">
                  {ref.summary}
                </p>
              </div>

              <div className="space-y-2 pt-2 border-t border-[var(--line)]/70">
                <ActionabilityChip actionability={ref.actionability} />

                {(ref.costInrCr !== undefined || ref.upsideInrCr !== undefined) && (
                  <div className="flex items-center justify-between font-mono text-[11px] text-[var(--ink-2)]">
                    <span>
                      Cost:{' '}
                      {ref.costInrCr !== undefined
                        ? formatMetricValue(ref.costInrCr, 'INR_CR')
                        : '—'}
                    </span>
                    <span className="text-[var(--easing)] font-semibold">
                      Upside:{' '}
                      {ref.upsideInrCr !== undefined
                        ? formatMetricValue(ref.upsideInrCr, 'INR_CR')
                        : '—'}
                    </span>
                  </div>
                )}

                {viewMode === 'analyst' && ref.kpiTarget && (
                  <div className="rounded-md border border-[var(--easing)]/30 bg-[var(--easing-tint)] p-2 text-[11px] text-[var(--ink)]">
                    <span className="font-bold text-[var(--easing)]">KPI Target: </span>
                    {ref.kpiTarget}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 5. Cost vs Upside ChartFrame */}
      <ChartFrame
        title={`Domain ${domain.number} Cost vs. 5-Year Containment Upside`}
        subtitle={`Comparing reform outlays (${formatMetricValue(domain.estimatedCostInrCr, 'INR_CR')}) against estimated containment upside (${formatMetricValue(domain.estimatedUpsideInrCr, 'INR_CR')}).`}
        confidence="derived"
        sourceIds={domainSources.slice(0, 3).map((s) => s.id)}
        ariaLabel={`Domain ${domain.number} Cost vs Upside comparison chart`}
        tableColumns={[
          { key: 'item', label: 'Reform / Total' },
          { key: 'horizon', label: 'Horizon' },
          { key: 'cost', label: 'Est. Cost', align: 'right' },
          { key: 'upside', label: 'Est. Upside', align: 'right' },
        ]}
        tableRows={chartItems.map((item) => ({
          item: item.fullTitle,
          horizon: item.horizon,
          cost: formatMetricValue(item.cost, 'INR_CR'),
          upside: formatMetricValue(item.upside, 'INR_CR'),
        }))}
      >
        <svg
          viewBox={`0 0 640 ${42 + chartItems.length * 46}`}
          className="w-full h-auto"
          role="img"
          aria-label={`Cost vs Upside horizontal bars for Domain ${domain.number}`}
        >
          <text x={16} y={16} fontSize="10.5" fontWeight="600" fill="var(--ink-3)">
            Teal = Estimated 5-Yr Upside (₹ cr) · Navy = Implementation Cost (₹ cr)
          </text>
          {chartItems.map((item, idx) => {
            const y = 28 + idx * 46;
            const barX = 215;
            const barMaxW = 305;
            const upsideW = Math.max((item.upside / maxChartVal) * barMaxW, 6);
            const costW = Math.max((item.cost / maxChartVal) * barMaxW, 4);
            const isTotal = idx === chartItems.length - 1;

            return (
              <g key={item.fullTitle} transform={`translate(0, ${y})`}>
                <text
                  x={16}
                  y={18}
                  fontSize="11"
                  fontWeight={isTotal ? '700' : '600'}
                  fill="var(--ink)"
                >
                  {item.label}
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
                  height={7}
                  rx={2}
                  fill="var(--navy-900)"
                />
                <text
                  x={barX + barMaxW + 8}
                  y={15}
                  fontSize="10.5"
                  fontWeight="700"
                  fontFamily="var(--font-mono)"
                  fill="var(--easing)"
                >
                  +{formatMetricValue(item.upside, 'INR_CR')}
                </text>
                <text
                  x={barX + barMaxW + 8}
                  y={29}
                  fontSize="9.5"
                  fontFamily="var(--font-mono)"
                  fill="var(--navy-700)"
                >
                  Cost: {formatMetricValue(item.cost, 'INR_CR')}
                </text>
              </g>
            );
          })}
        </svg>
      </ChartFrame>

      {/* 6. Mini-Timeline H1-H3 */}
      <section
        aria-labelledby="timeline-heading"
        className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-5 space-y-4"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-[var(--navy-700)]" aria-hidden="true" />
            <h2 id="timeline-heading" className="text-lg font-bold text-[var(--ink)]">
              Implementation Mini-Timeline (H1–H3)
            </h2>
          </div>
          <Link
            href={`/roadmap?domain=${domain.id}`}
            className="text-xs font-semibold text-[var(--navy-700)] hover:underline"
          >
            Open in Full Roadmap →
          </Link>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          {HORIZON_META.map((h) => {
            const items = domainReforms.filter((r) => r.horizon === h.id);
            return (
              <div
                key={h.id}
                className="rounded-lg border border-[var(--line)] bg-[var(--paper)] p-3.5 space-y-2"
              >
                <div className="flex items-center justify-between border-b border-[var(--line)] pb-1.5">
                  <span className="font-mono text-xs font-bold text-[var(--navy-900)]">
                    {h.id} · {h.window}
                  </span>
                  <span className="text-[10px] font-medium text-[var(--ink-3)]">
                    {h.label}
                  </span>
                </div>
                {items.length > 0 ? (
                  <ul className="space-y-2">
                    {items.map((r) => (
                      <li key={r.id} className="text-xs text-[var(--ink)] space-y-0.5">
                        <p className="font-semibold leading-snug">{r.title}</p>
                        {r.kpiTarget && (
                          <p className="text-[11px] text-[var(--ink-3)]">
                            {r.kpiTarget}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-[var(--ink-3)] italic">
                    Sustained monitoring &amp; KPI audit rollover from prior phase.
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 7. Sources */}
      <section aria-labelledby="sources-heading" className="space-y-3">
        <h2 id="sources-heading" className="text-lg font-bold text-[var(--ink)]">
          Primary Sources Cited in Domain {domain.number}
        </h2>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {domainSources.map((src) => (
            <div
              key={src.id}
              className="flex flex-col justify-between rounded-lg border border-[var(--line)] bg-[var(--card)] p-3 text-xs space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-mono text-[11px] font-bold text-[var(--navy-700)]">
                  [{src.refNo}] {src.publisher}
                </span>
                <span className="rounded bg-[var(--paper-2)] px-1.5 py-0.5 font-mono text-[10px] uppercase text-[var(--ink-3)]">
                  {src.type.replace('_', ' ')}
                </span>
              </div>
              <p className="text-[var(--ink)] leading-snug">{src.title}</p>
              <div className="flex items-center justify-between text-[11px] text-[var(--ink-3)]">
                <span>Accessed {src.accessed}</span>
                <a
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[var(--navy-700)] hover:underline"
                >
                  <span>Source</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Prev / Next Footer */}
      <nav
        aria-label="Domain pagination"
        className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] pt-4"
      >
        {prevDomain ? (
          <Link
            href={`/blueprint/${prevDomain.id}`}
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--line)] bg-[var(--card)] px-3.5 py-2 text-xs font-semibold text-[var(--ink)] hover:border-[var(--navy-700)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              D{prevDomain.number}: {prevDomain.title}
            </span>
          </Link>
        ) : (
          <span />
        )}

        {nextDomain && (
          <Link
            href={`/blueprint/${nextDomain.id}`}
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--navy-700)]/30 bg-[var(--navy-100)] px-3.5 py-2 text-xs font-semibold text-[var(--navy-900)] hover:bg-[var(--navy-700)] hover:text-[var(--paper)]"
          >
            <span>
              D{nextDomain.number}: {nextDomain.title}
            </span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        )}
      </nav>
    </div>
  );
}
