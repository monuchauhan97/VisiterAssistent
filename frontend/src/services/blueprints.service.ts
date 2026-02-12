import { apiClient } from '@/services/api/client';
import { endpoints } from '@/services/api/endpoints';
import type { ApiResponse } from '@/types/api';
import type {
  BlueprintElement,
  CreateBlueprintElementDto,
  UpdateBlueprintElementDto,
} from '@/types/blueprint';

/**
 * Blueprints (blueprint-elements) API service.
 */
export const blueprintsService = {
  create: async (
    payload: CreateBlueprintElementDto
  ): Promise<BlueprintElement> => {
    const { data } = await apiClient.post<ApiResponse<BlueprintElement>>(
      endpoints.blueprints.create,
      payload
    );
    if (data.status !== 'success' || !data.data) {
      throw new Error(data.message ?? 'Failed to create blueprint element');
    }
    return data.data;
  },

  update: async (
    id: string,
    payload: UpdateBlueprintElementDto
  ): Promise<BlueprintElement> => {
    const { data } = await apiClient.patch<ApiResponse<BlueprintElement>>(
      endpoints.blueprints.update(id),
      payload
    );
    if (data.status !== 'success' || !data.data) {
      throw new Error(data.message ?? 'Failed to update blueprint element');
    }
    return data.data;
  },
};
