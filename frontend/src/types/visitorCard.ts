export interface CreateVisitorCardDto {
  buildingId: string;
  purpose: string;
  destinationElementId?: string;
  expiresAt?: string;
  isActive?: boolean;
}

export interface VisitorCard {
  id: string;
  buildingId: string;
  purpose: string;
  destinationElementId?: string;
  expiresAt?: string;
  isActive: boolean;
  isSync: boolean;
  createdAt: string;
  updatedAt: string;
}
