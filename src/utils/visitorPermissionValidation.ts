import { CreateVisitorPermissionDto } from '../types/visitorPermission.dto';

export const validateCreateVisitorPermission = (
  data: Partial<CreateVisitorPermissionDto>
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

  if (
    data.allowLocationChange !== undefined &&
    typeof data.allowLocationChange !== 'boolean'
  ) {
    errors.push('allowLocationChange must be a boolean');
  }

  if (
    data.allowHelpRequest !== undefined &&
    typeof data.allowHelpRequest !== 'boolean'
  ) {
    errors.push('allowHelpRequest must be a boolean');
  }

  if (
    data.allowReNavigation !== undefined &&
    typeof data.allowReNavigation !== 'boolean'
  ) {
    errors.push('allowReNavigation must be a boolean');
  }

  if (
    data.allowFeedback !== undefined &&
    typeof data.allowFeedback !== 'boolean'
  ) {
    errors.push('allowFeedback must be a boolean');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

export const validateUpdateVisitorPermission = (
  data: Record<string, unknown>
): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if (
    'allowLocationChange' in data &&
    data.allowLocationChange !== undefined &&
    typeof data.allowLocationChange !== 'boolean'
  ) {
    errors.push('allowLocationChange must be a boolean');
  }

  if (
    'allowHelpRequest' in data &&
    data.allowHelpRequest !== undefined &&
    typeof data.allowHelpRequest !== 'boolean'
  ) {
    errors.push('allowHelpRequest must be a boolean');
  }

  if (
    'allowReNavigation' in data &&
    data.allowReNavigation !== undefined &&
    typeof data.allowReNavigation !== 'boolean'
  ) {
    errors.push('allowReNavigation must be a boolean');
  }

  if (
    'allowFeedback' in data &&
    data.allowFeedback !== undefined &&
    typeof data.allowFeedback !== 'boolean'
  ) {
    errors.push('allowFeedback must be a boolean');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};
