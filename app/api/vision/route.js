import { NextResponse } from 'next/server';

/**
 * [HACKATHON NOTE]
 * This is an image analysis microservice utilizing Google Cloud Vision API.
 * In the current build, image analysis is handled directly via Gemini 2.5 Flash Multimodal.
 * This route is maintained for legacy hardware fallback and decoupled analytics.
 */
export async function POST(request) {
  try {
    const { imageBase64 } = await request.json();

    if (!imageBase64) {
      return NextResponse.json({ error: 'Image required' }, { status: 400 });
    }

    const apiKey = process.env.GOOGLE_CLOUD_VISION_API_KEY;
    if (!apiKey) {
      // Graceful fallback for local dev
      return NextResponse.json({ 
        labels: ["Nature", "Outdoors", "Sky", "Landmark"],
        safeSearch: { adult: "VERY_UNLIKELY", violence: "VERY_UNLIKELY" }
      });
    }

    const url = `https://vision.googleapis.com/v1/images:annotate?key=${apiKey}`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        requests: [
          {
            image: { content: imageBase64.split(',')[1] || imageBase64 },
            features: [
              { type: "LABEL_DETECTION", maxResults: 5 },
              { type: "SAFE_SEARCH_DETECTION" }
            ]
          }
        ]
      })
    });

    if (!response.ok) {
      throw new Error('Vision API error');
    }

    const data = await response.json();
    return NextResponse.json(data);

  } catch (error) {
    console.error('Vision API Route Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
