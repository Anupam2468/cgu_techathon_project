'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Activity,
  BarChart3,
  BookOpen,
  Building2,
  ChevronLeft,
  ChevronRight,
  Compass,
  FileCheck2,
  Filter,
  FlaskConical,
  Layers,
  Map,
  Menu,
  Moon,
  Route as RouteIcon,
  Search,
  ShieldAlert,
  Sun,
  X,
} from 'lucide-react';
import { useI18n } from '@/i18n/I18nProvider';
import { useAtlasStore } from '@/store/atlasStore';
import { cn } from '@/lib/cn';
import { CmdKPalette, EvidenceDrawer } from '@/components/ledger';

interface NavItem {
  href: string;
  labelKey:
    | 'pulse'
    | 'diagnosis'
    | 'anatomy'
    | 'arenas'
    | 'velocity'
    | 'accountability'
    | 'blueprint'
    | 'roadmap'
    | 'states'
    | 'evidence'
    | 'dev';
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_GROUPS: {
  groupKey: 'groupDiagnose' | 'groupPrescribe' | 'groupTools';
  items: NavItem[];
}[] = [
  {
    groupKey: 'groupDiagnose',
    items: [
      { href: '/', labelKey: 'pulse', icon: Activity },
      { href: '/diagnosis', labelKey: 'diagnosis', icon: Compass },
      { href: '/diagnosis/anatomy', labelKey: 'anatomy', icon: Layers },
      { href: '/diagnosis/arenas', labelKey: 'arenas', icon: Building2 },
      { href: '/diagnosis/velocity', labelKey: 'velocity', icon: BarChart3 },
      { href: '/accountability', labelKey: 'accountability', icon: Filter },
    ],
  },
  {
    groupKey: 'groupPrescribe',
    items: [
      { href: '/blueprint', labelKey: 'blueprint', icon: ShieldAlert },
      { href: '/roadmap', labelKey: 'roadmap', icon: RouteIcon },
    ],
  },
  {
    groupKey: 'groupTools',
    items: [
      { href: '/states', labelKey: 'states', icon: Map },
      { href: '/evidence', labelKey: 'evidence', icon: FileCheck2 },
      { href: '/dev', labelKey: 'dev', icon: FlaskConical },
    ],
  },
];

function buildBreadcrumb(pathname: string, nav: Record<string, string>): string[] {
  if (pathname === '/') return [nav.pulse ?? 'National Pulse'];
  const parts = pathname.split('/').filter(Boolean);
  const labelMap: Record<string, string> = {
    diagnosis: nav.diagnosis ?? 'Diagnosis',
    anatomy: nav.anatomy ?? 'Anatomy',
    arenas: nav.arenas ?? 'Arenas',
    velocity: nav.velocity ?? 'Velocity',
    accountability: nav.accountability ?? 'Accountability',
    blueprint: nav.blueprint ?? 'Blueprint',
    roadmap: nav.roadmap ?? 'Roadmap',
    states: nav.states ?? 'States',
    evidence: nav.evidence ?? 'Evidence',
    dev: nav.dev ?? 'Showcase',
  };
  return parts.map((p) => labelMap[p] ?? p.toUpperCase());
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '/';
  const { locale, toggleLocale, t } = useI18n();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const railCollapsed = useAtlasStore((s) => s.railCollapsed);
  const toggleRail = useAtlasStore((s) => s.toggleRail);
  const viewMode = useAtlasStore((s) => s.viewMode);
  const setViewMode = useAtlasStore((s) => s.setViewMode);
  const theme = useAtlasStore((s) => s.theme);
  const toggleTheme = useAtlasStore((s) => s.toggleTheme);
  const drawerOpen = useAtlasStore((s) => s.drawerOpen);
  const openEvidence = useAtlasStore((s) => s.openEvidence);
  const closeEvidence = useAtlasStore((s) => s.closeEvidence);
  const setCmdKOpen = useAtlasStore((s) => s.setCmdKOpen);

  const breadcrumbs = buildBreadcrumb(pathname, t.nav);

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    if (href === '/diagnosis') return pathname === '/diagnosis';
    if (href === '/blueprint') {
      return pathname === '/blueprint' || pathname.startsWith('/blueprint/');
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const isMobileTabActive = (href: string) => {
    if (href === '/') return pathname === '/';
    if (href === '/blueprint') {
      return (
        pathname === '/blueprint' ||
        pathname.startsWith('/blueprint/') ||
        pathname.startsWith('/roadmap')
      );
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const renderNavContent = (collapsed: boolean, onNavigate?: () => void) => (
    <nav aria-label="Primary Atlas Navigation" className="flex-1 overflow-y-auto px-2.5 py-4 space-y-5">
      {NAV_GROUPS.map((group) => (
        <div key={group.groupKey} className="space-y-1">
          {!collapsed && (
            <p className="px-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-[var(--ink-3)]">
              {t.nav[group.groupKey]}
            </p>
          )}
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              const label = t.nav[item.labelKey];
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    title={collapsed ? label : undefined}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex min-h-[40px] items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium transition',
                      active
                        ? 'bg-[var(--navy-900)] text-[var(--paper)] shadow-xs'
                        : 'text-[var(--ink-2)] hover:bg-[var(--paper-2)] hover:text-[var(--ink)]',
                      collapsed && 'justify-center px-0'
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {!collapsed && <span className="truncate">{label}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      <a
        href="#atlas-main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[var(--navy-900)] focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-[var(--paper)]"
      >
        Skip to main content
      </a>

      {/* Desktop Left Rail (>=1280px / xl) */}
      <aside
        className={cn(
          'hidden xl:flex xl:flex-col xl:sticky xl:top-0 xl:h-screen xl:shrink-0 border-r border-[var(--line)] bg-[var(--card)] transition-all duration-200',
          railCollapsed ? 'w-[72px]' : 'w-[248px]'
        )}
      >
        <div className="flex h-14 items-center justify-between border-b border-[var(--line)] px-3">
          {!railCollapsed && (
            <Link href="/" className="min-w-0">
              <span className="block truncate text-sm font-extrabold tracking-tight text-[var(--navy-900)]">
                {t.appName}
              </span>
              <span className="block truncate text-[10px] font-medium text-[var(--ink-3)]">
                Civic Ledger
              </span>
            </Link>
          )}
          <button
            type="button"
            onClick={toggleRail}
            aria-label={railCollapsed ? t.topBar.expandRail : t.topBar.collapseRail}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[var(--line)] bg-[var(--paper)] text-[var(--ink-2)] hover:text-[var(--ink)]"
          >
            {railCollapsed ? (
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {renderNavContent(railCollapsed)}
      </aside>

      {/* Tablet / Mobile Slide-Over Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex xl:hidden">
          <div
            aria-hidden="true"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/40"
          />
          <aside className="relative z-10 flex w-[264px] flex-col border-r border-[var(--line)] bg-[var(--card)] shadow-xl">
            <div className="flex h-14 items-center justify-between border-b border-[var(--line)] px-3.5">
              <span className="text-sm font-extrabold text-[var(--navy-900)]">
                {t.appName}
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[var(--line)] text-[var(--ink-2)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            {renderNavContent(false, () => setMobileMenuOpen(false))}
          </aside>
        </div>
      )}

      {/* Main Column (pushes at >=1440px when EvidenceDrawer is open) */}
      <div
        className={cn(
          'flex min-w-0 flex-1 flex-col transition-[padding] duration-200',
          drawerOpen && '2xl:pr-[400px]'
        )}
      >
        {/* Sticky Top Bar */}
        <header className="sticky top-0 z-30 flex min-h-[56px] flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] bg-[var(--paper)]/95 px-4 py-2 backdrop-blur-sm sm:px-6">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--card)] text-[var(--ink)] xl:hidden"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs min-w-0">
              <span className="hidden sm:inline font-semibold text-[var(--navy-700)]">
                {t.appName}
              </span>
              {breadcrumbs.map((crumb, idx) => (
                <React.Fragment key={`${crumb}-${idx}`}>
                  <span className="hidden sm:inline text-[var(--ink-3)]">/</span>
                  <span className="truncate font-semibold text-[var(--ink)]">
                    {crumb}
                  </span>
                </React.Fragment>
              ))}
            </nav>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {/* Cmd+K Search */}
            <button
              type="button"
              onClick={() => setCmdKOpen(true)}
              aria-label="Open quick search (Command K)"
              className="inline-flex min-h-[36px] items-center gap-2 rounded-lg border border-[var(--line)] bg-[var(--card)] px-2.5 py-1 text-xs text-[var(--ink-2)] transition hover:border-[var(--navy-700)] hover:text-[var(--ink)]"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden md:inline">Search</span>
              <kbd className="hidden sm:inline rounded border border-[var(--line)] bg-[var(--paper-2)] px-1 py-0.5 font-mono text-[10px]">
                ⌘K
              </kbd>
            </button>

            {/* Brief | Analyst Toggle */}
            <div
              role="group"
              aria-label="Reading depth mode"
              className="hidden sm:inline-flex rounded-lg border border-[var(--line)] bg-[var(--paper-2)] p-0.5"
            >
              <button
                type="button"
                aria-pressed={viewMode === 'brief'}
                onClick={() => setViewMode('brief')}
                className={cn(
                  'rounded-md px-2.5 py-1 text-xs font-semibold transition',
                  viewMode === 'brief'
                    ? 'bg-[var(--card)] text-[var(--navy-900)] shadow-xs'
                    : 'text-[var(--ink-3)] hover:text-[var(--ink)]'
                )}
              >
                {t.topBar.briefMode}
              </button>
              <button
                type="button"
                aria-pressed={viewMode === 'analyst'}
                onClick={() => setViewMode('analyst')}
                className={cn(
                  'rounded-md px-2.5 py-1 text-xs font-semibold transition',
                  viewMode === 'analyst'
                    ? 'bg-[var(--card)] text-[var(--navy-900)] shadow-xs'
                    : 'text-[var(--ink-3)] hover:text-[var(--ink)]'
                )}
              >
                {t.topBar.analystMode}
              </button>
            </div>

            {/* EN / हिं Toggle */}
            <button
              type="button"
              onClick={toggleLocale}
              aria-label="Toggle language between English and Hindi"
              className="inline-flex min-h-[36px] items-center rounded-lg border border-[var(--line)] bg-[var(--card)] px-2.5 py-1 font-mono text-xs font-semibold text-[var(--ink)] transition hover:border-[var(--navy-700)]"
            >
              {locale === 'en' ? 'EN / हिं' : 'हिं / EN'}
            </button>

            {/* Light / Dark Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--card)] text-[var(--ink-2)] transition hover:border-[var(--navy-700)] hover:text-[var(--ink)]"
            >
              {theme === 'light' ? (
                <Moon className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Sun className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            {/* Evidence Drawer Toggle */}
            <button
              type="button"
              onClick={() => (drawerOpen ? closeEvidence() : openEvidence(undefined, 'evidence'))}
              aria-expanded={drawerOpen}
              className={cn(
                'inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition',
                drawerOpen
                  ? 'border-[var(--navy-900)] bg-[var(--navy-900)] text-[var(--paper)]'
                  : 'border-[var(--line)] bg-[var(--card)] text-[var(--navy-900)] hover:border-[var(--navy-700)]'
              )}
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{t.topBar.evidenceDrawer}</span>
            </button>
          </div>
        </header>

        {/* Main Canvas (max-width 1120px) */}
        <main
          id="atlas-main"
          className="mx-auto w-full max-w-[1120px] flex-1 px-4 py-6 pb-24 sm:px-6 md:pb-10"
        >
          {children}
        </main>
      </div>

      {/* Mobile Bottom Tab Bar (<768px / md:hidden) */}
      <nav
        aria-label="Mobile quick navigation"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-[var(--line)] bg-[var(--card)]/95 backdrop-blur-sm md:hidden"
      >
        {[
          { href: '/', label: t.mobileTabs.pulse, icon: Activity },
          { href: '/diagnosis', label: t.mobileTabs.diagnose, icon: Compass },
          { href: '/blueprint', label: t.mobileTabs.prescribe, icon: ShieldAlert },
          { href: '/states', label: t.mobileTabs.states, icon: Map },
          { href: '/evidence', label: t.mobileTabs.evidence, icon: FileCheck2 },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = isMobileTabActive(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex min-h-[52px] flex-col items-center justify-center gap-1 px-1 py-1.5 text-[11px] font-medium',
                active
                  ? 'text-[var(--navy-900)] font-bold'
                  : 'text-[var(--ink-3)]'
              )}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </nav>

      <EvidenceDrawer />
      <CmdKPalette />
    </div>
  );
}
