import { NextResponse } from 'next/server';

/**
 * Service: Google Cloud Natural Language API
 * Purpose: Analyzes the sentiment of a user's prompt to adjust the tone of the itinerary.
 */
export async function POST(request) {
  try {
    const { text } = await request.json();

    if (!text || typeof text !== 'string') {
      return NextResponse.json(
        { error: 'Valid text string is required for NLP analysis' },
        { status: 400 }
      );
    }

    const apiKey = process.env.GOOGLE_CLOUD_NLP_API_KEY;
    if (!apiKey) {
      // Fallback response for graceful degradation when service is disabled
      return NextResponse.json({
        documentSentiment: { score: 0.1, magnitude: 0.1 },
        language: 'en'
      });
    }

    const url = `https://language.googleapis.com/v1/documents:analyzeSentiment?key=${apiKey}`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        document: {
          type: 'PLAIN_TEXT',
          content: text
        },
        encodingType: 'UTF8'
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('NLP API Upstream Error:', errorData);
      throw new Error('Failed to analyze sentiment via Google Cloud NLP');
    }

    const data = await response.json();
    return NextResponse.json(data);

  } catch (error) {
    console.error('Cloud NLP Route Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
