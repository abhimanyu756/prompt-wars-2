import { NextResponse } from 'next/server';

/**
 * Service: Google Routes API (Distance Matrix)
 * Purpose: Calculates travel time and distance between multiple activities in the itinerary.
 */
export async function POST(request) {
  try {
    const { origins, destinations, travelMode = 'DRIVE' } = await request.json();

    if (!origins || !destinations) {
      return NextResponse.json({ error: 'Origins and destinations are required' }, { status: 400 });
    }

    const apiKey = process.env.GOOGLE_ROUTES_API_KEY || process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (!apiKey) {
      return NextResponse.json({
        distances: [{ distanceMeters: 5000, duration: '900s' }]
      });
    }

    const url = 'https://routes.googleapis.com/distanceMatrix/v2:computeRouteMatrix';
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask': 'originIndex,destinationIndex,duration,distanceMeters,status'
      },
      body: JSON.stringify({
        origins: origins.map(o => ({ waypoint: { location: { latLng: o } } })),
        destinations: destinations.map(d => ({ waypoint: { location: { latLng: d } } })),
        travelMode: travelMode,
        routingPreference: 'TRAFFIC_AWARE'
      })
    });

    if (!response.ok) {
      throw new Error('Routes API matrix calculation failed');
    }

    const data = await response.json();
    return NextResponse.json({ matrix: data });

  } catch (error) {
    console.error('Routes Matrix Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
