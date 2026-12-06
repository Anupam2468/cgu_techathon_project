import React from 'react';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { AtlasProviders } from '@/components/providers/AtlasProviders';
import { PulseHomeClient } from '@/components/diagnosis/PulseHomeClient';
import { DiagnosisOverviewClient } from '@/components/diagnosis/DiagnosisOverviewClient';
import { ThreeTierDiagram } from '@/components/diagnosis/ThreeTierDiagram';
import { ArenasClient } from '@/components/diagnosis/ArenasClient';
import { VelocityClient } from '@/components/diagnosis/VelocityClient';
import { StatesAtlasClient } from '@/components/diagnosis/StatesAtlasClient';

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

describe('Act I & Pulse & States UI', () => {
  it('renders PulseHomeClient with CPI gauge, caveats, divergence strip, 1000-dot funnel, and cost ratio without axe violations', async () => {
    const { container } = render(
      <AtlasProviders>
        <main>
          <PulseHomeClient />
        </main>
      </AtlasProviders>
    );

    expect(
      screen.getByText(/India built world-class digital rails\. The ceiling is institutional\./i)
    ).toBeInTheDocument();
    expect(screen.getAllByText('39/100').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/0\.89%/).length).toBeGreaterThanOrEqual(1);
    expect(
      screen.getByText(/Of every 1,000 ED money-laundering cases registered, about 7 reach a completed trial/i)
    ).toBeInTheDocument();

    const results = await axe(container, {
      rules: {
        'color-contrast': { enabled: false },
      },
    });
    expect(results).toHaveNoViolations();
  });

  it('renders DiagnosisOverviewClient and ThreeTierDiagram with interactive tiers and 4 bypass hotspots', () => {
    render(
      <AtlasProviders>
        <main>
          <DiagnosisOverviewClient />
          <ThreeTierDiagram />
        </main>
      </AtlasProviders>
    );

    expect(screen.getByText(/The Structural Bifurcation/i)).toBeInTheDocument();

    const macroBtn = screen.getByRole('button', { name: /Select Macro Tier/i });
    fireEvent.click(macroBtn);
    expect(screen.getAllByText(/Macro Tier · Political & Corporate Capture/i).length).toBeGreaterThanOrEqual(1);

    const bypassBtn = screen.getByRole('button', { name: /B4/i });
    fireEvent.click(bypassBtn);
    expect(screen.getByText(/Hotspot B4/i)).toBeInTheDocument();
  });

  it('renders ArenasClient with 7 arenas, CVC chart, and State ACB skew table toggle', () => {
    render(
      <AtlasProviders>
        <main>
          <ArenasClient />
        </main>
      </AtlasProviders>
    );

    const tabs = screen.getAllByRole('tab');
    expect(tabs).toHaveLength(7);

    fireEvent.click(screen.getByRole('tab', { name: /Political Finance/i }));
    expect(screen.getByText(/ARENA 07/i)).toBeInTheDocument();

    const tableButtons = screen.getAllByRole('button', { name: /View as table/i });
    expect(tableButtons.length).toBeGreaterThanOrEqual(2);
    fireEvent.click(tableButtons[0]!);
    expect(screen.getByText(/Public Sector Banks \(PSBs\)/i)).toBeInTheDocument();
  });

  it('renders VelocityClient with GST trend, Bank Fraud contested-hatch chart, and tokenisation contrast', () => {
    render(
      <AtlasProviders>
        <main>
          <VelocityClient />
        </main>
      </AtlasProviders>
    );

    expect(screen.getByText(/Fake GST ITC Detection Surge/i)).toBeInTheDocument();
    expect(screen.getByText(/Bank Fraud Surge Driven by Legacy Reclassifications/i)).toBeInTheDocument();
    expect(screen.getByText(/Easing & Tokenisation Gains/i)).toBeInTheDocument();
  });

  it('renders StatesAtlasClient with mandatory #4 caveat, Survey-of-India IndiaMap, scatter, and sortable table', async () => {
    const { container } = render(
      <AtlasProviders>
        <main>
          <StatesAtlasClient />
        </main>
      </AtlasProviders>
    );

    expect(
      screen.getByText(/Registration reflects enforcement posture, not underlying corruption/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/J&K & LADAKH/i)).toBeInTheDocument();
    expect(screen.getByText(/ARUNACHAL PR\./i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Odisha: 215 ACB cases/i }));
    expect(screen.getAllByText(/80% Disproportionate Assets focus/i).length).toBeGreaterThanOrEqual(1);

    const results = await axe(container, {
      rules: {
        'color-contrast': { enabled: false },
      },
    });
    expect(results).toHaveNoViolations();
  });
});
