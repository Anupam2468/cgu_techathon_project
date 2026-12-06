'use client';

import React from 'react';
import {
  CartesianGrid,
  Cell,
  LabelList,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts';
import { STATE_ACB_DATA, type StateAcb } from '@/data';
import { formatIndianNumber } from '@/lib/format';
import { useI18n } from '@/i18n/I18nProvider';
import { ChartFrame } from '@/components/ledger';

interface StateScatterProps {
  selectedCode: string;
  onSelectState: (stateCode: string) => void;
}

function getStateColor(state: StateAcb): string {
  const conv = state.convictionRatePct ?? 0;
  if (conv >= 60) return 'var(--easing)';
  if (conv < 15) return 'var(--worsening)';
  return 'var(--plateau)';
}

export function StateScatter({ selectedCode, onSelectState }: StateScatterProps) {
  const { locale } = useI18n();

  const points = STATE_ACB_DATA.map((st) => ({
    ...st,
    conv: st.convictionRatePct ?? 0,
    da: st.daPct ?? 10,
    labelTag: `${st.stateCode} (${st.convictionRatePct ?? 0}%)`,
  }));

  const mh = STATE_ACB_DATA.find((s) => s.stateCode === 'MH');
  const od = STATE_ACB_DATA.find((s) => s.stateCode === 'OD');
  const uk = STATE_ACB_DATA.find((s) => s.stateCode === 'UK');

  return (
    <ChartFrame
      title={
        locale === 'hi'
          ? 'राज्य एसीबी मामले बनाम दोषसिद्धि दर (%)'
          : 'State ACB Caseload vs. Conviction Rate (%)'
      }
      subtitle={
        locale === 'hi'
          ? `महाराष्ट्र (${mh?.cases} मामले / ${mh?.convictionRatePct}%), ओडिशा (${od?.convictionRatePct}% / ${od?.daPct}% DA), उत्तराखंड (${uk?.convictionRatePct}%)`
          : `Contrasting high-volume trap dockets (MH: ${mh?.cases} cases / ${mh?.convictionRatePct}%) against Odisha (${od?.convictionRatePct}% / ${od?.daPct}% DA) & Uttarakhand (${uk?.convictionRatePct}%).`
      }
      confidence="official"
      sourceIds={['ncrb_acb_2023']}
      ariaLabel="Scatter plot of State ACB cases vs conviction rate percentage across 7 states, highlighting Maharashtra (721 cases, 7.1% conviction), Odisha (215 cases, 65.0% conviction), and Uttarakhand (49 cases, 85.7% conviction)."
      tableColumns={[
        { key: 'state', label: 'State' },
        { key: 'cases', label: 'Cases', align: 'right' },
        { key: 'conv', label: 'Conviction %', align: 'right' },
        { key: 'trap', label: 'Trap %', align: 'right' },
        { key: 'da', label: 'DA %', align: 'right' },
      ]}
      tableRows={STATE_ACB_DATA.map((st) => ({
        state: `${st.stateName} (${st.stateCode})`,
        cases: formatIndianNumber(st.cases),
        conv: st.convictionRatePct !== null ? `${st.convictionRatePct}%` : '—',
        trap: st.trapPct !== null ? `${st.trapPct}%` : '—',
        da: st.daPct !== null ? `${st.daPct}%` : '—',
      }))}
    >
      <div className="space-y-3">
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height={300} minWidth={240}>
            <ScatterChart margin={{ top: 18, right: 28, left: 4, bottom: 16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" />
              <XAxis
                type="number"
                dataKey="cases"
                name="ACB Cases"
                domain={[0, 800]}
                tick={{ fontSize: 11, fill: 'var(--ink-3)' }}
                label={{
                  value: 'ACB Cases Registered',
                  position: 'insideBottom',
                  offset: -8,
                  fontSize: 11,
                  fill: 'var(--ink-2)',
                }}
              />
              <YAxis
                type="number"
                dataKey="conv"
                name="Conviction Rate (%)"
                domain={[0, 100]}
                tick={{ fontSize: 11, fill: 'var(--ink-3)' }}
                tickFormatter={(v) => `${v}%`}
              />
              <ZAxis type="number" dataKey="da" range={[110, 420]} name="DA Share %" />
              <ReferenceLine
                y={50}
                stroke="var(--ink-3)"
                strokeDasharray="4 4"
                label={{ value: '50% Conviction', position: 'insideTopRight', fontSize: 10, fill: 'var(--ink-3)' }}
              />
              <Tooltip
                cursor={{ strokeDasharray: '3 3' }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const st = payload[0]?.payload as StateAcb | undefined;
                  if (!st) return null;
                  return (
                    <div className="rounded-lg border border-[var(--line)] bg-[var(--card)] p-2.5 text-xs shadow-md space-y-1">
                      <p className="font-bold text-[var(--ink)]">
                        {st.stateName} ({st.stateCode})
                      </p>
                      <p className="font-mono text-[var(--ink-2)]">
                        Cases: {formatIndianNumber(st.cases)} · Conv: {st.convictionRatePct}%
                      </p>
                      <p className="font-mono text-[var(--ink-3)]">
                        Trap: {st.trapPct}% · DA: {st.daPct}%
                      </p>
                    </div>
                  );
                }}
              />
              <Scatter
                name="State ACBs"
                data={points}
                onClick={(entry) => {
                  const code = (entry as unknown as StateAcb | undefined)?.stateCode;
                  if (code) onSelectState(code);
                }}
                className="cursor-pointer"
              >
                {points.map((st) => {
                  const isSelected = st.stateCode === selectedCode;
                  return (
                    <Cell
                      key={st.stateCode}
                      fill={getStateColor(st)}
                      stroke={isSelected ? 'var(--navy-900)' : 'var(--card)'}
                      strokeWidth={isSelected ? 3 : 1.5}
                      fillOpacity={isSelected ? 1 : 0.85}
                    />
                  );
                })}
                <LabelList
                  dataKey="labelTag"
                  position="top"
                  style={{ fontSize: 10, fontWeight: 700, fill: 'var(--ink)' }}
                />
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </div>

        <p className="text-[11px] text-[var(--ink-3)]">
          {locale === 'hi'
            ? 'बुलबुले का आकार DA (आय से अधिक संपत्ति) मामलों का अनुपात दर्शाता है। किसी भी राज्य बिंदु पर क्लिक करें।'
            : 'Bubble size encodes Disproportionate Assets (DA) share. Click any state point to inspect details.'}
        </p>
      </div>
    </ChartFrame>
  );
}
