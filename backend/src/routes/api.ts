/**
 * API Routes
 * 
 * Express routes for the GenAI POC API.
 * Handles generation requests and coordinates between services.
 */

import { Router } from 'express';
import { fetchData, formatDataForPrompt, type DataSourceConfig } from '../services/data-fetcher.js';
import { storeData, retrieveData, getDataCount } from '../services/data-store.js';
import { GeminiClient } from '../services/gemini-client.js';
import { 
  getFinalAnalysisFunctionDeclaration,
  handleFinalAnalysisFunctionCall 
} from '../services/function-handler.js';
import {
  buildSystemInstruction,
  buildUserPrompt
} from '../services/prompt-loader.js';
import type { GenerateRequest, GenerateResponse, StoreDataRequest, StoreDataResponse } from '../types/index.js';
import { 
  createValidationMiddleware, 
  validateStoreDataRequest, 
  validateGenerateRequest 
} from '../middleware/validation.js';
import { AppError, createErrorResponse, asyncHandler } from '../middleware/error-handler.js';
import { getMetricsCollector } from '../services/metrics.js';

const router = Router();

/**
 * POST /api/data
 * 
 * Store input data and get a data ID for later use.
 * This decouples input data from template selection.
 * 
 * Request body:
 * - inputData: any (direct JSON input)
 * - dataSource: object (data source configuration)
 * - ttl: number (time to live in milliseconds, default: 1 hour)
 * 
 * GENERIC DATA SOURCE MODE:
 * - If no inputData or dataSource provided, uses DATA_SOURCE_URL 
 *   and DATA_SOURCE_PARAMS from environment variables
 * - DATA_SOURCE_PARAMS format: "key1=value1&key2=value2" (e.g., "days=7")
 * 
 * Response:
 * - success: boolean
 * - dataId: string (use this in /api/generate)
 * - dataCount: number
 * - timestamp: string
 * - ttl: number
 * 
 * @example
 * ```typescript
 * POST /api/data
 * {
 *   "inputData": [{ "id": 1, "value": 100 }],
 *   "ttl": 3600000
 * }
 * 
 * Response: { "dataId": "data-123", "dataCount": 1 }
 * ```
 */
router.post('/data', 
  createValidationMiddleware(validateStoreDataRequest),
  asyncHandler(async (req, res) => {
    const { inputData, dataSource, ttl }: StoreDataRequest = req.body;

    let dataResult: any;

    if (inputData) {
      console.log('📥 Storing direct JSON input');
      dataResult = inputData;
    } else if (dataSource) {
      console.log(`📥 Fetching data from source: ${dataSource.type}`);
      dataResult = await fetchData(dataSource as DataSourceConfig);
    } else {
      // Generic data source mode: use environment variables
      const dataSourceUrl = process.env.DATA_SOURCE_URL;
      const dataSourceParams = process.env.DATA_SOURCE_PARAMS;
      
      if (!dataSourceUrl) {
        throw new AppError(
          'DATA_SOURCE_URL environment variable is required when no inputData or dataSource is provided',
          'MISSING_ENV_VAR',
          500
        );
      }
      
      // Parse params from environment (e.g., "days=7" or "days=7&filter=active")
      const params: Record<string, any> = {};
      if (dataSourceParams) {
        const paramPairs = dataSourceParams.split('&');
        for (const pair of paramPairs) {
          const [key, value] = pair.split('=');
          if (key && value) {
            // Try to parse as number if possible
            const numValue = Number(value);
            params[key] = isNaN(numValue) ? value : numValue;
          }
        }
      }
      
      console.log(`📥 Using generic data source mode: fetching from ${dataSourceUrl}${dataSourceParams ? ` with params: ${dataSourceParams}` : ''}...`);
      
      dataResult = await fetchData({
        type: 'http',
        url: dataSourceUrl,
        method: 'GET',
        params: Object.keys(params).length > 0 ? params : undefined
      });
    }

    const dataId = storeData(dataResult, ttl);
    const dataCount = Array.isArray(dataResult) ? dataResult.length : (dataResult ? 1 : 0);

    const response: StoreDataResponse = {
      success: true,
      dataId,
      dataCount,
      timestamp: new Date().toISOString(),
      ttl: ttl || 3600000
    };

    res.json(response);
  })
);

/**
 * POST /api/generate
 * 
 * Generate insights using Gemini API with function calling.
 * 
 * DECOUPLED MODE (recommended):
 * - template: string (executive, technical, mixed, bundle-flow)
 * - dataId: string (from /api/data endpoint)
 * 
 * COUPLED MODE (backward compatible):
 * - template: string
 * - inputData: any (direct JSON input)
 * - dataSource: object (data source configuration)
 * - dataLabel: string (optional label for prompts)
 * 
 * GENERIC DATA SOURCE MODE:
 * - template: string
 * - (no other parameters - uses DATA_SOURCE_URL and DATA_SOURCE_PARAMS from environment)
 * - Example: DATA_SOURCE_URL="https://api.example.com/data", DATA_SOURCE_PARAMS="days=7"
 * 
 * Response:
 * - success: boolean
 * - template: string
 * - insights: any (template-specific structure)
 * - timestamp: string
 * - dataCount: number
 * - error?: string
 * 
 * @example
 * ```typescript
 * // Decoupled mode
 * POST /api/generate
 * {
 *   "template": "executive",
 *   "dataId": "data-123"
 * }
 * 
 * // Legacy mode (uses environment variables)
 * POST /api/generate
 * {
 *   "template": "executive"
 * }
 * // Uses NOTIFICATION_SERVICE_URL and NOTIFICATION_DAYS from environment
 * ```
 */
router.post('/generate',
  createValidationMiddleware(validateGenerateRequest),
  asyncHandler(async (req, res) => {
    console.log('📥 Received generation request:', {
      template: req.body.template,
      hasDataSource: !!req.body.dataSource,
      hasInputData: !!req.body.inputData,
      hasDataId: !!req.body.dataId,
      isGenericDataSourceMode: !req.body.dataId && !req.body.inputData && !req.body.dataSource,
      bodyKeys: Object.keys(req.body)
    });
    
    const { 
      template,
      dataId,  // DECOUPLED MODE: Reference to stored data
      dataSource,  // COUPLED MODE: Data source config
      inputData,   // COUPLED MODE: Direct JSON input
      dataLabel = 'Data'
    }: GenerateRequest = req.body;

    // 1. Get input data (decoupled or coupled mode)
    let inputDataResult: any;
    let dataCount: number;
    
    if (dataId) {
      // DECOUPLED MODE: Retrieve stored data
      console.log(`📥 Using decoupled mode: retrieving data with ID: ${dataId}`);
      inputDataResult = retrieveData(dataId);
      
      if (!inputDataResult) {
        throw new AppError(
          `Data ID '${dataId}' not found or expired. Store data first using /api/data endpoint.`,
          'DATA_NOT_FOUND',
          404
        );
      }
      
      dataCount = getDataCount(dataId) || 0;
      console.log(`✅ Retrieved data: ${dataCount} item(s)`);
    } else {
      // COUPLED MODE: Fetch data directly (backward compatible)
      if (inputData) {
        console.log('📥 Using coupled mode: direct JSON input from request body');
        inputDataResult = inputData;
      } else if (dataSource) {
        console.log(`📥 Using coupled mode: fetching data from source: ${dataSource.type}`);
        inputDataResult = await fetchData(dataSource as DataSourceConfig);
      } else {
        // Generic data source mode: use environment variables
        const dataSourceUrl = process.env.DATA_SOURCE_URL;
        const dataSourceParams = process.env.DATA_SOURCE_PARAMS;
        
        if (!dataSourceUrl) {
          throw new AppError(
            'DATA_SOURCE_URL environment variable is required when no dataId, inputData, or dataSource is provided',
            'MISSING_ENV_VAR',
            500
          );
        }
        
        // Parse params from environment (e.g., "days=7" or "days=7&filter=active")
        const params: Record<string, any> = {};
        if (dataSourceParams) {
          const paramPairs = dataSourceParams.split('&');
          for (const pair of paramPairs) {
            const [key, value] = pair.split('=');
            if (key && value) {
              // Try to parse as number if possible
              const numValue = Number(value);
              params[key] = isNaN(numValue) ? value : numValue;
            }
          }
        }
        
        console.log(`📥 Using generic data source mode: fetching from ${dataSourceUrl}${dataSourceParams ? ` with params: ${dataSourceParams}` : ''}...`);
        
        inputDataResult = await fetchData({
          type: 'http',
          url: dataSourceUrl,
          method: 'GET',
          params: Object.keys(params).length > 0 ? params : undefined
        });
      }
      
      // Determine data count for response
      dataCount = Array.isArray(inputDataResult) 
        ? inputDataResult.length 
        : (inputDataResult ? 1 : 0);
      console.log(`✅ Fetched data: ${dataCount} item(s)`);
    }


    // 2. Build prompt with input data
    const dataContext = formatDataForPrompt(inputDataResult, dataLabel);
    const prompt = buildUserPrompt(dataContext, template);
    const systemInstruction = buildSystemInstruction(template);

    // 3. Initialize Gemini client
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new AppError(
        'GEMINI_API_KEY not configured',
        'MISSING_ENV_VAR',
        500
      );
    }

    const client = new GeminiClient(apiKey, process.env.GEMINI_MODEL || 'gemini-3-pro-preview');

    // 4. Get function declaration
    const functionDeclaration = getFinalAnalysisFunctionDeclaration(template);
    // Gemini API expects tools array with functionDeclarations (plural) wrapper
    // Format: [{ functionDeclarations: [{ name, description, parameters }] }]
    const tools = [{
      functionDeclarations: [functionDeclaration.functionDeclaration]
    }];
    
    console.log('🔧 Function declaration:', JSON.stringify(functionDeclaration.functionDeclaration, null, 2));
    console.log('🔧 Tools array (first 500 chars):', JSON.stringify(tools).substring(0, 500));

    // 5. Generate content with function calling
    console.log('🤖 Generating insights with Gemini...');
    console.log('📋 Prompt length:', prompt.length);
    console.log('🔧 Tools count:', tools.length);
    console.log('📝 System instruction length:', systemInstruction?.length || 0);
    
    const response = await client.generateContent(prompt, tools, systemInstruction);
    
    // Debug: Log raw response structure
    console.log('📦 Raw response structure:', JSON.stringify({
      hasCandidates: !!response.candidates,
      candidatesLength: response.candidates?.length || 0,
      firstCandidate: response.candidates?.[0] ? {
        hasContent: !!response.candidates[0].content,
        hasParts: !!response.candidates[0].content?.parts,
        partsLength: response.candidates[0].content?.parts?.length || 0,
        partsTypes: response.candidates[0].content?.parts?.map((p: any) => Object.keys(p)) || []
      } : null
    }, null, 2));

    // 6. Extract function calls
    const functionCalls = client.extractFunctionCalls(response);
    const textResponse = client.getTextResponse(response);
    
    console.log('🔍 Extraction results:', {
      functionCallsCount: functionCalls.length,
      hasTextResponse: !!textResponse,
      textResponseLength: textResponse?.length || 0
    });

    let result: any = null;
    let error: string | null = null;

    if (functionCalls.length > 0) {
      // Handle function call - preferred path
      console.log(`✅ Found ${functionCalls.length} function call(s)`);
      const functionCall = functionCalls[0];
      
      if (functionCall.name === 'ai_insights_finalAnalysis') {
        const handlerResult = handleFinalAnalysisFunctionCall(functionCall.args);
        if (handlerResult.success && handlerResult.result) {
          result = handlerResult.result.insights;
        } else {
          error = handlerResult.message;
        }
      } else {
        error = `Unknown function call: ${functionCall.name}`;
      }
    } else if (textResponse) {
      // Fallback: try to parse JSON from text response
      console.warn('⚠️ No function call detected, attempting to parse text response...');
      try {
        // Try to extract JSON from text (may be wrapped in markdown code blocks)
        const jsonMatch = textResponse.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          const handlerResult = handleFinalAnalysisFunctionCall({
            template,
            insights: parsed
          });
          if (handlerResult.success && handlerResult.result) {
            result = handlerResult.result.insights;
          } else {
            error = handlerResult.message;
          }
        } else {
          error = 'No JSON found in text response';
        }
      } catch (parseError) {
        error = `Failed to parse JSON from text: ${parseError instanceof Error ? parseError.message : 'Unknown error'}`;
      }
    } else {
      // Enhanced error logging
      console.error('❌ No function call or text response received from Gemini');
      console.error('📦 Full response structure:', JSON.stringify(response, null, 2));
      console.error('🔍 Response candidates:', response.candidates);
      if (response.candidates?.[0]) {
        console.error('📋 First candidate:', JSON.stringify(response.candidates[0], null, 2));
        if (response.candidates[0].content?.parts) {
          console.error('🧩 Parts:', JSON.stringify(response.candidates[0].content.parts, null, 2));
        }
      }
      error = 'No function call or text response received from Gemini';
    }

    if (error) {
      throw new AppError(
        error,
        'GENERATION_FAILED',
        400,
        { textResponse: textResponse || null }
      );
    }

    if (!result) {
      throw new AppError(
        'No valid result generated',
        'NO_RESULT',
        400,
        { textResponse: textResponse || null }
      );
    }

    // 7. Return success response
    const responseData: GenerateResponse = {
      success: true,
      template,
      insights: result,
      timestamp: new Date().toISOString(),
      dataCount: dataCount
    };

    res.json(responseData);
  })
);

// Formatting function moved to data-fetcher.ts as formatDataForPrompt()
// This allows generic formatting of any JSON structure

// Prompt building functions have been moved to prompt-loader.ts service
// They now load from external files in src/prompts/ directory

export { router as apiRouter };


