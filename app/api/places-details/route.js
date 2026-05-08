import { NextResponse } from 'next/server';

/**
 * Service: Google Places API (New) - Place Details
 * Purpose: Fetches extensive metadata (reviews, hours) for a specific POI.
 */
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const placeId = searchParams.get('placeId');

  if (!placeId) {
    return NextResponse.json({ error: 'placeId is required' }, { status: 400 });
  }

  try {
    const apiKey = process.env.GOOGLE_PLACES_DETAILS_API_KEY || process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (!apiKey) {
      return NextResponse.json({
        id: placeId,
        displayName: { text: "Sample Place" },
        rating: 4.5,
        userRatingCount: 1200
      });
    }

    const url = `https://places.googleapis.com/v1/places/${placeId}?fields=id,displayName,rating,userRatingCount,reviews,currentOpeningHours&key=${apiKey}`;
    
    const response = await fetch(url, {
      headers: {
        'X-Goog-FieldMask': 'id,displayName,rating,userRatingCount,reviews,currentOpeningHours'
      }
    });

    if (!response.ok) {
      throw new Error('Places Details API error');
    }

    const data = await response.json();
    return NextResponse.json(data);

  } catch (error) {
    console.error('Places Details Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
