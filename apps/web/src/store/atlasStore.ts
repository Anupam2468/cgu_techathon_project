'use client';

import { create } from 'zustand';

export type ViewMode = 'brief' | 'analyst';
export type ThemeMode = 'light' | 'dark';
export type EvidenceTab = 'evidence' | 'ask';

interface AtlasState {
  viewMode: ViewMode;
  theme: ThemeMode;
  railCollapsed: boolean;
  drawerOpen: boolean;
  activeMetricId: string | null;
  activeEvidenceTab: EvidenceTab;
  cmdKOpen: boolean;
  setViewMode: (mode: ViewMode) => void;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setRailCollapsed: (collapsed: boolean) => void;
  toggleRail: () => void;
  openEvidence: (metricId?: string | null, tab?: EvidenceTab) => void;
  closeEvidence: () => void;
  setActiveEvidenceTab: (tab: EvidenceTab) => void;
  setCmdKOpen: (open: boolean) => void;
}

export const useAtlasStore = create<AtlasState>((set) => ({
  viewMode: 'analyst',
  theme: 'light',
  railCollapsed: false,
  drawerOpen: false,
  activeMetricId: 'gst_itc_fy26',
  activeEvidenceTab: 'evidence',
  cmdKOpen: false,
  setViewMode: (viewMode) => set({ viewMode }),
  setTheme: (theme) => set({ theme }),
  toggleTheme: () =>
    set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),
  setRailCollapsed: (railCollapsed) => set({ railCollapsed }),
  toggleRail: () => set((state) => ({ railCollapsed: !state.railCollapsed })),
  openEvidence: (metricId, tab = 'evidence') =>
    set((state) => ({
      drawerOpen: true,
      activeMetricId: metricId !== undefined ? metricId : state.activeMetricId,
      activeEvidenceTab: tab,
    })),
  closeEvidence: () => set({ drawerOpen: false }),
  setActiveEvidenceTab: (activeEvidenceTab) => set({ activeEvidenceTab }),
  setCmdKOpen: (cmdKOpen) => set({ cmdKOpen }),
}));
