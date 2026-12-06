import React, { Suspense } from 'react';
import { StatesAtlasClient } from '@/components/diagnosis/StatesAtlasClient';

export default function StatesPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-6 text-sm text-[var(--ink-2)]">
          Loading State ACB Atlas…
        </div>
      }
    >
      <StatesAtlasClient />
    </Suspense>
  );
}
