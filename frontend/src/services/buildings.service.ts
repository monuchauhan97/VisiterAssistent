import { apiClient } from '@/services/api/client';
import { endpoints } from '@/services/api/endpoints';
import type { ApiResponse } from '@/types/api';
import type { Building, CreateBuildingDto } from '@/types/building';
import type { Floor } from '@/types/floor';

/**
 * Buildings API service.
 */
export const buildingsService = {
  list: async (): Promise<Building[]> => {
    const { data } = await apiClient.get<ApiResponse<Building[]>>(
      endpoints.buildings.list
    );
    if (data.status !== 'success' || !data.data) {
      throw new Error(data.message ?? 'Failed to fetch buildings');
    }
    return data.data;
  },

  create: async (payload: CreateBuildingDto): Promise<Building> => {
    const { data } = await apiClient.post<ApiResponse<Building>>(
      endpoints.buildings.create,
      payload
    );
    if (data.status !== 'success' || !data.data) {
      throw new Error(data.message ?? 'Failed to create building');
    }
    return data.data;
  },

  getFloors: async (buildingId: string): Promise<Floor[]> => {
    const { data } = await apiClient.get<ApiResponse<Floor[]>>(
      endpoints.buildings.floors(buildingId)
    );
    if (data.status !== 'success' || !data.data) {
      throw new Error(data.message ?? 'Failed to fetch floors');
    }
    return data.data;
  },
};
