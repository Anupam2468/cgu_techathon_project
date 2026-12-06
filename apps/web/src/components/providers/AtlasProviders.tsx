'use client';

import React, { useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { NuqsAdapter } from 'nuqs/adapters/next/app';
import { I18nProvider } from '@/i18n/I18nProvider';
import type { Locale } from '@/i18n/dictionaries';
import { useAtlasStore } from '@/store/atlasStore';
import { ContestedHatchDefs } from '@/components/ledger/ContestedHatchDefs';

export function AtlasProviders({
  children,
  initialLocale = 'en',
}: {
  children: React.ReactNode;
  initialLocale?: Locale;
}) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 5 * 60 * 1000,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  const theme = useAtlasStore((s) => s.theme);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  return (
    <QueryClientProvider client={queryClient}>
      <NuqsAdapter>
        <I18nProvider initialLocale={initialLocale}>
          <ContestedHatchDefs />
          {children}
        </I18nProvider>
      </NuqsAdapter>
    </QueryClientProvider>
  );
}
