export interface CreateFloorDto {
  buildingId: string;
  floorNumber: number;
  floorName: string;
  colorCode?: string;
}

export interface Floor {
  id: string;
  buildingId: string;
  floorNumber: number;
  floorName: string;
  colorCode?: string;
  isSync: boolean;
  createdAt: string;
  updatedAt: string;
}
