export interface CreateVisitorPermissionDto {
  visitorCardId: string;
  allowLocationChange?: boolean;
  allowHelpRequest?: boolean;
  allowReNavigation?: boolean;
  allowFeedback?: boolean;
}

export interface UpdateVisitorPermissionDto {
  allowLocationChange?: boolean;
  allowHelpRequest?: boolean;
  allowReNavigation?: boolean;
  allowFeedback?: boolean;
}

export interface VisitorPermissionResponse {
  id: string;
  visitorCardId: string;
  allowLocationChange: boolean;
  allowHelpRequest: boolean;
  allowReNavigation: boolean;
  allowFeedback: boolean;
  isSync: boolean;
  createdAt: Date;
  updatedAt: Date;
}
