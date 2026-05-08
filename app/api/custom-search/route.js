import { NextResponse } from 'next/server';

/**
 * Service: Google Programmable Search Engine (Custom Search API)
 * Purpose: Fetches current news and articles related to the travel destination.
 */
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q');

  if (!query) {
    return NextResponse.json({ error: 'Query parameter "q" is required' }, { status: 400 });
  }

  try {
    const apiKey = process.env.GOOGLE_CUSTOM_SEARCH_API_KEY;
    const cx = process.env.GOOGLE_SEARCH_ENGINE_ID || '0123456789abcdef0';

    if (!apiKey) {
      return NextResponse.json({
        items: [
          { title: `Top 10 things to do in ${query}`, link: 'https://example.com/travel' },
          { title: `Weather guide for ${query}`, link: 'https://example.com/weather' }
        ]
      });
    }

    const url = `https://www.googleapis.com/customsearch/v1?key=${apiKey}&cx=${cx}&q=${encodeURIComponent(query)}&num=3`;
    
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error('Custom Search API error');
    }

    const data = await response.json();
    return NextResponse.json({ items: data.items || [] });

  } catch (error) {
    console.error('Custom Search Route Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
