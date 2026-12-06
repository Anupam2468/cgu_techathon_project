'use client';

import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ActionabilityChip,
  CaveatBanner,
  ChartFrame,
  ConfidenceBadge,
  FactChip,
  GlossaryTerm,
} from '@/components/ledger';
import { GST_ITC_TREND } from '@/data';
import { formatInternationalEquivalent } from '@/lib/format';
import { useAtlasStore } from '@/store/atlasStore';

const SWATCHES = [
  { name: '--paper', hex: '#FAF8F5', role: 'Primary ledger canvas' },
  { name: '--paper-2', hex: '#F5F2EB', role: 'Secondary surface' },
  { name: '--card', hex: '#FFFFFF', role: 'Elevated ledger card' },
  { name: '--line', hex: '#E7E1D6', role: 'Hairline ledger rule' },
  { name: '--ink', hex: '#1C1917', role: 'Primary ink' },
  { name: '--ink-2', hex: '#57534E', role: 'Secondary ink' },
  { name: '--ink-3', hex: '#78716C', role: 'Metadata ink' },
  { name: '--navy-900', hex: '#14253D', role: 'Civic authority primary' },
  { name: '--navy-700', hex: '#1E3A5F', role: 'Interactive & focus ring' },
  { name: '--navy-100', hex: '#E6ECF4', role: 'Civic tint' },
  { name: '--worsening', hex: '#B42318', role: 'Worsening harm accent' },
  { name: '--plateau', hex: '#B45309', role: 'Plateau / stall accent' },
  { name: '--easing', hex: '#2E6F65', role: 'Easing / containment accent' },
  { name: '--contested', hex: '#6B5B95', role: 'Contested data accent' },
];

export default function DevShowcasePage() {
  const openEvidence = useAtlasStore((s) => s.openEvidence);

  return (
    <div className="space-y-8">
      <header className="border-b border-[var(--line)] pb-4 space-y-1">
        <p className="font-mono text-xs uppercase tracking-wider text-[var(--ink-3)]">
          Design System &amp; Primitive Verification
        </p>
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--ink)]">
          Civic Ledger Component &amp; Token Showcase
        </h1>
        <p className="text-sm text-[var(--ink-2)]">
          Every signature primitive is bound to Zod-validated canonical datasets. Click any{' '}
          <FactChip metricId="gst_itc_fy26" variant="inline" /> or{' '}
          <GlossaryTerm termId="itc" /> to inspect live drawer and tooltip interactions.
        </p>
      </header>

      {/* Token Swatches */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-[var(--ink)]">
          1. Civic Ledger Color Tokens
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-7">
          {SWATCHES.map((sw) => (
            <div
              key={sw.name}
              className="overflow-hidden rounded-lg border border-[var(--line)] bg-[var(--card)]"
            >
              <div
                className="h-12 w-full border-b border-[var(--line)]"
                style={{ backgroundColor: `var(${sw.name})` }}
              />
              <div className="p-2 space-y-0.5">
                <p className="font-mono text-[11px] font-bold text-[var(--ink)]">
                  {sw.name}
                </p>
                <p className="font-mono text-[10px] text-[var(--ink-3)]">{sw.hex}</p>
                <p className="text-[10px] text-[var(--ink-2)] leading-tight">
                  {sw.role}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-lg border border-[var(--contested)]/40 bg-contested-hatch p-3 text-xs text-[var(--ink)]">
          <strong>Contested Diagonal Hatch Pattern:</strong>{' '}
          <code>.bg-contested-hatch</code> and SVG <code>url(#contested-hatch)</code>{' '}
          visually distinguish disputed estimates (e.g. DBT savings{' '}
          <FactChip metricId="dbt_savings" variant="inline" />).
        </div>
      </section>

      {/* FactChips */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-[var(--ink)]">
          2. FactChip Cards &amp; Inline Citations
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <FactChip metricId="cpi_2025" />
          <FactChip metricId="gst_itc_fy26" />
          <FactChip metricId="dbt_savings" compactLakhCr />
          <FactChip metricId="ftsc_150_5yr_blueprint" />
        </div>
        <p className="text-xs text-[var(--ink-2)]">
          International equivalent helper example:{' '}
          <code className="font-mono">{formatInternationalEquivalent(74782)}</code>
        </p>
      </section>

      {/* ConfidenceBadge & ActionabilityChip & GlossaryTerm */}
      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-4 space-y-3">
          <h2 className="text-sm font-bold text-[var(--ink)]">
            3. ConfidenceBadge &amp; ActionabilityChip
          </h2>
          <div className="flex flex-wrap gap-2">
            <ConfidenceBadge confidence="official" />
            <ConfidenceBadge confidence="survey" />
            <ConfidenceBadge confidence="media" />
            <ConfidenceBadge confidence="derived" />
            <ConfidenceBadge confidence="contested" />
          </div>
          <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--line)]">
            <ActionabilityChip actionability="executive_now" />
            <ActionabilityChip actionability="needs_statute" />
            <ActionabilityChip actionability="needs_federal_bargain" />
          </div>
        </div>

        <div className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-4 space-y-3">
          <h2 className="text-sm font-bold text-[var(--ink)]">
            4. GlossaryTerm Popovers &amp; Ask the Atlas
          </h2>
          <p className="text-xs leading-relaxed text-[var(--ink-2)]">
            Enforcement bottlenecks span <GlossaryTerm termId="ecir" />,{' '}
            <GlossaryTerm termId="da_case" />, and{' '}
            <GlossaryTerm termId="auto_mutation" />, while courts need{' '}
            <GlossaryTerm termId="ftsc" /> capacity.
          </p>
          <button
            type="button"
            onClick={() => openEvidence('ed_convictions', 'ask')}
            className="inline-flex min-h-[36px] items-center rounded-lg bg-[var(--navy-900)] px-3 py-1.5 text-xs font-semibold text-[var(--paper)] hover:bg-[var(--navy-700)]"
          >
            Open EvidenceDrawer → Ask the Atlas
          </button>
        </div>
      </section>

      {/* CaveatBanner */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-[var(--ink)]">
          5. CaveatBanner
        </h2>
        <div className="grid gap-3 md:grid-cols-2">
          <CaveatBanner caveatId="cav_detection_vs_incidence" />
          <CaveatBanner caveatId="cav_acb_trap_bias" />
        </div>
      </section>

      {/* ChartFrame */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-[var(--ink)]">
          6. ChartFrame (Table Toggle + PNG/SVG Source Export)
        </h2>
        <ChartFrame
          title="Fake GST ITC detections more than doubled from ₹36,373 cr (FY24) to ₹74,782 cr (FY26)"
          subtitle="Gross fake Input Tax Credit detected (₹ cr) across 9,190 -> 30,162 cases (+228%)"
          confidence="official"
          sourceIds={['dggi_gst_fy26']}
          tableColumns={[
            { key: 'fy', label: 'Fiscal Year' },
            { key: 'valueCr', label: 'Value (₹ cr)', align: 'right' },
            { key: 'cases', label: 'Cases Detected', align: 'right' },
          ]}
          tableRows={GST_ITC_TREND.map((r) => ({
            fy: r.fy,
            valueCr: `₹${r.valueCr.toLocaleString('en-IN')} cr`,
            cases: r.cases.toLocaleString('en-IN'),
          }))}
        >
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={GST_ITC_TREND}
                margin={{ top: 10, right: 16, left: 8, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" />
                <XAxis dataKey="fy" stroke="var(--ink-2)" fontSize={12} />
                <YAxis stroke="var(--ink-2)" fontSize={12} />
                <Tooltip />
                <Bar dataKey="valueCr" name="Fake ITC (₹ cr)" fill="var(--worsening)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartFrame>
      </section>
    </div>
  );
}
