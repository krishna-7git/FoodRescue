import { NextResponse } from 'next/server';
import { INITIAL_LISTINGS } from '@/lib/store';

export async function GET() {
  return NextResponse.json({
    success: true,
    count: INITIAL_LISTINGS.length,
    data: INITIAL_LISTINGS
  });
}
