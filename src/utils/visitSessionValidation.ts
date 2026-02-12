import { StartVisitSessionDto } from '../types/visitSession.dto';

export const validateStartVisitSession = (
  data: Partial<StartVisitSessionDto>
): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if (!data.visitorCardId || typeof data.visitorCardId !== 'string') {
    errors.push('Visitor card ID is required and must be a valid UUID');
  } else {
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(data.visitorCardId)) {
      errors.push('Visitor card ID must be a valid UUID');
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
