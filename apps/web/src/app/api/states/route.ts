import { NextResponse } from 'next/server';
import { ACB_BREAKDOWN, STATE_ACB_DATA } from '@/data';

export async function GET() {
  return NextResponse.json({
    breakdown: ACB_BREAKDOWN,
    states: STATE_ACB_DATA,
  });
}
