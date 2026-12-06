'use client';

import React from 'react';
import { EvidenceLedger } from '@/components/prescribe/EvidenceLedger';
import { ProvenancePanel } from '@/components/prescribe/ProvenancePanel';
import { CAVEATS, GLOSSARY, SOURCES } from '@/data';
import { useI18n } from '@/i18n/I18nProvider';

export default function EvidencePage() {
  const { locale } = useI18n();

  return (
    <div className="space-y-8">
      <header className="border-b border-[var(--line)] pb-4 space-y-2">
        <p className="font-mono text-xs uppercase tracking-wider text-[var(--ink-3)]">
          {locale === 'hi'
            ? 'साक्ष्य रजिस्टर · स्रोत, सावधानियाँ और SHA-256 सत्यापन'
            : 'Tools & Evidence · Primary Ledger & Cryptographic Provenance'}
        </p>
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--ink)]">
          {locale === 'hi'
            ? `प्राथमिक स्रोत (${SOURCES.length}), ${CAVEATS.length} सावधानियाँ और शब्दावली`
            : `Sources Ledger (${SOURCES.length}), ${CAVEATS.length} Caveats, Glossary (${GLOSSARY.length}) & Provenance`}
        </h1>
        <p className="text-sm text-[var(--ink-2)] max-w-3xl">
          Inspect every underlying record, copy formatted citations, review methodological caveats
          before quoting headline figures, and verify dataset file hashes against the Java 21
          SHA-256 Merkle manifest.
        </p>
      </header>

      <ProvenancePanel />

      <EvidenceLedger />
    </div>
  );
}
