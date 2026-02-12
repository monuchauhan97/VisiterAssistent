import { PushSyncDto, SyncRecord } from '../types/sync.dto';

const VALID_ENTITY_TYPES = [
  'buildings',
  'floors',
  'blueprintElements',
  'visitorCards',
  'visitorPermissions',
  'visitSessions',
  'visitSteps',
  'helpRequests',
  'feedback',
];

export const validatePushSync = (
  data: Partial<PushSyncDto>
): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if (!data.records || !Array.isArray(data.records)) {
    errors.push('Records must be an array');
    return { isValid: false, errors };
  }

  if (data.records.length === 0) {
    errors.push('Records array cannot be empty');
    return { isValid: false, errors };
  }

  if (data.records.length > 100) {
    errors.push('Cannot sync more than 100 records at once');
  }

  data.records.forEach((record: Partial<SyncRecord>, index: number) => {
    if (!record.id || typeof record.id !== 'string') {
      errors.push(`Record at index ${index}: ID is required and must be a string`);
    } else {
      const uuidRegex =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(record.id)) {
        errors.push(`Record at index ${index}: ID must be a valid UUID`);
      }
    }

    if (!record.entityType || typeof record.entityType !== 'string') {
      errors.push(`Record at index ${index}: Entity type is required`);
    } else if (!VALID_ENTITY_TYPES.includes(record.entityType)) {
      errors.push(
        `Record at index ${index}: Invalid entity type. Must be one of: ${VALID_ENTITY_TYPES.join(', ')}`
      );
    }

    if (!record.data || typeof record.data !== 'object' || Array.isArray(record.data)) {
      errors.push(`Record at index ${index}: Data must be an object`);
    }
  });

  return {
    isValid: errors.length === 0,
    errors,
  };
};
