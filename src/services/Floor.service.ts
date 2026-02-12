import { Repository } from 'typeorm';
import { getRepository } from '../config/database';
import { Floor } from '../models/Floor.entity';
import { Building } from '../models/Building.entity';
import { CreateFloorDto, FloorResponse } from '../types/floor.dto';
import { BuildingService } from './Building.service';

export class FloorService {
  private floorRepository: Repository<Floor>;
  private buildingRepository: Repository<Building>;
  private buildingService: BuildingService;

  constructor() {
    this.floorRepository = getRepository(Floor);
    this.buildingRepository = getRepository(Building);
    this.buildingService = new BuildingService();
  }

  async createFloor(
    data: CreateFloorDto,
    ownerId: string
  ): Promise<FloorResponse> {
    // Validate building ownership
    const isOwner = await this.buildingService.validateOwnership(
      data.buildingId,
      ownerId
    );

    if (!isOwner) {
      throw new Error('Building not found or access denied');
    }

    // Verify building exists
    const building = await this.buildingRepository.findOne({
      where: { id: data.buildingId },
    });

    if (!building) {
      throw new Error('Building not found');
    }

    // Check if floor number already exists for this building
    const existingFloor = await this.floorRepository.findOne({
      where: {
        buildingId: data.buildingId,
        floorNumber: data.floorNumber,
      },
    });

    if (existingFloor) {
      throw new Error(
        `Floor number ${data.floorNumber} already exists for this building`
      );
    }

    // Create floor
    const floor = this.floorRepository.create({
      buildingId: data.buildingId,
      floorNumber: data.floorNumber,
      floorName: data.floorName.trim(),
      colorCode: data.colorCode?.trim().toUpperCase(),
      isSync: false,
    });

    const savedFloor = await this.floorRepository.save(floor);

    return {
      id: savedFloor.id,
      buildingId: savedFloor.buildingId,
      floorNumber: savedFloor.floorNumber,
      floorName: savedFloor.floorName,
      colorCode: savedFloor.colorCode,
      isSync: savedFloor.isSync,
      createdAt: savedFloor.createdAt,
      updatedAt: savedFloor.updatedAt,
    };
  }

  async getFloorsByBuilding(
    buildingId: string,
    ownerId: string
  ): Promise<FloorResponse[]> {
    // Validate building ownership
    const isOwner = await this.buildingService.validateOwnership(
      buildingId,
      ownerId
    );

    if (!isOwner) {
      throw new Error('Building not found or access denied');
    }

    const floors = await this.floorRepository.find({
      where: { buildingId },
      order: { floorNumber: 'ASC' },
    });

    return floors.map((floor) => ({
      id: floor.id,
      buildingId: floor.buildingId,
      floorNumber: floor.floorNumber,
      floorName: floor.floorName,
      colorCode: floor.colorCode,
      isSync: floor.isSync,
      createdAt: floor.createdAt,
      updatedAt: floor.updatedAt,
    }));
  }

  async validateFloorOwnership(
    floorId: string,
    ownerId: string
  ): Promise<boolean> {
    const floor = await this.floorRepository.findOne({
      where: { id: floorId },
    });

    if (!floor) {
      return false;
    }

    // Check if the building belongs to the owner using BuildingService
    return await this.buildingService.validateOwnership(
      floor.buildingId,
      ownerId
    );
  }
}
