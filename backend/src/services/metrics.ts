/**
 * Metrics Service
 * 
 * Collects and exposes application metrics for monitoring.
 */

import { getStoreStats } from './data-store.js';

/**
 * Metrics data structure
 */
export interface Metrics {
  requests: {
    total: number;
    byEndpoint: Record<string, number>;
    byStatus: Record<string, number>;
  };
  durations: {
    p50: number;
    p95: number;
    p99: number;
    average: number;
  };
  dataStore: {
    totalEntries: number;
    totalSize: number;
  };
  gemini: {
    callCount: number;
    averageDuration: number;
    errorCount: number;
  };
  errors: {
    total: number;
    byType: Record<string, number>;
  };
  uptime: number;
  timestamp: string;
}

// In-memory metrics storage
class MetricsCollector {
  private requestCounts: Map<string, number> = new Map();
  private statusCounts: Map<string, number> = new Map();
  private durations: number[] = [];
  private geminiCalls: number = 0;
  private geminiDurations: number[] = [];
  private geminiErrors: number = 0;
  private errorCounts: Map<string, number> = new Map();
  private startTime: number = Date.now();

  /**
   * Record a request
   */
  recordRequest(endpoint: string, statusCode: number, duration: number): void {
    // Count by endpoint
    const endpointCount = this.requestCounts.get(endpoint) || 0;
    this.requestCounts.set(endpoint, endpointCount + 1);

    // Count by status
    const statusKey = `${statusCode}`;
    const statusCount = this.statusCounts.get(statusKey) || 0;
    this.statusCounts.set(statusKey, statusCount + 1);

    // Record duration (keep last 1000)
    this.durations.push(duration);
    if (this.durations.length > 1000) {
      this.durations.shift();
    }
  }

  /**
   * Record a Gemini API call
   */
  recordGeminiCall(duration: number, error: boolean = false): void {
    this.geminiCalls++;
    this.geminiDurations.push(duration);
    if (this.geminiDurations.length > 100) {
      this.geminiDurations.shift();
    }
    if (error) {
      this.geminiErrors++;
    }
  }

  /**
   * Record an error
   */
  recordError(errorType: string): void {
    const count = this.errorCounts.get(errorType) || 0;
    this.errorCounts.set(errorType, count + 1);
  }

  /**
   * Calculate percentile
   */
  private percentile(values: number[], p: number): number {
    if (values.length === 0) return 0;
    const sorted = [...values].sort((a, b) => a - b);
    const index = Math.ceil((p / 100) * sorted.length) - 1;
    return sorted[Math.max(0, index)];
  }

  /**
   * Calculate average
   */
  private average(values: number[]): number {
    if (values.length === 0) return 0;
    return values.reduce((a, b) => a + b, 0) / values.length;
  }

  /**
   * Get current metrics
   */
  getMetrics(): Metrics {
    const storeStats = getStoreStats();
    const totalRequests = Array.from(this.requestCounts.values()).reduce((a, b) => a + b, 0);
    const totalErrors = Array.from(this.errorCounts.values()).reduce((a, b) => a + b, 0);

    return {
      requests: {
        total: totalRequests,
        byEndpoint: Object.fromEntries(this.requestCounts),
        byStatus: Object.fromEntries(this.statusCounts)
      },
      durations: {
        p50: this.percentile(this.durations, 50),
        p95: this.percentile(this.durations, 95),
        p99: this.percentile(this.durations, 99),
        average: this.average(this.durations)
      },
      dataStore: {
        totalEntries: storeStats.totalEntries,
        totalSize: storeStats.totalSize
      },
      gemini: {
        callCount: this.geminiCalls,
        averageDuration: this.average(this.geminiDurations),
        errorCount: this.geminiErrors
      },
      errors: {
        total: totalErrors,
        byType: Object.fromEntries(this.errorCounts)
      },
      uptime: Math.floor((Date.now() - this.startTime) / 1000),
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Reset metrics (for testing)
   */
  reset(): void {
    this.requestCounts.clear();
    this.statusCounts.clear();
    this.durations = [];
    this.geminiCalls = 0;
    this.geminiDurations = [];
    this.geminiErrors = 0;
    this.errorCounts.clear();
    this.startTime = Date.now();
  }
}

// Singleton instance
const metricsCollector = new MetricsCollector();

/**
 * Get metrics collector instance
 */
export function getMetricsCollector(): MetricsCollector {
  return metricsCollector;
}

/**
 * Get current metrics
 */
export function getMetrics(): Metrics {
  return metricsCollector.getMetrics();
}

