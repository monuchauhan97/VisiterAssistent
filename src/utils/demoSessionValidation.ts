import { StartDemoSessionDto } from '../types/visitSession.dto';

export const validateStartDemoSession = (
  data: Partial<StartDemoSessionDto>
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

  if (data.startLocationId !== undefined && data.startLocationId !== null) {
    if (typeof data.startLocationId !== 'string') {
      errors.push('Start location ID must be a string');
    } else {
      const uuidRegex =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(data.startLocationId)) {
        errors.push('Start location ID must be a valid UUID');
      }
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};
