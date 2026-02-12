export interface CreateFeedbackDto {
  visitSessionId: string;
  rating: number;
  comment?: string;
}

export interface FeedbackResponse {
  id: string;
  visitSessionId: string;
  rating: number;
  comment?: string;
  isSync: boolean;
  createdAt: Date;
  updatedAt: Date;
}
