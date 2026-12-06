'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Compass, ShieldAlert } from 'lucide-react';
import { DOMAINS, METRICS_BY_ID } from '@/data';
import { formatMetricValue } from '@/lib/format';
import { useI18n } from '@/i18n/I18nProvider';
import { useAtlasStore } from '@/store/atlasStore';
import { FactChip } from '@/components/ledger';
import { CpiBulletGauge } from './CpiBulletGauge';
import { ReadThisFirstCaveats } from './ReadThisFirstCaveats';
import { DivergenceStrip } from './DivergenceStrip';
import { FunnelTeaserMatrix } from './FunnelTeaserMatrix';
import { CostVsLeakageStrip } from './CostVsLeakageStrip';

export function PulseHomeClient() {
  const { locale } = useI18n();
  const viewMode = useAtlasStore((s) => s.viewMode);

  const upi = METRICS_BY_ID['upi_annual'];
  const gem = METRICS_BY_ID['gem_gmv'];
  const cpi = METRICS_BY_ID['cpi_2025'];

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <header className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-5 sm:p-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--navy-700)]/25 bg-[var(--navy-100)] px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--navy-900)]">
            {locale === 'hi' ? 'राष्ट्रीय स्थिति · सिविक लेजर' : 'National Pulse · Evidence-Grounded Ledger'}
          </span>
          <span className="font-mono text-[11px] text-[var(--ink-3)]">
            {viewMode === 'analyst'
              ? locale === 'hi'
                ? 'विश्लेषक मोड सक्रिय'
                : 'Analyst View · Full Methodology'
              : locale === 'hi'
                ? 'संक्षिप्त मोड सक्रिय'
                : 'Brief View · Executive Summary'}
          </span>
        </div>

        <h1 className="max-w-4xl text-2xl sm:text-4xl font-extrabold tracking-tight text-[var(--ink)] leading-[1.15]">
          {locale === 'hi'
            ? 'भारत ने विश्व-स्तरीय डिजिटल रेल बनाई। असली सीमा संस्थागत है।'
            : 'India built world-class digital rails. The ceiling is institutional.'}
        </h1>

        <p className="max-w-3xl text-sm sm:text-base text-[var(--ink-2)] leading-relaxed">
          {locale === 'hi' ? (
            <>
              यूपीआई (<FactChip metricId="upi_annual" variant="inline" compactLakhCr />) और जीईएम (<FactChip metricId="gem_gmv" variant="inline" compactLakhCr />) जैसे डिजिटल ढाँचों ने खुदरा नकद रिसाव कम किया है, लेकिन कमज़ोर अभियोजन, न्यायिक विलंब और राजनीतिक-प्रशासनिक जकड़न के कारण भारत का सीपीआई स्कोर{' '}
              {cpi ? <FactChip metricId="cpi_2025" variant="inline" /> : null} पर अटका हुआ है।
            </>
          ) : (
            <>
              Digital rails like UPI (<FactChip metricId="upi_annual" variant="inline" compactLakhCr />) and GeM (
              <FactChip metricId="gem_gmv" variant="inline" compactLakhCr />) compressed routine retail rent—yet enforcement bottlenecks, court vacancies, and adaptive shell networks hold India&apos;s CPI at{' '}
              {cpi ? <FactChip metricId="cpi_2025" variant="inline" /> : null}.
            </>
          )}
        </p>

        {/* Left: CPI Bullet Gauge | Right: 3 Core FactChips */}
        <h2 className="sr-only">
          {locale === 'hi'
            ? 'राष्ट्रीय सीपीआई मानक और मुख्य सूचक'
            : 'National CPI Benchmark and Core Indicators'}
        </h2>
        <div className="grid gap-5 pt-2 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <CpiBulletGauge />
          </div>
          <div className="lg:col-span-5 flex flex-col justify-between gap-3">
            <FactChip metricId="dbt_moved" compactLakhCr />
            <FactChip metricId="ed_convictions" />
            <FactChip metricId="lokpal_prosecutions" />
          </div>
        </div>
      </header>

      {/* Read This First: 3 Collapsible Caveats */}
      <ReadThisFirstCaveats />

      {/* 9-Indicator Divergence Strip */}
      <DivergenceStrip />

      {/* 1,000-Dot ED PMLA Funnel Teaser */}
      <FunnelTeaserMatrix />

      {/* Cost vs Leakage Strip */}
      <CostVsLeakageStrip />

      {/* Analyst Mode Extra Structural Deficit Strip */}
      {viewMode === 'analyst' && (
        <section
          aria-labelledby="analyst-snapshot-heading"
          className="rounded-xl border border-[var(--line)] bg-[var(--paper-2)]/70 p-5 space-y-3"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2
              id="analyst-snapshot-heading"
              className="text-sm font-bold uppercase tracking-wider text-[var(--ink)]"
            >
              {locale === 'hi'
                ? 'विश्लेषक स्नैपशॉट · न्यायिक, बुनियादी ढाँचा और पारदर्शिता दबाव बिंदु'
                : 'Analyst Snapshot · Judicial, Infrastructure & Transparency Bottlenecks'}
            </h2>
            <span className="font-mono text-[11px] text-[var(--ink-3)]">
              {upi ? `UPI ${formatMetricValue(upi.value, upi.unit, { compactLakhCr: true })}` : ''}{' '}
              {gem ? `· GeM ${formatMetricValue(gem.value, gem.unit, { compactLakhCr: true })}` : ''}
            </span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <FactChip metricId="court_backlog" />
            <FactChip metricId="vacancies_forensic" />
            <FactChip metricId="infra_overruns" />
            <FactChip metricId="rti_backlog" />
          </div>
        </section>
      )}

      {/* Two Large CTA Cards: Act I & Act II */}
      <section aria-label="Next Acts" className="grid gap-4 md:grid-cols-2">
        <Link
          href="/diagnosis"
          className="group flex flex-col justify-between gap-4 rounded-xl border border-[var(--line)] border-l-4 border-l-[var(--worsening)] bg-[var(--card)] p-6 shadow-xs transition hover:border-[var(--navy-700)] hover:shadow-md"
        >
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-[var(--worsening)]">
              <Compass className="h-4 w-4" aria-hidden="true" />
              <span>{locale === 'hi' ? 'भाग I · निदान (ACT I)' : 'ACT I · DIAGNOSE'}</span>
            </div>
            <h2 className="text-xl font-extrabold tracking-tight text-[var(--ink)]">
              {locale === 'hi'
                ? 'संरचनात्मक विभाजन और 7 जोखिम क्षेत्रों को समझें'
                : 'Examine the Anatomy, 7 Risk Arenas & Fraud Velocity'}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--ink-2)] leading-relaxed">
              {locale === 'hi'
                ? 'तीन-स्तरीय रिसाव मॉडल, 4 डिजिटल बाईपास केंद्र, सीवीसी शिकायतें और राज्य एसीबी मानचित्र का अन्वेषण करें।'
                : 'Inspect the 3-tier rent hierarchy, 4 digital bypass hotspots, CVC department hubs, and Survey-of-India-compliant State ACB atlas.'}
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--navy-700)] group-hover:translate-x-1 transition">
            <span>{locale === 'hi' ? 'भाग I पर जाएँ' : 'Enter Act I: Diagnosis'}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </Link>

        <Link
          href="/blueprint"
          className="group flex flex-col justify-between gap-4 rounded-xl border border-[var(--line)] border-l-4 border-l-[var(--easing)] bg-[var(--card)] p-6 shadow-xs transition hover:border-[var(--navy-700)] hover:shadow-md"
        >
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-[var(--easing)]">
              <ShieldAlert className="h-4 w-4" aria-hidden="true" />
              <span>{locale === 'hi' ? 'भाग II · सुधार खाका (ACT II)' : 'ACT II · PRESCRIBE'}</span>
            </div>
            <h2 className="text-xl font-extrabold tracking-tight text-[var(--ink)]">
              {locale === 'hi'
                ? `${DOMAINS.length}-आयामी संस्थागत सुधार और 2031 लक्ष्य`
                : `Explore the ${DOMAINS.length}-Domain Reform Blueprint & 2031 Targets`}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--ink-2)] leading-relaxed">
              {locale === 'hi'
                ? 'कार्यकारी आदेश, वैधानिक सुधार, और केंद्र-राज्य समझौते—H1 से H3 समयरेखा और लागत-लाभ आकलन सहित।'
                : 'Review 18 costed reforms across H1–H3 horizons, tagged by Executive Order, Statute, and Federal Bargain actionability.'}
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--navy-700)] group-hover:translate-x-1 transition">
            <span>{locale === 'hi' ? 'भाग II पर जाएँ' : 'Enter Act II: Blueprint'}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </Link>
      </section>
    </div>
  );
}
