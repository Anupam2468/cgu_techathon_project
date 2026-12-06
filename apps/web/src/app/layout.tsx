import type { Metadata } from 'next';
import './globals.css';
import { AtlasProviders } from '@/components/providers/AtlasProviders';
import { AppShell } from '@/components/shell/AppShell';

export const metadata: Metadata = {
  title: 'India Integrity Atlas — Civic Ledger',
  description:
    'Evidence-grounded anti-corruption diagnostic and 6-domain institutional reform blueprint for India.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <AtlasProviders>
          <AppShell>{children}</AppShell>
        </AtlasProviders>
      </body>
    </html>
  );
}
