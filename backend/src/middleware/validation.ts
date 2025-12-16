/**
 * Validation Middleware
 * 
 * Input validation middleware for API requests.
 * Validates template enums, numeric ranges, data formats, etc.
 */

import type { Request, Response, NextFunction } from 'express';

/**
 * Valid template types
 */
const VALID_TEMPLATES = ['executive', 'technical', 'mixed', 'bundle-flow'] as const;

/**
 * Error response interface
 */
export interface ErrorResponse {
  success: false;
  error: string;
  code?: string;
  details?: any;
}

/**
 * Validate template enum
 */
export function validateTemplate(template: any): { valid: boolean; error?: string } {
  if (!template || typeof template !== 'string') {
    return { valid: false, error: 'Template must be a string' };
  }
  
  if (!VALID_TEMPLATES.includes(template as typeof VALID_TEMPLATES[number])) {
    return { 
      valid: false, 
      error: `Invalid template. Must be one of: ${VALID_TEMPLATES.join(', ')}` 
    };
  }
  
  return { valid: true };
}

/**
 * Validate days range
 */
export function validateDays(days: any): { valid: boolean; error?: string } {
  if (days === undefined || days === null) {
    return { valid: true }; // Optional field
  }
  
  const daysNum = typeof days === 'string' ? parseInt(days, 10) : days;
  
  if (isNaN(daysNum)) {
    return { valid: false, error: 'Days must be a number' };
  }
  
  if (daysNum < 1 || daysNum > 365) {
    return { valid: false, error: 'Days must be between 1 and 365' };
  }
  
  return { valid: true };
}

/**
 * Validate dataId format
 * Expected format: data-{timestamp}-{random}
 */
export function validateDataId(dataId: any): { valid: boolean; error?: string } {
  if (!dataId || typeof dataId !== 'string') {
    return { valid: false, error: 'Data ID must be a string' };
  }
  
  // Pattern: data-{numbers}-{alphanumeric}
  const dataIdPattern = /^data-\d+-[a-z0-9]+$/i;
  
  if (!dataIdPattern.test(dataId)) {
    return { 
      valid: false, 
      error: 'Invalid data ID format. Expected format: data-{timestamp}-{random}' 
    };
  }
  
  return { valid: true };
}

/**
 * Validate JSON structure for inputData
 */
export function validateInputData(inputData: any): { valid: boolean; error?: string } {
  if (inputData === undefined || inputData === null) {
    return { valid: true }; // Optional field
  }
  
  // Must be an object or array
  if (typeof inputData !== 'object' || Array.isArray(inputData) === false && inputData === null) {
    return { valid: false, error: 'Input data must be a JSON object or array' };
  }
  
  // Try to stringify to ensure it's valid JSON
  try {
    JSON.stringify(inputData);
  } catch (error) {
    return { valid: false, error: 'Input data must be valid JSON' };
  }
  
  return { valid: true };
}

/**
 * Validate generate request
 */
export function validateGenerateRequest(req: Request): { valid: boolean; error?: string; code?: string } {
  const { template, dataId, days, inputData } = req.body;
  
  // Validate template (required)
  const templateValidation = validateTemplate(template);
  if (!templateValidation.valid) {
    return { valid: false, error: templateValidation.error, code: 'INVALID_TEMPLATE' };
  }
  
  // If using decoupled mode, validate dataId
  if (dataId) {
    const dataIdValidation = validateDataId(dataId);
    if (!dataIdValidation.valid) {
      return { valid: false, error: dataIdValidation.error, code: 'INVALID_DATA_ID' };
    }
  }
  
  // If using legacy mode, validate days
  if (days !== undefined) {
    const daysValidation = validateDays(days);
    if (!daysValidation.valid) {
      return { valid: false, error: daysValidation.error, code: 'INVALID_DAYS' };
    }
  }
  
  // If using direct mode, validate inputData
  if (inputData !== undefined) {
    const inputDataValidation = validateInputData(inputData);
    if (!inputDataValidation.valid) {
      return { valid: false, error: inputDataValidation.error, code: 'INVALID_INPUT_DATA' };
    }
  }
  
  return { valid: true };
}

/**
 * Validate store data request
 */
export function validateStoreDataRequest(req: Request): { valid: boolean; error?: string; code?: string } {
  const { inputData, dataSource, days } = req.body;
  
  // At least one data source must be provided
  if (!inputData && !dataSource && days === undefined) {
    return { 
      valid: false, 
      error: 'No data provided. Use inputData, dataSource, or days parameter.',
      code: 'MISSING_DATA'
    };
  }
  
  // Validate days if provided
  if (days !== undefined) {
    const daysValidation = validateDays(days);
    if (!daysValidation.valid) {
      return { valid: false, error: daysValidation.error, code: 'INVALID_DAYS' };
    }
  }
  
  // Validate inputData if provided
  if (inputData !== undefined) {
    const inputDataValidation = validateInputData(inputData);
    if (!inputDataValidation.valid) {
      return { valid: false, error: inputDataValidation.error, code: 'INVALID_INPUT_DATA' };
    }
  }
  
  return { valid: true };
}

/**
 * Validation middleware factory
 */
export function createValidationMiddleware(validator: (req: Request) => { valid: boolean; error?: string; code?: string }) {
  return (req: Request, res: Response, next: NextFunction) => {
    const validation = validator(req);
    
    if (!validation.valid) {
      const errorResponse: ErrorResponse = {
        success: false,
        error: validation.error || 'Validation failed',
        code: validation.code
      };
      
      return res.status(400).json(errorResponse);
    }
    
    next();
  };
}

