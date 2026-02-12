import { Repository } from 'typeorm';
import { getRepository } from '../config/database';
import { VisitorPermission } from '../models/VisitorPermission.entity';
import { VisitorCard } from '../models/VisitorCard.entity';
import {
  CreateVisitorPermissionDto,
  VisitorPermissionResponse,
  UpdateVisitorPermissionDto,
} from '../types/visitorPermission.dto';
import { BuildingService } from './Building.service';

export class VisitorPermissionService {
  private visitorPermissionRepository: Repository<VisitorPermission>;
  private visitorCardRepository: Repository<VisitorCard>;
  private buildingService: BuildingService;

  constructor() {
    this.visitorPermissionRepository = getRepository(VisitorPermission);
    this.visitorCardRepository = getRepository(VisitorCard);
    this.buildingService = new BuildingService();
  }

  async createVisitorPermission(
    data: CreateVisitorPermissionDto,
    ownerId: string
  ): Promise<VisitorPermissionResponse> {
    // Validate visitor card ownership through building ownership
    const card = await this.visitorCardRepository.findOne({
      where: { id: data.visitorCardId },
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

    // Check if permissions already exist for this visitor card
    const existingPermission = await this.visitorPermissionRepository.findOne({
      where: { visitorCardId: data.visitorCardId },
    });

    if (existingPermission) {
      throw new Error(
        'Permissions already exist for this visitor card. Use update instead.'
      );
    }

    // Create visitor permission
    const permission = this.visitorPermissionRepository.create({
      visitorCardId: data.visitorCardId,
      allowLocationChange: data.allowLocationChange || false,
      allowHelpRequest: data.allowHelpRequest || false,
      allowReNavigation: data.allowReNavigation || false,
      allowFeedback: data.allowFeedback || false,
      isSync: false,
    });

    const savedPermission =
      await this.visitorPermissionRepository.save(permission);

    return {
      id: savedPermission.id,
      visitorCardId: savedPermission.visitorCardId,
      allowLocationChange: savedPermission.allowLocationChange,
      allowHelpRequest: savedPermission.allowHelpRequest,
      allowReNavigation: savedPermission.allowReNavigation,
      allowFeedback: savedPermission.allowFeedback,
      isSync: savedPermission.isSync,
      createdAt: savedPermission.createdAt,
      updatedAt: savedPermission.updatedAt,
    };
  }

  async getVisitorPermissionByCardId(
    visitorCardId: string,
    ownerId: string
  ): Promise<VisitorPermissionResponse> {
    const card = await this.visitorCardRepository.findOne({
      where: { id: visitorCardId },
      relations: ['building'],
    });

    if (!card) {
      throw new Error('Visitor card not found');
    }

    const isOwner = await this.buildingService.validateOwnership(
      card.buildingId,
      ownerId
    );
    if (!isOwner) {
      throw new Error('Visitor card not found or access denied');
    }

    const permission = await this.visitorPermissionRepository.findOne({
      where: { visitorCardId },
    });

    if (!permission) {
      throw new Error('Visitor permission not found');
    }

    return {
      id: permission.id,
      visitorCardId: permission.visitorCardId,
      allowLocationChange: permission.allowLocationChange,
      allowHelpRequest: permission.allowHelpRequest,
      allowReNavigation: permission.allowReNavigation,
      allowFeedback: permission.allowFeedback,
      isSync: permission.isSync,
      createdAt: permission.createdAt,
      updatedAt: permission.updatedAt,
    };
  }

  async upsertVisitorPermission(
    visitorCardId: string,
    updates: UpdateVisitorPermissionDto,
    ownerId: string
  ): Promise<VisitorPermissionResponse> {
    const card = await this.visitorCardRepository.findOne({
      where: { id: visitorCardId },
      relations: ['building'],
    });

    if (!card) {
      throw new Error('Visitor card not found');
    }

    const isOwner = await this.buildingService.validateOwnership(
      card.buildingId,
      ownerId
    );
    if (!isOwner) {
      throw new Error('Visitor card not found or access denied');
    }

    const existing = await this.visitorPermissionRepository.findOne({
      where: { visitorCardId },
    });

    const permission = existing
      ? Object.assign(existing, {
          allowLocationChange:
            updates.allowLocationChange ?? existing.allowLocationChange,
          allowHelpRequest:
            updates.allowHelpRequest ?? existing.allowHelpRequest,
          allowReNavigation:
            updates.allowReNavigation ?? existing.allowReNavigation,
          allowFeedback: updates.allowFeedback ?? existing.allowFeedback,
          isSync: false,
        })
      : this.visitorPermissionRepository.create({
          visitorCardId,
          allowLocationChange: updates.allowLocationChange ?? false,
          allowHelpRequest: updates.allowHelpRequest ?? false,
          allowReNavigation: updates.allowReNavigation ?? false,
          allowFeedback: updates.allowFeedback ?? false,
          isSync: false,
        });

    const saved = await this.visitorPermissionRepository.save(permission);

    return {
      id: saved.id,
      visitorCardId: saved.visitorCardId,
      allowLocationChange: saved.allowLocationChange,
      allowHelpRequest: saved.allowHelpRequest,
      allowReNavigation: saved.allowReNavigation,
      allowFeedback: saved.allowFeedback,
      isSync: saved.isSync,
      createdAt: saved.createdAt,
      updatedAt: saved.updatedAt,
    };
  }
}
