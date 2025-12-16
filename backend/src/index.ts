/**
 * Express Server Entry Point
 * 
 * Main server file that initializes Express app, configures middleware,
 * and starts the HTTP server.
 */

import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { apiRouter } from './routes/api.js';
import { metricsRouter } from './routes/metrics.js';
import { errorHandler } from './middleware/error-handler.js';
import { createLogger, sanitizeRequestBody } from './utils/logger.js';
import { getMetricsCollector } from './services/metrics.js';

const app = express();
const PORT = process.env.PORT || 3000;
const logger = createLogger();

// Middleware
app.use(cors()); // Enable CORS for frontend
app.use(express.json()); // Parse JSON request bodies

// Request ID middleware
app.use((req, res, next) => {
  // Generate or use existing request ID
  const requestId = req.headers['x-request-id'] as string || 
    `req-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
  req.headers['x-request-id'] = requestId;
  res.setHeader('x-request-id', requestId);
  next();
});

// Request logging and metrics middleware
app.use((req, res, next) => {
  const startTime = Date.now();
  const metrics = getMetricsCollector();
  const requestId = req.headers['x-request-id'] as string;

  logger.info(`${req.method} ${req.path}`, {
    requestId,
    query: req.query,
    headers: {
      'content-type': req.headers['content-type'],
      'origin': req.headers.origin
    },
    // Only log body in DEBUG mode and sanitize it
    ...(logger.isDebug() && { body: sanitizeRequestBody(req.body) })
  });

  // Record metrics on response finish
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    metrics.recordRequest(`${req.method} ${req.path}`, res.statusCode, duration);
    
    // Log error if status >= 400
    if (res.statusCode >= 400) {
      logger.warn(`Request failed: ${req.method} ${req.path}`, {
        requestId,
        statusCode: res.statusCode,
        duration
      });
    }
  });

  next();
});

// Health check endpoint
app.get('/health', async (req, res) => {
  const checks: Record<string, { status: string; message?: string }> = {};
  let overallStatus: 'healthy' | 'degraded' | 'unhealthy' = 'healthy';

  // Check data store
  try {
    const { getStoreStats } = await import('./services/data-store.js');
    const stats = getStoreStats();
    checks.dataStore = {
      status: 'ok',
      message: `${stats.totalEntries} entries, ${Math.round(stats.totalSize / 1024)}KB`
    };
  } catch (error) {
    checks.dataStore = {
      status: 'error',
      message: error instanceof Error ? error.message : 'Unknown error'
    };
    overallStatus = 'degraded';
  }

  // Check disk space (output directory)
  try {
    const { statSync } = await import('fs');
    const { join } = await import('path');
    const outputDir = join(process.cwd(), 'output');
    try {
      const stats = statSync(outputDir);
      checks.diskSpace = {
        status: 'ok',
        message: 'Output directory accessible'
      };
    } catch {
      checks.diskSpace = {
        status: 'warning',
        message: 'Output directory not accessible'
      };
      if (overallStatus === 'healthy') {
        overallStatus = 'degraded';
      }
    }
  } catch (error) {
    checks.diskSpace = {
      status: 'error',
      message: 'Unable to check disk space'
    };
    if (overallStatus === 'healthy') {
      overallStatus = 'degraded';
    }
  }

  // Check Gemini API (non-blocking, optional)
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    checks.geminiApi = {
      status: 'error',
      message: 'GEMINI_API_KEY not configured'
    };
    overallStatus = 'unhealthy';
  } else {
    checks.geminiApi = {
      status: 'ok',
      message: 'API key configured'
    };
  }

  const statusCode = overallStatus === 'healthy' ? 200 : overallStatus === 'degraded' ? 200 : 503;

  res.status(statusCode).json({
    status: overallStatus,
    timestamp: new Date().toISOString(),
    service: 'genai-poc-backend',
    checks
  });
});

// API routes
app.use('/api', apiRouter);

// Metrics routes
app.use('/metrics', metricsRouter);

// Error handling middleware (must be last)
app.use(errorHandler);

// 404 handler (must be before error handler)
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Not found',
    code: 'NOT_FOUND',
    path: req.path
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 GenAI POC Backend Server running on port ${PORT}`);
  console.log(`📡 Health check: http://localhost:${PORT}/health`);
  console.log(`🔌 API endpoint: http://localhost:${PORT}/api/generate`);
});


