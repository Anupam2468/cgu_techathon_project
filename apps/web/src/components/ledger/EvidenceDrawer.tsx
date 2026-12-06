'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  MessageSquareText,
  Send,
  Sparkles,
  X,
  BookOpen,
} from 'lucide-react';
import {
  CAVEATS,
  METRICS_BY_ID,
  SOURCES_BY_ID,
} from '@/data';
import {
  formatInternationalEquivalent,
  formatMetricValue,
} from '@/lib/format';
import { useI18n } from '@/i18n/I18nProvider';
import { useAtlasStore } from '@/store/atlasStore';
import { cn } from '@/lib/cn';
import { ConfidenceBadge } from './ConfidenceBadge';
import { CaveatBanner } from './CaveatBanner';

interface AskAtlasResponse {
  mode: string;
  answer: string;
  citations?: { id: string; refNo: number; title: string; publisher: string; url: string }[];
}

export function EvidenceDrawer() {
  const { locale, t } = useI18n();
  const drawerOpen = useAtlasStore((s) => s.drawerOpen);
  const activeMetricId = useAtlasStore((s) => s.activeMetricId);
  const activeEvidenceTab = useAtlasStore((s) => s.activeEvidenceTab);
  const setActiveEvidenceTab = useAtlasStore((s) => s.setActiveEvidenceTab);
  const closeEvidence = useAtlasStore((s) => s.closeEvidence);

  const drawerRef = useRef<HTMLElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const [copied, setCopied] = useState(false);
  const [question, setQuestion] = useState('');
  const [asking, setAsking] = useState(false);
  const [askResult, setAskResult] = useState<AskAtlasResponse | null>(null);

  const metric = activeMetricId ? METRICS_BY_ID[activeMetricId] : undefined;
  const linkedSources = metric
    ? metric.sourceIds
        .map((id) => SOURCES_BY_ID[id])
        .filter((s): s is NonNullable<typeof s> => Boolean(s))
    : [];
  const linkedCaveats = metric
    ? CAVEATS.filter((c) => c.metricIds.includes(metric.id))
    : [];

  // Manage focus trap + Escape close
  useEffect(() => {
    if (!drawerOpen) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeEvidence();
        return;
      }

      if (e.key === 'Tab' && drawerRef.current) {
        const focusables = drawerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      previousFocusRef.current?.focus?.();
    };
  }, [drawerOpen, closeEvidence]);

  if (!drawerOpen) return null;

  const formattedVal = metric
    ? formatMetricValue(metric.value, metric.unit)
    : '';
  const intlEq =
    metric && metric.unit === 'INR_CR'
      ? formatInternationalEquivalent(metric.value)
      : null;

  const handleCopyCitation = async () => {
    if (!metric) return;
    const srcString = linkedSources
      .map((s) => `[${s.refNo}] ${s.publisher} — ${s.title} (${s.url})`)
      .join('; ');
    const citation = `${metric.label}: ${formattedVal} (${metric.asOf}, ${metric.confidence}). Sources: ${srcString}`;
    try {
      await navigator.clipboard.writeText(citation);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in non-HTTPS test context
    }
  };

  const handleAskSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || asking) return;
    setAsking(true);
    try {
      const res = await fetch('/api/ask-atlas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: question.trim(),
          metricId: metric?.id,
          domainId: metric?.domainIds[0],
        }),
      });
      const data = (await res.json()) as AskAtlasResponse;
      setAskResult(data);
    } catch {
      setAskResult({
        mode: 'offline-error',
        answer: 'Unable to reach /api/ask-atlas right now.',
      });
    } finally {
      setAsking(false);
    }
  };

  return (
    <>
      {/* Backdrop on mobile and <1440px overlay viewports */}
      <div
        aria-hidden="true"
        onClick={closeEvidence}
        className="fixed inset-0 z-40 bg-black/35 backdrop-blur-[1px] 2xl:hidden"
      />

      <aside
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label={t.topBar.evidenceDrawer}
        className={cn(
          'fixed z-50 flex flex-col border-[var(--line)] bg-[var(--card)] shadow-2xl',
          // Mobile bottom sheet
          'inset-x-0 bottom-0 max-h-[85vh] rounded-t-2xl border-t',
          // Tablet/Desktop right drawer (400px); pushes at >=1440px (2xl) via AppShell grid/flex
          'md:inset-y-0 md:right-0 md:left-auto md:max-h-none md:w-[400px] md:rounded-none md:border-t-0 md:border-l'
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--line)] bg-[var(--paper-2)] px-4 py-3">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-[var(--navy-700)]" aria-hidden="true" />
            <h2 className="text-sm font-bold text-[var(--ink)]">
              {t.topBar.evidenceDrawer}
            </h2>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={closeEvidence}
            aria-label={t.ledger.closeDrawer}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[var(--line)] bg-[var(--card)] text-[var(--ink-2)] hover:text-[var(--ink)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-[var(--line)] bg-[var(--paper)] px-4 pt-2">
          <button
            type="button"
            onClick={() => setActiveEvidenceTab('evidence')}
            className={cn(
              'border-b-2 px-3 py-2 text-xs font-semibold transition',
              activeEvidenceTab === 'evidence'
                ? 'border-[var(--navy-700)] text-[var(--navy-900)]'
                : 'border-transparent text-[var(--ink-3)] hover:text-[var(--ink)]'
            )}
          >
            {t.ledger.evidenceTab}
          </button>
          <button
            type="button"
            onClick={() => setActiveEvidenceTab('ask')}
            className={cn(
              'inline-flex items-center gap-1.5 border-b-2 px-3 py-2 text-xs font-semibold transition',
              activeEvidenceTab === 'ask'
                ? 'border-[var(--navy-700)] text-[var(--navy-900)]'
                : 'border-transparent text-[var(--ink-3)] hover:text-[var(--ink)]'
            )}
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.ledger.askAtlas}</span>
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {activeEvidenceTab === 'evidence' ? (
            metric ? (
              <>
                <div className="rounded-lg border border-[var(--line)] bg-[var(--paper)] p-3.5 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold text-[var(--ink-2)]">
                      {locale === 'hi' && metric.labelHi
                        ? metric.labelHi
                        : metric.label}
                    </p>
                    <ConfidenceBadge confidence={metric.confidence} compact />
                  </div>
                  <p className="font-mono text-2xl font-bold text-[var(--ink)] tabular-nums">
                    {formattedVal}
                  </p>
                  {intlEq && (
                    <p className="font-mono text-[11px] text-[var(--ink-3)]">
                      {intlEq}
                    </p>
                  )}
                  <div className="flex items-center justify-between pt-1 text-[11px] text-[var(--ink-3)]">
                    <span className="font-mono">ID: {metric.id}</span>
                    <span>As of {metric.asOf}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCopyCitation}
                  className="inline-flex w-full min-h-[40px] items-center justify-center gap-2 rounded-lg border border-[var(--navy-700)]/30 bg-[var(--navy-100)] px-3 py-2 text-xs font-semibold text-[var(--navy-900)] transition hover:bg-[var(--navy-700)] hover:text-[var(--paper)]"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span>{t.ledger.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      <span>{t.ledger.copyCitation}</span>
                    </>
                  )}
                </button>

                {metric.definition && (
                  <section className="space-y-1">
                    <h3 className="text-[11px] font-bold uppercase tracking-wider text-[var(--ink-3)]">
                      {t.ledger.definition}
                    </h3>
                    <p className="text-xs leading-relaxed text-[var(--ink-2)]">
                      {metric.definition}
                    </p>
                  </section>
                )}

                {metric.whatItDoesntTellYou && (
                  <section className="rounded-lg border border-[var(--worsening)]/25 bg-[var(--worsening-tint)] p-3 space-y-1">
                    <h3 className="text-[11px] font-bold uppercase tracking-wider text-[var(--worsening)]">
                      {t.ledger.whatItDoesntTellYou}
                    </h3>
                    <p className="text-xs leading-relaxed text-[var(--ink)]">
                      {metric.whatItDoesntTellYou}
                    </p>
                  </section>
                )}

                {metric.caveat && (
                  <CaveatBanner
                    customTitle={t.ledger.methodNote}
                    customBody={metric.caveat}
                    severity="medium"
                  />
                )}

                {linkedCaveats.length > 0 && (
                  <section className="space-y-2">
                    <h3 className="text-[11px] font-bold uppercase tracking-wider text-[var(--ink-3)]">
                      {t.ledger.relatedCaveats}
                    </h3>
                    {linkedCaveats.map((cav) => (
                      <CaveatBanner key={cav.id} caveat={cav} />
                    ))}
                  </section>
                )}

                <section className="space-y-2">
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-[var(--ink-3)]">
                    {t.ledger.sources}
                  </h3>
                  <ul className="space-y-2">
                    {linkedSources.map((src) => (
                      <li
                        key={src.id}
                        className="rounded-lg border border-[var(--line)] bg-[var(--paper)] p-2.5 text-xs"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-mono text-[11px] font-bold text-[var(--navy-700)]">
                            [{src.refNo}] {src.publisher}
                          </span>
                          <a
                            href={src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--navy-700)] hover:underline"
                          >
                            <span>Link</span>
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        </div>
                        <p className="mt-1 text-[var(--ink-2)] leading-snug">
                          {src.title}
                        </p>
                      </li>
                    ))}
                  </ul>
                </section>
              </>
            ) : (
              <p className="text-xs text-[var(--ink-2)]">
                {t.ledger.noMetricSelected}
              </p>
            )
          ) : (
            <div className="space-y-4">
              <form onSubmit={handleAskSubmit} className="space-y-2">
                <label
                  htmlFor="ask-atlas-input"
                  className="block text-xs font-semibold text-[var(--ink-2)]"
                >
                  {t.ledger.askAtlas}
                </label>
                <textarea
                  id="ask-atlas-input"
                  rows={3}
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder={t.ledger.askPlaceholder}
                  className="w-full rounded-lg border border-[var(--line)] bg-[var(--paper)] p-2.5 text-xs text-[var(--ink)] placeholder:text-[var(--ink-3)]"
                />
                <button
                  type="submit"
                  disabled={asking || question.trim().length < 2}
                  className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg bg-[var(--navy-900)] px-3 py-2 text-xs font-semibold text-[var(--paper)] transition hover:bg-[var(--navy-700)] disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{asking ? 'Analyzing…' : t.ledger.askSubmit}</span>
                </button>
              </form>

              {askResult && (
                <div className="rounded-lg border border-[var(--line)] bg-[var(--paper)] p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--ink-3)]">
                    <span className="inline-flex items-center gap-1 font-semibold text-[var(--navy-700)]">
                      <MessageSquareText className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Grounded Synthesis</span>
                    </span>
                    <span className="font-mono">{askResult.mode}</span>
                  </div>
                  <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-[var(--ink)]">
                    {askResult.answer}
                  </pre>
                  {askResult.citations && askResult.citations.length > 0 && (
                    <div className="border-t border-[var(--line)] pt-2 space-y-1">
                      <p className="text-[11px] font-semibold text-[var(--ink-3)]">
                        Citations
                      </p>
                      {askResult.citations.map((c) => (
                        <p key={c.id} className="text-[11px] text-[var(--ink-2)]">
                          [{c.refNo}] {c.publisher} — {c.title}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
