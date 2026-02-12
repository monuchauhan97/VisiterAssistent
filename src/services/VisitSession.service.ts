import { Repository } from 'typeorm';
import { getRepository } from '../config/database';
import { VisitSession, VisitSessionStatus } from '../models/VisitSession.entity';
import { VisitStep } from '../models/VisitStep.entity';
import { VisitorCard } from '../models/VisitorCard.entity';
import { Building } from '../models/Building.entity';
import { BlueprintElement } from '../models/BlueprintElement.entity';
import {
  StartVisitSessionDto,
  StartDemoSessionDto,
  VisitSessionResponse,
  VisitSessionListItem,
} from '../types/visitSession.dto';
import { VisitStepResponse } from '../types/visitStep.dto';
import { BuildingService } from './Building.service';

export class VisitSessionService {
  private visitSessionRepository: Repository<VisitSession>;
  private visitStepRepository: Repository<VisitStep>;
  private visitorCardRepository: Repository<VisitorCard>;
  private buildingRepository: Repository<Building>;
  private blueprintElementRepository: Repository<BlueprintElement>;
  private buildingService: BuildingService;

  constructor() {
    this.visitSessionRepository = getRepository(VisitSession);
    this.visitStepRepository = getRepository(VisitStep);
    this.visitorCardRepository = getRepository(VisitorCard);
    this.buildingRepository = getRepository(Building);
    this.blueprintElementRepository = getRepository(BlueprintElement);
    this.buildingService = new BuildingService();
  }

  async startVisitSession(
    data: StartVisitSessionDto,
    ownerId: string
  ): Promise<VisitSessionResponse> {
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

    // Check if visitor card is active
    if (!card.isActive) {
      throw new Error('Visitor card is not active');
    }

    // Check if visitor card has expired
    if (card.expiresAt && new Date(card.expiresAt) < new Date()) {
      throw new Error('Visitor card has expired');
    }

    // If start location is provided, verify it exists and belongs to the building
    if (data.startLocationId) {
      const element = await this.blueprintElementRepository.findOne({
        where: { id: data.startLocationId },
        relations: ['floor', 'floor.building'],
      });

      if (!element) {
        throw new Error('Start location not found');
      }

      if (element.floor.buildingId !== card.buildingId) {
        throw new Error(
          'Start location does not belong to the visitor card building'
        );
      }
    }

    // Check if there's an active non-demo session for this visitor card
    const activeSession = await this.visitSessionRepository.findOne({
      where: {
        visitorCardId: data.visitorCardId,
        status: VisitSessionStatus.ACTIVE,
        isDemo: false,
      },
    });

    if (activeSession) {
      throw new Error('An active visit session already exists for this visitor card');
    }

    // Create visit session
    const session = this.visitSessionRepository.create({
      visitorCardId: data.visitorCardId,
      startLocationId: data.startLocationId,
      currentLocationId: data.startLocationId, // Initially same as start location
      status: VisitSessionStatus.ACTIVE,
      startedAt: new Date(),
      isSync: false,
    });

    const savedSession = await this.visitSessionRepository.save(session);

    return {
      id: savedSession.id,
      visitorCardId: savedSession.visitorCardId,
      startLocationId: savedSession.startLocationId,
      currentLocationId: savedSession.currentLocationId,
      status: savedSession.status,
      isSync: savedSession.isSync,
      isDemo: savedSession.isDemo,
      startedAt: savedSession.startedAt,
      endedAt: savedSession.endedAt,
      createdAt: savedSession.createdAt,
      updatedAt: savedSession.updatedAt,
    };
  }

  async startDemoSession(
    data: StartDemoSessionDto,
    ownerId: string
  ): Promise<VisitSessionResponse> {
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

    // If start location is provided, verify it exists and belongs to the building
    if (data.startLocationId) {
      const element = await this.blueprintElementRepository.findOne({
        where: { id: data.startLocationId },
        relations: ['floor', 'floor.building'],
      });

      if (!element) {
        throw new Error('Start location not found');
      }

      if (element.floor.buildingId !== data.buildingId) {
        throw new Error(
          'Start location does not belong to the specified building'
        );
      }
    }

    // Create demo visit session (marked as demo, won't persist real data)
    // Demo sessions don't require a visitor card - visitorCardId is null
    const session = this.visitSessionRepository.create({
      visitorCardId: undefined, // No visitor card for demo sessions
      startLocationId: data.startLocationId,
      currentLocationId: data.startLocationId,
      status: VisitSessionStatus.ACTIVE,
      startedAt: new Date(),
      isSync: false,
      isDemo: true, // Mark as demo session
    });

    const savedSession = await this.visitSessionRepository.save(session);

    return {
      id: savedSession.id,
      visitorCardId: savedSession.visitorCardId,
      startLocationId: savedSession.startLocationId,
      currentLocationId: savedSession.currentLocationId,
      status: savedSession.status,
      isSync: savedSession.isSync,
      isDemo: savedSession.isDemo,
      startedAt: savedSession.startedAt,
      endedAt: savedSession.endedAt,
      createdAt: savedSession.createdAt,
      updatedAt: savedSession.updatedAt,
    };
  }

  async getVisitSessionById(
    sessionId: string,
    ownerId: string
  ): Promise<VisitSessionResponse> {
    const session = await this.visitSessionRepository.findOne({
      where: { id: sessionId },
      relations: ['visitorCard', 'visitorCard.building'],
    });

    if (!session) {
      throw new Error('Visit session not found');
    }

    // For demo sessions, validate building ownership through start location or building
    if (session.isDemo) {
      if (session.startLocationId) {
        const element = await this.blueprintElementRepository.findOne({
          where: { id: session.startLocationId },
          relations: ['floor', 'floor.building'],
        });
        if (element) {
          const isOwner = await this.buildingService.validateOwnership(
            element.floor.buildingId,
            ownerId
          );
          if (!isOwner) {
            throw new Error('Visit session not found or access denied');
          }
        }
      }
    } else {
      // For regular sessions, validate through visitor card
      if (!session.visitorCard) {
        throw new Error('Visit session not found');
      }
      const isOwner = await this.buildingService.validateOwnership(
        session.visitorCard.buildingId,
        ownerId
      );
      if (!isOwner) {
        throw new Error('Visit session not found or access denied');
      }
    }

    return {
      id: session.id,
      visitorCardId: session.visitorCardId,
      startLocationId: session.startLocationId,
      currentLocationId: session.currentLocationId,
      status: session.status,
      isSync: session.isSync,
      isDemo: session.isDemo,
      startedAt: session.startedAt,
      endedAt: session.endedAt,
      createdAt: session.createdAt,
      updatedAt: session.updatedAt,
    };
  }

  async getStepsBySession(
    sessionId: string,
    ownerId: string
  ): Promise<VisitStepResponse[]> {
    // First validate session ownership
    const session = await this.visitSessionRepository.findOne({
      where: { id: sessionId },
      relations: ['visitorCard', 'visitorCard.building'],
    });

    if (!session) {
      throw new Error('Visit session not found');
    }

    // For demo sessions, validate building ownership through start location
    if (session.isDemo) {
      if (session.startLocationId) {
        const element = await this.blueprintElementRepository.findOne({
          where: { id: session.startLocationId },
          relations: ['floor', 'floor.building'],
        });
        if (element) {
          const isOwner = await this.buildingService.validateOwnership(
            element.floor.buildingId,
            ownerId
          );
          if (!isOwner) {
            throw new Error('Visit session not found or access denied');
          }
        }
      }
    } else {
      // For regular sessions, validate through visitor card
      if (!session.visitorCard) {
        throw new Error('Visit session not found');
      }
      const isOwner = await this.buildingService.validateOwnership(
        session.visitorCard.buildingId,
        ownerId
      );
      if (!isOwner) {
        throw new Error('Visit session not found or access denied');
      }
    }

    // Get steps ordered by step_order
    const steps = await this.visitStepRepository.find({
      where: { visitSessionId: sessionId },
      order: { stepOrder: 'ASC' },
    });

    return steps.map((step) => ({
      id: step.id,
      visitSessionId: step.visitSessionId,
      stepOrder: step.stepOrder,
      instruction: step.instruction,
      completed: step.completed,
      isSync: step.isSync,
      createdAt: step.createdAt,
      updatedAt: step.updatedAt,
    }));
  }

  async listVisitSessions(
    ownerId: string,
    from?: Date,
    to?: Date
  ): Promise<VisitSessionListItem[]> {
    const qb = this.visitSessionRepository
      .createQueryBuilder('session')
      .innerJoinAndSelect('session.visitorCard', 'card')
      .innerJoinAndSelect('card.building', 'building')
      .leftJoinAndSelect('card.destinationElement', 'destinationElement')
      .where('building.ownerId = :ownerId', { ownerId })
      .andWhere('session.isDemo = :isDemo', { isDemo: false })
      .orderBy('session.startedAt', 'DESC')
      .addOrderBy('session.createdAt', 'DESC');

    if (from) {
      qb.andWhere('session.startedAt >= :from', { from });
    }
    if (to) {
      qb.andWhere('session.startedAt <= :to', { to });
    }

    const sessions = await qb.getMany();

    return sessions.map((s) => ({
      id: s.id,
      date: s.startedAt ?? s.createdAt,
      destination:
        // Prefer destination POI name
        s.visitorCard?.destinationElement?.name ??
        // Fallback to visitor card purpose
        s.visitorCard?.purpose ??
        '-',
      status: s.status,
    }));
  }
}
