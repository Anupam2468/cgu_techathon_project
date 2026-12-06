'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Layers, ShieldCheck, ShieldOff } from 'lucide-react';
import { DOMAINS_BY_ID, METRICS_BY_ID } from '@/data';
import { formatMetricValue } from '@/lib/format';
import { useI18n } from '@/i18n/I18nProvider';
import { useAtlasStore } from '@/store/atlasStore';
import {
  CaveatBanner,
  ChartFrame,
  FactChip,
  GlossaryTerm,
} from '@/components/ledger';
import { cn } from '@/lib/cn';

type TierKey = 'macro' | 'meso' | 'micro';
type BypassKey =
  | 'pre_portal'
  | 'credential_capture'
  | 'industrialized_arbitrage'
  | 'physical_digital_seams';

interface TierInfo {
  key: TierKey;
  titleEn: string;
  titleHi: string;
  subtitleEn: string;
  descEn: string;
  descHi: string;
  metricIds: string[];
  domainIds: string[];
  glossaryIds: string[];
  colorVar: string;
  tintVar: string;
}

const DEFAULT_TIER: TierInfo = {
  key: 'meso',
  titleEn: 'Meso Tier · Administrative & Market Gatekeeping',
  titleHi: 'मेसो स्तर · प्रशासनिक और बाज़ार गेटकीपिंग',
  subtitleEn: 'Shell ITC mills, tender cartels, PSU bank & municipal hubs',
  descEn:
    'Middle-tier gatekeepers control vendor empanelment, GSTIN registration scrutiny, infrastructure bill approvals, and hospital/welfare claim clearances.',
  descHi:
    'मध्यम-स्तरीय नियंत्रक जीएसटी पंजीकरण, बुनियादी ढाँचा बिल स्वीकृति और कल्याणकारी दावों को नियंत्रित करते हैं।',
  metricIds: ['gst_itc_fy26', 'cvc_2025', 'infra_overruns', 'bank_fraud_fy26'],
  domainIds: ['d1', 'd5', 'd2'],
  glossaryIds: ['itc', 'da_case'],
  colorVar: 'var(--plateau)',
  tintVar: 'var(--plateau-tint)',
};

const TIERS: TierInfo[] = [
  {
    key: 'macro',
    titleEn: 'Macro Tier · Political & Corporate Capture',
    titleHi: 'मैक्रो स्तर · राजनीतिक और कॉरपोरेट जकड़न',
    subtitleEn: 'Policy design, electoral finance concentration & legislative immunity',
    descEn:
      'High-stakes campaign finance concentration and criminalised candidature shape regulatory discretion, procurement rules, and investigative shielding before a single tender is floated.',
    descHi:
      'चुनावी फंडिंग का केंद्रीकरण और आपराधिक पृष्ठभूमि वाले जनप्रतिनिधि नियामक विवेक और जांच प्रक्रियाओं को प्रभावित करते हैं।',
    metricIds: ['electoral_trusts_fy25', 'electoral_trusts_ruling_share', 'ls_criminal_mps', 'ministers_criminal'],
    domainIds: ['d4', 'd2'],
    glossaryIds: ['electoral_trust', 'ecir'],
    colorVar: 'var(--worsening)',
    tintVar: 'var(--worsening-tint)',
  },
  DEFAULT_TIER,
  {
    key: 'micro',
    titleEn: 'Micro Tier · Last-Mile Citizen Extraction',
    titleHi: 'माइक्रो स्तर · अंतिम-छोर नागरिक शोषण',
    subtitleEn: 'Tehsil land mutation, local permits, trap-heavy ACB dockets',
    descEn:
      'Frontline discretion in manual land mutations, inheritance transfers, and welfare audits extracts petty bribes—generating 69% trap-based ACB cases while upward rent flows continue.',
    descHi:
      'मैनुअल भूमि नामांतरण और स्थानीय अनुमतियों में रिश्वत वसूली होती है, जहाँ 69% एसीबी मामले छोटे ट्रैप तक सीमित रहते हैं।',
    metricIds: ['bribery_land', 'bribery_inheritance', 'state_acb_trap_pct', 'mgnrega_flagged'],
    domainIds: ['d6', 'd5'],
    glossaryIds: ['trap_case', 'auto_mutation'],
    colorVar: 'var(--navy-700)',
    tintVar: 'var(--navy-100)',
  },
];

interface BypassHotspot {
  key: BypassKey;
  number: string;
  titleEn: string;
  titleHi: string;
  mechanismEn: string;
  mechanismHi: string;
  metricIds: string[];
  domainIds: string[];
  glossaryId: string;
}

const DEFAULT_BYPASS: BypassHotspot = {
  key: 'pre_portal',
  number: 'B1',
  titleEn: 'Pre-Portal & Off-Portal Collusion',
  titleHi: 'प्री-पोर्टल और ऑफ-पोर्टल मिलीभगत',
  mechanismEn:
    'Kickbacks, specification tailoring, and sub-contractor cartels are negotiated offline before bids hit GeM or e-Procurement—driving infrastructure cost overruns and bridge failures.',
  mechanismHi:
    'जीईएम या ई-प्रोक्योरमेंट पोर्टल पर निविदा आने से पहले ही शर्तों में हेरफेर और ऑफलाइन कमीशन तय हो जाता है।',
  metricIds: ['infra_overruns', 'bridge_collapses', 'gem_gmv'],
  domainIds: ['d5', 'd1'],
  glossaryId: 'da_case',
};

const BYPASS_HOTSPOTS: BypassHotspot[] = [
  DEFAULT_BYPASS,
  {
    key: 'credential_capture',
    number: 'B2',
    titleEn: 'Credential Capture & Insider Overrides',
    titleHi: 'क्रेडेंशियल कैप्चर और इनसाइडर ओवरराइड',
    mechanismEn:
      'Rented Aadhaar/PAN credentials open millions of mule accounts while insider overrides bypass risk flags in banks, hospitals, and revenue registries.',
    mechanismHi:
      'किराए के केवाईसी दस्तावेजों से लाखों म्यूल खाते खुलते हैं और अंदरूनी हस्तक्षेप से जोखिम अलर्ट बाईपास किए जाते हैं।',
    metricIds: ['mule_accounts', 'pmjay_deempanelled', 'auto_mutation_states'],
    domainIds: ['d1', 'd5', 'd6'],
    glossaryId: 'mule_account',
  },
  {
    key: 'industrialized_arbitrage',
    number: 'B3',
    titleEn: 'Industrialized Identity, Bot & Shell Arbitrage',
    titleHi: 'संगठित शेल-फर्म और बॉट आर्बिट्रेज',
    mechanismEn:
      'Automated invoice-layering rings spin up thousands of shell GSTINs and cyber-fraud mule hops faster than manual audit or 1.97% FIR registration can respond.',
    mechanismHi:
      'संगठित गिरोह शेल जीएसटीआईएन और साइबर म्यूल नेटवर्क के जरिए तेज़ी से धन निकालते हैं, जबकि एफआईआर दर केवल 1.97% है।',
    metricIds: ['gst_itc_fy26', 'gst_itc_cases_fy26', 'cyber_losses_2025'],
    domainIds: ['d1', 'd2'],
    glossaryId: 'itc',
  },
  {
    key: 'physical_digital_seams',
    number: 'B4',
    titleEn: 'Residual Physical-Digital Seams',
    titleHi: 'भौतिक-डिजिटल जोड़ के अवशेष अंतराल',
    mechanismEn:
      'Records of Rights are 99.8% computerised, yet only 17/36 states run auto-mutation—leaving a manual tehsil seam where 73% of citizens report land bribery.',
    mechanismHi:
      'भूमि अभिलेख 99.8% डिजिटल होने के बावजूद केवल 17/36 राज्यों में ऑटो-म्यूटेशन है, जिससे 73% भूमि रिश्वत बनी हुई है।',
    metricIds: ['ror_computerised', 'bribery_land', 'ncrp_fir_rate'],
    domainIds: ['d6', 'd3'],
    glossaryId: 'auto_mutation',
  },
];

export function ThreeTierDiagram() {
  const { locale } = useI18n();
  const viewMode = useAtlasStore((s) => s.viewMode);
  const [selectedTier, setSelectedTier] = useState<TierKey>('meso');
  const [selectedBypass, setSelectedBypass] = useState<BypassKey>('pre_portal');

  const activeTier = TIERS.find((t) => t.key === selectedTier) ?? DEFAULT_TIER;
  const activeBypass = BYPASS_HOTSPOTS.find((b) => b.key === selectedBypass) ?? DEFAULT_BYPASS;

  const gstVal = METRICS_BY_ID['gst_itc_fy26'];
  const trustsVal = METRICS_BY_ID['electoral_trusts_fy25'];
  const landVal = METRICS_BY_ID['bribery_land'];
  const upiVal = METRICS_BY_ID['upi_annual'];
  const fastagVal = METRICS_BY_ID['fastag_share'];

  return (
    <div className="space-y-7">
      <header className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-6 space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full bg-[var(--navy-100)] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--navy-900)]">
          <Layers className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{locale === 'hi' ? 'भाग I · रिसाव की संरचना' : 'ACT I · ANATOMY OF LEAKAGE'}</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink)]">
          {locale === 'hi'
            ? 'तीन-स्तरीय किराया पदानुक्रम और 4 डिजिटल बाईपास हॉटस्पॉट'
            : 'Three-Tier Rent Hierarchy & 4 Adaptive Digital Bypasses'}
        </h1>
        <p className="max-w-3xl text-sm text-[var(--ink-2)] leading-relaxed">
          {locale === 'hi'
            ? 'डिजिटल पब्लिक इंफ्रास्ट्रक्चर ने खुदरा स्तर के कुछ नकद रास्ते बंद किए हैं, लेकिन ऊपर की ओर किराया प्रवाह चार बाईपास बिंदुओं के माध्यम से जारी रहता है।'
            : 'Click any tier in the diagram or any of the 4 bypass hotspots below to inspect metrics, legal definitions, and linked Act II reform domains.'}
        </p>
      </header>

      {/* Interactive SVG Three-Tier Diagram wrapped in ChartFrame */}
      <ChartFrame
        title={
          locale === 'hi'
            ? '3-स्तरीय किराया संरचना: डिजिटल सुरक्षा बनाम अनुकूली बाईपास'
            : 'Three-Tier Rent Architecture: Sealed by Digital Stack vs. Adaptive Bypasses'
        }
        subtitle={
          locale === 'hi'
            ? 'विवरण देखने के लिए किसी भी स्तर (मैक्रो, मेसो, माइक्रो) पर क्लिक करें'
            : 'Interactive schematic: select Macro, Meso, or Micro tier to inspect rent flows and evidence'
        }
        confidence="derived"
        sourceIds={['ti_cpi_2025', 'dggi_gst_fy26', 'eci_adr_bonds_2025', 'localcircles_gcb_2025']}
        ariaLabel="Interactive Three-Tier Corruption Anatomy diagram showing Macro Political Capture, Meso Administrative Gatekeeping, Micro Last-Mile Extraction, upward rent flow arrows, Digital Stack seal, and 4 adaptive bypass hotspots."
        tableColumns={[
          { key: 'tier', label: 'Tier' },
          { key: 'anchorMetric', label: 'Anchor Indicator' },
          { key: 'value', label: 'Reported Figure', align: 'right' },
          { key: 'bypass', label: 'Primary Bypass Mechanism' },
        ]}
        tableRows={[
          {
            tier: 'Macro (Political & Corporate)',
            anchorMetric: trustsVal?.label ?? 'Electoral Trusts FY25',
            value: trustsVal ? formatMetricValue(trustsVal.value, trustsVal.unit) : '—',
            bypass: 'Off-portal campaign finance concentration & delayed MP/MLA trials',
          },
          {
            tier: 'Meso (Administrative Gatekeeping)',
            anchorMetric: gstVal?.label ?? 'Fake GST ITC FY26',
            value: gstVal ? formatMetricValue(gstVal.value, gstVal.unit) : '—',
            bypass: 'Pre-portal tender collusion & industrialised shell-firm billing',
          },
          {
            tier: 'Micro (Last-Mile Extraction)',
            anchorMetric: landVal?.label ?? 'Land Bribery Incidence',
            value: landVal ? formatMetricValue(landVal.value, landVal.unit) : '—',
            bypass: 'Manual tehsil mutation seams despite 99.8% RoR computerisation',
          },
        ]}
      >
        <div className="grid gap-5 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7">
            <svg
              viewBox="0 0 640 360"
              className="w-full h-auto"
              role="group"
              aria-label="Three-tier rent hierarchy and digital stack comparison"
            >
              <defs>
                <marker
                  id="rent-arrow"
                  viewBox="0 0 10 10"
                  refX="5"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--worsening)" />
                </marker>
              </defs>

              {/* Left Side: 3 Interactive Tiers */}
              {/* Macro Tier */}
              <g
                tabIndex={0}
                role="button"
                aria-pressed={selectedTier === 'macro'}
                aria-label="Select Macro Tier: Political and Corporate Capture"
                onClick={() => setSelectedTier('macro')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedTier('macro');
                  }
                }}
                className="cursor-pointer focus:outline-none"
              >
                <rect
                  x={16}
                  y={18}
                  width={360}
                  height={82}
                  rx={10}
                  fill={selectedTier === 'macro' ? 'var(--worsening-tint)' : 'var(--paper-2)'}
                  stroke={selectedTier === 'macro' ? 'var(--worsening)' : 'var(--line)'}
                  strokeWidth={selectedTier === 'macro' ? 2.5 : 1.2}
                />
                <text x={32} y={44} fontSize={12} fontWeight={800} fill="var(--worsening)" fontFamily="monospace">
                  TIER 1 · MACRO
                </text>
                <text x={32} y={64} fontSize={14} fontWeight={700} fill="var(--ink)">
                  Political &amp; Corporate Capture
                </text>
                <text x={32} y={84} fontSize={11} fill="var(--ink-2)" fontFamily="monospace">
                  {trustsVal ? `Electoral Trusts ${formatMetricValue(trustsVal.value, trustsVal.unit)}` : ''} · 46% MPs w/ cases
                </text>
              </g>

              {/* Meso Tier */}
              <g
                tabIndex={0}
                role="button"
                aria-pressed={selectedTier === 'meso'}
                aria-label="Select Meso Tier: Administrative and Market Gatekeeping"
                onClick={() => setSelectedTier('meso')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedTier('meso');
                  }
                }}
                className="cursor-pointer focus:outline-none"
              >
                <rect
                  x={16}
                  y={136}
                  width={360}
                  height={82}
                  rx={10}
                  fill={selectedTier === 'meso' ? 'var(--plateau-tint)' : 'var(--paper-2)'}
                  stroke={selectedTier === 'meso' ? 'var(--plateau)' : 'var(--line)'}
                  strokeWidth={selectedTier === 'meso' ? 2.5 : 1.2}
                />
                <text x={32} y={162} fontSize={12} fontWeight={800} fill="var(--plateau)" fontFamily="monospace">
                  TIER 2 · MESO
                </text>
                <text x={32} y={182} fontSize={14} fontWeight={700} fill="var(--ink)">
                  Administrative &amp; Market Gatekeeping
                </text>
                <text x={32} y={202} fontSize={11} fill="var(--ink-2)" fontFamily="monospace">
                  {gstVal ? `Fake GST ITC ${formatMetricValue(gstVal.value, gstVal.unit)}` : ''} · 70,584 CVC hubs
                </text>
              </g>

              {/* Micro Tier */}
              <g
                tabIndex={0}
                role="button"
                aria-pressed={selectedTier === 'micro'}
                aria-label="Select Micro Tier: Last-Mile Extraction"
                onClick={() => setSelectedTier('micro')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedTier('micro');
                  }
                }}
                className="cursor-pointer focus:outline-none"
              >
                <rect
                  x={16}
                  y={254}
                  width={360}
                  height={82}
                  rx={10}
                  fill={selectedTier === 'micro' ? 'var(--navy-100)' : 'var(--paper-2)'}
                  stroke={selectedTier === 'micro' ? 'var(--navy-700)' : 'var(--line)'}
                  strokeWidth={selectedTier === 'micro' ? 2.5 : 1.2}
                />
                <text x={32} y={280} fontSize={12} fontWeight={800} fill="var(--navy-700)" fontFamily="monospace">
                  TIER 3 · MICRO
                </text>
                <text x={32} y={300} fontSize={14} fontWeight={700} fill="var(--ink)">
                  Last-Mile Citizen Extraction
                </text>
                <text x={32} y={320} fontSize={11} fill="var(--ink-2)" fontFamily="monospace">
                  {landVal ? `Land bribery ${formatMetricValue(landVal.value, landVal.unit)}` : ''} · 69% ACB traps
                </text>
              </g>

              {/* Upward Rent Flow Arrows */}
              <line
                x1={196}
                y1={252}
                x2={196}
                y2={222}
                stroke="var(--worsening)"
                strokeWidth={2.2}
                markerEnd="url(#rent-arrow)"
              />
              <line
                x1={196}
                y1={134}
                x2={196}
                y2={104}
                stroke="var(--worsening)"
                strokeWidth={2.2}
                markerEnd="url(#rent-arrow)"
              />
              <text x={208} y={242} fontSize={10} fontWeight={700} fill="var(--worsening)" fontFamily="monospace">
                UPWARD RENT FLOW
              </text>
              <text x={208} y={124} fontSize={10} fontWeight={700} fill="var(--worsening)" fontFamily="monospace">
                UPWARD PROTECTION &amp; POSTINGS
              </text>

              {/* Right Column: Sealed by Digital Stack vs Adaptive Bypasses */}
              <rect
                x={404}
                y={18}
                width={220}
                height={148}
                rx={10}
                fill="var(--easing-tint)"
                stroke="var(--easing)"
                strokeWidth={1.5}
              />
              <text x={420} y={42} fontSize={11} fontWeight={800} fill="var(--easing)" fontFamily="monospace">
                SEALED BY DIGITAL STACK
              </text>
              <text x={420} y={64} fontSize={12} fontWeight={700} fill="var(--ink)">
                • {upiVal ? `UPI ${formatMetricValue(upiVal.value, upiVal.unit, { compactLakhCr: true })}` : 'UPI'}
              </text>
              <text x={420} y={86} fontSize={12} fontWeight={700} fill="var(--ink)">
                • {fastagVal ? `FASTag >${formatMetricValue(fastagVal.value, fastagVal.unit)}` : 'FASTag'}
              </text>
              <text x={420} y={108} fontSize={12} fontWeight={700} fill="var(--ink)">
                • DBT &amp; GeM Catalogs
              </text>
              <text x={420} y={132} fontSize={10} fill="var(--ink-2)">
                Routine cash touchpoints sealed
              </text>
              <text x={420} y={148} fontSize={10} fill="var(--ink-2)">
                via biometric + API rails
              </text>

              <rect
                x={404}
                y={184}
                width={220}
                height={152}
                rx={10}
                fill="var(--worsening-tint)"
                stroke="var(--worsening)"
                strokeWidth={1.5}
                strokeDasharray="5 3"
              />
              <text x={420} y={208} fontSize={11} fontWeight={800} fill="var(--worsening)" fontFamily="monospace">
                4 ADAPTIVE BYPASSES
              </text>
              <text x={420} y={232} fontSize={11.5} fontWeight={600} fill="var(--ink)">
                B1 · Pre-Portal Collusion
              </text>
              <text x={420} y={254} fontSize={11.5} fontWeight={600} fill="var(--ink)">
                B2 · Credential Capture
              </text>
              <text x={420} y={276} fontSize={11.5} fontWeight={600} fill="var(--ink)">
                B3 · Shell &amp; Bot Arbitrage
              </text>
              <text x={420} y={298} fontSize={11.5} fontWeight={600} fill="var(--ink)">
                B4 · Physical-Digital Seams
              </text>
              <text x={420} y={322} fontSize={10} fill="var(--worsening)" fontFamily="monospace">
                Select cards below ↓
              </text>
            </svg>
          </div>

          {/* Right Inspector for Selected Tier */}
          <div className="lg:col-span-5 rounded-xl border border-[var(--line)] bg-[var(--paper)] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span
                className="rounded px-2 py-0.5 font-mono text-[11px] font-bold uppercase"
                style={{ backgroundColor: activeTier.tintVar, color: activeTier.colorVar }}
              >
                {activeTier.key} tier
              </span>
              <span className="font-mono text-[11px] text-[var(--ink-3)]">
                {activeTier.subtitleEn}
              </span>
            </div>

            <h3 className="text-base font-bold text-[var(--ink)]">
              {locale === 'hi' ? activeTier.titleHi : activeTier.titleEn}
            </h3>
            <p className="text-xs text-[var(--ink-2)] leading-relaxed">
              {locale === 'hi' ? activeTier.descHi : activeTier.descEn}
            </p>

            <div className="flex flex-wrap gap-2 text-xs">
              {activeTier.glossaryIds.map((gId) => (
                <GlossaryTerm key={gId} termId={gId} />
              ))}
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              {activeTier.metricIds.map((mId) => (
                <FactChip key={mId} metricId={mId} />
              ))}
            </div>

            <div className="flex flex-wrap gap-2 pt-1 border-t border-[var(--line)]/70">
              {activeTier.domainIds.map((dId) => {
                const dom = DOMAINS_BY_ID[dId];
                if (!dom) return null;
                return (
                  <Link
                    key={dId}
                    href={`/blueprint/${dId}`}
                    className="inline-flex items-center gap-1 rounded-md border border-[var(--line)] bg-[var(--card)] px-2.5 py-1 text-[11px] font-semibold text-[var(--navy-700)] hover:border-[var(--navy-700)]"
                  >
                    <span>
                      Domain {dom.number}: {locale === 'hi' ? dom.titleHi : dom.title}
                    </span>
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </ChartFrame>

      {/* Sealed by Digital Stack vs 4 Clickable Adaptive Bypass Hotspot Cards */}
      <section aria-labelledby="bypass-hotspots-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2
              id="bypass-hotspots-heading"
              className="text-lg font-bold tracking-tight text-[var(--ink)]"
            >
              {locale === 'hi'
                ? '4 अनुकूली डिजिटल बाईपास हॉटस्पॉट (सुधार क्षेत्रों से जुड़े)'
                : '4 Adaptive Bypass Hotspots: How Leakage Routes Around Digital Rails'}
            </h2>
            <p className="text-xs text-[var(--ink-2)]">
              {locale === 'hi'
                ? 'प्रत्येक कार्ड पर क्लिक कर तंत्र, संबंधित आँकड़े और भाग II के सुधार देखें।'
                : 'Select any hotspot card to inspect its mechanism, key glossary terms, and linked Act II Blueprint domains.'}
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1 text-[var(--easing)] font-semibold">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Sealed by Stack</span>
            </span>
            <span className="inline-flex items-center gap-1 text-[var(--worsening)] font-semibold">
              <ShieldOff className="h-4 w-4" aria-hidden="true" />
              <span>Adaptive Bypass</span>
            </span>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {BYPASS_HOTSPOTS.map((spot) => {
            const isSelected = selectedBypass === spot.key;
            return (
              <button
                key={spot.key}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedBypass(spot.key)}
                className={cn(
                  'flex flex-col justify-between gap-2 rounded-xl border p-4 text-left transition',
                  isSelected
                    ? 'border-[var(--worsening)] bg-[var(--worsening-tint)]/55 ring-2 ring-[var(--worsening)]/40'
                    : 'border-[var(--line)] bg-[var(--card)] hover:border-[var(--navy-700)]'
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="rounded bg-[var(--worsening-tint)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--worsening)]">
                    {spot.number}
                  </span>
                  <span className="font-mono text-[11px] text-[var(--ink-3)]">
                    {spot.domainIds.map((d) => d.toUpperCase()).join(' · ')}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-[var(--ink)] leading-snug">
                  {locale === 'hi' ? spot.titleHi : spot.titleEn}
                </h3>
                <p className="text-xs text-[var(--ink-2)] line-clamp-3">
                  {locale === 'hi' ? spot.mechanismHi : spot.mechanismEn}
                </p>
              </button>
            );
          })}
        </div>

        {/* Selected Bypass Detail Panel */}
        <div className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <span className="font-mono text-xs font-bold uppercase text-[var(--worsening)]">
                Hotspot {activeBypass.number} · Mechanism &amp; Evidence
              </span>
              <h3 className="text-lg font-bold text-[var(--ink)]">
                {locale === 'hi' ? activeBypass.titleHi : activeBypass.titleEn}
              </h3>
            </div>
            <div className="text-xs">
              <GlossaryTerm termId={activeBypass.glossaryId} />
            </div>
          </div>

          <p className="text-sm text-[var(--ink-2)] leading-relaxed">
            {locale === 'hi' ? activeBypass.mechanismHi : activeBypass.mechanismEn}
          </p>

          <div className="grid gap-3 sm:grid-cols-3">
            {activeBypass.metricIds.map((mId) => (
              <FactChip key={mId} metricId={mId} compactLakhCr={mId === 'gem_gmv'} />
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line)]/70 pt-3">
            <span className="text-xs font-semibold text-[var(--ink-2)]">
              {locale === 'hi' ? 'संबंधित सुधार क्षेत्र:' : 'Prescribed Act II Domains:'}
            </span>
            <div className="flex flex-wrap gap-2">
              {activeBypass.domainIds.map((dId) => {
                const dom = DOMAINS_BY_ID[dId];
                if (!dom) return null;
                return (
                  <Link
                    key={dId}
                    href={`/blueprint/${dId}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--navy-700)]/30 bg-[var(--navy-100)] px-3 py-1.5 text-xs font-semibold text-[var(--navy-900)] hover:border-[var(--navy-700)]"
                  >
                    <span>
                      Domain {dom.number}: {locale === 'hi' ? dom.titleHi : dom.title}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {viewMode === 'analyst' && (
        <CaveatBanner caveatId="cav_ncrp_fir_gap" />
      )}
    </div>
  );
}
