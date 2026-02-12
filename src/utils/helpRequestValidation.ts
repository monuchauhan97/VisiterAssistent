import { CreateHelpRequestDto } from '../types/helpRequest.dto';

export const validateCreateHelpRequest = (
  data: Partial<CreateHelpRequestDto>
): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if (!data.visitSessionId || typeof data.visitSessionId !== 'string') {
    errors.push('Visit session ID is required and must be a valid UUID');
  } else {
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(data.visitSessionId)) {
      errors.push('Visit session ID must be a valid UUID');
    }
  }

  if (!data.message || typeof data.message !== 'string' || data.message.trim().length === 0) {
    errors.push('Message is required and must be a non-empty string');
  }

  if (data.message && data.message.length > 5000) {
    errors.push('Message must not exceed 5000 characters');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};
