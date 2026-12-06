'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { FUNNELS_BY_ID, METRICS_BY_ID } from '@/data';
import { formatIndianNumber } from '@/lib/format';
import { useI18n } from '@/i18n/I18nProvider';
import { useAtlasStore } from '@/store/atlasStore';
import { ChartFrame } from '@/components/ledger';

export function FunnelTeaserMatrix() {
  const { locale } = useI18n();
  const openEvidence = useAtlasStore((s) => s.openEvidence);
  const edFunnel = FUNNELS_BY_ID['ed_pmla'];

  if (!edFunnel) return null;

  const ecirsStage = edFunnel.stages.find((s) => s.stage === 'ecirs');
  const pcStage = edFunnel.stages.find((s) => s.stage === 'prosecution_complaints');
  const trialStage = edFunnel.stages.find((s) => s.stage === 'trials_commenced');
  const concludedStage = edFunnel.stages.find((s) => s.stage === 'trials_concluded');
  const convStage = edFunnel.stages.find((s) => s.stage === 'convictions');

  const totalEcirs = ecirsStage?.count ?? 1;
  const totalDots = 1000;
  const cols = 40;
  const rows = 25;

  const pcDots = Math.round(((pcStage?.count ?? 0) / totalEcirs) * totalDots);
  const trialDots = Math.round(((trialStage?.count ?? 0) / totalEcirs) * totalDots);
  const concludedDots = Math.round(((concludedStage?.count ?? 0) / totalEcirs) * totalDots);
  const convDots = Math.max(1, Math.round(((convStage?.count ?? 0) / totalEcirs) * totalDots));

  const title =
    locale === 'hi'
      ? `ईडी पीएमएलए फ़नल: हर 1,000 दर्ज मामलों में से लगभग ${concludedDots} की सुनवाई पूरी होती है`
      : `Of every 1,000 ED money-laundering cases registered, about ${concludedDots} reach a completed trial`;

  const subtitle =
    locale === 'hi'
      ? `${formatIndianNumber(totalEcirs)} दर्ज ECIRs → ${formatIndianNumber(pcStage?.count ?? 0)} अभियोजन शिकायतें → ${formatIndianNumber(trialStage?.count ?? 0)} सुनवाई प्रारंभ → ${formatIndianNumber(concludedStage?.count ?? 0)} पूर्ण (${formatIndianNumber(convStage?.count ?? 0)} दोषसिद्धि)।`
      : `${formatIndianNumber(totalEcirs)} ECIRs registered → ${formatIndianNumber(pcStage?.count ?? 0)} prosecution complaints → ${formatIndianNumber(trialStage?.count ?? 0)} trials framed → ${formatIndianNumber(concludedStage?.count ?? 0)} concluded (${formatIndianNumber(convStage?.count ?? 0)} convictions).`;

  return (
    <ChartFrame
      title={title}
      subtitle={subtitle}
      confidence={edFunnel.confidence}
      sourceIds={edFunnel.sourceIds}
      ariaLabel={`1,000-dot matrix representing ED PMLA attrition: ${totalEcirs} ECIRs, ${pcStage?.count} prosecution complaints (${pcDots} dots), ${trialStage?.count} trials framed (${trialDots} dots), ${concludedStage?.count} trials concluded (${concludedDots} dots), ${convStage?.count} convictions (${convDots} dots).`}
      tableColumns={[
        { key: 'stage', label: locale === 'hi' ? 'चरण' : 'Funnel Stage' },
        { key: 'count', label: locale === 'hi' ? 'मामले' : 'Count', align: 'right' },
        { key: 'pct', label: locale === 'hi' ? 'शीर्ष का %' : '% of ECIRs', align: 'right' },
        { key: 'per1000', label: locale === 'hi' ? 'प्रति 1,000' : 'Per 1,000', align: 'right' },
      ]}
      tableRows={edFunnel.stages.map((st) => ({
        stage: st.label,
        count: formatIndianNumber(st.count),
        pct: `${st.pctOfTop}%`,
        per1000: Math.round((st.count / totalEcirs) * 1000),
      }))}
      footerSlot={
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => openEvidence(METRICS_BY_ID['ed_convictions']?.id ?? 'ed_convictions', 'evidence')}
            className="font-mono text-[11px] font-semibold text-[var(--navy-700)] hover:underline"
          >
            {locale === 'hi' ? 'ईडी सावधानी देखें' : 'Inspect ED denominator caveat'}
          </button>
          <Link
            href="/accountability"
            className="inline-flex items-center gap-1 font-semibold text-[var(--navy-700)] hover:underline"
          >
            <span>{locale === 'hi' ? 'पूर्ण जवाबदेही फ़नल देखें' : 'Open full Accountability Funnels'}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      }
    >
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-4 text-[11px] text-[var(--ink-2)]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--line)]" />
            <span>ECIRs only ({totalDots - pcDots}/1,000)</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--navy-700)]/45" />
            <span>Prosecution complaint ({pcDots - trialDots}/1,000)</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--plateau)]" />
            <span>Trials commenced ({trialDots - concludedDots}/1,000)</span>
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--worsening)]">
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--worsening)]" />
            <span>Trials concluded ({concludedDots}/1,000 · {convDots} convicted)</span>
          </span>
        </div>

        <svg
          viewBox={`0 0 ${cols * 14 + 4} ${rows * 14 + 4}`}
          className="w-full max-w-3xl h-auto"
          role="img"
          aria-label={`1000-dot grid showing ${concludedDots} concluded trials out of 1000 ED ECIRs`}
        >
          {Array.from({ length: totalDots }, (_, idx) => {
            const col = idx % cols;
            const row = Math.floor(idx / cols);
            const cx = col * 14 + 8;
            const cy = row * 14 + 8;

            let fill = 'var(--line)';
            let r = 3.5;

            if (idx < convDots) {
              fill = 'var(--worsening)';
              r = 4.6;
            } else if (idx < concludedDots) {
              fill = 'var(--ink)';
              r = 4.4;
            } else if (idx < trialDots) {
              fill = 'var(--plateau)';
              r = 3.8;
            } else if (idx < pcDots) {
              fill = 'var(--navy-700)';
              r = 3.6;
            }

            return (
              <circle
                key={idx}
                cx={cx}
                cy={cy}
                r={r}
                fill={fill}
                fillOpacity={idx >= pcDots ? 0.55 : idx < trialDots ? 0.95 : 0.45}
              />
            );
          })}
        </svg>
      </div>
    </ChartFrame>
  );
}
