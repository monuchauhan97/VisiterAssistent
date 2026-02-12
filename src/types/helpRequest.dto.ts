export interface CreateHelpRequestDto {
  visitSessionId: string;
  message: string;
}

export interface HelpRequestResponse {
  id: string;
  visitSessionId: string;
  message: string;
  status: string;
  isSync: boolean;
  createdAt: Date;
  updatedAt: Date;
}
