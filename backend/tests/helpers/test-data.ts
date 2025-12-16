/**
 * Test Data Helpers
 * 
 * Common test data fixtures and utilities.
 */

/**
 * Sample notification data for testing
 */
export const sampleNotifications = [
  {
    id: '1',
    type: 'info',
    message: 'Test notification 1',
    timestamp: '2025-01-15T10:00:00Z',
    severity: 'low'
  },
  {
    id: '2',
    type: 'warning',
    message: 'Test notification 2',
    timestamp: '2025-01-15T11:00:00Z',
    severity: 'medium'
  },
  {
    id: '3',
    type: 'error',
    message: 'Test notification 3',
    timestamp: '2025-01-15T12:00:00Z',
    severity: 'high'
  }
];

/**
 * Sample insights data for executive template
 */
export const sampleExecutiveInsights = {
  generalState: {
    status: 'healthy',
    summary: 'System is operating normally'
  },
  categories: [
    {
      name: 'Performance',
      count: 10,
      status: 'good'
    }
  ]
};

/**
 * Sample insights data for technical template
 */
export const sampleTechnicalInsights = {
  technicalMetrics: {
    cpu: 75,
    memory: 60,
    disk: 45
  },
  generalState: {
    status: 'operational'
  }
};

/**
 * Generate a test data ID
 */
export function generateTestDataId(): string {
  return `data-${Date.now()}-test`;
}

/**
 * Wait for a specified time (for async testing)
 */
export function wait(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

