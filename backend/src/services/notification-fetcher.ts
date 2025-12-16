/**
 * Notification Fetcher Service (DEPRECATED)
 * 
 * @deprecated This service is deprecated. Use data-fetcher.ts instead for generic data fetching.
 * Kept for backward compatibility.
 * 
 * Fetches notification data from the notification service API.
 * This service is responsible for retrieving the latest notifications
 * that will be used as input data for AI generation.
 */

import axios from 'axios';

// Notification service URL - configurable via environment variable
// Default value is a placeholder - users should set NOTIFICATION_SERVICE_URL in .env
const NOTIFICATION_SERVICE_URL = 
  process.env.NOTIFICATION_SERVICE_URL || 
  'https://your-notification-service.com';

/**
 * Fetches notifications from the notification service API
 * 
 * @param days - Number of days to fetch notifications for (default: 7)
 * @returns Promise resolving to an array of notifications
 * @throws Error if the API request fails
 * 
 * @example
 * ```typescript
 * const notifications = await fetchNotifications(7);
 * console.log(`Fetched ${notifications.length} notifications`);
 * ```
 */
export async function fetchNotifications(days: number = 7): Promise<any[]> {
  const url = `${NOTIFICATION_SERVICE_URL}/notifications`;
  console.log(`📡 Fetching notifications from: ${url}`);
  console.log(`📅 Days parameter: ${days}`);
  
  try {
    const response = await axios.get<any[]>(
      url,
      {
        params: { days },
        headers: { 'accept': 'application/json' },
        timeout: 30000 // 30 second timeout
      }
    );
    
    console.log(`✅ Notification API response status: ${response.status}`);
    console.log(`📦 Response data type: ${Array.isArray(response.data) ? 'array' : typeof response.data}`);
    console.log(`📊 Notifications count: ${Array.isArray(response.data) ? response.data.length : 'N/A'}`);
    
    // Ensure we return an array even if the response is not
    const notifications = Array.isArray(response.data) ? response.data : [];
    if (notifications.length > 0) {
      console.log(`📋 First notification sample:`, JSON.stringify(notifications[0], null, 2));
    }
    
    return notifications;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error(`❌ Error fetching notifications from ${url}:`, errorMessage);
    
    if (axios.isAxiosError(error)) {
      console.error(`📦 Axios error details:`, {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        message: error.message,
        code: error.code
      });
    }
    
    throw new Error(`Failed to fetch notifications: ${errorMessage}`);
  }
}

