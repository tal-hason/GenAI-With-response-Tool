/**
 * Data Store Service
 * 
 * Stores input data temporarily with unique IDs.
 * Allows decoupling of input data from template selection.
 * 
 * @warning PRODUCTION LIMITATION: This implementation uses an in-memory Map.
 * Data will be lost on server restart and is not shared across multiple instances.
 * 
 * For production use, migrate to:
 * - Redis (recommended for distributed caching with TTL support)
 * - Database (PostgreSQL, MongoDB) for persistent storage
 * - External cache service (Memcached, etc.)
 * 
 * Migration path:
 * 1. Create a storage interface/abstraction
 * 2. Implement Redis adapter (or DB adapter)
 * 3. Replace in-memory Map with adapter
 * 4. Update environment configuration
 * 
 * Example Redis implementation:
 * ```typescript
 * import Redis from 'ioredis';
 * const redis = new Redis(process.env.REDIS_URL);
 * 
 * export async function storeData(data: any, ttl: number): Promise<string> {
 *   const dataId = generateDataId();
 *   await redis.setex(dataId, ttl / 1000, JSON.stringify(data));
 *   return dataId;
 * }
 * ```
 */

// In-memory store (for POC - use Redis/DB in production)
// TODO: Migrate to Redis or database for production
const dataStore: Map<string, { data: any; timestamp: number; ttl: number }> = new Map();

// Default TTL: 1 hour
const DEFAULT_TTL = 60 * 60 * 1000;

/**
 * Store input data and return a unique ID
 * 
 * @param data - Input data (any JSON structure)
 * @param ttl - Time to live in milliseconds (default: 1 hour)
 * @returns Data ID for later retrieval
 * 
 * @example
 * ```typescript
 * const dataId = await storeData([{ id: 1, value: 100 }]);
 * // Use dataId in generation request
 * ```
 */
export function storeData(data: any, ttl: number = DEFAULT_TTL): string {
  const dataId = generateDataId();
  const timestamp = Date.now();
  
  dataStore.set(dataId, {
    data,
    timestamp,
    ttl
  });
  
  console.log(`💾 Stored data with ID: ${dataId} (TTL: ${ttl}ms)`);
  
  // Cleanup expired entries
  cleanupExpired();
  
  return dataId;
}

/**
 * Retrieve stored data by ID
 * 
 * @param dataId - Data ID from storeData()
 * @returns Stored data or null if not found/expired
 * 
 * @example
 * ```typescript
 * const data = retrieveData('abc123');
 * if (data) {
 *   // Use data
 * }
 * ```
 */
export function retrieveData(dataId: string): any | null {
  const entry = dataStore.get(dataId);
  
  if (!entry) {
    console.warn(`⚠️ Data ID not found: ${dataId}`);
    return null;
  }
  
  // Check if expired
  const age = Date.now() - entry.timestamp;
  if (age > entry.ttl) {
    console.warn(`⚠️ Data ID expired: ${dataId} (age: ${age}ms, TTL: ${entry.ttl}ms)`);
    dataStore.delete(dataId);
    return null;
  }
  
  console.log(`📦 Retrieved data with ID: ${dataId}`);
  return entry.data;
}

/**
 * Delete stored data by ID
 * 
 * @param dataId - Data ID to delete
 * @returns True if deleted, false if not found
 */
export function deleteData(dataId: string): boolean {
  const deleted = dataStore.delete(dataId);
  if (deleted) {
    console.log(`🗑️ Deleted data with ID: ${dataId}`);
  }
  return deleted;
}

/**
 * Get data count for a stored data ID
 * 
 * @param dataId - Data ID
 * @returns Count (array length or 1 for object) or null if not found
 */
export function getDataCount(dataId: string): number | null {
  const data = retrieveData(dataId);
  if (data === null) {
    return null;
  }
  
  return Array.isArray(data) ? data.length : (data ? 1 : 0);
}

/**
 * Generate a unique data ID
 */
function generateDataId(): string {
  return `data-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * Cleanup expired entries from the store
 */
function cleanupExpired(): void {
  const now = Date.now();
  let cleaned = 0;
  
  for (const [dataId, entry] of dataStore.entries()) {
    const age = now - entry.timestamp;
    if (age > entry.ttl) {
      dataStore.delete(dataId);
      cleaned++;
    }
  }
  
  if (cleaned > 0) {
    console.log(`🧹 Cleaned up ${cleaned} expired data entries`);
  }
}

/**
 * Get store statistics
 */
export function getStoreStats(): {
  totalEntries: number;
  totalSize: number;
} {
  let totalSize = 0;
  
  for (const entry of dataStore.values()) {
    totalSize += JSON.stringify(entry.data).length;
  }
  
  return {
    totalEntries: dataStore.size,
    totalSize
  };
}

