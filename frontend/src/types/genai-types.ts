/**
 * Type definitions for GenAI POC Frontend
 */

/**
 * Data source configuration
 */
export interface DataSourceConfig {
  type: 'http' | 'json' | 'file' | 'inline';
  url?: string;
  method?: 'GET' | 'POST';
  headers?: Record<string, string>;
  params?: Record<string, any>;
  body?: any;
  filePath?: string;
  data?: any;
}

/**
 * Request payload for generation API
 * Supports both decoupled (dataId) and coupled (direct input) modes
 */
export interface GenerateRequest {
  template: string;
  // Decoupled mode: Reference to stored data
  dataId?: string;
  // Coupled mode: Direct data specification (backward compatible)
  days?: number;
  dataSource?: DataSourceConfig;
  inputData?: any;
  dataLabel?: string;
}

/**
 * Request payload for data storage API
 */
export interface StoreDataRequest {
  inputData?: any;
  dataSource?: DataSourceConfig;
  days?: number;
  ttl?: number;
}

/**
 * Response from data storage API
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
 * Response from generation API
 */
export interface GenerateResponse {
  success: boolean;
  template: string;
  insights: any;
  timestamp: string;
  dataCount?: number; // Generic count (replaces notificationsCount)
  error?: string;
  textResponse?: string | null;
}

/**
 * Generation result displayed in UI
 */
export interface GenerationResult {
  success: boolean;
  template: string;
  insights: any;
  timestamp: string;
  dataCount?: number; // Generic count
  error?: string;
  textResponse?: string | null;
}

/**
 * Insights data structure (flexible type)
 */
export type Insights = any;


