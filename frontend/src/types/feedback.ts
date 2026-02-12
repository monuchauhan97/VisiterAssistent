export interface Feedback {
  id: string;
  visitSessionId: string;
  rating: number;
  comment?: string;
  isSync: boolean;
  createdAt: string;
  updatedAt: string;
}

