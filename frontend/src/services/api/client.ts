import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { env } from '@/lib/env';
import { handleApiError, createApiError } from './errorHandler';

/**
 * Axios instance configured for the backend API.
 * - Base URL from env.apiUrl (no hardcoded URLs)
 * - Request interceptor adds JWT token
 * - Response interceptor: 401 logout, global error normalization
 */
export const apiClient = axios.create({
  baseURL: env.apiUrl,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

/**
 * Get stored JWT token from localStorage (client-side only).
 * Auth context stores { user, token }; we extract the token for the Bearer header.
 */
function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  const stored = localStorage.getItem(env.authTokenKey);
  if (!stored) return null;
  try {
    const parsed = JSON.parse(stored) as { token?: string };
    return parsed.token ?? null;
  } catch {
    return null;
  }
}

/**
 * JWT token interceptor: add Bearer token to all requests
 */
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = getStoredToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * Response interceptor: 401 logout + global error handler
 */
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem(env.authTokenKey);
        window.dispatchEvent(new CustomEvent('auth:logout'));
      }
    }
    const normalized = handleApiError(error);
    return Promise.reject(createApiError(normalized));
  }
);
