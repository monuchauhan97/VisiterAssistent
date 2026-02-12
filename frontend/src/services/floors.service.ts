import { apiClient } from '@/services/api/client';
import { endpoints } from '@/services/api/endpoints';
import type { ApiResponse } from '@/types/api';
import type { Floor, CreateFloorDto } from '@/types/floor';
import type { BlueprintElement } from '@/types/blueprint';

/**
 * Floors API service.
 */
export const floorsService = {
  create: async (payload: CreateFloorDto): Promise<Floor> => {
    const { data } = await apiClient.post<ApiResponse<Floor>>(
      endpoints.floors.create,
      payload
    );
    if (data.status !== 'success' || !data.data) {
      throw new Error(data.message ?? 'Failed to create floor');
    }
    return data.data;
  },

  getBlueprint: async (floorId: string): Promise<BlueprintElement[]> => {
    const { data } = await apiClient.get<ApiResponse<BlueprintElement[]>>(
      endpoints.floors.blueprint(floorId)
    );
    if (data.status !== 'success' || !data.data) {
      throw new Error(data.message ?? 'Failed to fetch blueprint');
    }
    return data.data;
  },
};
