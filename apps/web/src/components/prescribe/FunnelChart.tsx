'use client';

import React, { useMemo, useState } from 'react';
import {
  CaveatBanner,
  ChartFrame,
  ConfidenceBadge,
  FactChip,
  GlossaryTerm,
} from '@/components/ledger';
import {
  FUNNELS_BY_ID,
  METRICS_BY_ID,
  type FunnelDataset,
  type Metric,
} from '@/data';
import { formatIndianNumber, formatMetricValue } from '@/lib/format';
import { useI18n } from '@/i18n/I18nProvider';
import { useAtlasStore } from '@/store/atlasStore';
import { cn } from '@/lib/cn';

type FunnelTabId = 'ed_pmla' | 'lokpal' | 'ncrp_cyber' | 'cbi_vacancies';
type FunnelScaleMode = 'count' | 'per1000' | 'log';

const TAB_DEFS: { id: FunnelTabId; label: string; labelHi: string }[] = [
  { id: 'ed_pmla', label: 'ED PMLA', labelHi: 'ईडी पीएमएलए' },
  { id: 'lokpal', label: 'Lokpal', labelHi: 'लोकपाल' },
  { id: 'ncrp_cyber', label: 'NCRP Cyber', labelHi: 'एनसीआरपी साइबर' },
  { id: 'cbi_vacancies', label: 'CBI & Vacancies', labelHi: 'सीबीआई व रिक्तियां' },
];

const CBI_VACANCY_METRIC_IDS = [
  'cbi_pending_trials',
  'cbi_pending_appeals',
  'vacancies_forensic',
  'vacancies_hc',
  'vacancies_district',
  'vacancies_cbi',
] as const;

const STAGE_COLORS = [
  'var(--navy-900)',
  'var(--navy-700)',
  'var(--plateau)',
  'var(--worsening)',
  'var(--easing)',
];

function formatPerThousand(pctOfTop: number): string {
  const per1000 = pctOfTop * 10;
  if (per1000 >= 10) return Math.round(per1000).toLocaleString('en-IN');
  return per1000.toFixed(1);
}

export function FunnelChart() {
  const { locale } = useI18n();
  const viewMode = useAtlasStore((s) => s.viewMode);
  const [activeTab, setActiveTab] = useState<FunnelTabId>('ed_pmla');
  const [scaleMode, setScaleMode] = useState<FunnelScaleMode>('count');

  const edFunnel = FUNNELS_BY_ID['ed_pmla'];
  const activeFunnel: FunnelDataset | undefined =
    activeTab === 'cbi_vacancies' ? undefined : FUNNELS_BY_ID[activeTab];

  const cbiMetrics: Metric[] = useMemo(
    () =>
      CBI_VACANCY_METRIC_IDS.map((id) => METRICS_BY_ID[id]).filter(
        (m): m is Metric => Boolean(m)
      ),
    []
  );

  // Derive the ED PMLA cliff annotation dynamically from canonical funnel data
  const edCliffAnnotation = useMemo(() => {
    if (!edFunnel) return '';
    const concluded = edFunnel.stages.find((s) => s.stage === 'trials_concluded');
    const convictions = edFunnel.stages.find((s) => s.stage === 'convictions');
    if (!concluded || !convictions || concluded.count === 0) return '';
    const closedRate = ((convictions.count / concluded.count) * 100).toFixed(1);
    return `${closedRate}% conviction on ${formatIndianNumber(concluded.count, 0)} closed trials = ${convictions.pctOfTop}% of all cases`;
  }, [edFunnel]);

  // 1,000-dot matrix stage assignment for funnel datasets
  const matrixData = useMemo(() => {
    if (!activeFunnel) return null;
    const stages = activeFunnel.stages;
    // Assign each of 1,000 dots to the deepest stage that cohort reaches.
    // Stage 0 has 1,000 dots total; deeper stages nest inside earlier cohorts.
    const countsPer1000 = stages.map((st, idx) => {
      if (idx === 0) return 1000;
      const raw = st.pctOfTop * 10;
      // Ensure non-zero tiny stages (e.g. 0.04% -> 0.4 per 1,000) still render 1 highlighted dot
      return raw > 0 && raw < 1 ? 1 : Math.round(raw);
    });

    const dotColors = Array.from({ length: 1000 }, (_, dotIdx) => {
      // dotIdx 0..999 from bottom-right or top-left: fill deepest stage first at top-left so it stands out immediately
      let assignedStage = 0;
      for (let sIdx = stages.length - 1; sIdx >= 1; sIdx -= 1) {
        if (dotIdx < (countsPer1000[sIdx] ?? 0)) {
          assignedStage = sIdx;
          break;
        }
      }
      return {
        idx: dotIdx,
        stageIdx: assignedStage,
        color:
          assignedStage === 0
            ? 'var(--line)'
            : STAGE_COLORS[Math.min(assignedStage, STAGE_COLORS.length - 1)],
      };
    });

    return { stages, countsPer1000, dotColors };
  }, [activeFunnel]);

  // Build ChartFrame table rows & metadata
  const chartMeta = useMemo(() => {
    if (activeTab === 'cbi_vacancies') {
      const trials = METRICS_BY_ID['cbi_pending_trials'];
      const appeals = METRICS_BY_ID['cbi_pending_appeals'];
      const fsl = METRICS_BY_ID['vacancies_forensic'];
      return {
        title:
          locale === 'hi'
            ? 'सीबीआई लंबित मामले और न्यायिक/फोरेंसिक रिक्तियां'
            : 'CBI Trial/Appeal Backlog & Institutional Vacancies',
        subtitle:
          trials && appeals && fsl
            ? `${formatMetricValue(trials.value, trials.unit)} pending trials & ${formatMetricValue(appeals.value, appeals.unit)} pending appeals compounded by ${formatMetricValue(fsl.value, fsl.unit)} forensic staff vacancies.`
            : 'CBI pendency and institutional capacity bottlenecks.',
        confidence: 'official' as const,
        sourceIds: ['cbi_cvc_annual_2025', 'njdg_law_2025'],
        columns: [
          { key: 'metric', label: 'Indicator' },
          { key: 'value', label: 'Reported Value', align: 'right' as const },
          { key: 'per1000', label: 'Per 1,000 Scale', align: 'right' as const },
          { key: 'asOf', label: 'As Of', align: 'right' as const },
        ],
        rows: cbiMetrics.map((m) => ({
          metric: locale === 'hi' && m.labelHi ? m.labelHi : m.label,
          value: formatMetricValue(m.value, m.unit),
          per1000:
            m.unit === 'PERCENT'
              ? `${Math.round(m.value * 10)} / 1,000 posts`
              : `${formatIndianNumber(m.value, 0)} cases`,
          asOf: m.asOf,
        })),
      };
    }

    const ds = activeFunnel!;
    return {
      title: locale === 'hi' ? ds.titleHi : ds.title,
      subtitle: ds.subtitle,
      confidence: ds.confidence,
      sourceIds: ds.sourceIds,
      columns: [
        { key: 'stage', label: 'Funnel Stage' },
        { key: 'count', label: 'Count', align: 'right' as const },
        { key: 'pct', label: '% of Top', align: 'right' as const },
        { key: 'per1000', label: 'Per 1,000', align: 'right' as const },
      ],
      rows: ds.stages.map((s) => ({
        stage: s.label,
        count: formatMetricValue(s.count, 'COUNT'),
        pct: `${s.pctOfTop}%`,
        per1000: `${formatPerThousand(s.pctOfTop)} / 1,000`,
      })),
    };
  }, [activeTab, activeFunnel, cbiMetrics, locale]);

  const renderFunnelSvg = (ds: FunnelDataset) => {
    const stages = ds.stages;
    const width = 620;
    const padX = 16;
    const labelW = 205;
    const valueW = 128;
    const barMaxW = width - padX * 2 - labelW - valueW;

    if (scaleMode === 'per1000' && matrixData) {
      const cols = 40;
      const rows = 25;
      const cell = 12;
      const gridW = cols * cell;
      const gridH = rows * cell;
      const svgW = 620;
      const legendY = gridH + 28;
      const svgH = legendY + Math.ceil(stages.length / 2) * 22 + 12;
      const offsetX = Math.round((svgW - gridW) / 2);

      return (
        <svg
          viewBox={`0 0 ${svgW} ${svgH}`}
          className="w-full h-auto"
          role="img"
          aria-label={`${ds.title} — 1,000-dot cohort attrition matrix`}
        >
          <text
            x={offsetX}
            y={14}
            fontSize="11"
            fontWeight="600"
            fill="var(--ink-2)"
          >
            Each dot = 1 of 1,000 starting {stages[0]?.label.toLowerCase() ?? 'cases'} (deepest stage reached)
          </text>
          <g transform={`translate(${offsetX}, 24)`}>
            {matrixData.dotColors.map((dot) => {
              const col = dot.idx % cols;
              const row = Math.floor(dot.idx / cols);
              return (
                <circle
                  key={dot.idx}
                  cx={col * cell + cell / 2}
                  cy={row * cell + cell / 2}
                  r={dot.stageIdx > 0 ? 4.2 : 3.4}
                  fill={dot.color}
                  opacity={dot.stageIdx === 0 ? 0.65 : 0.96}
                />
              );
            })}
          </g>
          <g transform={`translate(${offsetX}, ${legendY + 14})`}>
            {stages.map((st, idx) => {
              const colIdx = idx % 2;
              const rowIdx = Math.floor(idx / 2);
              const color =
                idx === 0
                  ? 'var(--line)'
                  : STAGE_COLORS[Math.min(idx, STAGE_COLORS.length - 1)];
              return (
                <g
                  key={st.stage}
                  transform={`translate(${colIdx * 250}, ${rowIdx * 22})`}
                >
                  <circle cx={6} cy={-4} r={5} fill={color} />
                  <text
                    x={16}
                    y={0}
                    fontSize="10.5"
                    fill="var(--ink)"
                    fontWeight={idx === stages.length - 1 ? '700' : '500'}
                  >
                    {st.label}: {formatPerThousand(st.pctOfTop)} / 1,000 ({st.pctOfTop}%)
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
      );
    }

    const rowH = 54;
    const topPad = scaleMode === 'log' ? 30 : 12;
    const svgH = topPad + stages.length * rowH + 16;
    const maxCount = Math.max(...stages.map((s) => s.count), 1);
    const maxLog = Math.log10(maxCount + 1);

    const logTicks = [1, 10, 100, 1000, 10000, 100000, 1000000].filter(
      (t) => t <= maxCount * 1.4
    );

    return (
      <svg
        viewBox={`0 0 ${width} ${svgH}`}
        className="w-full h-auto"
        role="img"
        aria-label={`${ds.title} (${scaleMode} scale)`}
      >
        {scaleMode === 'log' && (
          <g>
            {logTicks.map((tick) => {
              const xPos =
                padX + labelW + (Math.log10(tick + 1) / maxLog) * barMaxW;
              const tickLabel =
                tick >= 1000000
                  ? `${tick / 1000000}M`
                  : tick >= 1000
                    ? `${tick / 1000}K`
                    : String(tick);
              return (
                <g key={tick}>
                  <line
                    x1={xPos}
                    y1={18}
                    x2={xPos}
                    y2={svgH - 8}
                    stroke="var(--line)"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={xPos}
                    y={13}
                    textAnchor="middle"
                    fontSize="9.5"
                    fontFamily="var(--font-mono)"
                    fill="var(--ink-3)"
                  >
                    {tickLabel}
                  </text>
                </g>
              );
            })}
          </g>
        )}

        {stages.map((st, idx) => {
          const y = topPad + idx * rowH;
          const ratio =
            scaleMode === 'log'
              ? Math.log10(st.count + 1) / maxLog
              : st.count / maxCount;
          const barW = Math.max(ratio * barMaxW, st.count > 0 ? 4 : 0);
          const color = STAGE_COLORS[Math.min(idx, STAGE_COLORS.length - 1)];

          return (
            <g key={st.stage} transform={`translate(0, ${y})`}>
              <text
                x={padX}
                y={19}
                fontSize="11.5"
                fontWeight="600"
                fill="var(--ink)"
              >
                {st.label}
              </text>
              {st.note && (
                <text
                  x={padX}
                  y={34}
                  fontSize="9.5"
                  fill="var(--worsening)"
                  fontWeight="500"
                >
                  {st.note}
                </text>
              )}

              <rect
                x={padX + labelW}
                y={6}
                width={barMaxW}
                height={24}
                rx={4}
                fill="var(--paper-2)"
              />
              <rect
                x={padX + labelW}
                y={6}
                width={barW}
                height={24}
                rx={4}
                fill={color}
              />

              <text
                x={padX + labelW + barMaxW + 8}
                y={17}
                fontSize="11.5"
                fontWeight="700"
                fontFamily="var(--font-mono)"
                fill="var(--ink)"
              >
                {formatMetricValue(st.count, 'COUNT')}
              </text>
              <text
                x={padX + labelW + barMaxW + 8}
                y={30}
                fontSize="10"
                fontFamily="var(--font-mono)"
                fill="var(--ink-3)"
              >
                {st.pctOfTop}% ({formatPerThousand(st.pctOfTop)}‰)
              </text>
            </g>
          );
        })}
      </svg>
    );
  };

  const renderCbiVacanciesSvg = () => {
    const countMetrics = cbiMetrics.filter((m) => m.unit === 'COUNT');
    const pctMetrics = cbiMetrics.filter((m) => m.unit === 'PERCENT');
    const width = 620;

    if (scaleMode === 'per1000') {
      // Show 100-dot grid per vacancy indicator (1 dot = 1% = 10 per 1,000 posts)
      const rowH = 58;
      const svgH = pctMetrics.length * rowH + 34;
      return (
        <svg
          viewBox={`0 0 ${width} ${svgH}`}
          className="w-full h-auto"
          role="img"
          aria-label="Institutional vacancies scaled per 1,000 sanctioned posts"
        >
          <text
            x={16}
            y={16}
            fontSize="11"
            fontWeight="600"
            fill="var(--ink-2)"
          >
            Vacancy saturation per 1,000 sanctioned posts (each square = 20 vacant/filled posts)
          </text>
          {pctMetrics.map((m, idx) => {
            const y = 32 + idx * rowH;
            const per1000 = Math.round(m.value * 10);
            const filledCells = Math.round(m.value / 2); // 50 cells total = 100%
            return (
              <g key={m.id} transform={`translate(16, ${y})`}>
                <text x={0} y={14} fontSize="11.5" fontWeight="600" fill="var(--ink)">
                  {locale === 'hi' && m.labelHi ? m.labelHi : m.label}
                </text>
                <text
                  x={588}
                  y={14}
                  textAnchor="end"
                  fontSize="11"
                  fontWeight="700"
                  fontFamily="var(--font-mono)"
                  fill="var(--worsening)"
                >
                  {per1000} / 1,000 ({formatMetricValue(m.value, m.unit)})
                </text>
                <g transform="translate(0, 22)">
                  {Array.from({ length: 50 }, (_, cIdx) => (
                    <rect
                      key={cIdx}
                      x={cIdx * 11.7}
                      y={0}
                      width={9.2}
                      height={14}
                      rx={2}
                      fill={cIdx < filledCells ? 'var(--worsening)' : 'var(--line)'}
                    />
                  ))}
                </g>
              </g>
            );
          })}
        </svg>
      );
    }

    const allItems = [...countMetrics, ...pctMetrics];
    const maxCount = Math.max(...countMetrics.map((m) => m.value), 1);
    const maxLog = Math.log10(maxCount + 1);
    const rowH = 44;
    const padX = 16;
    const labelW = 240;
    const valueW = 110;
    const barMaxW = width - padX * 2 - labelW - valueW;
    const svgH = allItems.length * rowH + 34;

    return (
      <svg
        viewBox={`0 0 ${width} ${svgH}`}
        className="w-full h-auto"
        role="img"
        aria-label="CBI pending trials, appeals, and judicial/forensic vacancies"
      >
        <text x={padX} y={16} fontSize="10.5" fontWeight="600" fill="var(--ink-3)">
          {scaleMode === 'log'
            ? 'Pending dockets (log10 count) & Vacancy percentages (0–100%)'
            : 'Pending CBI dockets (count) & Institutional staff vacancies (%)'}
        </text>
        {allItems.map((m, idx) => {
          const y = 26 + idx * rowH;
          const isCount = m.unit === 'COUNT';
          const ratio = isCount
            ? scaleMode === 'log'
              ? Math.log10(m.value + 1) / maxLog
              : m.value / maxCount
            : m.value / 100;
          const barW = Math.max(ratio * barMaxW, 6);
          const color = isCount ? 'var(--navy-700)' : 'var(--worsening)';

          return (
            <g key={m.id} transform={`translate(0, ${y})`}>
              <text x={padX} y={20} fontSize="11" fontWeight="600" fill="var(--ink)">
                {(locale === 'hi' && m.labelHi ? m.labelHi : m.label).slice(0, 38)}
              </text>
              {m.deltaText && (
                <text x={padX} y={33} fontSize="9.5" fill="var(--ink-3)">
                  {m.deltaText}
                </text>
              )}
              <rect
                x={padX + labelW}
                y={8}
                width={barMaxW}
                height={20}
                rx={4}
                fill="var(--paper-2)"
              />
              <rect
                x={padX + labelW}
                y={8}
                width={barW}
                height={20}
                rx={4}
                fill={color}
              />
              <text
                x={padX + labelW + barMaxW + 8}
                y={22}
                fontSize="11.5"
                fontWeight="700"
                fontFamily="var(--font-mono)"
                fill="var(--ink)"
              >
                {formatMetricValue(m.value, m.unit)}
              </text>
            </g>
          );
        })}
      </svg>
    );
  };

  return (
    <div className="space-y-4">
      {/* Agency Tabs + Scale Mode Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--line)] bg-[var(--card)] p-3">
        <div
          role="tablist"
          aria-label="Accountability agency funnels"
          className="flex flex-wrap gap-1.5"
        >
          {TAB_DEFS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold transition',
                  active
                    ? 'bg-[var(--navy-900)] text-[var(--paper)] shadow-xs'
                    : 'border border-[var(--line)] bg-[var(--paper)] text-[var(--ink-2)] hover:text-[var(--ink)]'
                )}
              >
                {locale === 'hi' ? tab.labelHi : tab.label}
              </button>
            );
          })}
        </div>

        <div
          role="group"
          aria-label="Funnel scale mode"
          className="inline-flex rounded-lg border border-[var(--line)] bg-[var(--paper-2)] p-0.5"
        >
          {(
            [
              { id: 'count', label: 'Count' },
              { id: 'per1000', label: 'Per 1,000' },
              { id: 'log', label: 'Log' },
            ] as const
          ).map((mode) => {
            const active = scaleMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                aria-pressed={active}
                onClick={() => setScaleMode(mode.id)}
                className={cn(
                  'min-h-[32px] rounded-md px-2.5 py-1 text-xs font-semibold transition',
                  active
                    ? 'bg-[var(--card)] text-[var(--navy-900)] shadow-xs'
                    : 'text-[var(--ink-3)] hover:text-[var(--ink)]'
                )}
              >
                {mode.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main ChartFrame */}
      <ChartFrame
        headingAs="h2"
        title={chartMeta.title}
        subtitle={chartMeta.subtitle}
        confidence={chartMeta.confidence}
        sourceIds={chartMeta.sourceIds}
        ariaLabel={chartMeta.title}
        tableColumns={chartMeta.columns}
        tableRows={chartMeta.rows}
        footerSlot={
          activeTab === 'ed_pmla' && edCliffAnnotation ? (
            <span className="font-mono font-semibold text-[var(--worsening)]">
              {edCliffAnnotation}
            </span>
          ) : undefined
        }
      >
        {activeTab === 'cbi_vacancies'
          ? renderCbiVacanciesSvg()
          : activeFunnel
            ? renderFunnelSvg(activeFunnel)
            : null}
      </ChartFrame>

      {/* Cliff Callout & Caveat Context */}
      {activeTab === 'ed_pmla' && edCliffAnnotation && (
        <div className="rounded-xl border border-[var(--worsening)]/30 bg-[var(--worsening-tint)] p-3.5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold text-[var(--worsening)]">
              Headline vs. Funnel Cliff: &ldquo;{edCliffAnnotation}&rdquo;
            </span>
            <ConfidenceBadge confidence="official" compact />
          </div>
          <p className="text-xs leading-relaxed text-[var(--ink-2)]">
            Inspect the gap between{' '}
            <GlossaryTerm termId="ecir">ECIR registrations</GlossaryTerm>{' '}
            (<FactChip metricId="ed_ecirs" variant="inline" />) and concluded{' '}
            <FactChip metricId="ed_convictions" variant="inline" /> or politician convictions{' '}
            <FactChip metricId="ed_politician_convictions" variant="inline" />.
          </p>
        </div>
      )}

      {activeTab === 'cbi_vacancies' && (
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {cbiMetrics.map((m) => (
            <FactChip key={m.id} metricId={m.id} />
          ))}
        </div>
      )}

      {activeFunnel && viewMode === 'analyst' && (
        <CaveatBanner
          customTitle="Funnel Denominator Caveat"
          customBody={activeFunnel.caveat}
          severity="high"
        />
      )}

      {activeTab === 'cbi_vacancies' && (
        <CaveatBanner caveatId="cav_judicial_forensic_compounding" />
      )}
    </div>
  );
}
