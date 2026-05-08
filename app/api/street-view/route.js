import { NextResponse } from 'next/server';

/**
 * Service: Google Street View Static API
 * Purpose: Provides a 360-degree panorama image URL for an activity location.
 */
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const location = searchParams.get('location');

  if (!location) {
    return NextResponse.json({ error: 'Location (lat,lng or address) is required' }, { status: 400 });
  }

  try {
    const apiKey = process.env.GOOGLE_STREET_VIEW_API_KEY || process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    
    if (!apiKey) {
      return NextResponse.json({ 
        url: 'https://via.placeholder.com/600x400?text=Street+View+Placeholder' 
      });
    }

    // Generate the signed URL for the static street view image
    const size = '600x400';
    const fov = '90';
    const pitch = '0';
    
    const streetViewUrl = `https://maps.googleapis.com/maps/api/streetview?size=${size}&location=${encodeURIComponent(location)}&fov=${fov}&pitch=${pitch}&key=${apiKey}`;

    return NextResponse.json({ url: streetViewUrl });

  } catch (error) {
    console.error('Street View Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
