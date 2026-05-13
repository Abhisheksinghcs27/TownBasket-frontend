import { Platform } from 'react-native';

// Determine base URL based on platform and environment
const getBaseUrl = () => {
  // If we are in development, use localhost or local IP
  // Adjust this IP to your local machine IP if testing on a real device
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:3006/api/v1';
  } else {
    return 'http://localhost:3006/api/v1';
  }
};

export const API_BASE_URL = getBaseUrl();

// Basic API service
export const apiCall = async (endpoint: string, options: RequestInit = {}) => {
  try {
    const url = `${API_BASE_URL}${endpoint}`;
    const defaultHeaders = {
      'Content-Type': 'application/json',
      // Add authentication token here if available
    };

    const response = await fetch(url, {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || 'API call failed');
    }

    return await response.json();
  } catch (error) {
    console.error(`Error in API call to ${endpoint}:`, error);
    throw error;
  }
};
