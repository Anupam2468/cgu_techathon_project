'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Compass,
  FileWarning,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { CAVEATS, DOMAINS, METRICS, REFORMS } from '@/data';
import { formatMetricValue } from '@/lib/format';
import { useAtlasStore } from '@/store/atlasStore';
import { useI18n } from '@/i18n/I18nProvider';

interface SearchItem {
  id: string;
  kind: 'route' | 'metric' | 'domain' | 'reform' | 'caveat';
  title: string;
  subtitle: string;
  href?: string;
  metricId?: string;
}

export function CmdKPalette() {
  const router = useRouter();
  const cmdKOpen = useAtlasStore((s) => s.cmdKOpen);
  const setCmdKOpen = useAtlasStore((s) => s.setCmdKOpen);
  const openEvidence = useAtlasStore((s) => s.openEvidence);
  const { t } = useI18n();

  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (cmdKOpen) {
          setQuery('');
          setCmdKOpen(false);
        } else {
          setQuery('');
          setCmdKOpen(true);
        }
      } else if (e.key === 'Escape' && cmdKOpen) {
        e.preventDefault();
        setQuery('');
        setCmdKOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cmdKOpen, setCmdKOpen]);

  useEffect(() => {
    if (!cmdKOpen) return;
    const timer = setTimeout(() => inputRef.current?.focus(), 20);
    return () => clearTimeout(timer);
  }, [cmdKOpen]);

  const allItems: SearchItem[] = useMemo(() => {
    const routes: SearchItem[] = [
      { id: 'r_pulse', kind: 'route', title: t.nav.pulse, subtitle: '/', href: '/' },
      { id: 'r_diag', kind: 'route', title: t.nav.diagnosis, subtitle: '/diagnosis', href: '/diagnosis' },
      { id: 'r_anat', kind: 'route', title: t.nav.anatomy, subtitle: '/diagnosis/anatomy', href: '/diagnosis/anatomy' },
      { id: 'r_arenas', kind: 'route', title: t.nav.arenas, subtitle: '/diagnosis/arenas', href: '/diagnosis/arenas' },
      { id: 'r_vel', kind: 'route', title: t.nav.velocity, subtitle: '/diagnosis/velocity', href: '/diagnosis/velocity' },
      { id: 'r_acc', kind: 'route', title: t.nav.accountability, subtitle: '/accountability', href: '/accountability' },
      { id: 'r_bp', kind: 'route', title: t.nav.blueprint, subtitle: '/blueprint', href: '/blueprint' },
      { id: 'r_road', kind: 'route', title: t.nav.roadmap, subtitle: '/roadmap', href: '/roadmap' },
      { id: 'r_states', kind: 'route', title: t.nav.states, subtitle: '/states', href: '/states' },
      { id: 'r_evid', kind: 'route', title: t.nav.evidence, subtitle: '/evidence', href: '/evidence' },
      { id: 'r_dev', kind: 'route', title: t.nav.dev, subtitle: '/dev', href: '/dev' },
    ];

    const domainItems: SearchItem[] = DOMAINS.map((d) => ({
      id: `dom_${d.id}`,
      kind: 'domain',
      title: `Domain ${d.number}: ${d.title}`,
      subtitle: d.tagline,
      href: `/blueprint/${d.id}`,
    }));

    const metricItems: SearchItem[] = METRICS.map((m) => ({
      id: `met_${m.id}`,
      kind: 'metric',
      title: m.label,
      subtitle: `${formatMetricValue(m.value, m.unit)} · ${m.asOf} · ${m.confidence}`,
      metricId: m.id,
    }));

    const reformItems: SearchItem[] = REFORMS.map((r) => ({
      id: `ref_${r.id}`,
      kind: 'reform',
      title: r.title,
      subtitle: `${r.horizon} · ${r.actionability}`,
      href: `/blueprint/${r.domainId}`,
    }));

    const caveatItems: SearchItem[] = CAVEATS.map((c) => ({
      id: `cav_${c.id}`,
      kind: 'caveat',
      title: `Caveat #${c.number}: ${c.title}`,
      subtitle: c.body.slice(0, 90) + '…',
      href: '/evidence',
    }));

    return [...routes, ...domainItems, ...metricItems, ...reformItems, ...caveatItems];
  }, [t]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 12);
    return allItems
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q)
      )
      .slice(0, 14);
  }, [allItems, query]);

  if (!cmdKOpen) return null;

  const closePalette = () => {
    setQuery('');
    setCmdKOpen(false);
  };

  const handleSelect = (item: SearchItem) => {
    closePalette();
    if (item.metricId) {
      openEvidence(item.metricId, 'evidence');
    } else if (item.href) {
      router.push(item.href);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Global Integrity Atlas Search"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/45 px-4 pt-16 backdrop-blur-[2px]"
      onClick={closePalette}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--card)] shadow-2xl"
      >
        <div className="flex items-center gap-2 border-b border-[var(--line)] bg-[var(--paper-2)] px-3.5 py-2.5">
          <Search className="h-4 w-4 text-[var(--ink-3)]" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.topBar.searchPlaceholder}
            aria-label={t.topBar.searchPlaceholder}
            className="flex-1 bg-transparent text-sm text-[var(--ink)] placeholder:text-[var(--ink-3)] focus:outline-none"
          />
          <button
            type="button"
            onClick={closePalette}
            aria-label="Close search"
            className="inline-flex h-7 w-7 items-center justify-center rounded border border-[var(--line)] text-[var(--ink-3)] hover:text-[var(--ink)]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <ul className="max-h-96 divide-y divide-[var(--line)]/60 overflow-y-auto">
          {results.length === 0 ? (
            <li className="px-4 py-8 text-center text-xs text-[var(--ink-3)]">
              No matching metrics, routes, reforms, or caveats.
            </li>
          ) : (
            results.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => handleSelect(item)}
                  className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition hover:bg-[var(--paper-2)]"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    {item.kind === 'caveat' ? (
                      <FileWarning
                        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--plateau)]"
                        aria-hidden="true"
                      />
                    ) : item.kind === 'route' ? (
                      <Compass
                        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--navy-700)]"
                        aria-hidden="true"
                      />
                    ) : (
                      <Sparkles
                        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--easing)]"
                        aria-hidden="true"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[var(--ink)]">
                        {item.title}
                      </p>
                      <p className="truncate text-[11px] text-[var(--ink-3)]">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded bg-[var(--paper-2)] px-1.5 py-0.5 font-mono text-[10px] uppercase text-[var(--ink-3)]">
                    {item.kind}
                    <ArrowRight className="h-2.5 w-2.5" aria-hidden="true" />
                  </span>
                </button>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}
