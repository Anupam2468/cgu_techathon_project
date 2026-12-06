'use client';

import React from 'react';
import {
  ShieldCheck,
  BarChart3,
  Newspaper,
  Calculator,
  AlertTriangle,
} from 'lucide-react';
import type { Confidence } from '@/data/schemas';
import { useI18n } from '@/i18n/I18nProvider';
import { cn } from '@/lib/cn';

const CONFIDENCE_STYLE: Record<
  Confidence,
  {
    icon: React.ComponentType<{ className?: string }>;
    className: string;
  }
> = {
  official: {
    icon: ShieldCheck,
    className:
      'bg-[var(--easing-tint)] text-[var(--easing)] border-[var(--easing)]/30',
  },
  survey: {
    icon: BarChart3,
    className:
      'bg-[var(--navy-100)] text-[var(--navy-700)] border-[var(--navy-700)]/25',
  },
  media: {
    icon: Newspaper,
    className:
      'bg-[var(--plateau-tint)] text-[var(--plateau)] border-[var(--plateau)]/30',
  },
  derived: {
    icon: Calculator,
    className:
      'bg-[var(--paper-2)] text-[var(--ink-2)] border-[var(--line)]',
  },
  contested: {
    icon: AlertTriangle,
    className:
      'bg-contested-hatch text-[var(--contested)] border-[var(--contested)]/40',
  },
};

export function ConfidenceBadge({
  confidence,
  compact = false,
  className,
}: {
  confidence: Confidence;
  compact?: boolean;
  className?: string;
}) {
  const { t } = useI18n();
  const cfg = CONFIDENCE_STYLE[confidence];
  const Icon = cfg.icon;
  const label = t.confidence[confidence];

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium tracking-tight whitespace-nowrap',
        cfg.className,
        className
      )}
      title={label}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      {!compact && <span>{label}</span>}
      {compact && <span className="capitalize">{confidence}</span>}
    </span>
  );
}
