import { NextResponse } from 'next/server';

/**
 * Service: Google Time Zone API
 * Purpose: Determines the exact timezone of a destination coordinates to sync calendar events.
 */
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const location = searchParams.get('location'); // lat,lng
  const timestamp = searchParams.get('timestamp') || Math.floor(Date.now() / 1000);

  if (!location) {
    return NextResponse.json({ error: 'Location coordinates required' }, { status: 400 });
  }

  try {
    const apiKey = process.env.GOOGLE_TIMEZONE_API_KEY || process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    
    if (!apiKey) {
      return NextResponse.json({
        dstOffset: 0,
        rawOffset: 0,
        timeZoneId: "UTC",
        timeZoneName: "Coordinated Universal Time"
      });
    }

    const url = `https://maps.googleapis.com/maps/api/timezone/json?location=${encodeURIComponent(location)}&timestamp=${timestamp}&key=${apiKey}`;
    
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error('Time Zone API error');
    }

    const data = await response.json();
    return NextResponse.json(data);

  } catch (error) {
    console.error('Time Zone Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
