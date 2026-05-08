import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const { eventName, params } = await request.json();

    if (!eventName) {
      return NextResponse.json({ error: 'eventName is required' }, { status: 400 });
    }

    // Google Analytics 4 Measurement Protocol
    const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || 'G-XXXXXXXXXX';
    const apiSecret = process.env.GA_API_SECRET;

    if (!apiSecret) {
      return NextResponse.json({ success: true, mocked: true });
    }

    const url = `https://www.google-analytics.com/mp/collect?measurement_id=${measurementId}&api_secret=${apiSecret}`;

    const response = await fetch(url, {
      method: 'POST',
      body: JSON.stringify({
        client_id: 'omnitrip-server-client',
        events: [{ name: eventName, params }]
      })
    });

    return NextResponse.json({ success: response.ok });
  } catch (error) {
    return NextResponse.json({ error: 'Analytics Error' }, { status: 500 });
  }
}
