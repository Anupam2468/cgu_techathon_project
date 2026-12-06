import React from 'react';
import { notFound } from 'next/navigation';
import { DOMAINS, DOMAINS_BY_ID, type Domain } from '@/data';
import { DomainTemplate } from '@/components/prescribe/DomainTemplate';

function resolveDomain(rawId: string): Domain | undefined {
  const normalized = rawId.trim().toLowerCase();
  if (DOMAINS_BY_ID[normalized]) {
    return DOMAINS_BY_ID[normalized];
  }
  if (/^[1-6]$/.test(normalized)) {
    return DOMAINS_BY_ID[`d${normalized}`];
  }
  return DOMAINS.find((d) => d.slug === normalized);
}

export function generateStaticParams() {
  const ids = DOMAINS.flatMap((d) => [d.id, String(d.number)]);
  return ids.map((domainId) => ({ domainId }));
}

export default async function BlueprintDomainPage({
  params,
}: {
  params: Promise<{ domainId: string }>;
}) {
  const { domainId } = await params;
  const domain = resolveDomain(domainId);

  if (!domain) {
    notFound();
  }

  return <DomainTemplate domain={domain} />;
}
