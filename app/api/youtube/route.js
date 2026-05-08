import { NextResponse } from 'next/server';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const destination = searchParams.get('destination');

  if (!destination) {
    return NextResponse.json({ error: 'Destination is required' }, { status: 400 });
  }

  // Use the Maps or Translate API key since it's a GCP key.
  // The user MUST enable YouTube Data API v3 in their Google Cloud Console for this to work.
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || process.env.GOOGLE_TRANSLATE_API_KEY;

  if (!apiKey) {
    return NextResponse.json({ error: 'YouTube API Key not configured' }, { status: 500 });
  }

  try {
    const query = encodeURIComponent(`${destination} travel guide 4k`);
    const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${query}&type=video&maxResults=1&videoEmbeddable=true&key=${apiKey}`;

    const res = await fetch(url);
    const data = await res.json();

    if (!res.ok) {
      console.error('YouTube API Error:', data);
      return NextResponse.json({ error: 'Failed to fetch YouTube video' }, { status: 500 });
    }

    if (!data.items || data.items.length === 0) {
      return NextResponse.json({ videoId: null });
    }

    return NextResponse.json({ videoId: data.items[0].id.videoId });
  } catch (error) {
    console.error('YouTube Route Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
