/**
 * Metrics Routes
 * 
 * Routes for exposing application metrics.
 */

import { Router } from 'express';
import { getMetrics } from '../services/metrics.js';

const router = Router();

/**
 * GET /metrics
 * 
 * Returns application metrics in JSON format.
 * Can be extended to support Prometheus format later.
 */
router.get('/', (req, res) => {
  try {
    const metrics = getMetrics();
    res.json(metrics);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get metrics'
    });
  }
});

export { router as metricsRouter };

