import { NextResponse } from 'next/server';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');

    if (!query) return NextResponse.json({ error: 'Query required' }, { status: 400 });

    const developerToken = process.env.GOOGLE_ADS_DEVELOPER_TOKEN;
    if (!developerToken) {
      return NextResponse.json({ campaigns: [{ id: "123", name: "Travel Ads Promo" }] });
    }

    const response = await fetch(`https://googleads.googleapis.com/v15/customers/me/campaigns`, {
      headers: { 'developer-token': developerToken }
    });

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: 'Ads API Error' }, { status: 500 });
  }
}
