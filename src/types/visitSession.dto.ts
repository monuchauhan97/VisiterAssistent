import { VisitSessionStatus } from '../models/VisitSession.entity';

export interface StartVisitSessionDto {
  visitorCardId: string;
  startLocationId?: string;
}

export interface StartDemoSessionDto {
  buildingId: string;
  startLocationId?: string;
}

export interface VisitSessionResponse {
  id: string;
  visitorCardId?: string;
  startLocationId?: string;
  currentLocationId?: string;
  status: string;
  isSync: boolean;
  isDemo: boolean;
  startedAt?: Date;
  endedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface VisitSessionListItem {
  id: string;
  date: Date;
  destination: string;
  status: string;
}
