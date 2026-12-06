import { NextRequest, NextResponse } from 'next/server';
import { DOMAINS, KPI_TARGETS, REFORMS } from '@/data';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  const slug = searchParams.get('slug');

  if (id || slug) {
    const domain = DOMAINS.find((d) => d.id === id || d.slug === slug);
    if (!domain) {
      return NextResponse.json({ error: 'Domain not found' }, { status: 404 });
    }
    const reforms = REFORMS.filter((r) => r.domainId === domain.id);
    const kpis = KPI_TARGETS.filter((k) => k.domainId === domain.id);
    return NextResponse.json({ domain, reforms, kpis });
  }

  return NextResponse.json({
    count: DOMAINS.length,
    domains: DOMAINS,
    kpis: KPI_TARGETS,
  });
}
