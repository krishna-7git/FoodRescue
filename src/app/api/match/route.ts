import { NextRequest, NextResponse } from 'next/server';
import { FoodRedistributionEngine } from '@/lib/engine';
import { INITIAL_ORGANIZATIONS } from '@/lib/store';
import { FoodListing } from '@/types';

export async function POST(req: NextRequest) {
  try {
    const listing: FoodListing = await req.json();
    const ngos = INITIAL_ORGANIZATIONS.filter(o => o.type === 'NGO' || o.type === 'COMMUNITY_KITCHEN');
    const recommendations = FoodRedistributionEngine.runMatchingAndAllocation(listing, ngos);

    return NextResponse.json({
      success: true,
      listingId: listing.id,
      timestamp: new Date().toISOString(),
      recommendations
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
