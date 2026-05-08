import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const { text, targetLanguage = 'en', sourceLanguage } = await request.json();

    if (!text) {
      return NextResponse.json({ error: 'Text is required' }, { status: 400 });
    }

    const apiKey = process.env.GOOGLE_TRANSLATE_API_KEY || process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

    const body = {
      q: text,
      target: targetLanguage,
      format: 'text',
    };

    if (sourceLanguage) {
      body.source = sourceLanguage;
    }

    const response = await fetch(
      `https://translation.googleapis.com/language/translate/v2?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }
    );

    if (!response.ok) {
      const err = await response.text();
      console.error('Translation API error:', err);
      return NextResponse.json({ error: 'Translation failed' }, { status: response.status });
    }

    const data = await response.json();
    const translated = data.data?.translations?.[0]?.translatedText || text;

    return NextResponse.json({
      translatedText: translated,
      detectedSourceLanguage: data.data?.translations?.[0]?.detectedSourceLanguage,
    });
  } catch (error) {
    console.error('Translation proxy error:', error);
    return NextResponse.json(
      { error: 'Failed to translate text' },
      { status: 500 }
    );
  }
}
