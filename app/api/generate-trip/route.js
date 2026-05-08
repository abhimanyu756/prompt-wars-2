import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextResponse } from 'next/server';

const SYSTEM_PROMPT = `You are OmniTrip AI, an expert travel planning assistant. Your job is to generate detailed, realistic day-by-day itineraries based on user input.

RULES:
- Always respond ONLY with valid JSON (no markdown, no code blocks).
- Generate a structured itinerary based on the user's destination, duration, budget, interests, and accessibility needs.
- Each activity must include: name, description, estimatedDuration (in minutes), category (food/culture/nature/shopping/transport/accommodation), lat, lng, estimatedCost (in USD), and accessibilityNotes.
- Group activities by day.
- Be realistic about travel times and opening hours.
- Consider budget constraints strictly.

OUTPUT FORMAT:
{
  "tripTitle": "string",
  "destination": "string",
  "totalDays": number,
  "estimatedTotalCost": number,
  "currency": "USD",
  "summary": "A brief 2-3 sentence summary of the trip",
  "days": [
    {
      "dayNumber": 1,
      "theme": "string describing the day's theme",
      "activities": [
        {
          "id": "unique-id",
          "name": "Place or Activity Name",
          "description": "Brief description",
          "startTime": "09:00",
          "estimatedDuration": 90,
          "category": "culture",
          "lat": 48.8584,
          "lng": 2.2945,
          "estimatedCost": 25,
          "accessibilityNotes": "Wheelchair accessible entrance available",
          "tips": "Visit early morning to avoid crowds"
        }
      ]
    }
  ]
}`;

// Helper: sleep for retry
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function POST(request) {
  console.log('=== /api/generate-trip called ===');

  const apiKey = process.env.GEMINI_API_KEY;
  console.log('GEMINI_API_KEY present:', !!apiKey);
  console.log('GEMINI_API_KEY first 10 chars:', apiKey?.slice(0, 10) + '...');

  if (!apiKey) {
    console.error('ERROR: GEMINI_API_KEY is not set in .env.local');
    return NextResponse.json({ error: 'Server misconfiguration: missing Gemini API key' }, { status: 500 });
  }

  try {
    const body = await request.json();
    const { prompt, imageBase64, mimeType } = body;
    console.log('Prompt received:', prompt?.slice(0, 100));
    console.log('Image provided:', !!imageBase64);

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    const genAI = new GoogleGenerativeAI(apiKey);

    let parts = [
      { text: SYSTEM_PROMPT },
      { text: `User request: ${prompt}` },
    ];

    if (imageBase64 && mimeType) {
      parts.push({
        inlineData: { data: imageBase64, mimeType },
      });
      parts.push({
        text: 'The user uploaded this inspiration image. Analyze the vibe, architecture, scenery, and atmosphere shown. Incorporate similar experiences into the itinerary.',
      });
    }

    // Try multiple models in case one has zero quota
    const MODELS = ['gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-2.0-flash-001'];
    let lastError;

    for (const modelName of MODELS) {
      try {
        console.log(`Trying model: ${modelName}...`);
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent(parts);
        const responseText = result.response.text();
        console.log(`${modelName} responded. Length: ${responseText.length}`);

        // Clean the response
        let cleaned = responseText.trim();
        if (cleaned.startsWith('```')) {
          cleaned = cleaned.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
        }

        const itinerary = JSON.parse(cleaned);
        console.log('Itinerary parsed successfully. Days:', itinerary.days?.length);

        return NextResponse.json({ itinerary });
      } catch (err) {
        lastError = err;
        console.error(`${modelName} failed:`, err.message?.slice(0, 200) || err);

        if (err.status === 429) {
          console.log(`${modelName} has no quota, trying next model...`);
          continue;
        }
        // For non-rate-limit errors, wait and retry same model once
        await sleep(3000);
        try {
          console.log(`Retrying ${modelName}...`);
          const model = genAI.getGenerativeModel({ model: modelName });
          const result = await model.generateContent(parts);
          const responseText = result.response.text();
          let cleaned = responseText.trim();
          if (cleaned.startsWith('```')) {
            cleaned = cleaned.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
          }
          const itinerary = JSON.parse(cleaned);
          return NextResponse.json({ itinerary });
        } catch (retryErr) {
          lastError = retryErr;
          console.error(`${modelName} retry also failed.`);
        }
      }
    }

    // All models failed
    console.error('All models failed. Last error:', lastError?.message?.slice(0, 200));
    return NextResponse.json(
      { error: `All models exhausted. ${lastError?.status === 429 ? 'Your Gemini API quota is at 0. Please create a new API key at aistudio.google.com/apikey using "Create key in new project".' : lastError?.message || 'Unknown error'}` },
      { status: 500 }
    );
  } catch (error) {
    console.error('Unexpected error in /api/generate-trip:', error);
    return NextResponse.json(
      { error: `Server error: ${error.message}` },
      { status: 500 }
    );
  }
}
