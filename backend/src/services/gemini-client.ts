/**
 * Gemini Client Service
 * 
 * Wrapper around the Google GenAI SDK for interacting with Gemini 3 API.
 * Handles content generation with function calling support and response parsing.
 */

import { GoogleGenAI } from '@google/genai';

/**
 * Gemini Client class for interacting with Gemini 3 API
 * 
 * This class provides a clean interface for:
 * - Generating content with function calling
 * - Extracting function calls from responses
 * - Extracting text responses (fallback)
 */
export class GeminiClient {
  private ai: GoogleGenAI;
  private model: string;

  /**
   * Initialize Gemini Client
   * 
   * @param apiKey - Gemini API key from environment or parameter
   * @param model - Model name (default: gemini-3-pro-preview)
   * 
   * @example
   * ```typescript
   * const client = new GeminiClient(process.env.GEMINI_API_KEY!);
   * ```
   */
  constructor(apiKey: string, model: string = 'gemini-3-pro-preview') {
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is required');
    }

    this.ai = new GoogleGenAI({
      vertexai: false,
      apiKey
    });
    this.model = model;
  }

  /**
   * Generate content using Gemini API with function calling support
   * 
   * @param prompt - User prompt text
   * @param tools - Array of function declarations (tools)
   * @param systemInstruction - Optional system instruction
   * @returns Promise resolving to the API response
   * @throws Error if API call fails
   * 
   * @example
   * ```typescript
   * const response = await client.generateContent(
   *   'Analyze this data...',
   *   [functionDeclaration],
   *   'You are an AI analyst...'
   * );
   * ```
   */
  async generateContent(
    prompt: string,
    tools: any[],
    systemInstruction?: string
  ): Promise<any> {
    try {
      console.log('🔧 Gemini API call config:', {
        model: this.model,
        promptLength: prompt.length,
        toolsCount: tools.length,
        hasSystemInstruction: !!systemInstruction,
        systemInstructionLength: systemInstruction?.length || 0
      });
      
      const requestConfig = {
        model: this.model,
        contents: prompt,
        config: {
          systemInstruction,
          tools: tools.length > 0 ? tools : undefined
        }
      };
      
      // Log the exact request structure (truncated for readability)
      console.log('📤 Request config structure:', {
        model: requestConfig.model,
        hasContents: !!requestConfig.contents,
        contentsLength: typeof requestConfig.contents === 'string' ? requestConfig.contents.length : 'not string',
        config: {
          hasSystemInstruction: !!requestConfig.config.systemInstruction,
          hasTools: !!requestConfig.config.tools,
          toolsCount: requestConfig.config.tools?.length || 0,
          toolsStructure: requestConfig.config.tools ? {
            hasFunctionDeclarations: !!requestConfig.config.tools[0]?.functionDeclarations,
            functionDeclarationsCount: requestConfig.config.tools[0]?.functionDeclarations?.length || 0,
            firstFunctionName: requestConfig.config.tools[0]?.functionDeclarations?.[0]?.name || 'N/A'
          } : null
        }
      });
      
      console.log('📤 Sending request to Gemini API...');
      const startTime = Date.now();
      
      try {
        const response = await this.ai.models.generateContent(requestConfig);
        const duration = Date.now() - startTime;
        
        // Record metrics
        const { getMetricsCollector } = await import('./metrics.js');
        getMetricsCollector().recordGeminiCall(duration, false);
        
        console.log('✅ Received response from Gemini API');
        return response;
      } catch (error) {
        const duration = Date.now() - startTime;
        
        // Record metrics with error
        const { getMetricsCollector } = await import('./metrics.js');
        getMetricsCollector().recordGeminiCall(duration, true);
        
        throw error;
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      const errorStack = error instanceof Error ? error.stack : undefined;
      console.error('❌ Error generating content with Gemini:', errorMessage);
      if (errorStack) {
        console.error('📚 Stack trace:', errorStack);
      }
      if (error && typeof error === 'object' && 'response' in error) {
        console.error('📦 Error response:', JSON.stringify(error, null, 2));
      }
      throw new Error(`Gemini API error: ${errorMessage}`);
    }
  }

  /**
   * Extract function calls from Gemini API response
   * 
   * Gemini API returns function calls in the response.candidates[0].content.parts array.
   * This method extracts all function calls from the response.
   * 
   * @param response - Response object from Gemini API
   * @returns Array of function call objects
   * 
   * @example
   * ```typescript
   * const functionCalls = client.extractFunctionCalls(response);
   * if (functionCalls.length > 0) {
   *   console.log(`Found ${functionCalls.length} function call(s)`);
   * }
   * ```
   */
  extractFunctionCalls(response: any): any[] {
    const functionCalls: any[] = [];
    
    console.log('🔍 Extracting function calls from response...');
    console.log('📦 Response structure check:', {
      hasResponse: !!response,
      hasCandidates: !!response?.candidates,
      candidatesLength: response?.candidates?.length || 0
    });
    
    if (response?.candidates?.[0]?.content?.parts) {
      console.log('🧩 Processing parts:', response.candidates[0].content.parts.length);
      for (let i = 0; i < response.candidates[0].content.parts.length; i++) {
        const part = response.candidates[0].content.parts[i];
        console.log(`  Part ${i} keys:`, Object.keys(part));
        if (part.functionCall) {
          console.log(`  ✅ Found function call in part ${i}:`, part.functionCall.name);
          functionCalls.push(part.functionCall);
        }
      }
    } else {
      console.warn('⚠️ Response structure unexpected:', {
        hasCandidates: !!response?.candidates,
        hasFirstCandidate: !!response?.candidates?.[0],
        hasContent: !!response?.candidates?.[0]?.content,
        hasParts: !!response?.candidates?.[0]?.content?.parts
      });
    }
    
    console.log(`📊 Total function calls extracted: ${functionCalls.length}`);
    return functionCalls;
  }

  /**
   * Extract text response from Gemini API response (fallback)
   * 
   * If the AI doesn't call a function, it may return text directly.
   * This method extracts text from the response for fallback parsing.
   * 
   * @param response - Response object from Gemini API
   * @returns Text content or null if no text found
   * 
   * @example
   * ```typescript
   * const text = client.getTextResponse(response);
   * if (text) {
   *   // Try to parse JSON from text
   *   const json = JSON.parse(text);
   * }
   * ```
   */
  getTextResponse(response: any): string | null {
    console.log('🔍 Extracting text response from response...');
    
    if (response?.candidates?.[0]?.content?.parts) {
      for (let i = 0; i < response.candidates[0].content.parts.length; i++) {
        const part = response.candidates[0].content.parts[i];
        if (part.text) {
          console.log(`✅ Found text in part ${i}, length: ${part.text.length}`);
          return part.text;
        }
      }
      console.log('⚠️ No text found in any part');
    } else {
      console.warn('⚠️ Cannot extract text - response structure unexpected');
    }
    return null;
  }
}


