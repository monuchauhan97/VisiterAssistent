import { AxiosError } from 'axios';
import { ApiError } from '@/types/api';

export interface NormalizedApiError {
  message: string;
  statusCode?: number;
  status?: string;
}

/**
 * Global error handler for API responses.
 * Normalizes Axios errors into a consistent shape for consumers.
 */
export function handleApiError(error: unknown): NormalizedApiError {
  if (error instanceof AxiosError) {
    const apiError = error.response?.data as ApiError | undefined;
    const statusCode = error.response?.status;

    return {
      message:
        apiError?.message ??
        error.message ??
        'An unexpected error occurred',
      statusCode,
      status: apiError?.status,
    };
  }

  if (error instanceof Error) {
    return {
      message: error.message,
    };
  }

  return {
    message: 'An unexpected error occurred',
  };
}

/**
 * Creates an Error with normalized API error details.
 * Use when you want to throw after handling.
 */
export function createApiError(normalized: NormalizedApiError): Error {
  const err = new Error(normalized.message) as Error & {
    statusCode?: number;
    status?: string;
  };
  err.statusCode = normalized.statusCode;
  err.status = normalized.status;
  return err;
}
