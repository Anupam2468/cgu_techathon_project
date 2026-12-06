'use client';

import React, { useEffect, useState } from 'react';
import { Check, Copy, RefreshCw, ShieldAlert, ShieldCheck } from 'lucide-react';
import { formatIndianNumber } from '@/lib/format';

interface FileDigest {
  path: string;
  sha256: string;
  bytes: number;
}

interface VerificationManifest {
  generatedAt: string;
  algorithm: string;
  rootDir: string;
  fileCount: number;
  merkleRoot: string;
  verified: boolean;
  files: FileDigest[];
}

export function ProvenancePanel() {
  const [status, setStatus] = useState<'loading' | 'ready' | 'pending'>('loading');
  const [manifest, setManifest] = useState<VerificationManifest | null>(null);
  const [copiedRoot, setCopiedRoot] = useState(false);

  const fetchManifest = async (): Promise<{
    nextStatus: 'ready' | 'pending';
    nextManifest: VerificationManifest | null;
  }> => {
    try {
      const res = await fetch('/manifest.sha256.json', { cache: 'no-store' });
      if (!res.ok) {
        return { nextStatus: 'pending', nextManifest: null };
      }
      const data = (await res.json()) as VerificationManifest;
      if (!data || !data.merkleRoot || !Array.isArray(data.files)) {
        return { nextStatus: 'pending', nextManifest: null };
      }
      return { nextStatus: 'ready', nextManifest: data };
    } catch {
      return { nextStatus: 'pending', nextManifest: null };
    }
  };

  const loadManifest = async () => {
    setStatus('loading');
    const { nextStatus, nextManifest } = await fetchManifest();
    setManifest(nextManifest);
    setStatus(nextStatus);
  };

  useEffect(() => {
    let active = true;
    void fetchManifest().then(({ nextStatus, nextManifest }) => {
      if (!active) return;
      setManifest(nextManifest);
      setStatus(nextStatus);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleCopyRoot = async () => {
    if (!manifest?.merkleRoot) return;
    try {
      await navigator.clipboard.writeText(manifest.merkleRoot);
      setCopiedRoot(true);
      setTimeout(() => setCopiedRoot(false), 1800);
    } catch {
      // Clipboard blocked in non-HTTPS test context
    }
  };

  return (
    <section
      aria-label="SHA-256 Dataset Provenance Panel"
      className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-5 shadow-xs space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--line)] pb-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            {status === 'ready' && manifest?.verified ? (
              <ShieldCheck className="h-4 w-4 text-[var(--easing)]" aria-hidden="true" />
            ) : (
              <ShieldAlert className="h-4 w-4 text-[var(--plateau)]" aria-hidden="true" />
            )}
            <h2 className="text-base font-bold text-[var(--ink)]">
              Cryptographic Dataset Provenance (Java 21 SHA-256 Merkle Verifier)
            </h2>
          </div>
          <p className="text-xs text-[var(--ink-2)]">
            Verifies immutable integrity of canonical <code>src/data/**</code> files via{' '}
            <code>/manifest.sha256.json</code>.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadManifest()}
          className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md border border-[var(--line)] bg-[var(--paper-2)] px-2.5 py-1 text-xs font-semibold text-[var(--ink-2)] hover:border-[var(--navy-700)] hover:text-[var(--ink)]"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Refresh</span>
        </button>
      </div>

      {status === 'loading' && (
        <p className="text-xs text-[var(--ink-3)]">
          Checking <code>/manifest.sha256.json</code>…
        </p>
      )}

      {status === 'pending' && (
        <div className="rounded-lg border border-[var(--plateau)]/35 bg-[var(--plateau-tint)] p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold text-[var(--plateau)]">
              Pending verifier run
            </span>
            <span className="rounded bg-[var(--card)] px-2 py-0.5 font-mono text-[10px] text-[var(--ink-3)]">
              /manifest.sha256.json not found
            </span>
          </div>
          <p className="text-xs text-[var(--ink-2)] leading-relaxed">
            The Java 21 LTS <code>IntegrityVerifier</code> manifest has not been written to{' '}
            <code>apps/web/public/manifest.sha256.json</code> yet. Run the verifier to generate
            the SHA-256 Merkle Root and file digests.
          </p>
        </div>
      )}

      {status === 'ready' && manifest && (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-4 text-xs">
            <div className="rounded-lg border border-[var(--easing)]/30 bg-[var(--easing-tint)] p-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--easing)]">
                Verification Status
              </p>
              <p className="mt-1 font-mono text-sm font-bold text-[var(--easing)]">
                {manifest.verified ? 'VERIFIED' : 'UNVERIFIED'} ({manifest.algorithm})
              </p>
            </div>
            <div className="rounded-lg border border-[var(--line)] bg-[var(--paper)] p-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--ink-3)]">
                Dataset Files Hashed
              </p>
              <p className="mt-1 font-mono text-sm font-bold text-[var(--ink)]">
                {formatIndianNumber(manifest.fileCount, 0)} files
              </p>
            </div>
            <div className="rounded-lg border border-[var(--line)] bg-[var(--paper)] p-3 sm:col-span-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--ink-3)]">
                  Java 21 Merkle Root ({manifest.generatedAt})
                </p>
                <button
                  type="button"
                  onClick={handleCopyRoot}
                  className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-[var(--navy-700)] hover:underline"
                >
                  {copiedRoot ? (
                    <>
                      <Check className="h-3 w-3 text-[var(--easing)]" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" aria-hidden="true" />
                      <span>Copy Root</span>
                    </>
                  )}
                </button>
              </div>
              <p className="mt-1 break-all font-mono text-[11px] font-semibold text-[var(--navy-900)]">
                {manifest.merkleRoot}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border border-[var(--line)]">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="bg-[var(--paper-2)] text-[var(--ink-2)]">
                <tr>
                  <th scope="col" className="border-b border-[var(--line)] px-3 py-2 font-semibold">
                    Dataset File
                  </th>
                  <th scope="col" className="border-b border-[var(--line)] px-3 py-2 font-semibold">
                    SHA-256 Digest
                  </th>
                  <th scope="col" className="border-b border-[var(--line)] px-3 py-2 text-right font-semibold">
                    Bytes
                  </th>
                </tr>
              </thead>
              <tbody>
                {manifest.files.map((f) => (
                  <tr
                    key={f.path}
                    className="border-b border-[var(--line)]/60 last:border-b-0 odd:bg-[var(--card)] even:bg-[var(--paper)]/40"
                  >
                    <td className="px-3 py-2 font-mono font-semibold text-[var(--ink)]">
                      {f.path}
                    </td>
                    <td className="px-3 py-2 font-mono text-[11px] text-[var(--ink-2)] break-all">
                      {f.sha256}
                    </td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums text-[var(--ink-3)]">
                      {formatIndianNumber(f.bytes, 0)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
