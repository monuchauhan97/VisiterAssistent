import { CreateBuildingDto } from '../types/building.dto';

export const validateCreateBuilding = (
  data: Partial<CreateBuildingDto>
): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if (!data.name || typeof data.name !== 'string' || data.name.trim().length === 0) {
    errors.push('Name is required and must be a non-empty string');
  }

  if (data.name && data.name.length > 255) {
    errors.push('Name must not exceed 255 characters');
  }

  if (!data.address || typeof data.address !== 'string' || data.address.trim().length === 0) {
    errors.push('Address is required and must be a non-empty string');
  }

  if (data.address && data.address.length > 500) {
    errors.push('Address must not exceed 500 characters');
  }

  if (data.description && typeof data.description !== 'string') {
    errors.push('Description must be a string');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};
