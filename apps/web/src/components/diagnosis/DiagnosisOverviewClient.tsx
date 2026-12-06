'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  Building2,
  Compass,
  Filter,
  Layers,
  Map,
} from 'lucide-react';
import { METRICS_BY_ID } from '@/data';
import { formatMetricValue } from '@/lib/format';
import { useI18n } from '@/i18n/I18nProvider';
import { useAtlasStore } from '@/store/atlasStore';
import { CaveatBanner, FactChip, GlossaryTerm } from '@/components/ledger';

const ACT1_ROUTES = [
  {
    href: '/diagnosis/anatomy',
    icon: Layers,
    badge: '01 · ANATOMY',
    titleEn: 'Anatomy of Leakage: 3-Tier Rent & 4 Digital Bypasses',
    titleHi: 'रिसाव की संरचना: 3-स्तरीय किराया और 4 डिजिटल बाईपास',
    descEn:
      'Trace how Macro political capture, Meso gatekeeping, and Micro extraction adapt around UPI, DBT, and GeM.',
    descHi:
      'देखें कि कैसे मैक्रो राजनीतिक जकड़न, मेसो गेटकीपिंग और माइक्रो रिश्वत डिजिटल रेल के बावजूद मार्ग निकालते हैं।',
  },
  {
    href: '/diagnosis/arenas',
    icon: Building2,
    badge: '02 · ARENAS',
    titleEn: '7 High-Risk Corruption Arenas & CVC/ACB Skew',
    titleHi: '7 उच्च-जोखिम क्षेत्र और सीवीसी/एसीबी असंतुलन',
    descEn:
      'Explore GST Fake ITC, Exam Leaks, Infra & Procurement, Bank/Cyber Syndicates, Health/Welfare, Land, and Political Finance.',
    descHi:
      'जीएसटी आईटीसी, परीक्षा लीक, बुनियादी ढाँचा, साइबर म्यूल, स्वास्थ्य/कल्याण, भूमि और चुनावी वित्त का विश्लेषण करें।',
  },
  {
    href: '/diagnosis/velocity',
    icon: BarChart3,
    badge: '03 · VELOCITY',
    titleEn: 'Fraud & Enforcement Velocity (FY24–FY26)',
    titleHi: 'धोखाधड़ी और प्रवर्तन गति (FY24–FY26)',
    descEn:
      'Compare accelerating shell-firm ITC and ex-legacy bank frauds against contested legacy reclassifications and tokenisation wins.',
    descHi:
      'बढ़ती फर्जी जीएसटी आईटीसी और बैंक धोखाधड़ी बनाम टोकनाइजेशन और डिजिटल टोल से मिली बचत की तुलना करें।',
  },
  {
    href: '/states',
    icon: Map,
    badge: '04 · STATES',
    titleEn: 'State ACB Atlas & Enforcement Posture Map',
    titleHi: 'राज्य एसीबी एटलस और प्रवर्तन मानचित्र',
    descEn:
      'Survey-of-India-compliant map and scatter plot contrasting trap-heavy dockets (MH 7.1%) with Odisha’s DA strategy (65.0%).',
    descHi:
      'महाराष्ट्र (7.1%) के ट्रैप-आधारित मामलों की तुलना ओडिशा (65.0%) और उत्तराखंड (85.7%) से करें।',
  },
  {
    href: '/accountability',
    icon: Filter,
    badge: '05 · FUNNELS',
    titleEn: 'Accountability Funnels: ED, Lokpal & CBI Attrition',
    titleHi: 'जवाबदेही फ़नल: ईडी, लोकपाल और सीबीआई विलंब',
    descEn:
      'Inspect multi-year trial attrition from 8,851 ED ECIRs to 56 convictions and 17,523 Lokpal complaints to 7 sanctions.',
    descHi:
      '8,851 ईडी ईसीआईआर से 56 दोषसिद्धि और 17,523 लोकपाल शिकायतों से 7 अभियोजन स्वीकृतियों का विवरण देखें।',
  },
] as const;

export function DiagnosisOverviewClient() {
  const { locale } = useI18n();
  const viewMode = useAtlasStore((s) => s.viewMode);
  const openEvidence = useAtlasStore((s) => s.openEvidence);

  const upi = METRICS_BY_ID['upi_annual'];
  const cpi = METRICS_BY_ID['cpi_2025'];
  const gst = METRICS_BY_ID['gst_itc_fy26'];
  const fastag = METRICS_BY_ID['fastag_share'];
  const land = METRICS_BY_ID['bribery_land'];
  const ror = METRICS_BY_ID['ror_computerised'];
  const courts = METRICS_BY_ID['court_backlog'];

  return (
    <div className="space-y-7">
      <header className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-6 space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full bg-[var(--worsening-tint)] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--worsening)]">
          <Compass className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{locale === 'hi' ? 'भाग I · निदान अवलोकन' : 'ACT I · DIAGNOSIS OVERVIEW'}</span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink)]">
          {locale === 'hi'
            ? 'संरचनात्मक विभाजन: विश्व-स्तरीय डिजिटल रेल बनाम संस्थागत सीमा'
            : 'The Structural Bifurcation: Digital Rails vs. Institutional Ceiling'}
        </h1>

        <p className="max-w-3xl text-sm text-[var(--ink-2)] leading-relaxed">
          {locale === 'hi' ? (
            <>
              भारत का भ्रष्टाचार परिदृश्य दो हिस्सों में बँटा है: यूपीआई, डीबीटी और फास्टैग जैसे लेनदेन मानकों ने खुदरा नकद रिश्वत को दबाया है, जबकि{' '}
              <GlossaryTerm termId="itc" />, साइबर म्यूल नेटवर्क और <GlossaryTerm termId="auto_mutation" /> में देरी के चलते संस्थागत रिसाव ऊँचे स्तर पर बना है।
            </>
          ) : (
            <>
              India&apos;s corruption landscape has split in two. Digital payment and tolling rails compressed cash-handling rent, yet organised{' '}
              <GlossaryTerm termId="itc" /> shells, cyber-mule networks, judicial vacancies, and incomplete{' '}
              <GlossaryTerm termId="auto_mutation" /> sustain a stubborn institutional ceiling.
            </>
          )}
        </p>

        <div className="grid gap-3 pt-1 sm:grid-cols-2 lg:grid-cols-4">
          <FactChip metricId="upi_annual" compactLakhCr />
          <FactChip metricId="fastag_share" />
          <FactChip metricId="gst_itc_fy26" />
          <FactChip metricId="cpi_2025" />
        </div>
      </header>

      <CaveatBanner caveatId="cav_perception_lag" />

      {/* Bifurcation Summary Cards */}
      <section aria-label="Structural Bifurcation Contrast" className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-[var(--line)] border-t-4 border-t-[var(--easing)] bg-[var(--card)] p-5 space-y-3">
          <h2 className="text-base font-bold text-[var(--ink)]">
            {locale === 'hi' ? 'जहाँ डिजिटल रेल ने रिसाव बंद किया' : 'Where Digital Rails Compressed Rent'}
          </h2>
          <p className="text-xs text-[var(--ink-2)] leading-relaxed">
            {locale === 'hi'
              ? 'बायोमेट्रिक पहचान, रियल-टाइम पेमेंट और इलेक्ट्रॉनिक टोल ने बिचौलियों के नकद हस्तक्षेप को कम किया।'
              : 'Standardised digital rails eliminated discretionary cash touchpoints at scale.'}
          </p>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <FactChip metricId="dbt_moved" compactLakhCr />
            <FactChip metricId="gem_annual_savings" />
            <FactChip metricId="card_internet_fraud_fy25" />
            <FactChip metricId="ror_computerised" />
          </div>
        </div>

        <div className="rounded-xl border border-[var(--line)] border-t-4 border-t-[var(--worsening)] bg-[var(--card)] p-5 space-y-3">
          <h2 className="text-base font-bold text-[var(--ink)]">
            {locale === 'hi' ? 'जहाँ संस्थागत सीमा बरकरार है' : 'Where the Institutional Ceiling Persists'}
          </h2>
          <p className="text-xs text-[var(--ink-2)] leading-relaxed">
            {locale === 'hi'
              ? 'पोर्टल से बाहर की मिलीभगत, अभियोजन विलंब और न्यायिक रिक्तियाँ उच्च-मूल्य रिसाव को बनाए रखती हैं।'
              : 'Off-portal collusion, trial attrition, and physical-digital seams sustain high-value leakage.'}
          </p>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <FactChip metricId="cyber_losses_2025" />
            <FactChip metricId="bribery_land" />
            <FactChip metricId="ed_convictions" />
            <FactChip metricId="court_backlog" />
          </div>
        </div>
      </section>

      {/* Analyst View: Comparative Bifurcation Table */}
      {viewMode === 'analyst' && (
        <section className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-5 space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--ink)]">
            {locale === 'hi'
              ? 'विश्लेषक तालिका · डिजिटल रेल बनाम संस्थागत अवरोध'
              : 'Analyst Matrix · Digital Rails vs. Persistent Institutional Chokepoints'}
          </h2>
          <div className="overflow-x-auto rounded-lg border border-[var(--line)]">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="bg-[var(--paper-2)] text-[var(--ink-2)]">
                <tr>
                  <th className="border-b border-[var(--line)] px-3 py-2 font-semibold">Domain Seam</th>
                  <th className="border-b border-[var(--line)] px-3 py-2 font-semibold">Digital Rail Signal</th>
                  <th className="border-b border-[var(--line)] px-3 py-2 font-semibold">Institutional Ceiling</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-[var(--line)]/60">
                  <td className="px-3 py-2.5 font-medium text-[var(--ink)]">Payments &amp; Tax</td>
                  <td className="px-3 py-2.5 font-mono text-[var(--easing)]">
                    {upi ? (
                      <button type="button" onClick={() => openEvidence(upi.id)} className="underline">
                        UPI {formatMetricValue(upi.value, upi.unit, { compactLakhCr: true })}
                      </button>
                    ) : null}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-[var(--worsening)]">
                    {gst ? (
                      <button type="button" onClick={() => openEvidence(gst.id)} className="underline">
                        Fake GST ITC {formatMetricValue(gst.value, gst.unit)}
                      </button>
                    ) : null}
                  </td>
                </tr>
                <tr className="border-b border-[var(--line)]/60">
                  <td className="px-3 py-2.5 font-medium text-[var(--ink)]">Land &amp; Property</td>
                  <td className="px-3 py-2.5 font-mono text-[var(--easing)]">
                    {ror ? (
                      <button type="button" onClick={() => openEvidence(ror.id)} className="underline">
                        RoR Computerised {formatMetricValue(ror.value, ror.unit)}
                      </button>
                    ) : null}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-[var(--worsening)]">
                    {land ? (
                      <button type="button" onClick={() => openEvidence(land.id)} className="underline">
                        Land Bribery {formatMetricValue(land.value, land.unit)}
                      </button>
                    ) : null}
                  </td>
                </tr>
                <tr>
                  <td className="px-3 py-2.5 font-medium text-[var(--ink)]">Enforcement &amp; Courts</td>
                  <td className="px-3 py-2.5 font-mono text-[var(--easing)]">
                    {fastag ? (
                      <button type="button" onClick={() => openEvidence(fastag.id)} className="underline">
                        FASTag {formatMetricValue(fastag.value, fastag.unit)} share
                      </button>
                    ) : null}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-[var(--worsening)]">
                    {courts && cpi ? (
                      <button type="button" onClick={() => openEvidence(courts.id)} className="underline">
                        {formatMetricValue(courts.value, courts.unit)} backlog · CPI {formatMetricValue(cpi.value, cpi.unit)}
                      </button>
                    ) : null}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Navigation Directory to Act I Modules */}
      <section aria-labelledby="act1-directory-heading" className="space-y-3">
        <h2
          id="act1-directory-heading"
          className="text-lg font-bold tracking-tight text-[var(--ink)]"
        >
          {locale === 'hi' ? 'भाग I के 5 मॉड्यूल देखें' : 'Navigate Act I Diagnostic Modules'}
        </h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {ACT1_ROUTES.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group flex flex-col justify-between gap-3 rounded-xl border border-[var(--line)] bg-[var(--card)] p-5 shadow-xs transition hover:border-[var(--navy-700)] hover:shadow-sm"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-semibold text-[var(--navy-700)]">
                      {item.badge}
                    </span>
                    <Icon className="h-4 w-4 text-[var(--ink-3)] group-hover:text-[var(--navy-700)]" aria-hidden="true" />
                  </div>
                  <h3 className="text-sm font-bold text-[var(--ink)] leading-snug">
                    {locale === 'hi' ? item.titleHi : item.titleEn}
                  </h3>
                  <p className="text-xs text-[var(--ink-2)] leading-relaxed">
                    {locale === 'hi' ? item.descHi : item.descEn}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--navy-700)]">
                  <span>{locale === 'hi' ? 'खोलें' : 'Explore'}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
