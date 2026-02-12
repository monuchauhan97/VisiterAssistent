import { apiClient } from '@/services/api/client';
import { endpoints } from '@/services/api/endpoints';
import type { ApiResponse } from '@/types/api';
import type { HelpRequest } from '@/types/helpRequest';

export const helpRequestsService = {
  listBySession: async (visitSessionId: string): Promise<HelpRequest[]> => {
    const { data } = await apiClient.get<ApiResponse<HelpRequest[]>>(
      endpoints.helpRequests.list,
      { params: { visitSessionId } }
    );
    if (data.status !== 'success' || !data.data) {
      throw new Error(data.message ?? 'Failed to fetch help requests');
    }
    return data.data;
  },
};

