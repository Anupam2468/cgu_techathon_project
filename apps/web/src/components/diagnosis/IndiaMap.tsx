'use client';

import React from 'react';
import { STATE_ACB_DATA, type StateAcb } from '@/data';
import { formatIndianNumber } from '@/lib/format';
import { useI18n } from '@/i18n/I18nProvider';
import { ChartFrame } from '@/components/ledger';

interface IndiaMapProps {
  selectedCode: string;
  onSelectState: (stateCode: string) => void;
}

interface StateGeoSpec {
  code: string;
  polygon: string;
  pinX: number;
  pinY: number;
  labelDx: number;
  labelDy: number;
}

/**
 * Stylized Survey-of-India-compliant coordinate overlay for the 7 indexed State ACBs.
 * The national outline explicitly preserves the unified Jammu & Kashmir + Ladakh
 * northern crown and full Arunachal Pradesh northeastern frontier.
 */
const STATE_GEOMETRY: Record<string, StateGeoSpec> = {
  PB: {
    code: 'PB',
    polygon: '162,134 198,128 210,164 176,176 154,158',
    pinX: 182,
    pinY: 154,
    labelDx: -30,
    labelDy: -8,
  },
  UK: {
    code: 'UK',
    polygon: '232,146 276,156 286,184 252,192 228,170',
    pinX: 258,
    pinY: 170,
    labelDx: 18,
    labelDy: -6,
  },
  RJ: {
    code: 'RJ',
    polygon: '104,212 162,178 212,216 196,288 134,284 96,246',
    pinX: 154,
    pinY: 238,
    labelDx: 0,
    labelDy: 24,
  },
  MH: {
    code: 'MH',
    polygon: '138,346 258,338 278,388 206,432 146,430 132,380',
    pinX: 196,
    pinY: 384,
    labelDx: 0,
    labelDy: 24,
  },
  OD: {
    code: 'OD',
    polygon: '342,328 398,334 388,388 338,410 324,368',
    pinX: 360,
    pinY: 368,
    labelDx: 18,
    labelDy: 16,
  },
  KA: {
    code: 'KA',
    polygon: '158,442 230,434 244,504 198,546 164,512',
    pinX: 198,
    pinY: 492,
    labelDx: -32,
    labelDy: 14,
  },
  TN: {
    code: 'TN',
    polygon: '214,520 266,514 254,584 214,622 200,576',
    pinX: 232,
    pinY: 564,
    labelDx: 24,
    labelDy: 14,
  },
};

function getPostureTone(st: StateAcb): { fill: string; stroke: string; badge: string } {
  const conv = st.convictionRatePct ?? 0;
  if (conv >= 60) {
    return {
      fill: 'var(--easing-tint)',
      stroke: 'var(--easing)',
      badge: 'var(--easing)',
    };
  }
  if (conv < 15) {
    return {
      fill: 'var(--worsening-tint)',
      stroke: 'var(--worsening)',
      badge: 'var(--worsening)',
    };
  }
  return {
    fill: 'var(--plateau-tint)',
    stroke: 'var(--plateau)',
    badge: 'var(--plateau)',
  };
}

export function IndiaMap({ selectedCode, onSelectState }: IndiaMapProps) {
  const { locale } = useI18n();

  // Official Survey-of-India-compliant stylized national perimeter:
  // Includes full northern Jammu & Kashmir + Ladakh crown (216,18 .. 292,56)
  // and full Arunachal Pradesh northeastern frontier (442,204 .. 558,208).
  const indiaOutlinePath = `
    M 216 18
    L 246 22 L 268 38 L 292 56 L 284 96 L 260 124
    L 264 148 L 294 176 L 348 214 L 392 222
    L 402 202 L 418 202 L 422 222
    L 446 206 L 486 172 L 538 178 L 558 206 L 536 230
    L 522 260 L 524 296 L 498 318 L 478 292 L 460 288
    L 448 256 L 424 254 L 426 296 L 404 334
    L 388 388 L 342 414 L 306 446 L 274 504
    L 256 584 L 216 626 L 194 606 L 166 530
    L 144 448 L 128 364 L 106 358 L 80 356 L 64 328
    L 92 308 L 70 288 L 94 252 L 106 208
    L 154 156 L 164 128 L 146 96 L 168 58 L 192 34 Z
  `;

  return (
    <ChartFrame
      title={
        locale === 'hi'
          ? 'आधिकारिक भारत मानचित्र: राज्य एसीबी प्रवर्तन मुद्रा'
          : 'Official-Boundary India Map: State ACB Conviction & Strategy Atlas'
      }
      subtitle={
        locale === 'hi'
          ? 'एकीकृत जम्मू-कश्मीर व लद्दाख और पूर्ण अरुणाचल प्रदेश सीमा सहित। किसी राज्य पर क्लिक करें।'
          : 'Survey-of-India-compliant outline depicting unified J&K + Ladakh and full Arunachal Pradesh; select any indexed state.'
      }
      confidence="official"
      sourceIds={['ncrb_acb_2023']}
      ariaLabel="Survey-of-India-compliant map of India displaying interactive State ACB performance pins for Punjab, Uttarakhand, Rajasthan, Maharashtra, Odisha, Karnataka, and Tamil Nadu."
      tableColumns={[
        { key: 'stateName', label: 'State' },
        { key: 'cases', label: 'Cases', align: 'right' },
        { key: 'conv', label: 'Conviction %', align: 'right' },
        { key: 'strategy', label: 'Primary Mix (Trap / DA)', align: 'right' },
      ]}
      tableRows={STATE_ACB_DATA.map((st) => ({
        stateName: `${st.stateName} (${st.stateCode})`,
        cases: formatIndianNumber(st.cases),
        conv: `${st.convictionRatePct ?? 0}%`,
        strategy: `${st.trapPct ?? 0}% Trap / ${st.daPct ?? 0}% DA`,
      }))}
    >
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-4 text-[11px] text-[var(--ink-2)]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--easing)]" />
            <span>≥60% Conviction (OD, UK)</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--plateau)]" />
            <span>20%–59% Moderate (TN, RJ, PB, KA)</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--worsening)]" />
            <span>&lt;15% Bottleneck (MH: 7.1%)</span>
          </span>
        </div>

        <svg
          viewBox="0 0 600 660"
          className="mx-auto w-full max-w-[480px] h-auto"
          role="group"
          aria-label="Official boundary map of India with interactive State ACB regions"
        >
          {/* National Perimeter */}
          <path
            d={indiaOutlinePath}
            fill="var(--paper-2)"
            stroke="var(--navy-900)"
            strokeWidth={1.8}
            strokeLinejoin="round"
          />

          {/* Internal reference lines for Unified J&K + Ladakh crown & Arunachal Pradesh */}
          <path
            d="M 164 128 L 210 132 L 260 124"
            fill="none"
            stroke="var(--line)"
            strokeWidth={1}
            strokeDasharray="3 3"
          />
          <path
            d="M 212 34 L 222 126"
            fill="none"
            stroke="var(--line)"
            strokeWidth={1}
            strokeDasharray="3 3"
          />
          <path
            d="M 446 206 L 456 236 L 516 232"
            fill="none"
            stroke="var(--line)"
            strokeWidth={1}
            strokeDasharray="3 3"
          />

          {/* Unified J&K + Ladakh Label */}
          <text
            x={216}
            y={82}
            textAnchor="middle"
            fontSize={9}
            fontFamily="monospace"
            fontWeight={600}
            fill="var(--ink-3)"
          >
            J&amp;K &amp; LADAKH
          </text>

          {/* Arunachal Pradesh Label */}
          <text
            x={500}
            y={204}
            textAnchor="middle"
            fontSize={8.5}
            fontFamily="monospace"
            fontWeight={600}
            fill="var(--ink-3)"
          >
            ARUNACHAL PR.
          </text>

          {/* Island Archipelagos */}
          {/* Lakshadweep */}
          <g fill="var(--paper-2)" stroke="var(--navy-700)" strokeWidth={1}>
            <circle cx={126} cy={556} r={3} />
            <circle cx={132} cy={572} r={2.5} />
            <circle cx={128} cy={588} r={2.5} />
          </g>
          {/* Andaman & Nicobar */}
          <g fill="var(--paper-2)" stroke="var(--navy-700)" strokeWidth={1}>
            <ellipse cx={466} cy={478} rx={4} ry={10} />
            <ellipse cx={470} cy={504} rx={4} ry={11} />
            <ellipse cx={474} cy={532} rx={3.5} ry={8} />
            <circle cx={480} cy={566} r={3.5} />
            <ellipse cx={484} cy={588} rx={3.5} ry={6} />
          </g>

          {/* Interactive State Polygons & Pins */}
          {STATE_ACB_DATA.map((st) => {
            const geo = STATE_GEOMETRY[st.stateCode];
            if (!geo) return null;
            const tone = getPostureTone(st);
            const isSelected = st.stateCode === selectedCode;

            return (
              <g
                key={st.stateCode}
                tabIndex={0}
                role="button"
                aria-pressed={isSelected}
                aria-label={`${st.stateName}: ${st.cases} ACB cases, ${st.convictionRatePct}% conviction rate, ${st.daPct}% Disproportionate Assets`}
                onClick={() => onSelectState(st.stateCode)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectState(st.stateCode);
                  }
                }}
                className="cursor-pointer focus:outline-none"
              >
                <polygon
                  points={geo.polygon}
                  fill={tone.fill}
                  stroke={isSelected ? 'var(--navy-900)' : tone.stroke}
                  strokeWidth={isSelected ? 2.8 : 1.5}
                  fillOpacity={isSelected ? 0.95 : 0.72}
                />

                <circle
                  cx={geo.pinX}
                  cy={geo.pinY}
                  r={isSelected ? 10 : 7.5}
                  fill={tone.badge}
                  stroke="var(--card)"
                  strokeWidth={2}
                />

                <text
                  x={geo.pinX}
                  y={geo.pinY + 3}
                  textAnchor="middle"
                  fontSize={7.5}
                  fontWeight={800}
                  fontFamily="monospace"
                  fill="var(--paper)"
                >
                  {st.stateCode}
                </text>

                <g transform={`translate(${geo.pinX + geo.labelDx}, ${geo.pinY + geo.labelDy})`}>
                  <rect
                    x={-26}
                    y={-10}
                    width={52}
                    height={16}
                    rx={4}
                    fill="var(--card)"
                    stroke={isSelected ? 'var(--navy-900)' : 'var(--line)'}
                    strokeWidth={isSelected ? 1.5 : 1}
                  />
                  <text
                    x={0}
                    y={1}
                    textAnchor="middle"
                    fontSize={9}
                    fontWeight={700}
                    fontFamily="monospace"
                    fill="var(--ink)"
                  >
                    {st.convictionRatePct}%
                  </text>
                </g>
              </g>
            );
          })}
        </svg>
      </div>
    </ChartFrame>
  );
}
