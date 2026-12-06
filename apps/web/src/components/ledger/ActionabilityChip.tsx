'use client';

import React from 'react';
import { Zap, Scale, Landmark } from 'lucide-react';
import type { Actionability } from '@/data/schemas';
import { useI18n } from '@/i18n/I18nProvider';
import { cn } from '@/lib/cn';

const ACTIONABILITY_STYLE: Record<
  Actionability,
  {
    icon: React.ComponentType<{ className?: string }>;
    className: string;
  }
> = {
  executive_now: {
    icon: Zap,
    className:
      'bg-[var(--easing-tint)] text-[var(--easing)] border-[var(--easing)]/30',
  },
  needs_statute: {
    icon: Scale,
    className:
      'bg-[var(--navy-100)] text-[var(--navy-700)] border-[var(--navy-700)]/25',
  },
  needs_federal_bargain: {
    icon: Landmark,
    className:
      'bg-[var(--plateau-tint)] text-[var(--plateau)] border-[var(--plateau)]/30',
  },
};

export function ActionabilityChip({
  actionability,
  className,
}: {
  actionability: Actionability;
  className?: string;
}) {
  const { t } = useI18n();
  const cfg = ACTIONABILITY_STYLE[actionability];
  const Icon = cfg.icon;
  const label = t.actionability[actionability];

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-semibold tracking-tight whitespace-nowrap',
        cfg.className,
        className
      )}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
