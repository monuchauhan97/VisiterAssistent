import { CreateFeedbackDto } from '../types/feedback.dto';

export const validateCreateFeedback = (
  data: Partial<CreateFeedbackDto>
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

  if (data.rating === undefined || data.rating === null || typeof data.rating !== 'number') {
    errors.push('Rating is required and must be a number');
  } else {
    if (!Number.isInteger(data.rating)) {
      errors.push('Rating must be an integer');
    }
    if (data.rating < 1 || data.rating > 5) {
      errors.push('Rating must be between 1 and 5');
    }
  }

  if (data.comment !== undefined && data.comment !== null) {
    if (typeof data.comment !== 'string') {
      errors.push('Comment must be a string');
    } else if (data.comment.length > 2000) {
      errors.push('Comment must not exceed 2000 characters');
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};
