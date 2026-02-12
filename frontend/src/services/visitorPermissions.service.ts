import { apiClient } from '@/services/api/client';
import { endpoints } from '@/services/api/endpoints';
import type { ApiResponse } from '@/types/api';
import type {
  VisitorPermission,
  UpdateVisitorPermissionDto,
} from '@/types/visitorPermission';

export const visitorPermissionsService = {
  getByVisitorCardId: async (
    visitorCardId: string
  ): Promise<VisitorPermission> => {
    const { data } = await apiClient.get<ApiResponse<VisitorPermission>>(
      endpoints.visitorPermissions.byCardId(visitorCardId)
    );
    if (data.status !== 'success' || !data.data) {
      throw new Error(data.message ?? 'Failed to fetch visitor permissions');
    }
    return data.data;
  },

  upsertByVisitorCardId: async (
    visitorCardId: string,
    payload: UpdateVisitorPermissionDto
  ): Promise<VisitorPermission> => {
    const { data } = await apiClient.put<ApiResponse<VisitorPermission>>(
      endpoints.visitorPermissions.byCardId(visitorCardId),
      payload
    );
    if (data.status !== 'success' || !data.data) {
      throw new Error(data.message ?? 'Failed to save visitor permissions');
    }
    return data.data;
  },
};

