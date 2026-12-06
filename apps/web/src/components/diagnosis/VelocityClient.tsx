'use client';

import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, TrendingDown, TrendingUp } from 'lucide-react';
import {
  BANK_FRAUD_COMPARISON,
  GST_ITC_TREND,
  METRICS_BY_ID,
} from '@/data';
import {
  formatIndianNumber,
  formatInternationalEquivalent,
  formatMetricValue,
} from '@/lib/format';
import { useI18n } from '@/i18n/I18nProvider';
import { useAtlasStore } from '@/store/atlasStore';
import {
  CaveatBanner,
  ChartFrame,
  ContestedHatchDefs,
  FactChip,
} from '@/components/ledger';

export function VelocityClient() {
  const { locale } = useI18n();
  const viewMode = useAtlasStore((s) => s.viewMode);
  const openEvidence = useAtlasStore((s) => s.openEvidence);

  const gstFy24 = METRICS_BY_ID['gst_itc_fy24'];
  const gstFy26 = METRICS_BY_ID['gst_itc_fy26'];
  const gstCasesFy24 = METRICS_BY_ID['gst_itc_cases_fy24'];
  const gstCasesFy26 = METRICS_BY_ID['gst_itc_cases_fy26'];
  const bankFy26 = METRICS_BY_ID['bank_fraud_fy26'];
  const bankLegacy = METRICS_BY_ID['bank_fraud_legacy_fy26'];
  const bankExLegacy = METRICS_BY_ID['bank_fraud_ex_legacy_fy26'];
  const cardFy21 = METRICS_BY_ID['card_internet_fraud_fy21'];
  const cardFy25 = METRICS_BY_ID['card_internet_fraud_fy25'];

  return (
    <div className="space-y-7">
      <ContestedHatchDefs />

      <header className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-6 space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full bg-[var(--navy-100)] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--navy-900)]">
          <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{locale === 'hi' ? 'भाग I · धोखाधड़ी और प्रवर्तन गति' : 'ACT I · FRAUD & ENFORCEMENT VELOCITY'}</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink)]">
          {locale === 'hi'
            ? 'तेज़ शेल-फर्म रिसाव बनाम डिजिटल रेल से मिली बचत'
            : 'Accelerating Shell-Firm & Legacy Reclassifications vs. Easing Digital Rails'}
        </h1>
        <p className="max-w-3xl text-sm text-[var(--ink-2)] leading-relaxed">
          {locale === 'hi'
            ? 'FY24 से FY26 के बीच फर्जी जीएसटी आईटीसी मामले तीन गुना और राशि दोगुनी हुई; वहीं बैंक धोखाधड़ी में पुराने मामलों का पुनर्वर्गीकरण अलग करके देखना आवश्यक है।'
            : 'Track the multi-year trajectory of detected GST fake ITC alongside bank-fraud composition (isolating contested/legacy reclassifications with diagonal hatching) and tokenisation gains.'}
        </p>

        <div className="grid gap-3 pt-1 sm:grid-cols-2 lg:grid-cols-4">
          <FactChip metricId="gst_itc_fy26" />
          <FactChip metricId="gst_itc_cases_fy26" />
          <FactChip metricId="bank_fraud_fy26" />
          <FactChip metricId="card_internet_fraud_fy25" />
        </div>
      </header>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* 1. GST Fake ITC Acceleration Chart */}
        <ChartFrame
          title={
            locale === 'hi'
              ? 'फर्जी जीएसटी आईटीसी तेजी (FY24–FY26): मूल्य दोगुना (+106%), मामले तिगुने (+228%)'
              : 'Fake GST ITC Detection Surge (FY24–FY26): Value +106%, Cases +228%'
          }
          subtitle={
            locale === 'hi'
              ? `FY24 (${gstFy24 ? formatMetricValue(gstFy24.value, gstFy24.unit) : ''}) से FY26 (${gstFy26 ? formatMetricValue(gstFy26.value, gstFy26.unit) : ''}) तक।`
              : `From ${gstFy24 ? formatMetricValue(gstFy24.value, gstFy24.unit) : ''} (${gstCasesFy24 ? formatIndianNumber(gstCasesFy24.value) : ''} cases) in FY24 to ${gstFy26 ? formatMetricValue(gstFy26.value, gstFy26.unit) : ''} (${gstCasesFy26 ? formatIndianNumber(gstCasesFy26.value) : ''} cases) in FY26.`
          }
          confidence="official"
          sourceIds={['dggi_gst_fy26']}
          ariaLabel="Combo chart showing GST Fake ITC detected value rising from ₹36,373 cr (9,190 cases) in FY24 to ₹58,773 cr (15,283 cases) in FY25 and ₹74,782 cr (30,162 cases) in FY26."
          tableColumns={[
            { key: 'fy', label: 'Fiscal Year' },
            { key: 'valueCr', label: 'Detected ITC (₹ cr)', align: 'right' },
            { key: 'intl', label: 'International Scale', align: 'right' },
            { key: 'cases', label: 'Cases Detected', align: 'right' },
          ]}
          tableRows={GST_ITC_TREND.map((row) => ({
            fy: row.fy,
            valueCr: formatMetricValue(row.valueCr, 'INR_CR'),
            intl: formatInternationalEquivalent(row.valueCr),
            cases: formatIndianNumber(row.cases),
          }))}
          footerSlot={
            <button
              type="button"
              onClick={() => openEvidence('gst_itc_fy26', 'evidence')}
              className="font-mono text-[11px] font-semibold text-[var(--navy-700)] hover:underline"
            >
              Inspect FY26 DGGI citation
            </button>
          }
        >
          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height={290} minWidth={240}>
              <ComposedChart data={GST_ITC_TREND} margin={{ top: 12, right: 16, left: 4, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" vertical={false} />
                <XAxis dataKey="fy" tick={{ fontSize: 12, fill: 'var(--ink)' }} />
                <YAxis
                  yAxisId="left"
                  tick={{ fontSize: 11, fill: 'var(--ink-3)' }}
                  tickFormatter={(v) => `₹${Math.round(Number(v) / 1000)}k`}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={{ fontSize: 11, fill: 'var(--navy-700)' }}
                  tickFormatter={(v) => `${Math.round(Number(v) / 1000)}k`}
                />
                <Tooltip
                  formatter={(value: number, name: string) =>
                    name.includes('ITC')
                      ? [formatMetricValue(value, 'INR_CR'), name]
                      : [formatIndianNumber(value), name]
                  }
                  contentStyle={{
                    backgroundColor: 'var(--card)',
                    borderColor: 'var(--line)',
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar
                  yAxisId="left"
                  dataKey="valueCr"
                  name="Fake ITC Detected (₹ cr)"
                  fill="var(--worsening)"
                  radius={[6, 6, 0, 0]}
                  barSize={44}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="cases"
                  name="Cases Detected"
                  stroke="var(--navy-900)"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: 'var(--navy-900)' }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </ChartFrame>

        {/* 2. Bank Fraud Stacked Bar Chart with Contested Hatch for Legacy Segment */}
        <ChartFrame
          title={
            locale === 'hi'
              ? `बैंक धोखाधड़ी संरचना (FY25 बनाम FY26): ${bankLegacy ? formatMetricValue(bankLegacy.value, bankLegacy.unit) : ''} पुराने मामले`
              : `Bank Fraud Surge Driven by Legacy Reclassifications (${bankFy26 ? formatMetricValue(bankFy26.value, bankFy26.unit) : ''} in FY26)`
          }
          subtitle={
            locale === 'hi'
              ? 'तिरछी धारियाँ पुराने NPA पुनर्वर्गीकरण को दर्शाती हैं; नए मामले अपेक्षाकृत धीमे बढ़े।'
              : 'Diagonal hatch marks legacy NPA reclassifications; ex-legacy current frauds rose from FY25 to FY26.'
          }
          confidence="official"
          sourceIds={['rbi_mulehunter_2025']}
          ariaLabel="Stacked bar chart comparing bank fraud in FY25 (₹14,467 cr ex-legacy plus ₹18,336 cr legacy) and FY26 (₹17,822 cr ex-legacy plus ₹30,199 cr legacy reclassification)."
          tableColumns={[
            { key: 'fy', label: 'Fiscal Year' },
            { key: 'exLegacy', label: 'Ex-Legacy Fresh Frauds', align: 'right' },
            { key: 'legacy', label: 'Legacy Reclassifications (Hatched)', align: 'right' },
            { key: 'total', label: 'Reported Total', align: 'right' },
          ]}
          tableRows={BANK_FRAUD_COMPARISON.map((row) => ({
            fy: row.fy,
            exLegacy: formatMetricValue(row.exLegacyCr, 'INR_CR'),
            legacy: formatMetricValue(row.legacyCr, 'INR_CR'),
            total: formatMetricValue(row.totalCr, 'INR_CR'),
          }))}
          footerSlot={
            <button
              type="button"
              onClick={() => openEvidence('bank_fraud_ex_legacy_fy26', 'evidence')}
              className="font-mono text-[11px] font-semibold text-[var(--navy-700)] hover:underline"
            >
              Inspect ex-legacy vs legacy split
            </button>
          }
        >
          <div className="space-y-3">
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height={260} minWidth={240}>
                <BarChart
                  data={BANK_FRAUD_COMPARISON}
                  margin={{ top: 12, right: 20, left: 4, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" vertical={false} />
                  <XAxis dataKey="fy" tick={{ fontSize: 12, fill: 'var(--ink)' }} />
                  <YAxis
                    tick={{ fontSize: 11, fill: 'var(--ink-3)' }}
                    tickFormatter={(v) => `₹${Math.round(Number(v) / 1000)}k`}
                  />
                  <Tooltip
                    formatter={(value: number, name: string) => [
                      formatMetricValue(value, 'INR_CR'),
                      name,
                    ]}
                    contentStyle={{
                      backgroundColor: 'var(--card)',
                      borderColor: 'var(--line)',
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar
                    dataKey="exLegacyCr"
                    name="Ex-Legacy Fresh Cases (₹ cr)"
                    stackId="bank"
                    fill="var(--worsening)"
                    barSize={64}
                  />
                  <Bar
                    dataKey="legacyCr"
                    name="Legacy Reclassifications (₹ cr)"
                    stackId="bank"
                    fill="url(#contested-hatch)"
                    stroke="var(--contested)"
                    strokeWidth={1.5}
                    radius={[6, 6, 0, 0]}
                    barSize={64}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {bankLegacy && bankExLegacy && (
              <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--ink-2)]">
                <span className="inline-flex items-center gap-1.5 rounded border border-[var(--contested)]/40 bg-contested-hatch px-2 py-1 font-mono text-[11px]">
                  FY26 Legacy: {formatMetricValue(bankLegacy.value, bankLegacy.unit)}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded border border-[var(--worsening)]/40 bg-[var(--worsening-tint)] px-2 py-1 font-mono text-[11px] text-[var(--worsening)]">
                  FY26 Ex-Legacy: {formatMetricValue(bankExLegacy.value, bankExLegacy.unit)}
                </span>
              </div>
            )}
          </div>
        </ChartFrame>
      </div>

      {/* Methodological Caveats */}
      <div className="grid gap-4 md:grid-cols-2">
        <CaveatBanner caveatId="cav_detection_vs_incidence" />
        <CaveatBanner caveatId="cav_bank_fraud_legacy" />
      </div>

      {/* Easing Digital Rails Comparison */}
      <section aria-labelledby="easing-rails-heading" className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h2 id="easing-rails-heading" className="text-lg font-bold text-[var(--ink)]">
              {locale === 'hi'
                ? 'विरोधाभास: जहाँ डिजिटल टोकनाइजेशन और रेल ने धोखाधड़ी घटाई'
                : 'The Counter-Signal: Where Digital Rails & Tokenisation Compressed Fraud'}
            </h2>
            <p className="text-xs text-[var(--ink-2)]">
              {locale === 'hi'
                ? 'कार्ड टोकनाइजेशन से कार्ड/इंटरनेट फ्रॉड में गिरावट और फास्टैग व यूपीआई का विस्तार।'
                : 'Comparing tokenisation-driven card fraud compression and electronic tolling against unresolved cyber-mule and political-finance surges.'}
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-[var(--easing)]/30 bg-[var(--easing-tint)]/45 p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--easing)]">
              <TrendingDown className="h-4 w-4" aria-hidden="true" />
              <span>{locale === 'hi' ? 'गिरावट / सुधार (Easing)' : 'Easing & Tokenisation Gains'}</span>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <FactChip metricId="card_internet_fraud_fy21" />
              <FactChip metricId="card_internet_fraud_fy25" />
              <FactChip metricId="fastag_collections" />
              <FactChip metricId="mulehunter_accuracy" />
            </div>
            {cardFy21 && cardFy25 && (
              <p className="text-xs text-[var(--ink-2)]">
                Card &amp; internet fraud dropped from{' '}
                <strong className="font-mono text-[var(--ink)]">
                  {formatMetricValue(cardFy21.value, cardFy21.unit)}
                </strong>{' '}
                (FY21) to{' '}
                <strong className="font-mono text-[var(--easing)]">
                  {formatMetricValue(cardFy25.value, cardFy25.unit)}
                </strong>{' '}
                (FY25) following RBI card-on-file tokenisation.
              </p>
            )}
          </div>

          <div className="rounded-xl border border-[var(--worsening)]/30 bg-[var(--worsening-tint)]/45 p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--worsening)]">
              <TrendingUp className="h-4 w-4" aria-hidden="true" />
              <span>{locale === 'hi' ? 'तेज़ी से बढ़ता जोखिम (Accelerating)' : 'Accelerating Adaptive Channels'}</span>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <FactChip metricId="electoral_trusts_fy24" />
              <FactChip metricId="electoral_trusts_fy25" />
              <FactChip metricId="cyber_losses_2025" />
              <FactChip metricId="ncrp_fir_rate" />
            </div>
            {viewMode === 'analyst' && (
              <p className="text-xs text-[var(--ink-2)]">
                Where digital identity or donor disclosure remains porous—mule bank KYC and post-bond Electoral Trusts—leakage velocity compounds rapidly.
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
