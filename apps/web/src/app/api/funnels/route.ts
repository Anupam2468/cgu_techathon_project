import { NextRequest, NextResponse } from 'next/server';
import {
  BANK_FRAUD_COMPARISON,
  CVC_DEPARTMENT_BREAKDOWN,
  FUNNELS,
  FUNNELS_BY_ID,
  GST_ITC_TREND,
} from '@/data';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (id) {
    const funnel = FUNNELS_BY_ID[id];
    if (!funnel) {
      return NextResponse.json({ error: 'Funnel not found' }, { status: 404 });
    }
    return NextResponse.json({ funnel });
  }

  return NextResponse.json({
    funnels: FUNNELS,
    cvcDepartments: CVC_DEPARTMENT_BREAKDOWN,
    gstItcTrend: GST_ITC_TREND,
    bankFraudComparison: BANK_FRAUD_COMPARISON,
  });
}
