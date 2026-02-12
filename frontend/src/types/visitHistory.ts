export interface StartVisitSessionDto {
  visitorCardId: string;
  startLocationId?: string;
}

export interface StartDemoSessionDto {
  buildingId: string;
  startLocationId?: string;
}

export interface VisitSession {
  id: string;
  visitorCardId?: string;
  startLocationId?: string;
  currentLocationId?: string;
  status: string;
  isSync: boolean;
  isDemo: boolean;
  startedAt?: string;
  endedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface VisitSessionListItem {
  id: string;
  date: string;
  destination: string;
  status: string;
}

export interface VisitStep {
  id: string;
  visitSessionId: string;
  stepOrder: number;
  instruction: string;
  completed: boolean;
  isSync: boolean;
  createdAt: string;
  updatedAt: string;
}
