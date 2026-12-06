'use client';

import React from 'react';
import { AlertCircle, Info } from 'lucide-react';
import { CAVEATS_BY_ID, type Caveat } from '@/data';
import { useI18n } from '@/i18n/I18nProvider';
import { cn } from '@/lib/cn';

export function CaveatBanner({
  caveatId,
  caveat: passedCaveat,
  customTitle,
  customBody,
  severity = 'medium',
  className,
}: {
  caveatId?: string;
  caveat?: Caveat;
  customTitle?: string;
  customBody?: string;
  severity?: 'high' | 'medium';
  className?: string;
}) {
  const { locale, t } = useI18n();
  const caveat = passedCaveat ?? (caveatId ? CAVEATS_BY_ID[caveatId] : undefined);

  const effectiveSeverity = caveat?.severity ?? severity;
  const title =
    customTitle ??
    (caveat
      ? `#${caveat.number} · ${locale === 'hi' ? caveat.titleHi : caveat.title}`
      : t.ledger.methodNote);
  const body = customBody ?? caveat?.body ?? '';

  if (!body) return null;

  const isHigh = effectiveSeverity === 'high';
  const Icon = isHigh ? AlertCircle : Info;

  return (
    <aside
      role="note"
      aria-label={title}
      className={cn(
        'flex items-start gap-3 rounded-lg border px-3.5 py-3 text-xs leading-relaxed',
        isHigh
          ? 'border-[var(--plateau)]/40 bg-[var(--plateau-tint)] text-[var(--ink)]'
          : 'border-[var(--contested)]/35 bg-[var(--contested-tint)] text-[var(--ink)]',
        className
      )}
    >
      <Icon
        className={cn(
          'mt-0.5 h-4 w-4 shrink-0',
          isHigh ? 'text-[var(--plateau)]' : 'text-[var(--contested)]'
        )}
        aria-hidden="true"
      />
      <div className="space-y-0.5">
        <p className="font-semibold text-[var(--ink)]">{title}</p>
        <p className="text-[var(--ink-2)]">{body}</p>
      </div>
    </aside>
  );
}
