import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextResponse } from 'next/server';

const MODELS = ['gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-2.0-flash-001'];

export async function POST(request) {
  try {
    const { currentItinerary, userMessage, currentDayIndex } = await request.json();

    if (!currentItinerary || !userMessage) {
      return NextResponse.json(
        { error: 'Current itinerary and user message are required' },
        { status: 400 }
      );
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

    const prompt = `You are an adaptive travel assistant. The user is currently on a trip and needs a real-time adjustment to their itinerary.

CURRENT ITINERARY (JSON):
${JSON.stringify(currentItinerary, null, 2)}

CURRENT DAY: Day ${(currentDayIndex || 0) + 1}

USER'S REQUEST: "${userMessage}"

Based on the user's message, modify ONLY the remaining activities for the current day (and future days if needed). Keep the itinerary structure exactly the same. Return ONLY valid JSON with the updated full itinerary in the same format as the input. Consider:
- If weather-related, suggest indoor alternatives
- If hunger/food related, insert a restaurant stop nearby
- If fatigue related, reduce the number of remaining activities
- Maintain realistic travel times between locations
- Keep the same JSON structure as the input`;

    let lastError;
    for (const modelName of MODELS) {
      try {
        console.log(`Detour: trying ${modelName}...`);
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent(prompt);
        const responseText = result.response.text();

        let cleaned = responseText.trim();
        if (cleaned.startsWith('```')) {
          cleaned = cleaned.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
        }

        const updatedItinerary = JSON.parse(cleaned);
        console.log(`Detour: ${modelName} succeeded`);
        return NextResponse.json({ itinerary: updatedItinerary });
      } catch (err) {
        lastError = err;
        if (err.status === 429) {
          console.log(`Detour: ${modelName} rate limited, trying next...`);
          continue;
        }
      }
    }

    console.error('Detour: all models failed:', lastError?.message?.slice(0, 200));
    return NextResponse.json(
      { error: 'Failed to process detour. Please try again in a moment.' },
      { status: 500 }
    );
  } catch (error) {
    console.error('Detour API error:', error);
    return NextResponse.json(
      { error: 'Failed to process detour request' },
      { status: 500 }
    );
  }
}
