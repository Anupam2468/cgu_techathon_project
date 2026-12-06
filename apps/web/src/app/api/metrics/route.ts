import { NextRequest, NextResponse } from 'next/server';
import { METRICS, METRICS_BY_ID } from '@/data';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  const domain = searchParams.get('domain');
  const confidence = searchParams.get('confidence');
  const q = searchParams.get('q')?.trim().toLowerCase();

  if (id) {
    const metric = METRICS_BY_ID[id];
    if (!metric) {
      return NextResponse.json({ error: 'Metric not found' }, { status: 404 });
    }
    return NextResponse.json({ metric });
  }

  let items = METRICS;
  if (domain) {
    items = items.filter((m) => m.domainIds.includes(domain));
  }
  if (confidence) {
    items = items.filter((m) => m.confidence === confidence);
  }
  if (q) {
    items = items.filter(
      (m) =>
        m.label.toLowerCase().includes(q) ||
        m.id.toLowerCase().includes(q) ||
        (m.definition?.toLowerCase().includes(q) ?? false)
    );
  }

  return NextResponse.json({ count: items.length, metrics: items });
}
