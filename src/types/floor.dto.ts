export interface CreateFloorDto {
  buildingId: string;
  floorNumber: number;
  floorName: string;
  colorCode?: string;
}

export interface FloorResponse {
  id: string;
  buildingId: string;
  floorNumber: number;
  floorName: string;
  colorCode?: string;
  isSync: boolean;
  createdAt: Date;
  updatedAt: Date;
}
