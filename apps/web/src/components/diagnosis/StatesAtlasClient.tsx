'use client';

import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { ArrowUpDown, Map as MapIcon } from 'lucide-react';
import { CAVEATS_BY_ID, STATE_ACB_DATA } from '@/data';
import { formatIndianNumber } from '@/lib/format';
import { useI18n } from '@/i18n/I18nProvider';
import { useAtlasStore } from '@/store/atlasStore';
import {
  CaveatBanner,
  ConfidenceBadge,
  FactChip,
  GlossaryTerm,
} from '@/components/ledger';
import { IndiaMap } from './IndiaMap';
import { StateScatter } from './StateScatter';
import { cn } from '@/lib/cn';

type SortKey = 'cases' | 'convictionRatePct' | 'trapPct' | 'daPct';

export function StatesAtlasClient() {
  const { locale } = useI18n();
  const searchParams = useSearchParams();
  const viewMode = useAtlasStore((s) => s.viewMode);
  const openEvidence = useAtlasStore((s) => s.openEvidence);

  const paramState = searchParams.get('state')?.toUpperCase();
  const validParamState =
    paramState && STATE_ACB_DATA.some((s) => s.stateCode === paramState) ? paramState : null;
  const [manualSelection, setManualSelection] = useState<{
    forParam: string | null;
    code: string;
  } | null>(null);
  const selectedCode =
    manualSelection && manualSelection.forParam === validParamState
      ? manualSelection.code
      : validParamState ?? 'MH';
  const setSelectedCode = (code: string) =>
    setManualSelection({ forParam: validParamState, code });
  const [sortKey, setSortKey] = useState<SortKey>('cases');
  const [sortDesc, setSortDesc] = useState<boolean>(true);

  const activeState =
    STATE_ACB_DATA.find((s) => s.stateCode === selectedCode) ?? STATE_ACB_DATA[0];

  const sortedStates = useMemo(() => {
    const copy = [...STATE_ACB_DATA];
    copy.sort((a, b) => {
      const av = a[sortKey] ?? -1;
      const bv = b[sortKey] ?? -1;
      return sortDesc ? bv - av : av - bv;
    });
    return copy;
  }, [sortKey, sortDesc]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDesc((prev) => !prev);
    } else {
      setSortKey(key);
      setSortDesc(true);
    }
  };

  const acbCaveat = CAVEATS_BY_ID['cav_acb_trap_bias'];

  return (
    <div className="space-y-7">
      <header className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-6 space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full bg-[var(--navy-100)] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--navy-900)]">
          <MapIcon className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{locale === 'hi' ? 'राज्य एसीबी एटलस' : 'STATE ACB ATLAS'}</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink)]">
          {locale === 'hi'
            ? 'राज्य भ्रष्टाचार-रोधी ब्यूरो: मामले, ट्रैप पूर्वाग्रह और दोषसिद्धि दर'
            : 'State Anti-Corruption Bureaus: Caseload, Trap Bias & Conviction Gaps'}
        </h1>
        <p className="max-w-3xl text-sm text-[var(--ink-2)] leading-relaxed">
          {locale === 'hi' ? (
            <>
              अधिकांश राज्य <GlossaryTerm termId="trap_case" /> पर निर्भर हैं, जबकि ओडिशा जैसी रणनीति{' '}
              <GlossaryTerm termId="da_case" /> मामलों को प्राथमिकता देती है।
            </>
          ) : (
            <>
              State enforcement postures diverge sharply between complainant-driven{' '}
              <GlossaryTerm termId="trap_case" /> dockets and financial{' '}
              <GlossaryTerm termId="da_case" /> investigations.
            </>
          )}
        </p>

        <div className="grid gap-3 pt-1 sm:grid-cols-3">
          <FactChip metricId="state_acb_cases" />
          <FactChip metricId="state_acb_trap_pct" />
          <FactChip metricId="state_acb_mh_conv" />
        </div>
      </header>

      {/* Mandatory Caveat Banner */}
      <CaveatBanner
        caveatId="cav_acb_trap_bias"
        customTitle={
          locale === 'hi'
            ? `#4 · पंजीकरण प्रवर्तन मुद्रा को दर्शाता है, वास्तविक भ्रष्टाचार को नहीं`
            : `#4 · Registration reflects enforcement posture, not underlying corruption`
        }
        customBody={acbCaveat?.body}
        severity="high"
      />

      {/* Synchronized State Selector Strip */}
      <div className="flex flex-wrap items-center gap-2" aria-label="Select state">
        {STATE_ACB_DATA.map((st) => {
          const active = st.stateCode === selectedCode;
          return (
            <button
              key={st.stateCode}
              type="button"
              aria-pressed={active}
              onClick={() => setSelectedCode(st.stateCode)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition',
                active
                  ? 'border-[var(--navy-900)] bg-[var(--navy-900)] text-[var(--paper)]'
                  : 'border-[var(--line)] bg-[var(--card)] text-[var(--ink-2)] hover:border-[var(--navy-700)]'
              )}
            >
              <span className="font-mono">{st.stateCode}</span>
              <span>{st.stateName}</span>
            </button>
          );
        })}
      </div>

      {/* Selected State Spotlight */}
      {activeState && (
        <section
          aria-label="Selected State ACB Detail"
          className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-5 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="rounded-md bg-[var(--navy-900)] px-2.5 py-1 font-mono text-xs font-bold text-[var(--paper)]">
                {activeState.stateCode}
              </span>
              <h2 className="text-lg font-bold text-[var(--ink)]">{activeState.stateName}</h2>
              <ConfidenceBadge confidence={activeState.confidence} compact />
            </div>
            <button
              type="button"
              onClick={() =>
                openEvidence(
                  activeState.stateCode === 'MH' ? 'state_acb_mh_conv' : 'state_acb_cases',
                  'evidence'
                )
              }
              className="font-mono text-xs font-semibold text-[var(--navy-700)] hover:underline"
            >
              {locale === 'hi' ? 'एनसीआरबी स्रोत खोलें' : 'Inspect NCRB citation'}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-[var(--line)] bg-[var(--paper)] p-3">
              <p className="text-[11px] text-[var(--ink-3)]">Registered Cases</p>
              <p className="font-mono text-lg font-bold text-[var(--ink)] tabular-nums">
                {formatIndianNumber(activeState.cases)}
              </p>
            </div>
            <div className="rounded-lg border border-[var(--line)] bg-[var(--paper)] p-3">
              <p className="text-[11px] text-[var(--ink-3)]">Conviction Rate</p>
              <p className="font-mono text-lg font-bold text-[var(--ink)] tabular-nums">
                {activeState.convictionRatePct !== null ? `${activeState.convictionRatePct}%` : '—'}
              </p>
            </div>
            <div className="rounded-lg border border-[var(--line)] bg-[var(--paper)] p-3">
              <p className="text-[11px] text-[var(--ink-3)]">Trap Share</p>
              <p className="font-mono text-lg font-bold text-[var(--plateau)] tabular-nums">
                {activeState.trapPct !== null ? `${activeState.trapPct}%` : '—'}
              </p>
            </div>
            <div className="rounded-lg border border-[var(--line)] bg-[var(--paper)] p-3">
              <p className="text-[11px] text-[var(--ink-3)]">DA Share</p>
              <p className="font-mono text-lg font-bold text-[var(--easing)] tabular-nums">
                {activeState.daPct !== null ? `${activeState.daPct}%` : '—'}
              </p>
            </div>
          </div>

          {activeState.note && (
            <p className="text-xs text-[var(--ink-2)] leading-relaxed">{activeState.note}</p>
          )}
        </section>
      )}

      {/* Map + Scatter Side-by-Side */}
      <div className="grid gap-6 lg:grid-cols-2">
        <IndiaMap selectedCode={selectedCode} onSelectState={setSelectedCode} />
        <StateScatter selectedCode={selectedCode} onSelectState={setSelectedCode} />
      </div>

      {/* Ranked Accessible Table */}
      <section
        aria-labelledby="state-ranked-table-heading"
        className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-5 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="state-ranked-table-heading" className="text-base font-bold text-[var(--ink)]">
            {locale === 'hi'
              ? 'रैंक की गई राज्य एसीबी तालिका (सॉर्ट करने योग्य)'
              : 'Ranked State ACB Ledger Table'}
          </h2>
          <span className="font-mono text-[11px] text-[var(--ink-3)]">
            {viewMode === 'analyst'
              ? 'Click headers to re-rank · Click any row to highlight on map & scatter'
              : 'Click any row to highlight state'}
          </span>
        </div>

        <div className="overflow-x-auto rounded-lg border border-[var(--line)]">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="bg-[var(--paper-2)] text-[var(--ink-2)]">
              <tr>
                <th scope="col" className="border-b border-[var(--line)] px-3 py-2.5 font-semibold">
                  Rank
                </th>
                <th scope="col" className="border-b border-[var(--line)] px-3 py-2.5 font-semibold">
                  State
                </th>
                {(
                  [
                    ['cases', 'Cases'],
                    ['convictionRatePct', 'Conviction %'],
                    ['trapPct', 'Trap %'],
                    ['daPct', 'DA %'],
                  ] as [SortKey, string][]
                ).map(([key, label]) => (
                  <th
                    key={key}
                    scope="col"
                    className="border-b border-[var(--line)] px-3 py-2.5 text-right font-semibold"
                  >
                    <button
                      type="button"
                      onClick={() => toggleSort(key)}
                      className="inline-flex items-center gap-1 font-semibold hover:text-[var(--navy-700)]"
                    >
                      <span>{label}</span>
                      <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </th>
                ))}
                {viewMode === 'analyst' && (
                  <th scope="col" className="border-b border-[var(--line)] px-3 py-2.5 font-semibold">
                    Posture Note
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {sortedStates.map((st, idx) => {
                const isSelected = st.stateCode === selectedCode;
                return (
                  <tr
                    key={st.stateCode}
                    onClick={() => setSelectedCode(st.stateCode)}
                    className={cn(
                      'cursor-pointer border-b border-[var(--line)]/60 last:border-b-0 transition',
                      isSelected
                        ? 'bg-[var(--navy-100)]/70'
                        : 'odd:bg-[var(--card)] even:bg-[var(--paper)]/40 hover:bg-[var(--paper-2)]'
                    )}
                  >
                    <td className="px-3 py-2.5 font-mono text-[var(--ink-3)] tabular-nums">
                      #{idx + 1}
                    </td>
                    <td className="px-3 py-2.5 font-semibold text-[var(--ink)]">
                      <button
                        type="button"
                        onClick={() => setSelectedCode(st.stateCode)}
                        className="text-left hover:underline"
                      >
                        {st.stateName}{' '}
                        <span className="font-mono text-[11px] text-[var(--ink-3)]">
                          ({st.stateCode})
                        </span>
                      </button>
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums">
                      {formatIndianNumber(st.cases)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono font-bold tabular-nums">
                      {st.convictionRatePct !== null ? `${st.convictionRatePct}%` : '—'}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums">
                      {st.trapPct !== null ? `${st.trapPct}%` : '—'}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums">
                      {st.daPct !== null ? `${st.daPct}%` : '—'}
                    </td>
                    {viewMode === 'analyst' && (
                      <td className="px-3 py-2.5 text-[var(--ink-2)] max-w-xs">
                        {st.note}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
