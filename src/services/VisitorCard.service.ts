import { Repository } from 'typeorm';
import { getRepository } from '../config/database';
import { VisitorCard } from '../models/VisitorCard.entity';
import { Building } from '../models/Building.entity';
import { BlueprintElement } from '../models/BlueprintElement.entity';
import {
  CreateVisitorCardDto,
  VisitorCardResponse,
} from '../types/visitorCard.dto';
import { BuildingService } from './Building.service';

export class VisitorCardService {
  private visitorCardRepository: Repository<VisitorCard>;
  private buildingRepository: Repository<Building>;
  private blueprintElementRepository: Repository<BlueprintElement>;
  private buildingService: BuildingService;

  constructor() {
    this.visitorCardRepository = getRepository(VisitorCard);
    this.buildingRepository = getRepository(Building);
    this.blueprintElementRepository = getRepository(BlueprintElement);
    this.buildingService = new BuildingService();
  }

  async createVisitorCard(
    data: CreateVisitorCardDto,
    ownerId: string
  ): Promise<VisitorCardResponse> {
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

    // If destination element is provided, verify it exists and belongs to the building
    if (data.destinationElementId) {
      const element = await this.blueprintElementRepository.findOne({
        where: { id: data.destinationElementId },
        relations: ['floor', 'floor.building'],
      });

      if (!element) {
        throw new Error('Destination element not found');
      }

      if (element.floor.buildingId !== data.buildingId) {
        throw new Error(
          'Destination element does not belong to the specified building'
        );
      }
    }

    // Parse expiresAt if provided
    let expiresAtDate: Date | undefined;
    if (data.expiresAt) {
      expiresAtDate = new Date(data.expiresAt);
    }

    // Create visitor card
    const visitorCard = this.visitorCardRepository.create({
      buildingId: data.buildingId,
      purpose: data.purpose.trim(),
      destinationElementId: data.destinationElementId,
      expiresAt: expiresAtDate,
      isActive: data.isActive !== undefined ? data.isActive : true,
      isSync: false,
    });

    const savedCard = await this.visitorCardRepository.save(visitorCard);

    return {
      id: savedCard.id,
      buildingId: savedCard.buildingId,
      purpose: savedCard.purpose,
      destinationElementId: savedCard.destinationElementId,
      expiresAt: savedCard.expiresAt,
      isActive: savedCard.isActive,
      isSync: savedCard.isSync,
      createdAt: savedCard.createdAt,
      updatedAt: savedCard.updatedAt,
    };
  }

  async getVisitorCardById(
    cardId: string,
    ownerId: string
  ): Promise<VisitorCardResponse> {
    const card = await this.visitorCardRepository.findOne({
      where: { id: cardId },
      relations: ['building'],
    });

    if (!card) {
      throw new Error('Visitor card not found');
    }

    // Validate building ownership
    const isOwner = await this.buildingService.validateOwnership(
      card.buildingId,
      ownerId
    );

    if (!isOwner) {
      throw new Error('Visitor card not found or access denied');
    }

    return {
      id: card.id,
      buildingId: card.buildingId,
      purpose: card.purpose,
      destinationElementId: card.destinationElementId,
      expiresAt: card.expiresAt,
      isActive: card.isActive,
      isSync: card.isSync,
      createdAt: card.createdAt,
      updatedAt: card.updatedAt,
    };
  }

  async listVisitorCards(ownerId: string): Promise<VisitorCardResponse[]> {
    const cards = await this.visitorCardRepository
      .createQueryBuilder('card')
      .innerJoin('card.building', 'building')
      .where('building.ownerId = :ownerId', { ownerId })
      .orderBy('card.createdAt', 'DESC')
      .getMany();

    return cards.map((card) => ({
      id: card.id,
      buildingId: card.buildingId,
      purpose: card.purpose,
      destinationElementId: card.destinationElementId,
      expiresAt: card.expiresAt,
      isActive: card.isActive,
      isSync: card.isSync,
      createdAt: card.createdAt,
      updatedAt: card.updatedAt,
    }));
  }
}
