import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextResponse } from 'next/server';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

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

export async function POST(request) {
  try {
    const { prompt, imageBase64, mimeType } = await request.json();

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    let parts = [
      { text: SYSTEM_PROMPT },
      { text: `User request: ${prompt}` },
    ];

    // If user uploaded an inspiration image, include it
    if (imageBase64 && mimeType) {
      parts.push({
        inlineData: {
          data: imageBase64,
          mimeType: mimeType,
        },
      });
      parts.push({
        text: 'The user uploaded this inspiration image. Analyze the vibe, architecture, scenery, and atmosphere shown. Incorporate similar experiences into the itinerary.',
      });
    }

    const result = await model.generateContent(parts);
    const responseText = result.response.text();

    // Clean the response — strip markdown code blocks if present
    let cleaned = responseText.trim();
    if (cleaned.startsWith('```')) {
      cleaned = cleaned.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
    }

    const itinerary = JSON.parse(cleaned);

    return NextResponse.json({ itinerary });
  } catch (error) {
    console.error('Gemini API error:', error);
    return NextResponse.json(
      { error: 'Failed to generate trip. Please try again.' },
      { status: 500 }
    );
  }
}
