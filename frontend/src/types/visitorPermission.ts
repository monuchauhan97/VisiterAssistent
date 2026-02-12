export interface VisitorPermission {
  id: string;
  visitorCardId: string;
  allowLocationChange: boolean;
  allowHelpRequest: boolean;
  allowReNavigation: boolean;
  allowFeedback: boolean;
  isSync: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateVisitorPermissionDto {
  allowLocationChange?: boolean;
  allowHelpRequest?: boolean;
  allowReNavigation?: boolean;
  allowFeedback?: boolean;
}

