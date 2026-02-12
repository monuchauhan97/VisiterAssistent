import { apiClient } from '@/services/api/client';
import { endpoints } from '@/services/api/endpoints';
import type { ApiResponse } from '@/types/api';
import type { Feedback } from '@/types/feedback';

export const feedbackService = {
  listBySession: async (visitSessionId: string): Promise<Feedback[]> => {
    const { data } = await apiClient.get<ApiResponse<Feedback[]>>(
      endpoints.feedback.list,
      { params: { visitSessionId } }
    );
    if (data.status !== 'success' || !data.data) {
      throw new Error(data.message ?? 'Failed to fetch feedback');
    }
    return data.data;
  },
};

