import { NextResponse } from 'next/server';
import { SOURCES } from '@/data';

export async function GET() {
  return NextResponse.json({ count: SOURCES.length, sources: SOURCES });
}
