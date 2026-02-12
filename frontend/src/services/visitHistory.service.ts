import { apiClient } from '@/services/api/client';
import { endpoints } from '@/services/api/endpoints';
import type { ApiResponse } from '@/types/api';
import type {
  VisitSession,
  VisitSessionListItem,
  StartVisitSessionDto,
  StartDemoSessionDto,
  VisitStep,
} from '@/types/visitHistory';

/**
 * Visit history (visit-sessions) API service.
 */
export const visitHistoryService = {
  list: async (params?: { from?: string; to?: string }): Promise<VisitSessionListItem[]> => {
    const { data } = await apiClient.get<ApiResponse<VisitSessionListItem[]>>(
      endpoints.visitHistory.list,
      { params }
    );
    if (data.status !== 'success' || !data.data) {
      throw new Error(data.message ?? 'Failed to fetch visit sessions');
    }
    return data.data;
  },

  start: async (
    payload: StartVisitSessionDto
  ): Promise<VisitSession> => {
    const { data } = await apiClient.post<ApiResponse<VisitSession>>(
      endpoints.visitHistory.start,
      payload
    );
    if (data.status !== 'success' || !data.data) {
      throw new Error(data.message ?? 'Failed to start visit session');
    }
    return data.data;
  },

  startDemo: async (
    payload: StartDemoSessionDto
  ): Promise<VisitSession> => {
    const { data } = await apiClient.post<ApiResponse<VisitSession>>(
      endpoints.visitHistory.startDemo,
      payload
    );
    if (data.status !== 'success' || !data.data) {
      throw new Error(data.message ?? 'Failed to start demo session');
    }
    return data.data;
  },

  getById: async (id: string): Promise<VisitSession> => {
    const { data } = await apiClient.get<ApiResponse<VisitSession>>(
      endpoints.visitHistory.byId(id)
    );
    if (data.status !== 'success' || !data.data) {
      throw new Error(data.message ?? 'Failed to fetch visit session');
    }
    return data.data;
  },

  getSteps: async (sessionId: string): Promise<VisitStep[]> => {
    const { data } = await apiClient.get<ApiResponse<VisitStep[]>>(
      endpoints.visitHistory.steps(sessionId)
    );
    if (data.status !== 'success' || !data.data) {
      throw new Error(data.message ?? 'Failed to fetch visit steps');
    }
    return data.data;
  },
};
