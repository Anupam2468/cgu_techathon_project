'use client';

import React, { useMemo } from 'react';
import { ChartFrame } from '@/components/ledger';
import {
  DOMAINS_BY_ID,
  KPI_TARGETS,
  METRICS_BY_ID,
  type KpiTarget,
} from '@/data';
import { useI18n } from '@/i18n/I18nProvider';

function computeBaselinePct(kpi: KpiTarget): number {
  switch (kpi.id) {
    case 'kpi_cpi': {
      const cpi = METRICS_BY_ID['cpi_2025']?.value ?? 0;
      return Math.min((cpi / 55) * 100, 100);
    }
    case 'kpi_gst_itc': {
      const current = METRICS_BY_ID['gst_itc_fy26']?.value ?? 1;
      return Math.min((25000 / current) * 100, 100);
    }
    case 'kpi_ncrp_fir': {
      const rate = METRICS_BY_ID['ncrp_fir_rate']?.value ?? 0;
      return Math.min((rate / 35) * 100, 100);
    }
    case 'kpi_ftsc': {
      return 4;
    }
    case 'kpi_forensic': {
      const vac = METRICS_BY_ID['vacancies_forensic']?.value ?? 50;
      const staffed = Math.max(100 - vac, 0);
      return Math.min((staffed / 90) * 100, 100);
    }
    case 'kpi_political_finance': {
      return 8;
    }
    case 'kpi_infra_overrun': {
      const rec = METRICS_BY_ID['mgnrega_recovery_pct']?.value ?? 0;
      return Math.min((rec / 65) * 100, 100);
    }
    case 'kpi_land_auto_mutation': {
      const states = METRICS_BY_ID['auto_mutation_states']?.value ?? 0;
      return Math.min((states / 36) * 100, 100);
    }
    default:
      return 25;
  }
}

export function KpiBulletCharts() {
  const { locale, t } = useI18n();

  const rows = useMemo(() => {
    return KPI_TARGETS.map((kpi) => ({
      kpi,
      domain: DOMAINS_BY_ID[kpi.domainId],
      baselinePct: computeBaselinePct(kpi),
    }));
  }, []);

  const allSourceIds = useMemo(() => {
    const set = new Set<string>();
    for (const k of KPI_TARGETS) {
      for (const s of k.sourceIds) set.add(s);
    }
    return Array.from(set);
  }, []);

  const rowH = 96;
  const svgHeight = 46 + rows.length * rowH;

  return (
    <ChartFrame
      title={
        locale === 'hi'
          ? '2026 आधार रेखा बनाम 2031 लक्ष्य — प्रमुख प्रदर्शन संकेतक (KPI बुलेट चार्ट)'
          : '2026 Baseline vs. 2031 Blueprint Target — Headline KPI Bullet Charts'
      }
      subtitle="Each bullet track plots 2026 empirical attainment (navy bar) against the 2031 Blueprint target marker (100% line) across all 8 canonical KPIs."
      confidence="derived"
      sourceIds={allSourceIds}
      ariaLabel="2026 Baseline vs 2031 Target KPI Bullet Charts"
      headingAs="h2"
      tableColumns={[
        { key: 'domain', label: 'Domain' },
        { key: 'metric', label: 'KPI Indicator' },
        { key: 'baseline', label: '2026 Baseline' },
        { key: 'target', label: '2031 Target' },
        { key: 'horizon', label: 'Horizon' },
        { key: 'lever', label: 'Actionability' },
      ]}
      tableRows={rows.map(({ kpi, domain }) => ({
        domain: `D${domain?.number ?? '?'}`,
        metric: kpi.metricLabel,
        baseline: kpi.baseline,
        target: kpi.target2031,
        horizon: kpi.horizon,
        lever: t.actionability[kpi.actionability],
      }))}
    >
      <svg
        viewBox={`0 0 720 ${svgHeight}`}
        className="w-full h-auto"
        role="img"
        aria-label="Bullet charts comparing 2026 baseline attainment to 2031 reform targets"
      >
        {/* Legend */}
        <g transform="translate(16, 14)">
          <rect
            x={0}
            y={0}
            width={14}
            height={10}
            rx={2}
            fill="var(--worsening-tint)"
            stroke="var(--line)"
          />
          <text x={18} y={9} fontSize="9.5" fill="var(--ink-3)">
            Critical Gap (0–40%)
          </text>

          <rect
            x={140}
            y={0}
            width={14}
            height={10}
            rx={2}
            fill="var(--plateau-tint)"
            stroke="var(--line)"
          />
          <text x={158} y={9} fontSize="9.5" fill="var(--ink-3)">
            Transitional (40–75%)
          </text>

          <rect
            x={282}
            y={0}
            width={14}
            height={10}
            rx={2}
            fill="var(--easing-tint)"
            stroke="var(--line)"
          />
          <text x={300} y={9} fontSize="9.5" fill="var(--ink-3)">
            Target Zone (75–100%)
          </text>

          <rect x={436} y={2} width={14} height={6} rx={1} fill="var(--navy-900)" />
          <text x={454} y={9} fontSize="9.5" fontWeight="600" fill="var(--ink)">
            2026 Baseline
          </text>

          <line
            x1={548}
            y1={-1}
            x2={548}
            y2={11}
            stroke="var(--easing)"
            strokeWidth="2.5"
          />
          <text x={555} y={9} fontSize="9.5" fontWeight="700" fill="var(--easing)">
            2031 Target
          </text>
        </g>

        {rows.map(({ kpi, domain, baselinePct }, idx) => {
          const y = 40 + idx * rowH;
          const trackX = 16;
          const trackW = 560;
          const barW = Math.max((baselinePct / 100) * trackW, 6);
          const targetX = trackX + trackW - 2;

          return (
            <g key={kpi.id} transform={`translate(0, ${y})`}>
              {/* Row 1: KPI Title (left) & Horizon + Lever (right) */}
              <text x={16} y={14} fontSize="11.5" fontWeight="700" fill="var(--ink)">
                D{domain?.number ?? '?'} · {kpi.metricLabel}
              </text>
              <text
                x={704}
                y={14}
                textAnchor="end"
                fontSize="10"
                fontFamily="var(--font-mono)"
                fill="var(--ink-3)"
              >
                {kpi.horizon} · {t.actionability[kpi.actionability]}
              </text>

              {/* Row 2: Baseline & Target strings on dedicated lines above the track */}
              <text x={16} y={31} fontSize="10" fill="var(--ink-2)">
                2026: {kpi.baseline}
              </text>
              <text x={16} y={45} fontSize="10" fontWeight="600" fill="var(--easing)">
                2031 Target: {kpi.target2031}
              </text>

              {/* Row 3: Bullet Track below all text labels (zero overlap) */}
              <rect
                x={trackX}
                y={55}
                width={trackW * 0.4}
                height={22}
                rx={3}
                fill="var(--worsening-tint)"
              />
              <rect
                x={trackX + trackW * 0.4}
                y={55}
                width={trackW * 0.35}
                height={22}
                fill="var(--plateau-tint)"
              />
              <rect
                x={trackX + trackW * 0.75}
                y={55}
                width={trackW * 0.25}
                height={22}
                rx={3}
                fill="var(--easing-tint)"
              />
              <rect
                x={trackX}
                y={55}
                width={trackW}
                height={22}
                rx={3}
                fill="none"
                stroke="var(--line)"
                strokeWidth="1"
              />

              {/* 2026 Baseline Bar */}
              <rect
                x={trackX}
                y={61}
                width={barW}
                height={10}
                rx={2}
                fill="var(--navy-900)"
              />

              {/* 2031 Target Marker */}
              <line
                x1={targetX}
                y1={51}
                x2={targetX}
                y2={81}
                stroke="var(--easing)"
                strokeWidth="3"
              />

              {/* Right Attainment % */}
              <text
                x={trackX + trackW + 14}
                y={70}
                fontSize="11"
                fontWeight="700"
                fontFamily="var(--font-mono)"
                fill="var(--ink)"
              >
                {Math.round(baselinePct)}% of goal
              </text>

              {idx < rows.length - 1 && (
                <line
                  x1={16}
                  y1={89}
                  x2={704}
                  y2={89}
                  stroke="var(--line)"
                  strokeOpacity="0.7"
                />
              )}
            </g>
          );
        })}
      </svg>
    </ChartFrame>
  );
}
