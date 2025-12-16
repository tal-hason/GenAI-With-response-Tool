/**
 * Function Handler Service
 * 
 * Handles function calls from Gemini API, validates the structure,
 * and stores results. This is the core of the function calling
 * enforcement mechanism.
 */

import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { join } from 'path';
import { loadTemplate } from './template-loader.js';
import type { FinalAnalysisResult, FunctionCallResponse } from '../types/index.js';

/**
 * Handle final analysis function call from AI
 * 
 * This function is called when the AI invokes the 'ai_insights_finalAnalysis' function.
 * It validates the structure, saves the result, and returns a response.
 * 
 * @param args - Function call arguments from AI
 * @param outputDir - Directory to save results (default: './output')
 * @returns Function call response with success status and message
 * 
 * @example
 * ```typescript
 * const result = handleFinalAnalysisFunctionCall({
 *   template: 'executive',
 *   insights: { generalState: {...}, categories: [...] }
 * });
 * if (result.success) {
 *   console.log('Insights saved successfully');
 * }
 * ```
 */
export function handleFinalAnalysisFunctionCall(
  args: any,
  outputDir: string = './output'
): FunctionCallResponse {
  try {
    // Validate required fields
    if (!args.template) {
      return { 
        success: false, 
        message: 'Missing required field: template' 
      };
    }

    if (!args.insights) {
      return { 
        success: false, 
        message: 'Missing required field: insights' 
      };
    }

    // Validate template-specific structure
    const validation = validateInsightsStructure(args.template, args.insights);
    if (!validation.valid) {
      return { 
        success: false, 
        message: `Invalid insights structure: ${validation.error}` 
      };
    }

    // Create result object
    const result: FinalAnalysisResult = {
      template: args.template,
      insights: args.insights,
      timestamp: new Date().toISOString(),
      conversationId: args.conversationId
    };

    // Ensure output directory exists
    if (!existsSync(outputDir)) {
      mkdirSync(outputDir, { recursive: true });
    }

    // Save to file
    const filename = `final-analysis-${args.template}-${Date.now()}.json`;
    const filepath = join(outputDir, filename);
    writeFileSync(filepath, JSON.stringify(result, null, 2), 'utf-8');

    console.log(`✅ Final analysis saved to: ${filepath}`);

    return {
      success: true,
      message: 'Final analysis stored successfully',
      result
    };
  } catch (error) {
    return {
      success: false,
      message: `Error handling function call: ${error instanceof Error ? error.message : 'Unknown error'}`
    };
  }
}

/**
 * Validate insights structure based on template type
 * 
 * Each template has specific required fields defined in the template configuration.
 * This function validates that the insights object matches the expected structure.
 * 
 * @param template - Template type (executive, technical, mixed, bundle-flow)
 * @param insights - Insights object to validate
 * @returns Validation result with error message if invalid
 * 
 * @example
 * ```typescript
 * const validation = validateInsightsStructure('executive', insights);
 * if (!validation.valid) {
 *   console.error(validation.error);
 * }
 * ```
 */
function validateInsightsStructure(
  template: string,
  insights: any
): { valid: boolean; error?: string } {
  if (!insights || typeof insights !== 'object') {
    return { valid: false, error: 'Insights must be an object' };
  }

  try {
    // Load template configuration to get schema requirements
    const templateConfig = loadTemplate(template);
    const schema = templateConfig.schema;
    
    // Check if insights object has the expected structure based on schema
    const insightsSchema = schema.properties?.insights;
    if (!insightsSchema) {
      return { valid: false, error: `Template '${template}' has invalid schema: missing insights definition` };
    }

    // Basic validation - check for at least one expected property
    const expectedProperties = Object.keys(insightsSchema.properties || {});
    const hasAnyExpectedProperty = expectedProperties.some(prop => insights[prop] !== undefined);

    if (!hasAnyExpectedProperty && expectedProperties.length > 0) {
      return { 
        valid: false, 
        error: `Template '${template}' requires at least one of: ${expectedProperties.join(', ')}` 
      };
    }

    return { valid: true };
  } catch (error) {
    // Fallback to basic validation if template loading fails
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.warn(`⚠️ Failed to load template '${template}' for validation: ${errorMessage}`);
    
    // Basic validation - ensure insights is an object
    if (!insights || typeof insights !== 'object') {
      return { valid: false, error: 'Insights must be an object' };
    }
    
    return { valid: true };
  }
}

/**
 * Get function declaration for final analysis
 * 
 * Loads the template configuration from external JSON file and generates
 * the OpenAPI 3.0 schema that defines the function the AI must call.
 * 
 * @param template - Template type (default: 'executive')
 * @returns Function declaration object for Gemini API
 * 
 * @example
 * ```typescript
 * const functionDecl = getFinalAnalysisFunctionDeclaration('executive');
 * // Use in tools array when calling Gemini API
 * const tools = [functionDecl];
 * ```
 */
export function getFinalAnalysisFunctionDeclaration(template: string = 'executive') {
  // Load template configuration from external file
  const templateConfig = loadTemplate(template);

  const functionDecl = {
    name: 'ai_insights_finalAnalysis',
    description: `MANDATORY: Submit final analysis insights for ${template} template. You MUST call this function to complete the analysis. Do NOT return JSON directly in your response.`,
    parameters: templateConfig.schema
  };

  console.log(`📋 Generated function declaration for template '${template}':`, JSON.stringify(functionDecl, null, 2));

  return {
    functionDeclaration: functionDecl
  };
}


