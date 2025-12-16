/**
 * Generic Data Fetcher Service
 * 
 * Fetches input data from various sources (HTTP API, direct JSON, file, etc.)
 * This service is generic and accepts any JSON structure.
 */

import axios, { AxiosRequestConfig } from 'axios';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';

/**
 * Data source configuration
 */
export interface DataSourceConfig {
  type: 'http' | 'json' | 'file' | 'inline';
  url?: string; // For HTTP type
  method?: 'GET' | 'POST'; // For HTTP type
  headers?: Record<string, string>; // For HTTP type
  params?: Record<string, any>; // For HTTP type
  body?: any; // For HTTP POST or JSON type
  filePath?: string; // For file type
  data?: any; // For inline type
}

/**
 * Fetch data from various sources
 * 
 * Supports multiple input methods:
 * - HTTP: Fetch from HTTP API (GET or POST)
 * - JSON: Direct JSON data (from request body)
 * - File: Read from local file
 * - Inline: Use data directly from config
 * 
 * @param config - Data source configuration
 * @returns Promise resolving to the data (any JSON structure)
 * @throws Error if data cannot be fetched
 * 
 * @example
 * ```typescript
 * // HTTP GET
 * const data = await fetchData({
 *   type: 'http',
 *   url: 'https://api.example.com/data',
 *   method: 'GET',
 *   params: { days: 7 }
 * });
 * 
 * // Direct JSON
 * const data = await fetchData({
 *   type: 'json',
 *   body: { items: [...] }
 * });
 * 
 * // File
 * const data = await fetchData({
 *   type: 'file',
 *   filePath: './data/input.json'
 * });
 * ```
 */
export async function fetchData(config: DataSourceConfig): Promise<any> {
  switch (config.type) {
    case 'http':
      return await fetchFromHttp(config);
    
    case 'json':
      return config.body || config.data || null;
    
    case 'file':
      return await fetchFromFile(config);
    
    case 'inline':
      return config.data || null;
    
    default:
      throw new Error(`Unsupported data source type: ${config.type}`);
  }
}

/**
 * Fetch data from HTTP API
 */
async function fetchFromHttp(config: DataSourceConfig): Promise<any> {
  if (!config.url) {
    throw new Error('HTTP data source requires a URL');
  }

  const requestConfig: AxiosRequestConfig = {
    url: config.url,
    method: config.method || 'GET',
    headers: {
      'accept': 'application/json',
      ...config.headers
    },
    timeout: 30000, // 30 second timeout
    ...(config.params && { params: config.params }),
    ...(config.body && config.method === 'POST' && { data: config.body })
  };

  console.log(`📡 Fetching data from HTTP: ${config.method || 'GET'} ${config.url}`);
  if (config.params) {
    console.log(`📋 Request params:`, config.params);
  }

  try {
    const response = await axios.request(requestConfig);
    
    console.log(`✅ HTTP response status: ${response.status}`);
    console.log(`📦 Response data type: ${Array.isArray(response.data) ? 'array' : typeof response.data}`);
    
    if (Array.isArray(response.data)) {
      console.log(`📊 Data items count: ${response.data.length}`);
      if (response.data.length > 0) {
        console.log(`📋 First item sample:`, JSON.stringify(response.data[0], null, 2).substring(0, 200));
      }
    } else if (typeof response.data === 'object') {
      console.log(`📋 Response keys:`, Object.keys(response.data));
    }
    
    return response.data;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error(`❌ Error fetching data from ${config.url}:`, errorMessage);
    
    if (axios.isAxiosError(error)) {
      console.error(`📦 Axios error details:`, {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        message: error.message,
        code: error.code
      });
    }
    
    throw new Error(`Failed to fetch data from HTTP: ${errorMessage}`);
  }
}

/**
 * Fetch data from local file
 */
async function fetchFromFile(config: DataSourceConfig): Promise<any> {
  if (!config.filePath) {
    throw new Error('File data source requires a filePath');
  }

  // Resolve relative paths from project root
  const filePath = config.filePath.startsWith('/') 
    ? config.filePath 
    : join(process.cwd(), config.filePath);

  console.log(`📁 Reading data from file: ${filePath}`);

  if (!existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }

  try {
    const fileContent = readFileSync(filePath, 'utf-8');
    const data = JSON.parse(fileContent);
    
    console.log(`✅ File read successfully`);
    console.log(`📦 Data type: ${Array.isArray(data) ? 'array' : typeof data}`);
    
    if (Array.isArray(data)) {
      console.log(`📊 Data items count: ${data.length}`);
    }
    
    return data;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error(`❌ Error reading file ${filePath}:`, errorMessage);
    throw new Error(`Failed to read file: ${errorMessage}`);
  }
}

/**
 * Format data for prompt (generic - works with any JSON structure)
 * 
 * @param data - Any JSON data (array or object)
 * @param label - Label for the data section (default: 'Data')
 * @param maxItems - Maximum items to display if data is an array (default: 20)
 * @returns Formatted string for AI prompt
 */
export function formatDataForPrompt(
  data: any,
  label: string = 'Data',
  maxItems: number = 20
): string {
  if (Array.isArray(data)) {
    const displayCount = Math.min(maxItems, data.length);
    const remaining = data.length - displayCount;
    
    return `
## ${label} (${data.length} total)

${JSON.stringify(data.slice(0, displayCount), null, 2)}
${remaining > 0 ? `\n... and ${remaining} more items\n` : ''}
`;
  } else if (typeof data === 'object' && data !== null) {
    return `
## ${label}

${JSON.stringify(data, null, 2)}
`;
  } else {
    return `
## ${label}

${JSON.stringify(data, null, 2)}
`;
  }
}

