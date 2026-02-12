import { CreateBlueprintElementDto } from '../types/blueprintElement.dto';
import { BlueprintElementType } from '../models/BlueprintElement.entity';

export const validateCreateBlueprintElement = (
  data: Partial<CreateBlueprintElementDto>
): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if (!data.floorId || typeof data.floorId !== 'string') {
    errors.push('Floor ID is required and must be a valid UUID');
  } else {
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(data.floorId)) {
      errors.push('Floor ID must be a valid UUID');
    }
  }

  if (!data.type || typeof data.type !== 'string') {
    errors.push('Type is required');
  } else {
    if (
      data.type !== BlueprintElementType.ROOM &&
      data.type !== BlueprintElementType.OBJECT &&
      data.type !== BlueprintElementType.CHECKPOINT
    ) {
      errors.push('Type must be one of: ROOM, OBJECT, CHECKPOINT');
    }
  }

  if (!data.name || typeof data.name !== 'string' || data.name.trim().length === 0) {
    errors.push('Name is required and must be a non-empty string');
  }

  if (data.name && data.name.length > 255) {
    errors.push('Name must not exceed 255 characters');
  }

  if (data.x === undefined || data.x === null || typeof data.x !== 'number') {
    errors.push('X coordinate is required and must be a number');
  } else {
    if (data.x < 0) {
      errors.push('X coordinate must be a non-negative number');
    }
  }

  if (data.y === undefined || data.y === null || typeof data.y !== 'number') {
    errors.push('Y coordinate is required and must be a number');
  } else {
    if (data.y < 0) {
      errors.push('Y coordinate must be a non-negative number');
    }
  }

  if (
    data.width === undefined ||
    data.width === null ||
    typeof data.width !== 'number'
  ) {
    errors.push('Width is required and must be a number');
  } else {
    if (data.width <= 0) {
      errors.push('Width must be a positive number');
    }
  }

  if (
    data.height === undefined ||
    data.height === null ||
    typeof data.height !== 'number'
  ) {
    errors.push('Height is required and must be a number');
  } else {
    if (data.height <= 0) {
      errors.push('Height must be a positive number');
    }
  }

  if (data.isLandmark !== undefined && typeof data.isLandmark !== 'boolean') {
    errors.push('isLandmark must be a boolean');
  }

  if (data.qrCodeId !== undefined && data.qrCodeId !== null) {
    if (typeof data.qrCodeId !== 'string') {
      errors.push('QR code ID must be a string');
    } else if (data.qrCodeId.length > 255) {
      errors.push('QR code ID must not exceed 255 characters');
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

export const validateUpdateBlueprintElement = (
  data: Record<string, unknown>
): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if ('name' in data) {
    if (data.name !== undefined && (typeof data.name !== 'string' || data.name.trim().length === 0)) {
      errors.push('Name must be a non-empty string');
    } else if (typeof data.name === 'string' && data.name.length > 255) {
      errors.push('Name must not exceed 255 characters');
    }
  }

  if ('x' in data) {
    if (data.x !== undefined && typeof data.x !== 'number') {
      errors.push('X coordinate must be a number');
    } else if (typeof data.x === 'number' && data.x < 0) {
      errors.push('X coordinate must be a non-negative number');
    }
  }

  if ('y' in data) {
    if (data.y !== undefined && typeof data.y !== 'number') {
      errors.push('Y coordinate must be a number');
    } else if (typeof data.y === 'number' && data.y < 0) {
      errors.push('Y coordinate must be a non-negative number');
    }
  }

  if ('isLandmark' in data) {
    if (data.isLandmark !== undefined && typeof data.isLandmark !== 'boolean') {
      errors.push('isLandmark must be a boolean');
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};
