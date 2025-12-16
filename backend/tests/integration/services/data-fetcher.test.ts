/**
 * Data Fetcher Service Tests
 * 
 * Integration tests for data fetcher service.
 */

import { fetchData, formatDataForPrompt, type DataSourceConfig } from '../../../src/services/data-fetcher.js';
import { sampleNotifications } from '../../helpers/test-data.js';

describe('Data Fetcher Service', () => {
  describe('fetchData', () => {
    it('should handle inline data source', async () => {
      const config: DataSourceConfig = {
        type: 'inline',
        data: sampleNotifications
      };

      const result = await fetchData(config);
      expect(result).toEqual(sampleNotifications);
    });

    it('should handle json data source', async () => {
      const config: DataSourceConfig = {
        type: 'json',
        body: sampleNotifications
      };

      const result = await fetchData(config);
      expect(result).toEqual(sampleNotifications);
    });

    it('should reject unsupported data source type', async () => {
      const config = {
        type: 'unsupported'
      } as DataSourceConfig;

      await expect(fetchData(config)).rejects.toThrow();
    });

    it('should reject http source without URL', async () => {
      const config: DataSourceConfig = {
        type: 'http',
        method: 'GET'
      };

      await expect(fetchData(config)).rejects.toThrow();
    });

    it('should reject file source without filePath', async () => {
      const config: DataSourceConfig = {
        type: 'file'
      };

      await expect(fetchData(config)).rejects.toThrow();
    });
  });

  describe('formatDataForPrompt', () => {
    it('should format array data', () => {
      const result = formatDataForPrompt(sampleNotifications, 'Test Data');
      
      expect(result).toContain('Test Data');
      expect(result).toContain('3 total');
      expect(result).toContain('Test notification 1');
    });

    it('should format object data', () => {
      const testData = { key: 'value', nested: { data: 123 } };
      const result = formatDataForPrompt(testData, 'Test Object');
      
      expect(result).toContain('Test Object');
      expect(result).toContain('key');
      expect(result).toContain('value');
    });

    it('should truncate large arrays', () => {
      const largeArray = Array.from({ length: 100 }, (_, i) => ({ id: i }));
      const result = formatDataForPrompt(largeArray, 'Large Data', 20);
      
      expect(result).toContain('100 total');
      expect(result).toContain('... and 80 more items');
    });

    it('should use default label', () => {
      const result = formatDataForPrompt(sampleNotifications);
      expect(result).toContain('Data');
    });
  });
});

