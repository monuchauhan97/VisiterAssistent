export type BlueprintElementType = 'ROOM' | 'OBJECT' | 'CHECKPOINT';

export interface CreateBlueprintElementDto {
  floorId: string;
  type: BlueprintElementType;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  isLandmark?: boolean;
  qrCodeId?: string;
}

export interface BlueprintElement {
  id: string;
  floorId: string;
  type: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  isLandmark: boolean;
  qrCodeId?: string;
  isSync: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateBlueprintElementDto {
  name?: string;
  x?: number;
  y?: number;
  isLandmark?: boolean;
}
