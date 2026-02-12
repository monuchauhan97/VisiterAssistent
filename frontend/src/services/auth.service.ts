import { apiClient } from '@/services/api/client';
import { endpoints } from '@/services/api/endpoints';
import type { ApiResponse } from '@/types/api';
import type {
  AuthData,
  LoginCredentials,
  SignupCredentials,
} from '@/types/auth';

/**
 * Auth API service.
 */
export const authService = {
  login: async (credentials: LoginCredentials): Promise<AuthData> => {
    const { data } = await apiClient.post<ApiResponse<AuthData>>(
      endpoints.auth.login,
      credentials
    );
    if (data.status !== 'success' || !data.data) {
      throw new Error(data.message ?? 'Login failed');
    }
    return data.data;
  },

  signup: async (credentials: SignupCredentials): Promise<AuthData> => {
    const { data } = await apiClient.post<ApiResponse<AuthData>>(
      endpoints.auth.signup,
      credentials
    );
    if (data.status !== 'success' || !data.data) {
      throw new Error(data.message ?? 'Signup failed');
    }
    return data.data;
  },
};
