/**
 * Logger Utility
 * 
 * Centralized logging utility with log levels and sanitization.
 * Supports DEBUG, INFO, WARN, ERROR levels.
 */

export type LogLevel = 'DEBUG' | 'INFO' | 'WARN' | 'ERROR';

/**
 * Logger class
 */
class Logger {
  private level: LogLevel;
  private jsonFormat: boolean;
  private requestIdHeader: string;

  constructor() {
    // Get log level from environment (default: INFO)
    const envLevel = (process.env.LOG_LEVEL || 'INFO').toUpperCase() as LogLevel;
    this.level = ['DEBUG', 'INFO', 'WARN', 'ERROR'].includes(envLevel) 
      ? envLevel 
      : 'INFO';
    
    // JSON format for structured logging (optional)
    this.jsonFormat = process.env.LOG_FORMAT === 'json';
    
    // Request ID header name
    this.requestIdHeader = process.env.REQUEST_ID_HEADER || 'x-request-id';
  }

  /**
   * Check if DEBUG level is enabled
   */
  isDebug(): boolean {
    return this.level === 'DEBUG';
  }

  /**
   * Get numeric level for comparison
   */
  private getLevelValue(level: LogLevel): number {
    const levels: Record<LogLevel, number> = {
      DEBUG: 0,
      INFO: 1,
      WARN: 2,
      ERROR: 3
    };
    return levels[level];
  }

  /**
   * Check if level should be logged
   */
  private shouldLog(level: LogLevel): boolean {
    return this.getLevelValue(level) >= this.getLevelValue(this.level);
  }

  /**
   * Generate or get request ID
   */
  private getRequestId(meta?: any): string | undefined {
    if (meta?.requestId) {
      return meta.requestId;
    }
    // Generate a request ID if not provided
    return `req-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
  }

  /**
   * Format log message
   */
  private formatMessage(level: LogLevel, message: string, meta?: any): string | object {
    const timestamp = new Date().toISOString();
    const requestId = this.getRequestId(meta);
    
    if (this.jsonFormat) {
      return {
        timestamp,
        level,
        message,
        requestId,
        ...(meta && { meta: { ...meta, requestId: undefined } })
      };
    }
    
    const emoji = {
      DEBUG: '🔍',
      INFO: 'ℹ️',
      WARN: '⚠️',
      ERROR: '❌'
    }[level];
    
    const requestIdStr = requestId ? ` [${requestId}]` : '';
    return `${emoji} [${timestamp}] [${level}]${requestIdStr} ${message}${meta ? ' ' + JSON.stringify({ ...meta, requestId: undefined }) : ''}`;
  }

  /**
   * Log debug message
   */
  debug(message: string, meta?: any): void {
    if (this.shouldLog('DEBUG')) {
      const formatted = this.formatMessage('DEBUG', message, meta);
      console.log(formatted);
    }
  }

  /**
   * Log info message
   */
  info(message: string, meta?: any): void {
    if (this.shouldLog('INFO')) {
      const formatted = this.formatMessage('INFO', message, meta);
      console.log(formatted);
    }
  }

  /**
   * Log warning message
   */
  warn(message: string, meta?: any): void {
    if (this.shouldLog('WARN')) {
      const formatted = this.formatMessage('WARN', message, meta);
      console.warn(formatted);
    }
  }

  /**
   * Log error message
   */
  error(message: string, meta?: any): void {
    if (this.shouldLog('ERROR')) {
      const formatted = this.formatMessage('ERROR', message, meta);
      console.error(formatted);
    }
  }
}

/**
 * Sanitize request body to remove sensitive data
 */
export function sanitizeRequestBody(body: any): any {
  if (!body || typeof body !== 'object') {
    return body;
  }

  const sensitiveFields = [
    'password',
    'apiKey',
    'api_key',
    'token',
    'secret',
    'authorization',
    'auth'
  ];

  const sanitized = { ...body };

  for (const key in sanitized) {
    const lowerKey = key.toLowerCase();
    
    // Remove sensitive fields
    if (sensitiveFields.some(field => lowerKey.includes(field))) {
      sanitized[key] = '[REDACTED]';
      continue;
    }

    // Truncate large strings/arrays
    if (typeof sanitized[key] === 'string' && sanitized[key].length > 500) {
      sanitized[key] = sanitized[key].substring(0, 500) + '... [truncated]';
    } else if (Array.isArray(sanitized[key]) && sanitized[key].length > 50) {
      sanitized[key] = sanitized[key].slice(0, 50);
      sanitized[key].push('... [truncated]');
    } else if (typeof sanitized[key] === 'object' && sanitized[key] !== null) {
      // Recursively sanitize nested objects
      sanitized[key] = sanitizeRequestBody(sanitized[key]);
    }
  }

  return sanitized;
}

/**
 * Create logger instance
 */
export function createLogger(): Logger {
  return new Logger();
}

