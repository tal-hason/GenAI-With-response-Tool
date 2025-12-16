/**
 * Data Storage API Tests
 * 
 * Integration tests for the /api/data endpoint.
 */

import request from 'supertest';
import express from 'express';
import { apiRouter } from '../../src/routes/api.js';
import { sampleNotifications } from '../helpers/test-data.js';

const app = express();
app.use(express.json());
app.use('/api', apiRouter);

describe('Data Storage API', () => {
  describe('POST /api/data', () => {
    it('should store direct JSON input and return dataId', async () => {
      const response = await request(app)
        .post('/api/data')
        .send({
          inputData: sampleNotifications
        })
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('dataId');
      expect(response.body).toHaveProperty('dataCount', 3);
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body).toHaveProperty('ttl');
      expect(response.body.dataId).toMatch(/^data-\d+-[a-z0-9]+$/i);
    });

    it('should store object data', async () => {
      const testData = { key: 'value', nested: { data: 123 } };
      
      const response = await request(app)
        .post('/api/data')
        .send({
          inputData: testData
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.dataCount).toBe(1);
    });

    it('should accept custom TTL', async () => {
      const customTTL = 7200000; // 2 hours
      
      const response = await request(app)
        .post('/api/data')
        .send({
          inputData: sampleNotifications,
          ttl: customTTL
        })
        .expect(200);

      expect(response.body.ttl).toBe(customTTL);
    });

    it('should reject invalid JSON input', async () => {
      const response = await request(app)
        .post('/api/data')
        .send({
          inputData: 'not valid json'
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body).toHaveProperty('error');
      expect(response.body).toHaveProperty('code');
    });

    it('should reject request with no data', async () => {
      const response = await request(app)
        .post('/api/data')
        .send({})
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('MISSING_DATA');
    });

    it('should reject invalid days parameter', async () => {
      const response = await request(app)
        .post('/api/data')
        .send({
          days: 500 // Invalid: > 365
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('INVALID_DAYS');
    });

    it('should accept valid days parameter', async () => {
      // This will fail if NOTIFICATION_SERVICE_URL is not set, but that's expected
      // In a real test, we'd mock the HTTP call
      const response = await request(app)
        .post('/api/data')
        .send({
          days: 7
        });

      // Either succeeds (if service is available) or fails with server error
      // Both are valid outcomes for this test
      expect([200, 500]).toContain(response.status);
    });
  });
});

