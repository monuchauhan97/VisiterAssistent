import { BlueprintElementType } from '../models/BlueprintElement.entity';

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

export interface BlueprintElementResponse {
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
  createdAt: Date;
  updatedAt: Date;
}

export interface UpdateBlueprintElementDto {
  name?: string;
  x?: number;
  y?: number;
  isLandmark?: boolean;
}
