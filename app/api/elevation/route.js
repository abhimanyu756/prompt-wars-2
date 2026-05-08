import { NextResponse } from 'next/server';

/**
 * Service: Google Elevation API
 * Purpose: Determines the elevation of an activity location to evaluate accessibility difficulty.
 */
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const locations = searchParams.get('locations'); // e.g., "lat,lng|lat,lng"

  if (!locations) {
    return NextResponse.json({ error: 'Locations parameter is required' }, { status: 400 });
  }

  try {
    const apiKey = process.env.GOOGLE_ELEVATION_API_KEY || process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    
    if (!apiKey) {
      return NextResponse.json({
        results: [{ elevation: 15.5, location: { lat: 0, lng: 0 }, resolution: 4.7 }]
      });
    }

    const url = `https://maps.googleapis.com/maps/api/elevation/json?locations=${encodeURIComponent(locations)}&key=${apiKey}`;
    
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error('Elevation API error');
    }

    const data = await response.json();
    return NextResponse.json(data);

  } catch (error) {
    console.error('Elevation Route Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
