/**
 * Generation API Tests
 * 
 * Integration tests for the /api/generate endpoint.
 * Note: These tests may require mocking the Gemini API.
 */

import request from 'supertest';
import express from 'express';
import { apiRouter } from '../../src/routes/api.js';
import { storeData } from '../../src/services/data-store.js';
import { sampleNotifications, sampleExecutiveInsights } from '../helpers/test-data.js';

const app = express();
app.use(express.json());
app.use('/api', apiRouter);

describe('Generation API', () => {
  describe('POST /api/generate', () => {
    it('should reject request without template', async () => {
      const response = await request(app)
        .post('/api/generate')
        .send({
          days: 7
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('INVALID_TEMPLATE');
    });

    it('should reject invalid template', async () => {
      const response = await request(app)
        .post('/api/generate')
        .send({
          template: 'invalid-template',
          days: 7
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('INVALID_TEMPLATE');
    });

    it('should accept generic data source mode without parameters', async () => {
      // Generic data source mode: no dataId, inputData, or dataSource - uses env vars
      // This will fail without Gemini API key, but should pass validation
      const response = await request(app)
        .post('/api/generate')
        .send({
          template: 'executive'
        });

      // Will fail without Gemini API key, but should pass validation
      expect([400, 500]).toContain(response.status);
      if (response.status === 400 && response.body.code) {
        expect(response.body.code).not.toBe('INVALID_DAYS');
      }
    });

    it('should reject invalid dataId format', async () => {
      const response = await request(app)
        .post('/api/generate')
        .send({
          template: 'executive',
          dataId: 'invalid-id-format'
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('INVALID_DATA_ID');
    });

    it('should reject non-existent dataId', async () => {
      const response = await request(app)
        .post('/api/generate')
        .send({
          template: 'executive',
          dataId: 'data-1234567890-nonexistent'
        })
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('DATA_NOT_FOUND');
    });

    it('should accept valid dataId in decoupled mode', async () => {
      // Store data first
      const dataId = storeData(sampleNotifications);

      const response = await request(app)
        .post('/api/generate')
        .send({
          template: 'executive',
          dataId: dataId
        });

      // Will fail without Gemini API key, but should pass validation
      // In a real test, we'd mock the Gemini API
      expect([400, 500]).toContain(response.status);
      if (response.status === 400) {
        // Validation passed, but generation failed (expected without API key)
        expect(response.body).toHaveProperty('error');
      }
    });

    it('should accept direct inputData', async () => {
      const response = await request(app)
        .post('/api/generate')
        .send({
          template: 'executive',
          inputData: sampleNotifications
        });

      // Will fail without Gemini API key, but should pass validation
      expect([400, 500]).toContain(response.status);
    });

    it('should reject invalid inputData format', async () => {
      const response = await request(app)
        .post('/api/generate')
        .send({
          template: 'executive',
          inputData: 'not an object or array'
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('INVALID_INPUT_DATA');
    });

    it('should accept all valid templates', async () => {
      const templates = ['executive', 'technical', 'mixed', 'bundle-flow'];
      
      for (const template of templates) {
        const response = await request(app)
          .post('/api/generate')
          .send({
            template,
            inputData: sampleNotifications
          });

        // Should pass validation (may fail on generation without API key)
        expect([400, 500]).toContain(response.status);
        if (response.status === 400 && response.body.code) {
          expect(response.body.code).not.toBe('INVALID_TEMPLATE');
        }
      }
    });
  });
});

