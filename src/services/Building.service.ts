import { Repository } from 'typeorm';
import { getRepository } from '../config/database';
import { Building } from '../models/Building.entity';
import { User } from '../models/User.entity';
import { CreateBuildingDto, BuildingResponse } from '../types/building.dto';

export class BuildingService {
  private buildingRepository: Repository<Building>;
  private userRepository: Repository<User>;

  constructor() {
    this.buildingRepository = getRepository(Building);
    this.userRepository = getRepository(User);
  }

  async createBuilding(
    data: CreateBuildingDto,
    ownerId: string
  ): Promise<BuildingResponse> {
    // Verify owner exists
    const owner = await this.userRepository.findOne({
      where: { id: ownerId },
    });

    if (!owner) {
      throw new Error('Owner not found');
    }

    // Create building
    const building = this.buildingRepository.create({
      name: data.name.trim(),
      address: data.address.trim(),
      description: data.description?.trim(),
      ownerId,
      isSync: false,
    });

    const savedBuilding = await this.buildingRepository.save(building);

    return {
      id: savedBuilding.id,
      ownerId: savedBuilding.ownerId,
      name: savedBuilding.name,
      address: savedBuilding.address,
      description: savedBuilding.description,
      isSync: savedBuilding.isSync,
      createdAt: savedBuilding.createdAt,
      updatedAt: savedBuilding.updatedAt,
    };
  }

  async getBuildingsByOwner(ownerId: string): Promise<BuildingResponse[]> {
    const buildings = await this.buildingRepository.find({
      where: { ownerId },
      order: { createdAt: 'DESC' },
    });

    return buildings.map((building) => ({
      id: building.id,
      ownerId: building.ownerId,
      name: building.name,
      address: building.address,
      description: building.description,
      isSync: building.isSync,
      createdAt: building.createdAt,
      updatedAt: building.updatedAt,
    }));
  }

  async getBuildingById(
    buildingId: string,
    ownerId: string
  ): Promise<BuildingResponse> {
    const building = await this.buildingRepository.findOne({
      where: { id: buildingId, ownerId },
    });

    if (!building) {
      throw new Error('Building not found or access denied');
    }

    return {
      id: building.id,
      ownerId: building.ownerId,
      name: building.name,
      address: building.address,
      description: building.description,
      isSync: building.isSync,
      createdAt: building.createdAt,
      updatedAt: building.updatedAt,
    };
  }

  async validateOwnership(
    buildingId: string,
    ownerId: string
  ): Promise<boolean> {
    const building = await this.buildingRepository.findOne({
      where: { id: buildingId, ownerId },
    });

    return building !== null;
  }
}
