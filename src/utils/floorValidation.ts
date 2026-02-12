import { CreateFloorDto } from '../types/floor.dto';

const HEX_COLOR_REGEX = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;

export const validateCreateFloor = (
  data: Partial<CreateFloorDto>
): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if (!data.buildingId || typeof data.buildingId !== 'string') {
    errors.push('Building ID is required and must be a valid UUID');
  } else {
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(data.buildingId)) {
      errors.push('Building ID must be a valid UUID');
    }
  }

  if (
    data.floorNumber === undefined ||
    data.floorNumber === null ||
    typeof data.floorNumber !== 'number'
  ) {
    errors.push('Floor number is required and must be a number');
  } else {
    if (!Number.isInteger(data.floorNumber)) {
      errors.push('Floor number must be an integer');
    }
    if (data.floorNumber < 0) {
      errors.push('Floor number must be a non-negative integer');
    }
  }

  if (!data.floorName || typeof data.floorName !== 'string' || data.floorName.trim().length === 0) {
    errors.push('Floor name is required and must be a non-empty string');
  }

  if (data.floorName && data.floorName.length > 255) {
    errors.push('Floor name must not exceed 255 characters');
  }

  if (data.colorCode !== undefined && data.colorCode !== null) {
    if (typeof data.colorCode !== 'string') {
      errors.push('Color code must be a string');
    } else {
      if (data.colorCode.length > 7) {
        errors.push('Color code must not exceed 7 characters');
      }
      if (!HEX_COLOR_REGEX.test(data.colorCode)) {
        errors.push(
          'Color code must be a valid hex color (e.g., #FFFFFF or #FFF)'
        );
      }
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};
