/**
 * GenAI API Client Service
 * 
 * HTTP client for communicating with the backend API.
 * Handles data storage, generation requests, and error handling.
 */

import axios from 'axios';
import type { 
  GenerateRequest, 
  GenerateResponse,
  StoreDataRequest,
  StoreDataResponse
} from '../types/genai-types.js';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

/**
 * Store input data and get a data ID (decoupled mode)
 * 
 * @param request - Data storage request
 * @returns Promise resolving to storage response with dataId
 * @throws Error if API request fails
 * 
 * @example
 * ```typescript
 * const response = await storeData({
 *   inputData: [{ id: 1, value: 100 }]
 * });
 * console.log(`Stored data with ID: ${response.dataId}`);
 * ```
 */
export async function storeData(
  request: StoreDataRequest
): Promise<StoreDataResponse> {
  try {
    const response = await axios.post<StoreDataResponse>(
      `${API_BASE_URL}/api/data`,
      request,
      {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 60000 // 1 minute timeout for data storage
      }
    );
    
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response) {
        throw new Error(
          error.response.data?.error || 
          `API error: ${error.response.status} ${error.response.statusText}`
        );
      } else if (error.request) {
        throw new Error('No response from server. Is the backend running?');
      }
    }
    
    throw new Error(
      error instanceof Error ? error.message : 'Unknown error occurred'
    );
  }
}

/**
 * Generate insights using the backend API
 * 
 * Supports both decoupled (dataId) and coupled (direct input) modes.
 * 
 * @param request - Generation request with template and data specification
 * @returns Promise resolving to generation response
 * @throws Error if API request fails
 * 
 * @example
 * ```typescript
 * // Decoupled mode
 * const response = await generateInsights({
 *   template: 'executive',
 *   dataId: 'data-123'
 * });
 * 
 * // Coupled mode (backward compatible)
 * const response = await generateInsights({
 *   template: 'executive',
 *   days: 7
 * });
 * ```
 */
export async function generateInsights(
  request: GenerateRequest
): Promise<GenerateResponse> {
  try {
    const response = await axios.post<GenerateResponse>(
      `${API_BASE_URL}/api/generate`,
      request,
      {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 300000 // 5 minute timeout for AI generation
      }
    );
    
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      // Handle axios errors
      if (error.response) {
        // Server responded with error status
        throw new Error(
          error.response.data?.error || 
          `API error: ${error.response.status} ${error.response.statusText}`
        );
      } else if (error.request) {
        // Request made but no response
        throw new Error('No response from server. Is the backend running?');
      }
    }
    
    // Generic error
    throw new Error(
      error instanceof Error ? error.message : 'Unknown error occurred'
    );
  }
}


