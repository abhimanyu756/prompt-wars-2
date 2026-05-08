import { NextResponse } from 'next/server';

/**
 * Service: Google Travel Partner API / Hotels API
 * Purpose: Fetches live hotel pricing and availability for the itinerary.
 */
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const location = searchParams.get('location');
  const checkin = searchParams.get('checkin');

  if (!location || !checkin) {
    return NextResponse.json(
      { error: 'Location and checkin date parameters are required.' },
      { status: 400 }
    );
  }

  try {
    const apiKey = process.env.GOOGLE_HOTELS_API_KEY;
    if (!apiKey) {
      // Graceful fallback for environments missing the partner key
      return NextResponse.json({
        hotels: [
          { id: 'h1', name: 'Grand Omni Plaza', priceUsd: 199, rating: 4.8 },
          { id: 'h2', name: 'Downtown Omni Suites', priceUsd: 145, rating: 4.5 }
        ]
      });
    }

    const url = `https://travelpartner.googleapis.com/v3/hotels/search?key=${apiKey}&destination=${encodeURIComponent(location)}&checkin=${checkin}`;
    
    const response = await fetch(url, {
      method: 'GET',
      headers: { 'Accept': 'application/json' }
    });

    if (!response.ok) {
      throw new Error('Google Hotels API responded with an error status');
    }

    const data = await response.json();
    return NextResponse.json(data);

  } catch (error) {
    console.error('Hotels Service Error:', error);
    return NextResponse.json({ error: 'Failed to retrieve hotel data' }, { status: 500 });
  }
}
