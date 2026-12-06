'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { HelpCircle } from 'lucide-react';
import { GLOSSARY_BY_ID, type GlossaryTerm as GlossaryTermType } from '@/data';
import { useI18n } from '@/i18n/I18nProvider';
import { cn } from '@/lib/cn';

export function GlossaryTerm({
  termId,
  term: passedTerm,
  children,
  className,
}: {
  termId: string;
  term?: GlossaryTermType;
  children?: React.ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLSpanElement>(null);
  const tooltipId = useId();
  const { locale } = useI18n();

  const entry = passedTerm ?? GLOSSARY_BY_ID[termId];

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open]);

  if (!entry) {
    return <span>{children ?? termId}</span>;
  }

  const title = locale === 'hi' ? entry.termHi : entry.term;

  return (
    <span ref={containerRef} className={cn('relative inline-block', className)}>
      <button
        type="button"
        aria-expanded={open}
        aria-describedby={open ? tooltipId : undefined}
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center gap-1 border-b border-dotted border-[var(--navy-700)] font-medium text-[var(--navy-700)] hover:text-[var(--navy-900)]"
      >
        <span>{children ?? title}</span>
        <HelpCircle className="h-3 w-3 shrink-0 opacity-75" aria-hidden="true" />
      </button>

      {open && (
        <span
          id={tooltipId}
          role="dialog"
          aria-label={title}
          className="absolute left-0 top-full z-40 mt-2 block w-72 rounded-lg border border-[var(--line)] bg-[var(--card)] p-3 text-left text-xs shadow-lg"
        >
          <span className="block font-semibold text-[var(--ink)]">{title}</span>
          <span className="mt-1 block text-[var(--ink-2)] leading-relaxed">
            {entry.fullDef}
          </span>
        </span>
      )}
    </span>
  );
}
