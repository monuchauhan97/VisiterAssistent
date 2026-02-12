import { Repository, In } from 'typeorm';
import { getRepository } from '../config/database';
import { Building } from '../models/Building.entity';
import { Floor } from '../models/Floor.entity';
import { BlueprintElement } from '../models/BlueprintElement.entity';
import { VisitorCard } from '../models/VisitorCard.entity';
import { VisitorPermission } from '../models/VisitorPermission.entity';
import { VisitSession } from '../models/VisitSession.entity';
import { VisitStep } from '../models/VisitStep.entity';
import { HelpRequest } from '../models/HelpRequest.entity';
import { Feedback } from '../models/Feedback.entity';
import { PushSyncDto, PullSyncResponse, SyncRecord } from '../types/sync.dto';
import { BuildingService } from './Building.service';

export class SyncService {
  private buildingRepository: Repository<Building>;
  private floorRepository: Repository<Floor>;
  private blueprintElementRepository: Repository<BlueprintElement>;
  private visitorCardRepository: Repository<VisitorCard>;
  private visitorPermissionRepository: Repository<VisitorPermission>;
  private visitSessionRepository: Repository<VisitSession>;
  private visitStepRepository: Repository<VisitStep>;
  private helpRequestRepository: Repository<HelpRequest>;
  private feedbackRepository: Repository<Feedback>;
  private buildingService: BuildingService;

  constructor() {
    this.buildingRepository = getRepository(Building);
    this.floorRepository = getRepository(Floor);
    this.blueprintElementRepository = getRepository(BlueprintElement);
    this.visitorCardRepository = getRepository(VisitorCard);
    this.visitorPermissionRepository = getRepository(VisitorPermission);
    this.visitSessionRepository = getRepository(VisitSession);
    this.visitStepRepository = getRepository(VisitStep);
    this.helpRequestRepository = getRepository(HelpRequest);
    this.feedbackRepository = getRepository(Feedback);
    this.buildingService = new BuildingService();
  }

  async pushSync(
    data: PushSyncDto,
    ownerId: string
  ): Promise<{ synced: number; errors: string[] }> {
    const errors: string[] = [];
    let syncedCount = 0;

    for (const record of data.records) {
      try {
        // Check if record exists and has is_sync = true
        const exists = await this.checkRecordExists(record);
        if (!exists.exists) {
          errors.push(`Record ${record.id} (${record.entityType}): Not found`);
          continue;
        }
        if (!exists.isSync) {
          errors.push(`Record ${record.id} (${record.entityType}): Already synced or not marked for sync`);
          continue;
        }

        // Validate ownership based on entity type
        const isValid = await this.validateRecordOwnership(
          record,
          ownerId
        );

        if (!isValid) {
          errors.push(`Record ${record.id} (${record.entityType}): Access denied`);
          continue;
        }

        // Update record and mark as synced
        await this.updateRecord(record);
        syncedCount++;
      } catch (error) {
        errors.push(
          `Record ${record.id} (${record.entityType}): ${error instanceof Error ? error.message : 'Unknown error'}`
        );
      }
    }

    return { synced: syncedCount, errors };
  }

  private async checkRecordExists(record: SyncRecord): Promise<{ exists: boolean; isSync: boolean }> {
    switch (record.entityType) {
      case 'buildings': {
        const entity = await this.buildingRepository.findOne({ where: { id: record.id } });
        return { exists: entity !== null, isSync: entity?.isSync || false };
      }
      case 'floors': {
        const entity = await this.floorRepository.findOne({ where: { id: record.id } });
        return { exists: entity !== null, isSync: entity?.isSync || false };
      }
      case 'blueprintElements': {
        const entity = await this.blueprintElementRepository.findOne({ where: { id: record.id } });
        return { exists: entity !== null, isSync: entity?.isSync || false };
      }
      case 'visitorCards': {
        const entity = await this.visitorCardRepository.findOne({ where: { id: record.id } });
        return { exists: entity !== null, isSync: entity?.isSync || false };
      }
      case 'visitorPermissions': {
        const entity = await this.visitorPermissionRepository.findOne({ where: { id: record.id } });
        return { exists: entity !== null, isSync: entity?.isSync || false };
      }
      case 'visitSessions': {
        const entity = await this.visitSessionRepository.findOne({ where: { id: record.id } });
        return { exists: entity !== null, isSync: entity?.isSync || false };
      }
      case 'visitSteps': {
        const entity = await this.visitStepRepository.findOne({ where: { id: record.id } });
        return { exists: entity !== null, isSync: entity?.isSync || false };
      }
      case 'helpRequests': {
        const entity = await this.helpRequestRepository.findOne({ where: { id: record.id } });
        return { exists: entity !== null, isSync: entity?.isSync || false };
      }
      case 'feedback': {
        const entity = await this.feedbackRepository.findOne({ where: { id: record.id } });
        return { exists: entity !== null, isSync: entity?.isSync || false };
      }
      default:
        return { exists: false, isSync: false };
    }
  }

  private async validateRecordOwnership(
    record: SyncRecord,
    ownerId: string
  ): Promise<boolean> {
    switch (record.entityType) {
      case 'buildings':
        return await this.buildingService.validateOwnership(record.id, ownerId);

      case 'floors': {
        const floor = await this.floorRepository.findOne({
          where: { id: record.id },
          relations: ['building'],
        });
        if (!floor) return false;
        return await this.buildingService.validateOwnership(
          floor.buildingId,
          ownerId
        );
      }

      case 'blueprintElements': {
        const element = await this.blueprintElementRepository.findOne({
          where: { id: record.id },
          relations: ['floor', 'floor.building'],
        });
        if (!element) return false;
        return await this.buildingService.validateOwnership(
          element.floor.buildingId,
          ownerId
        );
      }

      case 'visitorCards': {
        const card = await this.visitorCardRepository.findOne({
          where: { id: record.id },
          relations: ['building'],
        });
        if (!card) return false;
        return await this.buildingService.validateOwnership(
          card.buildingId,
          ownerId
        );
      }

      case 'visitorPermissions': {
        const permission = await this.visitorPermissionRepository.findOne({
          where: { id: record.id },
          relations: ['visitorCard', 'visitorCard.building'],
        });
        if (!permission) return false;
        return await this.buildingService.validateOwnership(
          permission.visitorCard.buildingId,
          ownerId
        );
      }

      case 'visitSessions': {
        const session = await this.visitSessionRepository.findOne({
          where: { id: record.id },
          relations: ['visitorCard', 'visitorCard.building'],
        });
        if (!session) return false;
        // Reject demo sessions from sync
        if (session.isDemo) return false;
        return await this.buildingService.validateOwnership(
          session.visitorCard.buildingId,
          ownerId
        );
      }

      case 'visitSteps': {
        const step = await this.visitStepRepository.findOne({
          where: { id: record.id },
          relations: ['visitSession', 'visitSession.visitorCard', 'visitSession.visitorCard.building'],
        });
        if (!step) return false;
        return await this.buildingService.validateOwnership(
          step.visitSession.visitorCard.buildingId,
          ownerId
        );
      }

      case 'helpRequests': {
        const request = await this.helpRequestRepository.findOne({
          where: { id: record.id },
          relations: ['visitSession', 'visitSession.visitorCard', 'visitSession.visitorCard.building'],
        });
        if (!request) return false;
        return await this.buildingService.validateOwnership(
          request.visitSession.visitorCard.buildingId,
          ownerId
        );
      }

      case 'feedback': {
        const feedback = await this.feedbackRepository.findOne({
          where: { id: record.id },
          relations: ['visitSession', 'visitSession.visitorCard', 'visitSession.visitorCard.building'],
        });
        if (!feedback) return false;
        return await this.buildingService.validateOwnership(
          feedback.visitSession.visitorCard.buildingId,
          ownerId
        );
      }

      default:
        return false;
    }
  }

  private async updateRecord(record: SyncRecord): Promise<void> {
    switch (record.entityType) {
      case 'buildings':
        await this.buildingRepository.update(record.id, {
          ...record.data,
          isSync: false,
        } as Partial<Building>);
        break;

      case 'floors':
        await this.floorRepository.update(record.id, {
          ...record.data,
          isSync: false,
        } as Partial<Floor>);
        break;

      case 'blueprintElements':
        await this.blueprintElementRepository.update(record.id, {
          ...record.data,
          isSync: false,
        } as Partial<BlueprintElement>);
        break;

      case 'visitorCards':
        await this.visitorCardRepository.update(record.id, {
          ...record.data,
          isSync: false,
        } as Partial<VisitorCard>);
        break;

      case 'visitorPermissions':
        await this.visitorPermissionRepository.update(record.id, {
          ...record.data,
          isSync: false,
        } as Partial<VisitorPermission>);
        break;

      case 'visitSessions':
        await this.visitSessionRepository.update(record.id, {
          ...record.data,
          isSync: false,
        } as Partial<VisitSession>);
        break;

      case 'visitSteps':
        await this.visitStepRepository.update(record.id, {
          ...record.data,
          isSync: false,
        } as Partial<VisitStep>);
        break;

      case 'helpRequests':
        await this.helpRequestRepository.update(record.id, {
          ...record.data,
          isSync: false,
        } as Partial<HelpRequest>);
        break;

      case 'feedback':
        await this.feedbackRepository.update(record.id, {
          ...record.data,
          isSync: false,
        } as Partial<Feedback>);
        break;
    }
  }

  async pullSync(ownerId: string): Promise<PullSyncResponse> {
    // Get all buildings owned by user
    const buildings = await this.buildingRepository.find({
      where: { ownerId, isSync: false },
      order: { updatedAt: 'DESC' },
    });

    // Get all floors for owned buildings
    const buildingIds = buildings.map((b) => b.id);
    const floors = buildingIds.length > 0
      ? await this.floorRepository.find({
          where: { buildingId: In(buildingIds), isSync: false },
          order: { updatedAt: 'DESC' },
        })
      : [];

    // Get all blueprint elements for owned buildings (through floors)
    const floorIds = floors.map((f) => f.id);
    const blueprintElements = floorIds.length > 0
      ? await this.blueprintElementRepository.find({
          where: { floorId: In(floorIds), isSync: false },
          order: { updatedAt: 'DESC' },
        })
      : [];

    // Get all visitor cards for owned buildings
    const visitorCards = buildingIds.length > 0
      ? await this.visitorCardRepository.find({
          where: { buildingId: In(buildingIds), isSync: false },
          order: { updatedAt: 'DESC' },
        })
      : [];

    // Get all visitor permissions for owned visitor cards
    const visitorCardIds = visitorCards.map((vc) => vc.id);
    const visitorPermissions = visitorCardIds.length > 0
      ? await this.visitorPermissionRepository.find({
          where: { visitorCardId: In(visitorCardIds), isSync: false },
          order: { updatedAt: 'DESC' },
        })
      : [];

    // Get all visit sessions for owned visitor cards (exclude demo sessions)
    const visitSessions = visitorCardIds.length > 0
      ? await this.visitSessionRepository.find({
          where: {
            visitorCardId: In(visitorCardIds),
            isSync: false,
            isDemo: false, // Exclude demo sessions from sync
          },
          order: { updatedAt: 'DESC' },
        })
      : [];

    // Get all visit steps for owned visit sessions
    const visitSessionIds = visitSessions.map((vs) => vs.id);
    const visitSteps = visitSessionIds.length > 0
      ? await this.visitStepRepository.find({
          where: { visitSessionId: In(visitSessionIds), isSync: false },
          order: { updatedAt: 'DESC' },
        })
      : [];

    // Get all help requests for owned visit sessions
    const helpRequests = visitSessionIds.length > 0
      ? await this.helpRequestRepository.find({
          where: { visitSessionId: In(visitSessionIds), isSync: false },
          order: { updatedAt: 'DESC' },
        })
      : [];

    // Get all feedback for owned visit sessions
    const feedback = visitSessionIds.length > 0
      ? await this.feedbackRepository.find({
          where: { visitSessionId: In(visitSessionIds), isSync: false },
          order: { updatedAt: 'DESC' },
        })
      : [];

    return {
      buildings: buildings.map((b) => ({
        id: b.id,
        ownerId: b.ownerId,
        name: b.name,
        address: b.address,
        description: b.description,
        isSync: b.isSync,
        createdAt: b.createdAt,
        updatedAt: b.updatedAt,
      })),
      floors: floors.map((f) => ({
        id: f.id,
        buildingId: f.buildingId,
        floorNumber: f.floorNumber,
        floorName: f.floorName,
        colorCode: f.colorCode,
        isSync: f.isSync,
        createdAt: f.createdAt,
        updatedAt: f.updatedAt,
      })),
      blueprintElements: blueprintElements.map((e) => ({
        id: e.id,
        floorId: e.floorId,
        type: e.type,
        name: e.name,
        x: Number(e.x),
        y: Number(e.y),
        width: Number(e.width),
        height: Number(e.height),
        isLandmark: e.isLandmark,
        qrCodeId: e.qrCodeId,
        isSync: e.isSync,
        createdAt: e.createdAt,
        updatedAt: e.updatedAt,
      })),
      visitorCards: visitorCards.map((vc) => ({
        id: vc.id,
        buildingId: vc.buildingId,
        purpose: vc.purpose,
        destinationElementId: vc.destinationElementId,
        expiresAt: vc.expiresAt,
        isActive: vc.isActive,
        isSync: vc.isSync,
        createdAt: vc.createdAt,
        updatedAt: vc.updatedAt,
      })),
      visitorPermissions: visitorPermissions.map((vp) => ({
        id: vp.id,
        visitorCardId: vp.visitorCardId,
        allowLocationChange: vp.allowLocationChange,
        allowHelpRequest: vp.allowHelpRequest,
        allowReNavigation: vp.allowReNavigation,
        allowFeedback: vp.allowFeedback,
        isSync: vp.isSync,
        createdAt: vp.createdAt,
        updatedAt: vp.updatedAt,
      })),
      visitSessions: visitSessions.map((vs) => ({
        id: vs.id,
        visitorCardId: vs.visitorCardId,
        startLocationId: vs.startLocationId,
        currentLocationId: vs.currentLocationId,
        status: vs.status,
        isSync: vs.isSync,
        isDemo: vs.isDemo,
        startedAt: vs.startedAt,
        endedAt: vs.endedAt,
        createdAt: vs.createdAt,
        updatedAt: vs.updatedAt,
      })),
      visitSteps: visitSteps.map((vs) => ({
        id: vs.id,
        visitSessionId: vs.visitSessionId,
        stepOrder: vs.stepOrder,
        instruction: vs.instruction,
        completed: vs.completed,
        isSync: vs.isSync,
        createdAt: vs.createdAt,
        updatedAt: vs.updatedAt,
      })),
      helpRequests: helpRequests.map((hr) => ({
        id: hr.id,
        visitSessionId: hr.visitSessionId,
        message: hr.message,
        status: hr.status,
        isSync: hr.isSync,
        createdAt: hr.createdAt,
        updatedAt: hr.updatedAt,
      })),
      feedback: feedback.map((f) => ({
        id: f.id,
        visitSessionId: f.visitSessionId,
        rating: f.rating,
        comment: f.comment,
        isSync: f.isSync,
        createdAt: f.createdAt,
        updatedAt: f.updatedAt,
      })),
    };
  }
}
