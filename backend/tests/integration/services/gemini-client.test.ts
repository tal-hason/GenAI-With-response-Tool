/**
 * Gemini Client Service Tests
 * 
 * Integration tests for Gemini client service.
 * Note: These tests may require mocking the Gemini API.
 */

import { GeminiClient } from '../../../src/services/gemini-client.js';

describe('Gemini Client Service', () => {
  const apiKey = process.env.GEMINI_API_KEY || 'test-api-key';
  const client = new GeminiClient(apiKey, 'gemini-3-pro-preview');

  describe('extractFunctionCalls', () => {
    it('should extract function calls from response', () => {
      const mockResponse = {
        candidates: [{
          content: {
            parts: [
              {
                functionCall: {
                  name: 'ai_insights_finalAnalysis',
                  args: {
                    template: 'executive',
                    insights: {}
                  }
                }
              }
            ]
          }
        }]
      };

      const functionCalls = client.extractFunctionCalls(mockResponse);
      
      expect(functionCalls).toHaveLength(1);
      expect(functionCalls[0].name).toBe('ai_insights_finalAnalysis');
    });

    it('should return empty array when no function calls', () => {
      const mockResponse = {
        candidates: [{
          content: {
            parts: [
              {
                text: 'Some text response'
              }
            ]
          }
        }]
      };

      const functionCalls = client.extractFunctionCalls(mockResponse);
      expect(functionCalls).toHaveLength(0);
    });

    it('should handle empty response', () => {
      const functionCalls = client.extractFunctionCalls({});
      expect(functionCalls).toHaveLength(0);
    });
  });

  describe('getTextResponse', () => {
    it('should extract text from response', () => {
      const mockResponse = {
        candidates: [{
          content: {
            parts: [
              {
                text: 'This is a text response'
              }
            ]
          }
        }]
      };

      const text = client.getTextResponse(mockResponse);
      expect(text).toBe('This is a text response');
    });

    it('should return null when no text', () => {
      const mockResponse = {
        candidates: [{
          content: {
            parts: [
              {
                functionCall: {
                  name: 'test',
                  args: {}
                }
              }
            ]
          }
        }]
      };

      const text = client.getTextResponse(mockResponse);
      expect(text).toBeNull();
    });

    it('should handle empty response', () => {
      const text = client.getTextResponse({});
      expect(text).toBeNull();
    });
  });
});

