export interface CreateBuildingDto {
  name: string;
  address: string;
  description?: string;
}

export interface BuildingResponse {
  id: string;
  ownerId: string;
  name: string;
  address: string;
  description?: string;
  isSync: boolean;
  createdAt: Date;
  updatedAt: Date;
}
