import { cleanJsonResponse, isValidItinerary } from '../utils/helpers';

describe('OmniTrip Utility Functions', () => {
  describe('cleanJsonResponse', () => {
    it('should remove markdown code blocks from Gemini JSON output', () => {
      const rawGeminiOutput = '```json\n{"tripTitle":"Paris Getaway"}\n```';
      const cleaned = cleanJsonResponse(rawGeminiOutput);
      expect(cleaned).toBe('{"tripTitle":"Paris Getaway"}');
    });

    it('should return raw text if no markdown blocks exist', () => {
      const rawText = '{"tripTitle":"Tokyo Trip"}';
      const cleaned = cleanJsonResponse(rawText);
      expect(cleaned).toBe('{"tripTitle":"Tokyo Trip"}');
    });
  });

  describe('isValidItinerary', () => {
    it('should return true for a correctly structured itinerary', () => {
      const validTrip = {
        tripTitle: 'NYC',
        destination: 'New York',
        days: [{ dayNumber: 1, activities: [] }]
      };
      expect(isValidItinerary(validTrip)).toBe(true);
    });

    it('should return false if days array is missing', () => {
      const invalidTrip = { tripTitle: 'NYC', destination: 'New York' };
      expect(isValidItinerary(invalidTrip)).toBe(false);
    });
  });
});
