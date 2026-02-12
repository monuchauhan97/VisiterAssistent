export interface CreateBuildingDto {
  name: string;
  address: string;
  description?: string;
}

export interface Building {
  id: string;
  ownerId: string;
  name: string;
  address: string;
  description?: string;
  isSync: boolean;
  createdAt: string;
  updatedAt: string;
}
