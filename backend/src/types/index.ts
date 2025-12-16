/**
 * Type definitions for GenAI POC Backend
 */

/**
 * Generic data input - accepts any JSON structure
 * This is intentionally generic to support any input format
 */
export type InputData = any;

/**
 * Final analysis result structure
 */
export interface FinalAnalysisResult {
  template: string;
  insights: any;
  timestamp: string;
  conversationId?: string;
}

/**
 * Request body for generation endpoint
 * 
 * Supports both coupled (direct) and decoupled (dataId) modes
 * Generic data source mode uses DATA_SOURCE_URL and DATA_SOURCE_PARAMS environment variables
 */
export interface GenerateRequest {
  template: string;
  
  // DECOUPLED MODE: Reference to stored data
  dataId?: string;
  
  // COUPLED MODE: Direct data specification
  // Generic data source configuration
  dataSource?: {
    type: 'http' | 'json' | 'file' | 'inline';
    url?: string;
    method?: 'GET' | 'POST';
    headers?: Record<string, string>;
    params?: Record<string, any>;
    body?: any;
    filePath?: string;
    data?: any;
  };
  // Direct JSON input (alternative to dataSource)
  inputData?: any;
  // Label for the data in prompts (default: 'Data')
  dataLabel?: string;
  // Generic data source mode: If no dataId, inputData, or dataSource provided,
  // uses DATA_SOURCE_URL and DATA_SOURCE_PARAMS from environment
}

/**
 * Request body for data storage endpoint
 * 
 * Generic data source mode: If no inputData or dataSource provided,
 * uses DATA_SOURCE_URL and DATA_SOURCE_PARAMS from environment
 */
export interface StoreDataRequest {
  // Direct JSON input
  inputData?: any;
  // Data source configuration
  dataSource?: {
    type: 'http' | 'json' | 'file' | 'inline';
    url?: string;
    method?: 'GET' | 'POST';
    headers?: Record<string, string>;
    params?: Record<string, any>;
    body?: any;
    filePath?: string;
    data?: any;
  };
  // TTL in milliseconds (default: 1 hour)
  ttl?: number;
}

/**
 * Response from data storage endpoint
 */
export interface StoreDataResponse {
  success: boolean;
  dataId: string;
  dataCount: number;
  timestamp: string;
  ttl: number;
  error?: string;
}

/**
 * Response from generation endpoint
 */
export interface GenerateResponse {
  success: boolean;
  template: string;
  insights: any;
  timestamp: string;
  dataCount?: number; // Generic - count of items if array, or 1 if object
  error?: string;
  textResponse?: string | null;
}

/**
 * Function call response structure
 */
export interface FunctionCallResponse {
  success: boolean;
  message: string;
  result?: FinalAnalysisResult;
}


