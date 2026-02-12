export interface CreateVisitorCardDto {
  buildingId: string;
  purpose: string;
  destinationElementId?: string;
  expiresAt?: string; // ISO 8601 date string
  isActive?: boolean;
}

export interface VisitorCardResponse {
  id: string;
  buildingId: string;
  purpose: string;
  destinationElementId?: string;
  expiresAt?: Date;
  isActive: boolean;
  isSync: boolean;
  createdAt: Date;
  updatedAt: Date;
}
