import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const { imageBase64 } = await request.json();

    if (!imageBase64) return NextResponse.json({ error: 'Image missing' }, { status: 400 });

    // Firebase ML Kit fallback
    return NextResponse.json({ 
      labels: [{ text: "Landmark", confidence: 0.98 }, { text: "City", confidence: 0.85 }]
    });

  } catch (error) {
    return NextResponse.json({ error: 'Firebase ML Error' }, { status: 500 });
  }
}
