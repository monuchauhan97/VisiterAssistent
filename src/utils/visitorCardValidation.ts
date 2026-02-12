import { CreateVisitorCardDto } from '../types/visitorCard.dto';

export const validateCreateVisitorCard = (
  data: Partial<CreateVisitorCardDto>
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

  if (!data.purpose || typeof data.purpose !== 'string' || data.purpose.trim().length === 0) {
    errors.push('Purpose is required and must be a non-empty string');
  }

  if (data.purpose && data.purpose.length > 500) {
    errors.push('Purpose must not exceed 500 characters');
  }

  if (data.destinationElementId !== undefined && data.destinationElementId !== null) {
    if (typeof data.destinationElementId !== 'string') {
      errors.push('Destination element ID must be a string');
    } else {
      const uuidRegex =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(data.destinationElementId)) {
        errors.push('Destination element ID must be a valid UUID');
      }
    }
  }

  if (data.expiresAt !== undefined && data.expiresAt !== null) {
    if (typeof data.expiresAt !== 'string') {
      errors.push('Expires at must be a valid ISO 8601 date string');
    } else {
      const date = new Date(data.expiresAt);
      if (isNaN(date.getTime())) {
        errors.push('Expires at must be a valid date');
      }
      if (date < new Date()) {
        errors.push('Expires at must be a future date');
      }
    }
  }

  if (data.isActive !== undefined && typeof data.isActive !== 'boolean') {
    errors.push('isActive must be a boolean');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};
