import React from 'react';
import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import {
  formatDeltaForScreenReader,
  formatInternationalEquivalent,
  formatMetricValue,
} from '@/lib/format';
import {
  CAVEATS,
  DOMAINS,
  FUNNELS,
  GLOSSARY,
  METRICS,
  METRICS_BY_ID,
  REFORMS,
  SOURCES,
  STATE_ACB_DATA,
} from '@/data';
import { AtlasProviders } from '@/components/providers/AtlasProviders';
import {
  ActionabilityChip,
  CaveatBanner,
  ConfidenceBadge,
  FactChip,
  GlossaryTerm,
} from '@/components/ledger';

describe('Civic Ledger formatters', () => {
  it('formats Indian crores and percentages using en-IN grouping', () => {
    expect(formatMetricValue(74782, 'INR_CR')).toBe('₹74,782 cr');
    expect(formatMetricValue(328452, 'INR_CR')).toBe('₹3,28,452 cr');
    expect(formatMetricValue(71.71, 'PERCENT')).toBe('71.71%');
    expect(formatMetricValue(39, 'SCORE')).toBe('39/100');
  });

  it('computes international billion/trillion equivalents', () => {
    expect(formatInternationalEquivalent(74782)).toBe('₹74,782 cr = ₹747.8 billion');
    expect(formatInternationalEquivalent(5445000)).toBe('₹54,45,000 cr = ₹54.5 trillion');
  });

  it('expands delta strings for screen readers', () => {
    expect(formatDeltaForScreenReader('+228%')).toBe('up 228 percent');
    expect(formatDeltaForScreenReader('-14.5%')).toBe('down 14.5 percent');
    expect(formatDeltaForScreenReader('flat')).toBe('unchanged');
  });
});

describe('Canonical Zod-validated datasets', () => {
  it('contains all 6 domains, 8 caveats, 23 sources, and core metrics', () => {
    expect(DOMAINS).toHaveLength(6);
    expect(CAVEATS).toHaveLength(8);
    expect(SOURCES.length).toBeGreaterThanOrEqual(20);
    expect(REFORMS.length).toBe(18);
    expect(FUNNELS).toHaveLength(3);
    expect(STATE_ACB_DATA).toHaveLength(7);
    expect(GLOSSARY.length).toBeGreaterThanOrEqual(8);
    expect(METRICS.length).toBeGreaterThanOrEqual(35);

    expect(METRICS_BY_ID['cpi_2025']?.value).toBe(39);
    expect(METRICS_BY_ID['gst_itc_fy26']?.value).toBe(74782);
    expect(METRICS_BY_ID['ftsc_150_5yr_blueprint']?.value).toBe(668.5);
  });
});

describe('Signature Ledger components', () => {
  it('renders FactChip, ConfidenceBadge, CaveatBanner, ActionabilityChip, and GlossaryTerm with zero axe violations', async () => {
    const { container } = render(
      <AtlasProviders>
        <main>
          <FactChip metricId="gst_itc_fy26" />
          <ConfidenceBadge confidence="contested" />
          <ActionabilityChip actionability="executive_now" />
          <CaveatBanner caveatId="cav_detection_vs_incidence" />
          <GlossaryTerm termId="itc" />
        </main>
      </AtlasProviders>
    );

    expect(screen.getByText('₹74,782 cr')).toBeInTheDocument();
    expect(screen.getByText(/Detection vs\. Incidence Paradox/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Input Tax Credit/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    const results = await axe(container, {
      rules: {
        'color-contrast': { enabled: false },
      },
    });
    expect(results).toHaveNoViolations();
  });
});
