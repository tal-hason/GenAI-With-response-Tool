/**
 * Test Setup
 * 
 * Global test setup and teardown configuration.
 */

// Set test environment variables
process.env.NODE_ENV = 'test';
process.env.PORT = '0'; // Use random port for tests
process.env.LOG_LEVEL = 'ERROR'; // Reduce log noise in tests

// Mock environment variables for tests
process.env.GEMINI_API_KEY = process.env.GEMINI_API_KEY || 'test-api-key';
process.env.GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3-pro-preview';
process.env.DATA_SOURCE_URL = process.env.DATA_SOURCE_URL || 'http://localhost:9999/api/data';
process.env.DATA_SOURCE_PARAMS = process.env.DATA_SOURCE_PARAMS || 'days=7';

// Increase timeout for integration tests
jest.setTimeout(30000);

// Global test utilities
global.console = {
  ...console,
  // Suppress console.log in tests unless DEBUG is set
  log: process.env.DEBUG ? console.log : jest.fn(),
  debug: process.env.DEBUG ? console.debug : jest.fn(),
  info: process.env.DEBUG ? console.info : jest.fn(),
  warn: console.warn,
  error: console.error,
};

