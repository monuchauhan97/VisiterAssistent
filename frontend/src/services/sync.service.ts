import { apiClient } from '@/services/api/client';
import { endpoints } from '@/services/api/endpoints';
import type { ApiResponse } from '@/types/api';
import type { Building } from '@/types/building';
import type { VisitorCard } from '@/types/visitorCard';
import type { VisitSession } from '@/types/visitHistory';

export interface PullSyncResponse {
  buildings: Building[];
  floors: unknown[];
  blueprintElements: unknown[];
  visitorCards: VisitorCard[];
  visitorPermissions: unknown[];
  visitSessions: VisitSession[];
  visitSteps: unknown[];
  helpRequests: unknown[];
  feedback: unknown[];
}

/**
 * Sync API service.
 * Pull returns unsynced records for the owner.
 */
export const syncService = {
  pull: async (): Promise<PullSyncResponse> => {
    const { data } = await apiClient.get<ApiResponse<PullSyncResponse>>(
      endpoints.sync.pull
    );
    if (data.status !== 'success' || !data.data) {
      throw new Error(data.message ?? 'Failed to pull sync data');
    }
    return data.data;
  },
};
