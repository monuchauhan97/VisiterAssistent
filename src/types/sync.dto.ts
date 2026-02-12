export interface SyncRecord {
  id: string;
  entityType: string;
  data: Record<string, unknown>;
}

export interface PushSyncDto {
  records: SyncRecord[];
}

export interface PullSyncResponse {
  buildings: unknown[];
  floors: unknown[];
  blueprintElements: unknown[];
  visitorCards: unknown[];
  visitorPermissions: unknown[];
  visitSessions: unknown[];
  visitSteps: unknown[];
  helpRequests: unknown[];
  feedback: unknown[];
}
