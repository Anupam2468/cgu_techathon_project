'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  Copy,
  ExternalLink,
  FileText,
  Search,
} from 'lucide-react';
import { CaveatBanner, FactChip } from '@/components/ledger';
import {
  CAVEATS,
  GLOSSARY,
  METRICS,
  METRICS_BY_ID,
  SOURCES,
  SOURCES_BY_ID,
  type Source,
} from '@/data';
import { formatMetricValue } from '@/lib/format';
import { useI18n } from '@/i18n/I18nProvider';
import { cn } from '@/lib/cn';

const SOURCE_TYPES: { id: 'all' | Source['type']; label: string }[] = [
  { id: 'all', label: 'All Types' },
  { id: 'parliamentary', label: 'Parliamentary' },
  { id: 'regulator', label: 'Regulator' },
  { id: 'judicial', label: 'Judicial' },
  { id: 'statutory_body', label: 'Statutory Body' },
  { id: 'civil_society', label: 'Civil Society' },
  { id: 'global_index', label: 'Global Index' },
  { id: 'survey', label: 'Survey' },
  { id: 'investigative_media', label: 'Investigative Media' },
];

function formatSourceCitation(src: Source): string {
  return `[${src.refNo}] ${src.publisher}. "${src.title}." ${src.url} (accessed ${src.accessed}).`;
}

export function EvidenceLedger() {
  const { locale } = useI18n();
  const [sourceQuery, setSourceQuery] = useState('');
  const [sourceType, setSourceType] = useState<'all' | Source['type']>('all');
  const [glossaryQuery, setGlossaryQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedMetricId, setSelectedMetricId] = useState<string>(
    METRICS[0]?.id ?? 'cpi_2025'
  );

  const filteredSources = useMemo(() => {
    const q = sourceQuery.trim().toLowerCase();
    return SOURCES.filter((s) => {
      if (sourceType !== 'all' && s.type !== sourceType) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.publisher.toLowerCase().includes(q) ||
        String(s.refNo) === q ||
        s.type.toLowerCase().includes(q)
      );
    }).sort((a, b) => a.refNo - b.refNo);
  }, [sourceQuery, sourceType]);

  const filteredGlossary = useMemo(() => {
    const q = glossaryQuery.trim().toLowerCase();
    if (!q) return GLOSSARY;
    return GLOSSARY.filter(
      (g) =>
        g.term.toLowerCase().includes(q) ||
        g.termHi.toLowerCase().includes(q) ||
        g.shortDef.toLowerCase().includes(q) ||
        g.fullDef.toLowerCase().includes(q)
    );
  }, [glossaryQuery]);

  const selectedMetric = METRICS_BY_ID[selectedMetricId] ?? METRICS[0];

  const generatedMetricCitation = useMemo(() => {
    if (!selectedMetric) return '';
    const val = formatMetricValue(selectedMetric.value, selectedMetric.unit);
    const srcs = selectedMetric.sourceIds
      .map((id) => SOURCES_BY_ID[id])
      .filter((s): s is Source => Boolean(s))
      .map((s) => `[${s.refNo}] ${s.publisher} (${s.url})`)
      .join('; ');
    return `${selectedMetric.label}: ${val} (as of ${selectedMetric.asOf}; confidence: ${selectedMetric.confidence}). Sources: ${srcs}`;
  }, [selectedMetric]);

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key);
      setTimeout(() => setCopiedId((prev) => (prev === key ? null : prev)), 1800);
    } catch {
      // Clipboard blocked in non-HTTPS test environment
    }
  };

  return (
    <div className="space-y-8">
      {/* Citation Copy Tool */}
      <section
        aria-label="Citation Copy Tool"
        className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-5 shadow-xs space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-[var(--navy-700)]" aria-hidden="true" />
            <h2 className="text-base font-bold text-[var(--ink)]">
              Citation Copy Tool
            </h2>
          </div>
          <button
            type="button"
            onClick={() =>
              void copyText(
                'all-sources',
                filteredSources.map(formatSourceCitation).join('\n')
              )
            }
            className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md border border-[var(--navy-700)]/30 bg-[var(--navy-100)] px-3 py-1 text-xs font-semibold text-[var(--navy-900)] hover:bg-[var(--navy-700)] hover:text-[var(--paper)]"
          >
            {copiedId === 'all-sources' ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copied {filteredSources.length} Citations</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy Bibliography ({filteredSources.length})</span>
              </>
            )}
          </button>
        </div>

        <div className="grid gap-3 md:grid-cols-12 md:items-center">
          <div className="md:col-span-5">
            <label
              htmlFor="citation-metric-select"
              className="block text-[11px] font-semibold text-[var(--ink-3)] mb-1"
            >
              Select Canonical Metric to Cite
            </label>
            <select
              id="citation-metric-select"
              value={selectedMetricId}
              onChange={(e) => setSelectedMetricId(e.target.value)}
              className="w-full rounded-lg border border-[var(--line)] bg-[var(--paper)] px-3 py-2 text-xs text-[var(--ink)]"
            >
              {METRICS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label} ({formatMetricValue(m.value, m.unit)})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-7 flex flex-col gap-1.5">
            <div className="rounded-lg border border-[var(--line)] bg-[var(--paper)] p-2.5 font-mono text-[11px] text-[var(--ink)] leading-relaxed">
              {generatedMetricCitation}
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => void copyText('metric-citation', generatedMetricCitation)}
                className="inline-flex min-h-[30px] items-center gap-1.5 rounded-md bg-[var(--navy-900)] px-3 py-1 text-xs font-semibold text-[var(--paper)] hover:bg-[var(--navy-700)]"
              >
                {copiedId === 'metric-citation' ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copied Metric Citation</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy Metric Citation</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Searchable Sources Ledger */}
      <section aria-labelledby="sources-ledger-heading" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2
              id="sources-ledger-heading"
              className="text-lg font-bold text-[var(--ink)]"
            >
              Primary Sources Ledger ({filteredSources.length} of {SOURCES.length})
            </h2>
            <p className="text-xs text-[var(--ink-2)]">
              Every figure in the Atlas traces to a numbered primary parliamentary, statutory, judicial, regulator, or survey record.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-3)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={sourceQuery}
              onChange={(e) => setSourceQuery(e.target.value)}
              placeholder="Search sources, publishers, ref #…"
              aria-label="Search primary sources"
              className="w-full rounded-lg border border-[var(--line)] bg-[var(--card)] py-2 pl-8 pr-3 text-xs text-[var(--ink)] placeholder:text-[var(--ink-3)]"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {SOURCE_TYPES.map((st) => {
            const active = sourceType === st.id;
            return (
              <button
                key={st.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSourceType(st.id)}
                className={cn(
                  'min-h-[30px] rounded-full px-3 py-1 text-xs font-semibold transition',
                  active
                    ? 'bg-[var(--navy-900)] text-[var(--paper)]'
                    : 'border border-[var(--line)] bg-[var(--card)] text-[var(--ink-2)] hover:text-[var(--ink)]'
                )}
              >
                {st.label}
              </button>
            );
          })}
        </div>

        <div className="overflow-x-auto rounded-xl border border-[var(--line)] bg-[var(--card)] shadow-xs">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="bg-[var(--paper-2)] text-[var(--ink-2)]">
              <tr>
                <th scope="col" className="border-b border-[var(--line)] px-3 py-2.5 font-semibold">
                  Ref
                </th>
                <th scope="col" className="border-b border-[var(--line)] px-3 py-2.5 font-semibold">
                  Title &amp; Publisher
                </th>
                <th scope="col" className="border-b border-[var(--line)] px-3 py-2.5 font-semibold">
                  Type
                </th>
                <th scope="col" className="border-b border-[var(--line)] px-3 py-2.5 font-semibold">
                  Accessed
                </th>
                <th scope="col" className="border-b border-[var(--line)] px-3 py-2.5 text-right font-semibold">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredSources.map((src) => (
                <tr
                  key={src.id}
                  className="border-b border-[var(--line)]/60 last:border-b-0 odd:bg-[var(--card)] even:bg-[var(--paper)]/40"
                >
                  <td className="px-3 py-2.5 font-mono font-bold text-[var(--navy-900)] whitespace-nowrap">
                    [{src.refNo}]
                  </td>
                  <td className="px-3 py-2.5 space-y-0.5">
                    <p className="font-semibold text-[var(--ink)]">{src.title}</p>
                    <p className="text-[11px] text-[var(--ink-2)]">{src.publisher}</p>
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap">
                    <span className="rounded-full border border-[var(--line)] bg-[var(--paper-2)] px-2 py-0.5 font-mono text-[10px] uppercase text-[var(--ink-2)]">
                      {src.type.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 font-mono text-[11px] text-[var(--ink-3)] whitespace-nowrap">
                    {src.accessed}
                  </td>
                  <td className="px-3 py-2.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void copyText(src.id, formatSourceCitation(src))}
                        className="inline-flex items-center gap-1 rounded border border-[var(--line)] bg-[var(--paper)] px-2 py-1 text-[11px] font-medium text-[var(--ink-2)] hover:border-[var(--navy-700)] hover:text-[var(--ink)]"
                      >
                        {copiedId === src.id ? (
                          <>
                            <Check className="h-3 w-3 text-[var(--easing)]" aria-hidden="true" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" aria-hidden="true" />
                            <span>Cite</span>
                          </>
                        )}
                      </button>
                      <a
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded border border-[var(--navy-700)]/25 bg-[var(--navy-100)] px-2 py-1 text-[11px] font-semibold text-[var(--navy-900)] hover:bg-[var(--navy-700)] hover:text-[var(--paper)]"
                      >
                        <span>Open</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredSources.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-xs text-[var(--ink-3)]">
                    No primary sources match &ldquo;{sourceQuery}&rdquo;.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Full 8 Caveats Register */}
      <section aria-labelledby="caveats-register-heading" className="space-y-4">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-[var(--plateau)]" aria-hidden="true" />
          <div>
            <h2
              id="caveats-register-heading"
              className="text-lg font-bold text-[var(--ink)]"
            >
              Full {CAVEATS.length} Methodological Caveats Register
            </h2>
            <p className="text-xs text-[var(--ink-2)]">
              Denominator traps, reclassification spikes, and survey lags documented alongside affected metrics.
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {CAVEATS.map((cav) => (
            <div
              key={cav.id}
              className="flex flex-col justify-between rounded-xl border border-[var(--line)] bg-[var(--card)] p-4 space-y-3 shadow-xs"
            >
              <CaveatBanner caveat={cav} />

              <div className="space-y-2">
                <div className="flex flex-wrap gap-1.5">
                  {cav.metricIds.map((mId) => (
                    <FactChip key={mId} metricId={mId} variant="inline" />
                  ))}
                </div>
                <p className="font-mono text-[10px] text-[var(--ink-3)]">
                  Sources:{' '}
                  {cav.sourceIds
                    .map((sId) => SOURCES_BY_ID[sId])
                    .filter((s): s is Source => Boolean(s))
                    .map((s) => `[${s.refNo}] ${s.publisher}`)
                    .join(' · ')}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Glossary */}
      <section aria-labelledby="glossary-heading" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-[var(--navy-700)]" aria-hidden="true" />
            <div>
              <h2 id="glossary-heading" className="text-lg font-bold text-[var(--ink)]">
                Civic &amp; Enforcement Glossary ({filteredGlossary.length})
              </h2>
              <p className="text-xs text-[var(--ink-2)]">
                Bilingual technical definitions for statutory, prosecutorial, and digital-rail terms.
              </p>
            </div>
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-3)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={glossaryQuery}
              onChange={(e) => setGlossaryQuery(e.target.value)}
              placeholder="Filter glossary terms…"
              aria-label="Filter glossary terms"
              className="w-full rounded-lg border border-[var(--line)] bg-[var(--card)] py-2 pl-8 pr-3 text-xs text-[var(--ink)] placeholder:text-[var(--ink-3)]"
            />
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {filteredGlossary.map((g) => (
            <article
              key={g.id}
              className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-4 space-y-2 shadow-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-bold text-[var(--navy-900)]">
                  {locale === 'hi' ? g.termHi : g.term}
                </h3>
                <span className="font-mono text-[10px] text-[var(--ink-3)]">
                  {locale === 'hi' ? g.term : g.termHi}
                </span>
              </div>
              <p className="text-xs font-medium text-[var(--ink)]">{g.shortDef}</p>
              <p className="text-xs leading-relaxed text-[var(--ink-2)]">{g.fullDef}</p>
              {g.metricIds && g.metricIds.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {g.metricIds.map((mId) => (
                    <FactChip key={mId} metricId={mId} variant="inline" />
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
