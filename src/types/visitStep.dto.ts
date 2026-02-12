export interface VisitStepResponse {
  id: string;
  visitSessionId: string;
  stepOrder: number;
  instruction: string;
  completed: boolean;
  isSync: boolean;
  createdAt: Date;
  updatedAt: Date;
}
