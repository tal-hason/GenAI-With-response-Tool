/**
 * Error Handler Middleware
 * 
 * Centralized error handling middleware for consistent error responses.
 */

import type { Request, Response, NextFunction } from 'express';

/**
 * Standard error response interface
 */
export interface StandardErrorResponse {
  success: false;
  error: string;
  code?: string;
  details?: any;
}

/**
 * Custom error class for application errors
 */
export class AppError extends Error {
  constructor(
    message: string,
    public code?: string,
    public statusCode: number = 500,
    public details?: any
  ) {
    super(message);
    this.name = 'AppError';
  }
}

/**
 * Create standardized error response
 */
export function createErrorResponse(
  error: string,
  code?: string,
  details?: any
): StandardErrorResponse {
  return {
    success: false,
    error,
    ...(code && { code }),
    ...(details && { details })
  };
}

/**
 * Error handler middleware
 * Catches all errors and returns standardized error responses
 */
export function errorHandler(
  err: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  // Log error
  console.error('❌ Error:', {
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
    code: err instanceof AppError ? err.code : undefined
  });
  
  // Handle AppError (application errors with status codes)
  if (err instanceof AppError) {
    const response = createErrorResponse(
      err.message,
      err.code,
      err.details
    );
    
    res.status(err.statusCode).json(response);
    return;
  }
  
  // Handle validation errors (from express-validator or similar)
  if (err.name === 'ValidationError') {
    const response = createErrorResponse(
      err.message || 'Validation error',
      'VALIDATION_ERROR',
      (err as any).details
    );
    
    res.status(400).json(response);
    return;
  }
  
  // Handle unknown errors
  const response = createErrorResponse(
    process.env.NODE_ENV === 'production' 
      ? 'Internal server error' 
      : err.message,
    'INTERNAL_ERROR',
    process.env.NODE_ENV === 'development' ? { stack: err.stack } : undefined
  );
  
  res.status(500).json(response);
}

/**
 * Async error wrapper
 * Wraps async route handlers to catch errors automatically
 */
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

