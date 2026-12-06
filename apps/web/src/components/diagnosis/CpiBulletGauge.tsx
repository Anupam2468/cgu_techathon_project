'use client';

import React from 'react';
import {
  KPI_TARGETS,
  METRICS_BY_ID,
} from '@/data';
import { formatMetricValue } from '@/lib/format';
import { useAtlasStore } from '@/store/atlasStore';
import { useI18n } from '@/i18n/I18nProvider';
import { ChartFrame } from '@/components/ledger';

export function CpiBulletGauge() {
  const { locale } = useI18n();
  const openEvidence = useAtlasStore((s) => s.openEvidence);
  const viewMode = useAtlasStore((s) => s.viewMode);

  const cpi = METRICS_BY_ID['cpi_2025'];
  const rank = METRICS_BY_ID['cpi_rank_2025'];
  const peak2018 = METRICS_BY_ID['cpi_2018_peak'];
  const globalAvg = METRICS_BY_ID['cpi_global_avg'];
  const wgi = METRICS_BY_ID['wgi_control_corruption'];
  const cpiKpi = KPI_TARGETS.find((k) => k.id === 'kpi_cpi');
  const parsedTarget = cpiKpi?.target2031.match(/\d+/);
  const target2031 = parsedTarget ? Number(parsedTarget[0]) : 55;

  if (!cpi || !rank || !peak2018 || !globalAvg) return null;

  const maxScale = 100;
  const xStart = 24;
  const xEnd = 536;
  const trackW = xEnd - xStart;
  const scaleX = (val: number) => xStart + (Math.max(0, Math.min(maxScale, val)) / maxScale) * trackW;

  const scoreX = scaleX(cpi.value);
  const peakX = scaleX(peak2018.value);
  const avgX = scaleX(globalAvg.value);
  const targetX = scaleX(target2031);

  const title =
    locale === 'hi'
      ? `भारत सीपीआई स्कोर ${formatMetricValue(cpi.value, cpi.unit)} — संस्थागत सीमा`
      : `India CPI Score ${formatMetricValue(cpi.value, cpi.unit)} — Below Global Average`;

  const subtitle =
    locale === 'hi'
      ? `वैश्विक रैंक ${formatMetricValue(rank.value, 'COUNT')}/182 · 2018 शिखर (${peak2018.value}), वैश्विक औसत (${globalAvg.value}), 2031 लक्ष्य (${target2031})`
      : `Global Rank ${formatMetricValue(rank.value, 'COUNT')}/182 · Benchmarks: 2018 Peak (${peak2018.value}), Global Avg (${globalAvg.value}), 2031 Target (${target2031})`;

  return (
    <ChartFrame
      title={title}
      subtitle={subtitle}
      confidence={cpi.confidence}
      sourceIds={cpi.sourceIds}
      ariaLabel={`CPI Bullet Gauge showing India score ${cpi.value} out of 100, rank ${rank.value} of 182, compared with 2018 peak ${peak2018.value}, global average ${globalAvg.value}, and 2031 target ${target2031}.`}
      tableColumns={[
        { key: 'benchmark', label: locale === 'hi' ? 'मानक' : 'Benchmark' },
        { key: 'score', label: locale === 'hi' ? 'स्कोर / मान' : 'Score / Value', align: 'right' },
        { key: 'year', label: locale === 'hi' ? 'अवधि' : 'Period', align: 'right' },
      ]}
      tableRows={[
        { benchmark: 'India CPI Score', score: formatMetricValue(cpi.value, cpi.unit), year: cpi.asOf },
        { benchmark: 'India Global Rank (of 182)', score: formatMetricValue(rank.value, 'COUNT'), year: rank.asOf },
        { benchmark: 'India 2018 Peak', score: formatMetricValue(peak2018.value, peak2018.unit), year: peak2018.asOf },
        { benchmark: 'CPI Global Average', score: formatMetricValue(globalAvg.value, globalAvg.unit), year: globalAvg.asOf },
        { benchmark: '2031 Blueprint Target', score: formatMetricValue(target2031, 'SCORE'), year: '2031 Target' },
        ...(wgi ? [{ benchmark: 'WGI Control of Corruption', score: formatMetricValue(wgi.value, wgi.unit), year: wgi.asOf }] : []),
      ]}
      footerSlot={
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => openEvidence(cpi.id, 'evidence')}
            className="font-mono text-[11px] font-semibold text-[var(--navy-700)] underline-offset-2 hover:underline"
          >
            {locale === 'hi' ? 'CPI स्रोत देखें' : 'Inspect CPI citation'}
          </button>
          {wgi && (
            <button
              type="button"
              onClick={() => openEvidence(wgi.id, 'evidence')}
              className="font-mono text-[11px] font-semibold text-[var(--navy-700)] underline-offset-2 hover:underline"
            >
              WGI: {formatMetricValue(wgi.value, wgi.unit)}
            </button>
          )}
        </div>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <div className="flex items-baseline gap-3">
            <button
              type="button"
              onClick={() => openEvidence(cpi.id, 'evidence')}
              className="font-mono text-4xl font-extrabold tracking-tight text-[var(--ink)] tabular-nums hover:text-[var(--navy-700)]"
              title="Open CPI 2025 evidence drawer"
            >
              {formatMetricValue(cpi.value, cpi.unit)}
            </button>
            <button
              type="button"
              onClick={() => openEvidence(rank.id, 'evidence')}
              className="rounded-md border border-[var(--plateau)]/35 bg-[var(--plateau-tint)] px-2.5 py-1 font-mono text-xs font-semibold text-[var(--plateau)] tabular-nums hover:border-[var(--plateau)]"
            >
              Rank {formatMetricValue(rank.value, 'COUNT')} / 182
            </button>
          </div>
          <span className="font-mono text-xs text-[var(--ink-3)]">
            {cpi.deltaText}
          </span>
        </div>

        <svg
          viewBox="0 0 560 164"
          className="w-full h-auto overflow-visible"
          role="img"
          aria-label={`Bullet gauge: India ${cpi.value}/100, 2018 peak ${peak2018.value}, global average ${globalAvg.value}, 2031 target ${target2031}`}
        >
          {/* Qualitative scale bands: 0-35 critical, 35-50 plateau, 50-100 target */}
          <rect x={xStart} y={62} width={scaleX(35) - xStart} height={28} rx={4} fill="var(--worsening-tint)" />
          <rect x={scaleX(35)} y={62} width={scaleX(50) - scaleX(35)} height={28} fill="var(--plateau-tint)" />
          <rect x={scaleX(50)} y={62} width={xEnd - scaleX(50)} height={28} rx={4} fill="var(--easing-tint)" />
          <rect
            x={xStart}
            y={62}
            width={trackW}
            height={28}
            rx={4}
            fill="none"
            stroke="var(--line)"
            strokeWidth={1}
          />

          {/* Actual CPI 2025 Bar */}
          <rect
            x={xStart}
            y={69}
            width={scoreX - xStart}
            height={14}
            rx={2}
            fill="var(--navy-900)"
          />

          {/* Above Track Row: Global Avg (left of line) & 2031 Target (right of line) */}
          <line
            x1={avgX}
            y1={28}
            x2={avgX}
            y2={94}
            stroke="var(--worsening)"
            strokeWidth={2}
            strokeDasharray="3 2"
          />
          <circle cx={avgX} cy={28} r={3} fill="var(--worsening)" />
          <text
            x={avgX - 8}
            y={22}
            textAnchor="end"
            fontSize={10.5}
            fontFamily="monospace"
            fontWeight={700}
            fill="var(--worsening)"
          >
            Global Avg: {globalAvg.value}
          </text>

          <line x1={targetX} y1={28} x2={targetX} y2={94} stroke="var(--easing)" strokeWidth={2.5} />
          <circle cx={targetX} cy={28} r={3.5} fill="var(--easing)" />
          <text
            x={targetX + 8}
            y={22}
            textAnchor="start"
            fontSize={10.5}
            fontFamily="monospace"
            fontWeight={700}
            fill="var(--easing)"
          >
            2031 Target: {target2031}
          </text>

          {/* Below Track Row: India 2025 (stepped left) & 2018 Peak (stepped right) */}
          <circle cx={scoreX} cy={76} r={4.5} fill="var(--card)" stroke="var(--navy-900)" strokeWidth={2.5} />
          <polyline
            points={`${scoreX},90 ${scoreX},106 ${scoreX - 24},116`}
            fill="none"
            stroke="var(--navy-900)"
            strokeWidth={1.6}
          />
          <text
            x={scoreX - 28}
            y={120}
            textAnchor="end"
            fontSize={10.5}
            fontFamily="monospace"
            fontWeight={700}
            fill="var(--ink)"
          >
            2025: {cpi.value}
          </text>

          <line x1={peakX} y1={58} x2={peakX} y2={92} stroke="var(--plateau)" strokeWidth={2} />
          <polyline
            points={`${peakX},92 ${peakX},106 ${peakX + 24},116`}
            fill="none"
            stroke="var(--plateau)"
            strokeWidth={1.6}
          />
          <text
            x={peakX + 28}
            y={120}
            textAnchor="start"
            fontSize={10.5}
            fontFamily="monospace"
            fontWeight={700}
            fill="var(--plateau)"
          >
            2018 Peak: {peak2018.value}
          </text>

          {/* Clean Axis Baseline & Ticks */}
          <line x1={xStart} y1={136} x2={xEnd} y2={136} stroke="var(--line)" strokeWidth={1} />
          {[0, 20, 40, 60, 80, 100].map((tick) => {
            const tx = scaleX(tick);
            return (
              <g key={tick}>
                <line x1={tx} y1={136} x2={tx} y2={142} stroke="var(--ink-3)" strokeWidth={1} />
                <text
                  x={tx}
                  y={155}
                  textAnchor="middle"
                  fontSize={10}
                  fontFamily="monospace"
                  fill="var(--ink-3)"
                >
                  {tick}
                </text>
              </g>
            );
          })}
        </svg>

        {viewMode === 'analyst' && (
          <div className="grid grid-cols-2 gap-2 border-t border-[var(--line)]/70 pt-3 text-xs sm:grid-cols-4">
            <div className="rounded-md bg-[var(--paper-2)] px-2.5 py-2">
              <p className="text-[11px] text-[var(--ink-3)]">India 2025</p>
              <p className="font-mono font-bold text-[var(--ink)] tabular-nums">
                {formatMetricValue(cpi.value, cpi.unit)}
              </p>
            </div>
            <div className="rounded-md bg-[var(--paper-2)] px-2.5 py-2">
              <p className="text-[11px] text-[var(--ink-3)]">2018 Peak</p>
              <p className="font-mono font-bold text-[var(--plateau)] tabular-nums">
                {formatMetricValue(peak2018.value, peak2018.unit)}
              </p>
            </div>
            <div className="rounded-md bg-[var(--paper-2)] px-2.5 py-2">
              <p className="text-[11px] text-[var(--ink-3)]">Global Average</p>
              <p className="font-mono font-bold text-[var(--worsening)] tabular-nums">
                {formatMetricValue(globalAvg.value, globalAvg.unit)}
              </p>
            </div>
            <div className="rounded-md bg-[var(--paper-2)] px-2.5 py-2">
              <p className="text-[11px] text-[var(--ink-3)]">2031 Target</p>
              <p className="font-mono font-bold text-[var(--easing)] tabular-nums">
                {formatMetricValue(target2031, 'SCORE')}
              </p>
            </div>
          </div>
        )}
      </div>
    </ChartFrame>
  );
}
