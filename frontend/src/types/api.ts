/**
 * Standard API response wrapper from backend
 */
export interface ApiResponse<T> {
  status: 'success' | 'error';
  data?: T;
  message?: string;
}

/**
 * API error response
 */
export interface ApiError {
  status: string;
  message: string;
  statusCode?: number;
}
