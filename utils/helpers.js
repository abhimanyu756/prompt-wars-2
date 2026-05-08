/**
 * Utility functions for OmniTrip AI
 */

// Cleans Markdown formatting from LLM JSON responses
export function cleanJsonResponse(responseText) {
  if (!responseText) return '';
  let cleaned = responseText.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
  }
  return cleaned;
}

// Validates that an itinerary object has the required fields
export function isValidItinerary(itinerary) {
  if (!itinerary) return false;
  if (!itinerary.tripTitle || !itinerary.destination || !itinerary.days) return false;
  if (!Array.isArray(itinerary.days)) return false;
  return true;
}
