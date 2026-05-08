import { NextResponse } from 'next/server';

const PLACES_API_BASE = 'https://places.googleapis.com/v1/places';

export async function POST(request) {
  try {
    const { query, lat, lng, radius, type } = await request.json();

    if (!query) {
      return NextResponse.json({ error: 'Query is required' }, { status: 400 });
    }

    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

    // Use Places API (New) — Text Search
    const body = {
      textQuery: query,
      maxResultCount: 5,
    };

    // If lat/lng provided, add location bias
    if (lat && lng) {
      body.locationBias = {
        circle: {
          center: { latitude: lat, longitude: lng },
          radius: radius || 5000,
        },
      };
    }

    const response = await fetch(`${PLACES_API_BASE}:searchText`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask': 'places.displayName,places.formattedAddress,places.location,places.rating,places.userRatingCount,places.photos,places.accessibilityOptions,places.currentOpeningHours,places.priceLevel,places.types,places.editorialSummary,places.id',
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const err = await response.text();
      console.error('Places API error:', err);
      return NextResponse.json({ error: 'Places API request failed' }, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Places proxy error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch places data' },
      { status: 500 }
    );
  }
}
