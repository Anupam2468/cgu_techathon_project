import React, { Suspense } from 'react';
import { ArenasClient } from '@/components/diagnosis/ArenasClient';

export default function DiagnosisArenasPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-6 text-sm text-[var(--ink-2)]">
          Loading 7 High-Risk Arenas…
        </div>
      }
    >
      <ArenasClient />
    </Suspense>
  );
}
