'use client';

import React from 'react';
import { TrendingUp, Minus, TrendingDown } from 'lucide-react';
import { useI18n } from '@/i18n/I18nProvider';
import { FactChip } from '@/components/ledger';

const DIVERGENCE_GROUPS = [
  {
    key: 'worsening',
    titleEn: 'Worsening · Organised & High-Velocity Leakage',
    titleHi: 'बढ़ता जोखिम · संगठित और उच्च-गति रिसाव',
    subtitleEn: 'Industrialised tax, cyber-mule, and political-finance channels accelerating.',
    subtitleHi: 'शेल-फर्म टैक्स, साइबर-म्यूल और चुनावी फंडिंग मार्गों में तेज़ी।',
    borderClass: 'border-t-4 border-t-[var(--worsening)]',
    badgeClass: 'bg-[var(--worsening-tint)] text-[var(--worsening)]',
    icon: TrendingUp,
    metricIds: ['gst_itc_fy26', 'cyber_losses_2025', 'electoral_trusts_fy25'],
  },
  {
    key: 'plateau',
    titleEn: 'Plateau · Entrenched Institutional Bottlenecks',
    titleHi: 'स्थिर अवरोध · संस्थागत और जमीनी जकड़न',
    subtitleEn: 'Last-mile bribes, trap-heavy ACBs, and fresh bank frauds remain stubborn.',
    subtitleHi: 'भूमि रिश्वत, ट्रैप-आधारित एसीबी और नए बैंक फ्रॉड स्थिर बने हुए हैं।',
    borderClass: 'border-t-4 border-t-[var(--plateau)]',
    badgeClass: 'bg-[var(--plateau-tint)] text-[var(--plateau)]',
    icon: Minus,
    metricIds: ['bribery_land', 'state_acb_cases', 'bank_fraud_ex_legacy_fy26'],
  },
  {
    key: 'easing',
    titleEn: 'Easing · Digital Rails & Tokenisation Gains',
    titleHi: 'सुधार · डिजिटल रेल और टोकनाइजेशन से लाभ',
    subtitleEn: 'Electronic tolling, card tokenisation, and DBT (contested counterfactual) compress cash rent.',
    subtitleHi: 'इलेक्ट्रॉनिक टोल, कार्ड टोकनाइजेशन और डीबीटी से नकद रिसाव में कमी।',
    borderClass: 'border-t-4 border-t-[var(--easing)]',
    badgeClass: 'bg-[var(--easing-tint)] text-[var(--easing)]',
    icon: TrendingDown,
    metricIds: ['fastag_collections', 'card_internet_fraud_fy25', 'dbt_savings'],
  },
] as const;

export function DivergenceStrip() {
  const { locale } = useI18n();

  return (
    <section aria-labelledby="divergence-strip-heading" className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2
            id="divergence-strip-heading"
            className="text-lg font-bold tracking-tight text-[var(--ink)]"
          >
            {locale === 'hi'
              ? '9-सूचक विचलन पट्टी: कहाँ सुधार, कहाँ ठहराव, कहाँ संकट'
              : 'The Structural Bifurcation: 9 Indicators Across 3 Trajectories'}
          </h2>
          <p className="text-xs text-[var(--ink-2)]">
            {locale === 'hi'
              ? 'किसी भी आंकड़े पर क्लिक कर प्राथमिक स्रोत, परिभाषा और कार्यप्रणाली सावधानी देखें।'
              : 'Click any FactChip to inspect primary sources, definitions, and methodological caveats.'}
          </p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {DIVERGENCE_GROUPS.map((group) => {
          const Icon = group.icon;
          return (
            <div
              key={group.key}
              className={`rounded-xl border border-[var(--line)] bg-[var(--card)] p-4 space-y-3 ${group.borderClass}`}
            >
              <div className="space-y-1">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${group.badgeClass}`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{group.key}</span>
                </span>
                <h3 className="text-sm font-bold text-[var(--ink)]">
                  {locale === 'hi' ? group.titleHi : group.titleEn}
                </h3>
                <p className="text-xs text-[var(--ink-2)] leading-relaxed">
                  {locale === 'hi' ? group.subtitleHi : group.subtitleEn}
                </p>
              </div>

              <div className="space-y-2.5">
                {group.metricIds.map((mId) => (
                  <FactChip key={mId} metricId={mId} compactLakhCr={mId === 'dbt_savings'} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
