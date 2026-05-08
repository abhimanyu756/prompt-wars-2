import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextResponse } from 'next/server';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export async function POST(request) {
  try {
    const { currentItinerary, userMessage, currentDayIndex } = await request.json();

    if (!currentItinerary || !userMessage) {
      return NextResponse.json(
        { error: 'Current itinerary and user message are required' },
        { status: 400 }
      );
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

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

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    let cleaned = responseText.trim();
    if (cleaned.startsWith('```')) {
      cleaned = cleaned.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
    }

    const updatedItinerary = JSON.parse(cleaned);

    return NextResponse.json({ itinerary: updatedItinerary });
  } catch (error) {
    console.error('Detour API error:', error);
    return NextResponse.json(
      { error: 'Failed to process detour request' },
      { status: 500 }
    );
  }
}
