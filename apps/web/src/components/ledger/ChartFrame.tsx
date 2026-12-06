'use client';

import React, { useId, useRef, useState } from 'react';
import { Check, Download, Image as ImageIcon, Table2, BarChart2 } from 'lucide-react';
import type { Confidence } from '@/data/schemas';
import { SOURCES_BY_ID } from '@/data';
import { useI18n } from '@/i18n/I18nProvider';
import { cn } from '@/lib/cn';
import { ConfidenceBadge } from './ConfidenceBadge';

export interface ChartTableColumn {
  key: string;
  label: string;
  align?: 'left' | 'right';
}

export interface ChartFrameProps {
  title: string;
  subtitle?: string;
  confidence?: Confidence;
  sourceIds?: string[];
  sourceText?: string;
  ariaLabel?: string;
  tableColumns?: ChartTableColumn[];
  tableRows?: Record<string, string | number>[];
  children: React.ReactNode;
  footerSlot?: React.ReactNode;
  headingAs?: 'h2' | 'h3';
  className?: string;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function ChartFrame({
  title,
  subtitle,
  confidence,
  sourceIds = [],
  sourceText,
  ariaLabel,
  tableColumns,
  tableRows,
  children,
  footerSlot,
  headingAs = 'h3',
  className,
}: ChartFrameProps) {
  const { t } = useI18n();
  const [showTable, setShowTable] = useState(false);
  const [copiedPng, setCopiedPng] = useState(false);
  const chartBoxRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  const resolvedSourceText =
    sourceText ??
    sourceIds
      .map((id) => SOURCES_BY_ID[id])
      .filter((s): s is NonNullable<typeof s> => Boolean(s))
      .map((s) => `[${s.refNo}] ${s.publisher}`)
      .join(' · ');

  const buildBakedSvgString = (): { svgString: string; width: number; height: number } | null => {
    const container = chartBoxRef.current;
    if (!container) return null;
    const svgEl = container.querySelector('svg');
    if (!svgEl) return null;

    const rect = svgEl.getBoundingClientRect();
    const chartW = Math.max(Math.round(rect.width) || 640, 480);
    const chartH = Math.max(Math.round(rect.height) || 280, 220);
    const padX = 24;
    const headerH = 64;
    const footerH = 40;
    const totalW = chartW + padX * 2;
    const totalH = headerH + chartH + footerH;

    const cloned = svgEl.cloneNode(true) as SVGSVGElement;
    cloned.setAttribute('width', String(chartW));
    cloned.setAttribute('height', String(chartH));
    cloned.setAttribute('x', String(padX));
    cloned.setAttribute('y', String(headerH));

    const serializer = new XMLSerializer();
    const innerSvg = serializer.serializeToString(cloned);

    const baked = `<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}" height="${totalH}" viewBox="0 0 ${totalW} ${totalH}">
      <rect width="100%" height="100%" fill="#FAF8F5" />
      <rect x="0" y="0" width="${totalW}" height="4" fill="#14253D" />
      <text x="${padX}" y="30" font-family="system-ui, sans-serif" font-size="16" font-weight="700" fill="#1C1917">${escapeXml(
      title
    )}</text>
      <text x="${padX}" y="50" font-family="system-ui, sans-serif" font-size="11" fill="#57534E">${escapeXml(
      subtitle ?? 'India Integrity Atlas — Civic Ledger'
    )}</text>
      ${innerSvg}
      <line x1="${padX}" y1="${headerH + chartH + 8}" x2="${totalW - padX}" y2="${headerH + chartH + 8}" stroke="#E7E1D6" stroke-width="1" />
      <text x="${padX}" y="${headerH + chartH + 26}" font-family="monospace" font-size="10" fill="#78716C">Source: ${escapeXml(
      resolvedSourceText || 'India Integrity Atlas'
    )}</text>
    </svg>`;

    return { svgString: baked, width: totalW, height: totalH };
  };

  const handleExportSvg = () => {
    const built = buildBakedSvgString();
    if (!built) return;
    const blob = new Blob([built.svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 48)}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyPng = async () => {
    const built = buildBakedSvgString();
    if (!built) return;
    try {
      const svgBlob = new Blob([built.svgString], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);
      const img = new window.Image();
      img.onload = async () => {
        const canvas = document.createElement('canvas');
        canvas.width = built.width * 2;
        canvas.height = built.height * 2;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.scale(2, 2);
          ctx.drawImage(img, 0, 0);
          canvas.toBlob(async (pngBlob) => {
            if (pngBlob && navigator.clipboard && 'ClipboardItem' in window) {
              await navigator.clipboard.write([
                new ClipboardItem({ 'image/png': pngBlob }),
              ]);
              setCopiedPng(true);
              setTimeout(() => setCopiedPng(false), 1800);
            } else if (pngBlob) {
              const pngUrl = URL.createObjectURL(pngBlob);
              const a = document.createElement('a');
              a.href = pngUrl;
              a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 48)}.png`;
              a.click();
              URL.revokeObjectURL(pngUrl);
            }
          }, 'image/png');
        }
        URL.revokeObjectURL(url);
      };
      img.src = url;
    } catch {
      handleExportSvg();
    }
  };

  const hasTable = Boolean(tableColumns?.length && tableRows?.length);

  return (
    <figure
      aria-labelledby={titleId}
      aria-label={ariaLabel ?? title}
      className={cn(
        'flex flex-col rounded-xl border border-[var(--line)] bg-[var(--card)] p-4 sm:p-5 shadow-xs',
        className
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--line)]/80 pb-3">
        <div className="space-y-1 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            {headingAs === 'h2' ? (
              <h2
                id={titleId}
                className="text-base font-bold tracking-tight text-[var(--ink)]"
              >
                {title}
              </h2>
            ) : (
              <h3
                id={titleId}
                className="text-base font-bold tracking-tight text-[var(--ink)]"
              >
                {title}
              </h3>
            )}
            {confidence && <ConfidenceBadge confidence={confidence} compact />}
          </div>
          {subtitle && (
            <p className="text-xs text-[var(--ink-2)] leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {hasTable && (
            <button
              type="button"
              onClick={() => setShowTable((prev) => !prev)}
              aria-pressed={showTable}
              className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md border border-[var(--line)] bg-[var(--paper-2)] px-2.5 py-1 text-xs font-medium text-[var(--ink)] transition hover:border-[var(--navy-700)]"
            >
              {showTable ? (
                <>
                  <BarChart2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.ledger.viewAsChart}</span>
                </>
              ) : (
                <>
                  <Table2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.ledger.viewAsTable}</span>
                </>
              )}
            </button>
          )}

          {!showTable && (
            <>
              <button
                type="button"
                onClick={handleCopyPng}
                className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md border border-[var(--line)] bg-[var(--paper-2)] px-2.5 py-1 text-xs font-medium text-[var(--ink)] transition hover:border-[var(--navy-700)]"
              >
                {copiedPng ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[var(--easing)]" aria-hidden="true" />
                    <span>{t.ledger.copied}</span>
                  </>
                ) : (
                  <>
                    <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.ledger.copyAsImage}</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleExportSvg}
                title={t.ledger.downloadSvg}
                aria-label={t.ledger.downloadSvg}
                className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-[var(--line)] bg-[var(--paper-2)] px-2 py-1 text-xs font-medium text-[var(--ink-2)] transition hover:border-[var(--navy-700)] hover:text-[var(--ink)]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </>
          )}
        </div>
      </div>

      <div ref={chartBoxRef} className="mt-4 min-h-[220px] w-full">
        {showTable && tableColumns && tableRows ? (
          <div className="overflow-x-auto rounded-lg border border-[var(--line)]">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="bg-[var(--paper-2)] text-[var(--ink-2)]">
                <tr>
                  {tableColumns.map((col) => (
                    <th
                      key={col.key}
                      scope="col"
                      className={cn(
                        'border-b border-[var(--line)] px-3 py-2 font-semibold',
                        col.align === 'right' && 'text-right'
                      )}
                    >
                      {col.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tableRows.map((row, idx) => (
                  <tr
                    key={idx}
                    className="border-b border-[var(--line)]/60 last:border-b-0 odd:bg-[var(--card)] even:bg-[var(--paper)]/40"
                  >
                    {tableColumns.map((col) => (
                      <td
                        key={col.key}
                        className={cn(
                          'px-3 py-2 text-[var(--ink)]',
                          col.align === 'right' && 'text-right font-mono tabular-nums'
                        )}
                      >
                        {row[col.key]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          children
        )}
      </div>

      {(resolvedSourceText || footerSlot) && (
        <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line)]/70 pt-2.5 text-[11px] text-[var(--ink-3)]">
          <span>
            {resolvedSourceText ? `Sources: ${resolvedSourceText}` : null}
          </span>
          {footerSlot}
        </figcaption>
      )}
    </figure>
  );
}
