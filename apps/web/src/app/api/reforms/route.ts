import { NextRequest, NextResponse } from 'next/server';
import { REFORMS } from '@/data';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const domain = searchParams.get('domain');
  const horizon = searchParams.get('horizon');
  const actionability = searchParams.get('actionability');
  const lever = searchParams.get('lever');

  let items = REFORMS;
  if (domain) {
    items = items.filter((r) => r.domainId === domain);
  }
  if (horizon) {
    items = items.filter((r) => r.horizon === horizon);
  }
  if (actionability) {
    items = items.filter((r) => r.actionability === actionability);
  }
  if (lever) {
    items = items.filter((r) => r.lever === lever);
  }

  return NextResponse.json({ count: items.length, reforms: items });
}
