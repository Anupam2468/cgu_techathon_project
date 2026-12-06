import { NextResponse } from 'next/server';
import { CAVEATS } from '@/data';

export async function GET() {
  return NextResponse.json({ count: CAVEATS.length, caveats: CAVEATS });
}
