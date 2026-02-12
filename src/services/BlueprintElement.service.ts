import { Repository } from 'typeorm';
import { getRepository } from '../config/database';
import { BlueprintElement } from '../models/BlueprintElement.entity';
import { Floor } from '../models/Floor.entity';
import {
  CreateBlueprintElementDto,
  BlueprintElementResponse,
  UpdateBlueprintElementDto,
} from '../types/blueprintElement.dto';
import { FloorService } from './Floor.service';

export class BlueprintElementService {
  private blueprintElementRepository: Repository<BlueprintElement>;
  private floorRepository: Repository<Floor>;
  private floorService: FloorService;

  constructor() {
    this.blueprintElementRepository = getRepository(BlueprintElement);
    this.floorRepository = getRepository(Floor);
    this.floorService = new FloorService();
  }

  async createBlueprintElement(
    data: CreateBlueprintElementDto,
    ownerId: string
  ): Promise<BlueprintElementResponse> {
    // Validate floor ownership
    const isOwner = await this.floorService.validateFloorOwnership(
      data.floorId,
      ownerId
    );

    if (!isOwner) {
      throw new Error('Floor not found or access denied');
    }

    // Verify floor exists
    const floor = await this.floorRepository.findOne({
      where: { id: data.floorId },
    });

    if (!floor) {
      throw new Error('Floor not found');
    }

    // Create blueprint element
    const element = this.blueprintElementRepository.create({
      floorId: data.floorId,
      type: data.type,
      name: data.name.trim(),
      x: data.x,
      y: data.y,
      width: data.width,
      height: data.height,
      isLandmark: data.isLandmark || false,
      qrCodeId: data.qrCodeId?.trim(),
      isSync: false,
    });

    const savedElement = await this.blueprintElementRepository.save(element);

    return {
      id: savedElement.id,
      floorId: savedElement.floorId,
      type: savedElement.type,
      name: savedElement.name,
      x: Number(savedElement.x),
      y: Number(savedElement.y),
      width: Number(savedElement.width),
      height: Number(savedElement.height),
      isLandmark: savedElement.isLandmark,
      qrCodeId: savedElement.qrCodeId,
      isSync: savedElement.isSync,
      createdAt: savedElement.createdAt,
      updatedAt: savedElement.updatedAt,
    };
  }

  async getBlueprintElementsByFloor(
    floorId: string,
    ownerId: string
  ): Promise<BlueprintElementResponse[]> {
    // Validate floor ownership
    const isOwner = await this.floorService.validateFloorOwnership(
      floorId,
      ownerId
    );

    if (!isOwner) {
      throw new Error('Floor not found or access denied');
    }

    const elements = await this.blueprintElementRepository.find({
      where: { floorId },
      order: { createdAt: 'ASC' },
    });

    return elements.map((element) => ({
      id: element.id,
      floorId: element.floorId,
      type: element.type,
      name: element.name,
      x: Number(element.x),
      y: Number(element.y),
      width: Number(element.width),
      height: Number(element.height),
      isLandmark: element.isLandmark,
      qrCodeId: element.qrCodeId,
      isSync: element.isSync,
      createdAt: element.createdAt,
      updatedAt: element.updatedAt,
    }));
  }

  async updateBlueprintElement(
    elementId: string,
    updates: UpdateBlueprintElementDto,
    ownerId: string
  ): Promise<BlueprintElementResponse> {
    const element = await this.blueprintElementRepository.findOne({
      where: { id: elementId },
    });

    if (!element) {
      throw new Error('Blueprint element not found');
    }

    // Validate floor ownership
    const isOwner = await this.floorService.validateFloorOwnership(
      element.floorId,
      ownerId
    );
    if (!isOwner) {
      throw new Error('Floor not found or access denied');
    }

    if (updates.name !== undefined) {
      element.name = updates.name.trim();
    }
    if (updates.x !== undefined) {
      element.x = updates.x;
    }
    if (updates.y !== undefined) {
      element.y = updates.y;
    }
    if (updates.isLandmark !== undefined) {
      element.isLandmark = updates.isLandmark;
    }

    // Mark for sync
    element.isSync = false;

    const saved = await this.blueprintElementRepository.save(element);

    return {
      id: saved.id,
      floorId: saved.floorId,
      type: saved.type,
      name: saved.name,
      x: Number(saved.x),
      y: Number(saved.y),
      width: Number(saved.width),
      height: Number(saved.height),
      isLandmark: saved.isLandmark,
      qrCodeId: saved.qrCodeId,
      isSync: saved.isSync,
      createdAt: saved.createdAt,
      updatedAt: saved.updatedAt,
    };
  }
}
