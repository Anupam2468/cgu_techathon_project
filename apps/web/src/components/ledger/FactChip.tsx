'use client';

import React from 'react';
import { ArrowUpRight, TrendingDown, TrendingUp, Minus } from 'lucide-react';
import { METRICS_BY_ID, type Metric } from '@/data';
import {
  formatDeltaForScreenReader,
  formatInternationalEquivalent,
  formatMetricValue,
} from '@/lib/format';
import { useAtlasStore } from '@/store/atlasStore';
import { useI18n } from '@/i18n/I18nProvider';
import { cn } from '@/lib/cn';
import { ConfidenceBadge } from './ConfidenceBadge';

const HARM_STYLES = {
  worsening: 'border-l-[var(--worsening)]',
  plateau: 'border-l-[var(--plateau)]',
  easing: 'border-l-[var(--easing)]',
};

export interface FactChipProps {
  metricId: string;
  metric?: Metric;
  variant?: 'inline' | 'card';
  compactLakhCr?: boolean;
  className?: string;
}

export function FactChip({
  metricId,
  metric: passedMetric,
  variant = 'card',
  compactLakhCr = false,
  className,
}: FactChipProps) {
  const metric = passedMetric ?? METRICS_BY_ID[metricId];
  const openEvidence = useAtlasStore((s) => s.openEvidence);
  const activeMetricId = useAtlasStore((s) => s.activeMetricId);
  const drawerOpen = useAtlasStore((s) => s.drawerOpen);
  const { locale } = useI18n();

  if (!metric) {
    return (
      <span className="inline-flex items-center rounded border border-[var(--worsening)]/40 bg-[var(--worsening-tint)] px-2 py-0.5 text-xs text-[var(--worsening)]">
        Unknown metric: {metricId}
      </span>
    );
  }

  const formattedValue = formatMetricValue(metric.value, metric.unit, {
    compactLakhCr,
  });
  const displayLabel =
    locale === 'hi' && metric.labelHi ? metric.labelHi : metric.label;
  const isSelected = drawerOpen && activeMetricId === metric.id;
  const intlEq =
    metric.unit === 'INR_CR'
      ? formatInternationalEquivalent(metric.value)
      : undefined;
  const srDelta = metric.deltaText
    ? formatDeltaForScreenReader(metric.deltaText)
    : '';

  if (variant === 'inline') {
    return (
      <button
        type="button"
        onClick={() => openEvidence(metric.id, 'evidence')}
        title={intlEq ? `${displayLabel} (${intlEq})` : displayLabel}
        aria-label={`${displayLabel}: ${formattedValue}${srDelta ? `, ${srDelta}` : ''}. Open evidence citation.`}
        className={cn(
          'inline-flex items-center gap-1.5 rounded-md border border-[var(--line)] bg-[var(--paper-2)] px-2 py-0.5 font-mono text-xs font-semibold text-[var(--navy-900)] tabular-nums transition hover:border-[var(--navy-700)] hover:bg-[var(--navy-100)]',
          isSelected && 'ring-2 ring-[var(--navy-700)]',
          className
        )}
      >
        <span>{formattedValue}</span>
        <ArrowUpRight className="h-3 w-3 text-[var(--navy-700)]" aria-hidden="true" />
      </button>
    );
  }

  const DeltaIcon =
    metric.deltaDirection === 'up'
      ? TrendingUp
      : metric.deltaDirection === 'down'
        ? TrendingDown
        : Minus;

  const harmBorder = metric.harmDirection
    ? HARM_STYLES[metric.harmDirection]
    : 'border-l-[var(--navy-700)]';

  return (
    <button
      type="button"
      onClick={() => openEvidence(metric.id, 'evidence')}
      aria-label={`${displayLabel}: ${formattedValue}${srDelta ? `, ${srDelta}` : ''}. Click for primary sources and caveats.`}
      className={cn(
        'group flex w-full flex-col justify-between gap-2 rounded-lg border border-[var(--line)] border-l-4 bg-[var(--card)] p-3.5 text-left shadow-xs transition hover:border-[var(--navy-700)]/60 hover:shadow-sm',
        harmBorder,
        metric.confidence === 'contested' && 'bg-contested-hatch',
        isSelected && 'ring-2 ring-[var(--navy-700)]',
        className
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-medium text-[var(--ink-2)] leading-snug">
          {displayLabel}
        </span>
        <ArrowUpRight
          className="h-4 w-4 shrink-0 text-[var(--ink-3)] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--navy-700)]"
          aria-hidden="true"
        />
      </div>

      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span
          className="font-mono text-xl font-bold tracking-tight text-[var(--ink)] tabular-nums"
          title={intlEq}
        >
          {formattedValue}
        </span>
        {metric.deltaText && (
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[11px] font-medium tabular-nums',
              metric.harmDirection === 'worsening'
                ? 'bg-[var(--worsening-tint)] text-[var(--worsening)]'
                : metric.harmDirection === 'easing'
                  ? 'bg-[var(--easing-tint)] text-[var(--easing)]'
                  : 'bg-[var(--plateau-tint)] text-[var(--plateau)]'
            )}
          >
            {metric.deltaDirection && (
              <DeltaIcon className="h-3 w-3 shrink-0" aria-hidden="true" />
            )}
            <span>{metric.deltaText}</span>
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[var(--line)]/60">
        <ConfidenceBadge confidence={metric.confidence} compact />
        <span className="font-mono text-[11px] text-[var(--ink-3)]">
          {metric.asOf}
        </span>
      </div>
    </button>
  );
}
