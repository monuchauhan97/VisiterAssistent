import { apiClient } from '@/services/api/client';
import { endpoints } from '@/services/api/endpoints';
import type { ApiResponse } from '@/types/api';
import type { VisitorCard, CreateVisitorCardDto } from '@/types/visitorCard';

/**
 * Visitor cards API service.
 */
export const visitorCardsService = {
  list: async (): Promise<VisitorCard[]> => {
    const { data } = await apiClient.get<ApiResponse<VisitorCard[]>>(
      endpoints.visitorCards.list
    );
    if (data.status !== 'success' || !data.data) {
      throw new Error(data.message ?? 'Failed to fetch visitor cards');
    }
    return data.data;
  },

  create: async (payload: CreateVisitorCardDto): Promise<VisitorCard> => {
    const { data } = await apiClient.post<ApiResponse<VisitorCard>>(
      endpoints.visitorCards.create,
      payload
    );
    if (data.status !== 'success' || !data.data) {
      throw new Error(data.message ?? 'Failed to create visitor card');
    }
    return data.data;
  },

  getById: async (id: string): Promise<VisitorCard> => {
    const { data } = await apiClient.get<ApiResponse<VisitorCard>>(
      endpoints.visitorCards.byId(id)
    );
    if (data.status !== 'success' || !data.data) {
      throw new Error(data.message ?? 'Failed to fetch visitor card');
    }
    return data.data;
  },
};
