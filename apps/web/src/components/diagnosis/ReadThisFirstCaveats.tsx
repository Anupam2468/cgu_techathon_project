'use client';

import React, { useState } from 'react';
import { ChevronDown, ChevronRight, ShieldAlert } from 'lucide-react';
import { CAVEATS_BY_ID } from '@/data';
import { useI18n } from '@/i18n/I18nProvider';
import { useAtlasStore } from '@/store/atlasStore';
import { CaveatBanner } from '@/components/ledger';

const PULSE_CAVEAT_IDS = [
  'cav_detection_vs_incidence',
  'cav_bank_fraud_legacy',
  'cav_perception_lag',
] as const;

export function ReadThisFirstCaveats() {
  const { locale } = useI18n();
  const viewMode = useAtlasStore((s) => s.viewMode);
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({
    cav_detection_vs_incidence: true,
    cav_bank_fraud_legacy: false,
    cav_perception_lag: false,
  });

  const toggle = (id: string) => {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      aria-labelledby="read-this-first-heading"
      className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-4 sm:p-5 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 text-[var(--plateau)]" aria-hidden="true" />
          <h2
            id="read-this-first-heading"
            className="text-sm font-bold uppercase tracking-wider text-[var(--ink)]"
          >
            {locale === 'hi' ? 'पहले यह पढ़ें · 3 प्रमुख कार्यप्रणाली सावधानियाँ' : 'Read This First · 3 Methodological Guardrails'}
          </h2>
        </div>
        <span className="font-mono text-[11px] text-[var(--ink-3)]">
          {locale === 'hi' ? 'विवरण खोलने के लिए क्लिक करें' : 'Click any banner to expand or collapse'}
        </span>
      </div>

      <div className="grid gap-2.5">
        {PULSE_CAVEAT_IDS.map((id) => {
          const caveat = CAVEATS_BY_ID[id];
          if (!caveat) return null;
          const isOpen = viewMode === 'analyst' ? (openIds[id] ?? false) : Boolean(openIds[id]);
          const title = `#${caveat.number} · ${locale === 'hi' ? caveat.titleHi : caveat.title}`;

          return (
            <div
              key={id}
              className="rounded-lg border border-[var(--line)] bg-[var(--paper)]/60 overflow-hidden"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => toggle(id)}
                className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left text-xs font-semibold text-[var(--ink)] transition hover:bg-[var(--paper-2)]"
              >
                <span>{title}</span>
                <span className="inline-flex items-center gap-2 shrink-0">
                  <span
                    className={
                      caveat.severity === 'high'
                        ? 'rounded bg-[var(--plateau-tint)] px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[var(--plateau)]'
                        : 'rounded bg-[var(--contested-tint)] px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[var(--contested)]'
                    }
                  >
                    {caveat.severity}
                  </span>
                  {isOpen ? (
                    <ChevronDown className="h-4 w-4 text-[var(--ink-3)]" aria-hidden="true" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-[var(--ink-3)]" aria-hidden="true" />
                  )}
                </span>
              </button>

              {isOpen && (
                <div className="border-t border-[var(--line)]/70 p-2.5 bg-[var(--card)]">
                  <CaveatBanner caveatId={id} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
