import React from 'react';
import fs from 'node:fs';
import path from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { z } from 'zod';
import {
  CAVEATS,
  CaveatSchema,
  DOMAINS,
  DOMAINS_BY_ID,
  DomainSchema,
  FUNNELS,
  FunnelDatasetSchema,
  GLOSSARY,
  GlossaryTermSchema,
  KPI_TARGETS,
  KpiTargetSchema,
  METRICS,
  METRICS_BY_ID,
  MetricSchema,
  REFORMS,
  ReformSchema,
  SOURCES,
  SOURCES_BY_ID,
  SourceSchema,
  STATE_ACB_DATA,
  StateAcbSchema,
} from '@/data';
import {
  formatDeltaForScreenReader,
  formatInternationalEquivalent,
  formatMetricValue,
} from '@/lib/format';
import { AtlasProviders } from '@/components/providers/AtlasProviders';
import {
  CaveatBanner,
  ConfidenceBadge,
  FactChip,
} from '@/components/ledger';
import { CourtSimulator } from '@/components/prescribe/CourtSimulator';
import { PulseHomeClient } from '@/components/diagnosis/PulseHomeClient';
import AccountabilityPage from '@/app/accountability/page';

vi.mock('nuqs/adapters/next/app', async () => {
  const { NuqsTestingAdapter } = await import('nuqs/adapters/testing');
  return {
    NuqsAdapter: ({ children }: { children: React.ReactNode }) => (
      <NuqsTestingAdapter hasMemory>{children}</NuqsTestingAdapter>
    ),
  };
});

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => '/',
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

beforeAll(() => {
  if (typeof globalThis.ResizeObserver === 'undefined') {
    globalThis.ResizeObserver = class ResizeObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  }
});

describe('1. Zod schema & referential integrity across all datasets', () => {
  it('validates METRICS, SOURCES, DOMAINS, REFORMS, KPI_TARGETS, FUNNELS, STATE_ACB_DATA, CAVEATS, and GLOSSARY against Zod schemas', () => {
    expect(() => z.array(SourceSchema).parse(SOURCES)).not.toThrow();
    expect(() => z.array(DomainSchema).parse(DOMAINS)).not.toThrow();
    expect(() => z.array(MetricSchema).parse(METRICS)).not.toThrow();
    expect(() => z.array(ReformSchema).parse(REFORMS)).not.toThrow();
    expect(() => z.array(KpiTargetSchema).parse(KPI_TARGETS)).not.toThrow();
    expect(() => z.array(FunnelDatasetSchema).parse(FUNNELS)).not.toThrow();
    expect(() => z.array(StateAcbSchema).parse(STATE_ACB_DATA)).not.toThrow();
    expect(() => z.array(CaveatSchema).parse(CAVEATS)).not.toThrow();
    expect(() => z.array(GlossaryTermSchema).parse(GLOSSARY)).not.toThrow();
  });

  it('has zero dangling sourceIds, domainIds, or metricIds across all exported datasets', () => {
    for (const metric of METRICS) {
      for (const sourceId of metric.sourceIds) {
        expect(SOURCES_BY_ID[sourceId], `Metric ${metric.id} references unknown sourceId ${sourceId}`).toBeDefined();
      }
      for (const domainId of metric.domainIds) {
        expect(DOMAINS_BY_ID[domainId], `Metric ${metric.id} references unknown domainId ${domainId}`).toBeDefined();
      }
      for (const relatedId of metric.relatedMetricIds ?? []) {
        expect(METRICS_BY_ID[relatedId], `Metric ${metric.id} references unknown relatedMetricId ${relatedId}`).toBeDefined();
      }
    }

    for (const domain of DOMAINS) {
      expect(
        METRICS_BY_ID[domain.headlineMetricId],
        `Domain ${domain.id} references unknown headlineMetricId ${domain.headlineMetricId}`
      ).toBeDefined();
    }

    for (const reform of REFORMS) {
      expect(
        DOMAINS_BY_ID[reform.domainId],
        `Reform ${reform.id} references unknown domainId ${reform.domainId}`
      ).toBeDefined();
    }

    for (const kpi of KPI_TARGETS) {
      expect(
        DOMAINS_BY_ID[kpi.domainId],
        `KPI target ${kpi.id} references unknown domainId ${kpi.domainId}`
      ).toBeDefined();
      for (const sourceId of kpi.sourceIds) {
        expect(SOURCES_BY_ID[sourceId], `KPI target ${kpi.id} references unknown sourceId ${sourceId}`).toBeDefined();
      }
    }

    for (const funnel of FUNNELS) {
      for (const sourceId of funnel.sourceIds) {
        expect(SOURCES_BY_ID[sourceId], `Funnel ${funnel.id} references unknown sourceId ${sourceId}`).toBeDefined();
      }
    }

    for (const stateRow of STATE_ACB_DATA) {
      for (const sourceId of stateRow.sourceIds) {
        expect(SOURCES_BY_ID[sourceId], `State ${stateRow.stateCode} references unknown sourceId ${sourceId}`).toBeDefined();
      }
    }

    for (const caveat of CAVEATS) {
      for (const sourceId of caveat.sourceIds) {
        expect(SOURCES_BY_ID[sourceId], `Caveat ${caveat.id} references unknown sourceId ${sourceId}`).toBeDefined();
      }
      for (const metricId of caveat.metricIds) {
        expect(METRICS_BY_ID[metricId], `Caveat ${caveat.id} references unknown metricId ${metricId}`).toBeDefined();
      }
    }

    for (const entry of GLOSSARY) {
      for (const domainId of entry.domainIds ?? []) {
        expect(DOMAINS_BY_ID[domainId], `Glossary ${entry.id} references unknown domainId ${domainId}`).toBeDefined();
      }
      for (const metricId of entry.metricIds ?? []) {
        expect(METRICS_BY_ID[metricId], `Glossary ${entry.id} references unknown metricId ${metricId}`).toBeDefined();
      }
    }
  });
});

describe('2. Static route & component scan + en-IN formatters', () => {
  it('confirms all expected App Router pages, API endpoints, and component directories exist', () => {
    const srcRoot = path.resolve(__dirname, '..');
    const appDir = path.join(srcRoot, 'app');
    const componentsDir = path.join(srcRoot, 'components');

    const expectedRoutes = [
      'page.tsx',
      'layout.tsx',
      'diagnosis/page.tsx',
      'diagnosis/anatomy/page.tsx',
      'diagnosis/arenas/page.tsx',
      'diagnosis/velocity/page.tsx',
      'states/page.tsx',
      'accountability/page.tsx',
      'blueprint/page.tsx',
      'blueprint/[domainId]/page.tsx',
      'roadmap/page.tsx',
      'evidence/page.tsx',
      'api/ask-atlas/route.ts',
      'api/metrics/route.ts',
      'api/sources/route.ts',
      'api/domains/route.ts',
      'api/reforms/route.ts',
      'api/funnels/route.ts',
      'api/states/route.ts',
      'api/caveats/route.ts',
    ];

    for (const rel of expectedRoutes) {
      const fullPath = path.join(appDir, rel);
      expect(fs.existsSync(fullPath), `Missing route file: src/app/${rel}`).toBe(true);
    }

    const expectedComponentDirs = ['ledger', 'diagnosis', 'prescribe', 'shell', 'providers'];
    for (const dir of expectedComponentDirs) {
      const fullDir = path.join(componentsDir, dir);
      expect(fs.existsSync(fullDir), `Missing component dir: src/components/${dir}`).toBe(true);
      const files = fs.readdirSync(fullDir).filter((f) => f.endsWith('.tsx') || f.endsWith('.ts'));
      expect(files.length).toBeGreaterThan(0);
    }
  });

  it('verifies en-IN formatter, international equivalent, and accessible delta strings', () => {
    expect(formatMetricValue(74782, 'INR_CR')).toBe('₹74,782 cr');
    expect(formatInternationalEquivalent(74782)).toContain('billion');
    expect(formatInternationalEquivalent(74782)).toBe('₹74,782 cr = ₹747.8 billion');
    expect(formatDeltaForScreenReader('+228%')).toBe('up 228 percent');
    expect(formatDeltaForScreenReader('-14.5% YoY')).toBe('down 14.5 percent year over year');
    expect(formatDeltaForScreenReader('flat')).toBe('unchanged');
  });
});

describe('3. CourtSimulator exact formula verification', () => {
  it('computes 150 courts * 5 yrs * 0.891 = ₹668.25 cr and 0.89% of ₹74,782 cr', () => {
    expect(150 * 5 * 0.891).toBeCloseTo(668.25, 2);
    expect(((150 * 5 * 0.891) / 74782) * 100).toBeCloseTo(0.8936, 2);

    render(
      <AtlasProviders>
        <main>
          <CourtSimulator />
        </main>
      </AtlasProviders>
    );

    expect(screen.getByText('150')).toBeInTheDocument();
    expect(screen.getByText('₹668.25 cr')).toBeInTheDocument();
    expect(screen.getAllByText('0.89%').length).toBeGreaterThanOrEqual(1);

    const pmlaSlider = screen.getByLabelText(/Exclusive PMLA Courts/i) as HTMLInputElement;
    fireEvent.change(pmlaSlider, { target: { value: '100' } });
    expect(screen.getByText('100 PMLA + 100 CBI')).toBeInTheDocument();
    expect(screen.getByText('₹891 cr')).toBeInTheDocument();
  });
});

describe('4. Render & vitest-axe (0 violations) across signature widgets & views', () => {
  const axeOptions = {
    rules: {
      'color-contrast': { enabled: false },
    },
  };

  it('has zero axe violations on FactChip, ConfidenceBadge, CaveatBanner, and CourtSimulator', async () => {
    const { container } = render(
      <AtlasProviders>
        <main>
          <FactChip metricId="gst_itc_fy26" />
          <ConfidenceBadge confidence="official" />
          <CaveatBanner caveatId="cav_detection_vs_incidence" />
          <CourtSimulator />
        </main>
      </AtlasProviders>
    );

    const results = await axe(container, axeOptions);
    expect(results).toHaveNoViolations();
  });

  it('has zero axe violations on PulseHomeClient', async () => {
    const { container } = render(
      <AtlasProviders>
        <main>
          <PulseHomeClient />
        </main>
      </AtlasProviders>
    );

    const results = await axe(container, axeOptions);
    expect(results).toHaveNoViolations();
  });

  it('has zero axe violations on AccountabilityPage (FunnelChart + CourtSimulator)', async () => {
    const { container } = render(
      <AtlasProviders>
        <main>
          <AccountabilityPage />
        </main>
      </AtlasProviders>
    );

    expect(
      screen.getByText(/Enforcement Funnels & Court Capacity Simulator/i)
    ).toBeInTheDocument();

    const results = await axe(container, axeOptions);
    expect(results).toHaveNoViolations();
  });
});
