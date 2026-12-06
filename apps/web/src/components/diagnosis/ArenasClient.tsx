'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, Building2 } from 'lucide-react';
import {
  ACB_BREAKDOWN,
  CVC_DEPARTMENT_BREAKDOWN,
  DOMAINS_BY_ID,
  METRICS_BY_ID,
} from '@/data';
import { formatIndianNumber, formatMetricValue } from '@/lib/format';
import { useI18n } from '@/i18n/I18nProvider';
import { useAtlasStore } from '@/store/atlasStore';
import {
  CaveatBanner,
  ChartFrame,
  FactChip,
  GlossaryTerm,
} from '@/components/ledger';
import { cn } from '@/lib/cn';

interface ArenaDef {
  id: string;
  number: string;
  titleEn: string;
  titleHi: string;
  tier: 'Macro' | 'Meso' | 'Micro';
  summaryEn: string;
  summaryHi: string;
  mechanismEn: string;
  metricIds: string[];
  domainId: string;
  glossaryIds: string[];
}

const DEFAULT_ARENA: ArenaDef = {
  id: 'gst-itc',
  number: '01',
  titleEn: 'GST Fake Input Tax Credit (ITC)',
  titleHi: 'फर्जी जीएसटी इनपुट टैक्स क्रेडिट (ITC)',
  tier: 'Meso',
  summaryEn:
    'Circular shell-firm invoicing generates fake tax credits without underlying movement of goods.',
  summaryHi:
    'शेल कंपनियों के फर्जी बिलों से बिना माल की आवाजाही के इनपुट टैक्स क्रेडिट का दावा किया जाता है।',
  mechanismEn:
    'Identity-rented shell GSTINs issue layered invoices before vanishing; analytics sweeps surged detections across FY24–FY26.',
  metricIds: ['gst_itc_fy26', 'gst_itc_cases_fy26', 'gst_itc_fy24'],
  domainId: 'd1',
  glossaryIds: ['itc'],
};

const ARENAS: ArenaDef[] = [
  DEFAULT_ARENA,
  {
    id: 'exam-leaks',
    number: '02',
    titleEn: 'Exam Leaks & Recruitment Integrity',
    titleHi: 'परीक्षा पेपर लीक और भर्ती पारदर्शिता',
    tier: 'Meso',
    summaryEn:
      'Paper-leak syndicates and outsourced test-centre collusion undermine merit selection across public recruitment.',
    summaryHi:
      'पेपर लीक सिंडिकेट और परीक्षा केंद्रों की मिलीभगत सार्वजनिक भर्तियों की विश्वसनीयता को नुकसान पहुँचाती है।',
    mechanismEn:
      'Custody gaps in printing/CBT centres combine with slow forensic device verification and multi-year criminal trial backlogs to weaken deterrence.',
    metricIds: ['vacancies_forensic', 'cbi_pending_trials', 'state_acb_cases'],
    domainId: 'd3',
    glossaryIds: ['ftsc', 'trap_case'],
  },
  {
    id: 'infra-procurement',
    number: '03',
    titleEn: 'Infrastructure & Public Procurement',
    titleHi: 'बुनियादी ढाँचा और सार्वजनिक खरीद',
    tier: 'Meso',
    summaryEn:
      'Pre-tender specification tailoring, sub-contract kickbacks, and quality corner-cutting drive overruns and structural collapses.',
    summaryHi:
      'टेंडर से पहले शर्तों में हेरफेर और सब-कॉन्ट्रैक्ट कमीशन से लागत बढ़ती है और गुणवत्ता गिरती है।',
    mechanismEn:
      'While GeM compresses routine goods rent, heavy civil works suffer cost overruns and repeated bridge collapses without quality escrows.',
    metricIds: ['infra_overruns', 'bridge_collapses', 'bridge_collapse_deaths', 'gem_gmv'],
    domainId: 'd5',
    glossaryIds: ['da_case'],
  },
  {
    id: 'bank-cyber',
    number: '04',
    titleEn: 'Bank & Cyber-Mule Syndicates',
    titleHi: 'बैंक और साइबर-म्यूल सिंडिकेट',
    tier: 'Meso',
    summaryEn:
      'Organised mule-account networks rapidly layer cyber-fraud proceeds while formal FIR conversion stays near 2%.',
    summaryHi:
      'संगठित म्यूल बैंक खातों के जरिए साइबर धोखाधड़ी की राशि निकाली जाती है, जबकि एफआईआर दर बहुत कम है।',
    mechanismEn:
      'Suspected mule accounts exploit KYC gaps; RBI MuleHunter.AI pilots show high precision, but NCRP complaint-to-FIR conversion lags.',
    metricIds: ['cyber_losses_2025', 'ncrp_complaints_2025', 'ncrp_fir_rate', 'mule_accounts', 'bank_fraud_fy26'],
    domainId: 'd1',
    glossaryIds: ['mule_account'],
  },
  {
    id: 'health-welfare',
    number: '05',
    titleEn: 'Healthcare & Welfare Delivery',
    titleHi: 'स्वास्थ्य और कल्याण योजना वितरण',
    tier: 'Micro',
    summaryEn:
      'Ghost claims, hospital de-empanelments, and weak social-audit recoveries erode targeted social spending.',
    summaryHi:
      'फर्जी चिकित्सा दावे, अस्पतालों का निलंबन और मनरेगा वसूली में सुस्ती कल्याणकारी व्यय को प्रभावित करती है।',
    mechanismEn:
      'PM-JAY faces simultaneous claim disputes and fraudulent billing de-empanelments, while MGNREGA social audits struggle to enforce recoveries.',
    metricIds: ['pmjay_dues', 'pmjay_deempanelled', 'mgnrega_flagged', 'mgnrega_recovery_pct'],
    domainId: 'd5',
    glossaryIds: ['da_case'],
  },
  {
    id: 'land-municipal',
    number: '06',
    titleEn: 'Land, Municipal & Citizen Gatekeeping',
    titleHi: 'भूमि, नगर निकाय और नागरिक सेवाएँ',
    tier: 'Micro',
    summaryEn:
      'Despite 99.8% RoR computerisation, incomplete auto-mutation and RTI backlogs sustain high citizen bribery.',
    summaryHi:
      '99.8% भूमि अभिलेख डिजिटल होने के बावजूद अधूरे ऑटो-म्यूटेशन और आरटीआई लंबित मामलों से रिश्वतखोरी बनी है।',
    mechanismEn:
      'Manual tehsil sign-offs in half of states and municipal ULB friction drive reported land and inheritance bribery alongside Information Commission pendency.',
    metricIds: ['bribery_land', 'bribery_inheritance', 'ror_computerised', 'auto_mutation_states', 'rti_backlog'],
    domainId: 'd6',
    glossaryIds: ['auto_mutation'],
  },
  {
    id: 'political-finance',
    number: '07',
    titleEn: 'Political Finance & Criminalisation',
    titleHi: 'राजनीतिक वित्त और राजनीति का अपराधीकरण',
    tier: 'Macro',
    summaryEn:
      'Electoral Trust inflows surged post-Electoral Bonds alongside high shares of MPs and ministers with declared criminal cases.',
    summaryHi:
      'इलेक्टोरल बॉन्ड के बाद इलेक्टोरल ट्रस्ट में भारी उछाल और आपराधिक मामलों वाले जनप्रतिनिधियों की बड़ी संख्या।',
    mechanismEn:
      'Concentrated corporate trust inflows and a 28x wealth win-rate gap reinforce macro policy-capture incentives.',
    metricIds: ['electoral_bonds', 'electoral_trusts_fy25', 'electoral_trusts_ruling_share', 'ls_criminal_mps', 'crorepati_win_rate'],
    domainId: 'd4',
    glossaryIds: ['electoral_trust'],
  },
];

const ACB_SEGMENT_COLORS: Record<string, string> = {
  trap: '#B42318',
  misconduct: '#B45309',
  da: '#2E6F65',
  other: '#1E3A5F',
};

export function ArenasClient() {
  const { locale } = useI18n();
  const searchParams = useSearchParams();
  const viewMode = useAtlasStore((s) => s.viewMode);
  const openEvidence = useAtlasStore((s) => s.openEvidence);

  const paramArena = searchParams.get('arena');
  const validParamArena =
    paramArena && ARENAS.some((a) => a.id === paramArena) ? paramArena : null;
  const [manualSelection, setManualSelection] = useState<{
    forParam: string | null;
    id: string;
  } | null>(null);
  const selectedId =
    manualSelection && manualSelection.forParam === validParamArena
      ? manualSelection.id
      : validParamArena ?? DEFAULT_ARENA.id;
  const setSelectedId = (id: string) =>
    setManualSelection({ forParam: validParamArena, id });

  const activeArena = ARENAS.find((a) => a.id === selectedId) ?? DEFAULT_ARENA;
  const activeDomain = DOMAINS_BY_ID[activeArena.domainId];

  const cvcChartData = CVC_DEPARTMENT_BREAKDOWN.topDepartments.map((d) => ({
    department: d.department.replace('Ministry of ', ''),
    fullDepartment: d.department,
    count: d.count,
  }));

  const acbStackedRow = [
    {
      name: locale === 'hi' ? 'राज्य एसीबी मामले (4,053)' : 'State ACB Cases',
      trap: ACB_BREAKDOWN.categories[0]?.pct ?? 69.0,
      misconduct: ACB_BREAKDOWN.categories[1]?.pct ?? 14.3,
      da: ACB_BREAKDOWN.categories[2]?.pct ?? 10.3,
      other: ACB_BREAKDOWN.categories[3]?.pct ?? 6.4,
    },
  ];

  const cvcMetric = METRICS_BY_ID['cvc_2025'];

  return (
    <div className="space-y-7">
      <header className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-6 space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full bg-[var(--worsening-tint)] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--worsening)]">
          <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{locale === 'hi' ? 'भाग I · 7 उच्च-जोखिम क्षेत्र' : 'ACT I · 7 HIGH-RISK ARENAS'}</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink)]">
          {locale === 'hi'
            ? '7 प्रमुख भ्रष्टाचार क्षेत्र, सीवीसी शिकायत केंद्र और एसीबी असंतुलन'
            : '7 Corruption Arenas, CVC Complaint Hubs & State ACB Enforcement Skew'}
        </h1>
        <p className="max-w-3xl text-sm text-[var(--ink-2)] leading-relaxed">
          {locale === 'hi'
            ? 'प्रत्येक क्षेत्र का चयन कर उसके विशिष्ट आंकड़े, विधिक परिभाषाएँ और संबंधित सुधार खाका देखें।'
            : 'Explore the 7 primary leakage arenas alongside where CVC vigilance complaints concentrate and why State ACBs skew toward petty trap operations.'}
        </p>
      </header>

      {/* 7 Arenas Selector + Detail Explorer */}
      <section aria-labelledby="arenas-explorer-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="arenas-explorer-heading" className="text-lg font-bold text-[var(--ink)]">
            {locale === 'hi' ? '7 उच्च-जोखिम क्षेत्रों का अन्वेषण करें' : 'Interactive 7-Arena Explorer'}
          </h2>
          <span className="font-mono text-xs text-[var(--ink-3)]">
            {ARENAS.length} arenas indexed
          </span>
        </div>

        <div className="flex flex-wrap gap-2" role="tablist" aria-label="7 Corruption Arenas">
          {ARENAS.map((arena) => {
            const active = arena.id === activeArena.id;
            return (
              <button
                key={arena.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedId(arena.id)}
                className={cn(
                  'inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition',
                  active
                    ? 'border-[var(--navy-900)] bg-[var(--navy-900)] text-[var(--paper)] shadow-xs'
                    : 'border-[var(--line)] bg-[var(--card)] text-[var(--ink-2)] hover:border-[var(--navy-700)] hover:text-[var(--ink)]'
                )}
              >
                <span className="font-mono text-[11px] opacity-80">{arena.number}</span>
                <span>{locale === 'hi' ? arena.titleHi : arena.titleEn}</span>
              </button>
            );
          })}
        </div>

        <div className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-[var(--navy-100)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--navy-900)]">
                  ARENA {activeArena.number} · {activeArena.tier.toUpperCase()} TIER
                </span>
                {activeArena.glossaryIds.map((gId) => (
                  <GlossaryTerm key={gId} termId={gId} className="text-xs" />
                ))}
              </div>
              <h3 className="text-xl font-extrabold text-[var(--ink)]">
                {locale === 'hi' ? activeArena.titleHi : activeArena.titleEn}
              </h3>
              <p className="text-sm text-[var(--ink-2)] leading-relaxed">
                {locale === 'hi' ? activeArena.summaryHi : activeArena.summaryEn}
              </p>
            </div>

            {activeDomain && (
              <Link
                href={`/blueprint/${activeDomain.id}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--navy-700)]/30 bg-[var(--navy-100)] px-3 py-2 text-xs font-semibold text-[var(--navy-900)] hover:border-[var(--navy-700)]"
              >
                <span>
                  Domain {activeDomain.number}: {locale === 'hi' ? activeDomain.titleHi : activeDomain.title}
                </span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            )}
          </div>

          {viewMode === 'analyst' && (
            <p className="rounded-lg border border-[var(--line)] bg-[var(--paper)] px-3.5 py-2.5 text-xs text-[var(--ink-2)] leading-relaxed">
              <strong className="text-[var(--ink)]">Mechanism: </strong>
              {activeArena.mechanismEn}
            </p>
          )}

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {activeArena.metricIds.map((mId) => (
              <FactChip key={mId} metricId={mId} compactLakhCr={mId === 'gem_gmv' || mId === 'pmjay_dues'} />
            ))}
          </div>
        </div>
      </section>

      {/* Charts Grid: CVC Top-5 Hubs + State ACB Skew */}
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartFrame
          title={
            locale === 'hi'
              ? `सीवीसी शीर्ष-5 शिकायत केंद्र (${cvcMetric ? formatMetricValue(cvcMetric.value, cvcMetric.unit) : ''} कुल)`
              : `CVC Top-5 Complaint Hubs (${cvcMetric ? formatMetricValue(cvcMetric.value, cvcMetric.unit) : ''} Total in 2025)`
          }
          subtitle={
            locale === 'hi'
              ? 'सार्वजनिक क्षेत्र के बैंक और रेलवे सीवीसी सतर्कता शिकायतों में शीर्ष पर हैं।'
              : 'Public Sector Banks and Railways lead central vigilance receipts; click the FactChip to inspect source.'
          }
          confidence={cvcMetric?.confidence ?? 'official'}
          sourceIds={CVC_DEPARTMENT_BREAKDOWN.sourceIds}
          ariaLabel="Horizontal bar chart of CVC Top 5 Complaint Hubs in 2025: Public Sector Banks 9,933, Railways 9,381, MoHUA 6,531, Delhi ULBs 4,834, Ministry of Coal 4,118."
          tableColumns={[
            { key: 'department', label: 'Department / Hub' },
            { key: 'count', label: '2025 Complaints', align: 'right' },
            { key: 'share', label: 'Share of Total', align: 'right' },
          ]}
          tableRows={CVC_DEPARTMENT_BREAKDOWN.topDepartments.map((d) => ({
            department: d.department,
            count: formatIndianNumber(d.count),
            share: `${((d.count / CVC_DEPARTMENT_BREAKDOWN.totalComplaints2025) * 100).toFixed(1)}%`,
          }))}
          footerSlot={
            <button
              type="button"
              onClick={() => openEvidence('cvc_2025', 'evidence')}
              className="font-mono text-[11px] font-semibold text-[var(--navy-700)] hover:underline"
            >
              Inspect CVC 2025 total ({formatIndianNumber(CVC_DEPARTMENT_BREAKDOWN.totalComplaints2025)})
            </button>
          }
        >
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height={280} minWidth={240}>
              <BarChart
                data={cvcChartData}
                layout="vertical"
                margin={{ top: 8, right: 24, left: 16, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" horizontal={false} />
                <XAxis
                  type="number"
                  tick={{ fontSize: 11, fill: 'var(--ink-3)' }}
                  tickFormatter={(v) => formatIndianNumber(Number(v))}
                />
                <YAxis
                  type="category"
                  dataKey="department"
                  width={150}
                  tick={{ fontSize: 11, fill: 'var(--ink)' }}
                />
                <Tooltip
                  formatter={(value: number) => [formatIndianNumber(value), 'Complaints']}
                  contentStyle={{
                    backgroundColor: 'var(--card)',
                    borderColor: 'var(--line)',
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="count" radius={[0, 6, 6, 0]}>
                  {cvcChartData.map((_, idx) => (
                    <Cell
                      key={idx}
                      fill={idx < 2 ? 'var(--worsening)' : 'var(--navy-700)'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartFrame>

        <ChartFrame
          title={
            locale === 'hi'
              ? `राज्य एसीबी प्रवर्तन असंतुलन: ${ACB_BREAKDOWN.categories[0]?.pct}% ट्रैप बनाम ${ACB_BREAKDOWN.categories[2]?.pct}% डीए`
              : `State ACB Enforcement Skew: ${ACB_BREAKDOWN.categories[0]?.pct}% Traps vs. ${ACB_BREAKDOWN.categories[2]?.pct}% Disproportionate Assets`
          }
          subtitle={
            locale === 'hi'
              ? `${formatIndianNumber(ACB_BREAKDOWN.totalCases)} वार्षिक मामलों का श्रेणी विभाजन।`
              : `Composition of ${formatIndianNumber(ACB_BREAKDOWN.totalCases)} annual State ACB cases under the Prevention of Corruption Act.`
          }
          confidence="official"
          sourceIds={ACB_BREAKDOWN.sourceIds}
          ariaLabel={`Stacked bar chart showing State ACB case composition out of ${ACB_BREAKDOWN.totalCases} cases: Trap Operations 69.0%, Criminal Misconduct 14.3%, Disproportionate Assets 10.3%, Other 6.4%.`}
          tableColumns={[
            { key: 'category', label: 'Offence Category' },
            { key: 'count', label: 'Cases', align: 'right' },
            { key: 'pct', label: 'Share (%)', align: 'right' },
          ]}
          tableRows={ACB_BREAKDOWN.categories.map((c) => ({
            category: c.label,
            count: formatIndianNumber(c.count),
            pct: `${c.pct}%`,
          }))}
          footerSlot={
            <div className="flex flex-wrap items-center gap-3">
              <GlossaryTerm termId="trap_case" />
              <GlossaryTerm termId="da_case" />
            </div>
          }
        >
          <div className="space-y-4">
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height={220} minWidth={240}>
                <BarChart
                  data={acbStackedRow}
                  layout="vertical"
                  margin={{ top: 16, right: 20, left: 12, bottom: 16 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" horizontal={false} />
                  <XAxis
                    type="number"
                    domain={[0, 100]}
                    tick={{ fontSize: 11, fill: 'var(--ink-3)' }}
                    tickFormatter={(v) => `${v}%`}
                  />
                  <YAxis type="category" dataKey="name" hide />
                  <Tooltip
                    formatter={(value: number, name: string) => [`${value}%`, name]}
                    contentStyle={{
                      backgroundColor: 'var(--card)',
                      borderColor: 'var(--line)',
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar
                    dataKey="trap"
                    name={`Trap Ops (${ACB_BREAKDOWN.categories[0]?.pct}%)`}
                    stackId="acb"
                    fill={ACB_SEGMENT_COLORS.trap}
                    radius={[6, 0, 0, 6]}
                  />
                  <Bar
                    dataKey="misconduct"
                    name={`Misconduct (${ACB_BREAKDOWN.categories[1]?.pct}%)`}
                    stackId="acb"
                    fill={ACB_SEGMENT_COLORS.misconduct}
                  />
                  <Bar
                    dataKey="da"
                    name={`DA Cases (${ACB_BREAKDOWN.categories[2]?.pct}%)`}
                    stackId="acb"
                    fill={ACB_SEGMENT_COLORS.da}
                  />
                  <Bar
                    dataKey="other"
                    name={`Other (${ACB_BREAKDOWN.categories[3]?.pct}%)`}
                    stackId="acb"
                    fill={ACB_SEGMENT_COLORS.other}
                    radius={[0, 6, 6, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {ACB_BREAKDOWN.categories.map((cat) => (
                <div
                  key={cat.id}
                  className="rounded-lg border border-[var(--line)] bg-[var(--paper)] p-2.5"
                >
                  <p className="text-[11px] font-medium text-[var(--ink-2)]">{cat.label}</p>
                  <p className="mt-0.5 font-mono text-sm font-bold text-[var(--ink)] tabular-nums">
                    {cat.pct}%
                  </p>
                  <p className="font-mono text-[10px] text-[var(--ink-3)] tabular-nums">
                    {formatIndianNumber(cat.count)} cases
                  </p>
                </div>
              ))}
            </div>
          </div>
        </ChartFrame>
      </div>

      <CaveatBanner caveatId="cav_acb_trap_bias" />
    </div>
  );
}
