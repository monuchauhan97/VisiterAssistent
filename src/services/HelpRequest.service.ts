import { Repository } from 'typeorm';
import { getRepository } from '../config/database';
import { HelpRequest, HelpRequestStatus } from '../models/HelpRequest.entity';
import { VisitSession } from '../models/VisitSession.entity';
import {
  CreateHelpRequestDto,
  HelpRequestResponse,
} from '../types/helpRequest.dto';
import { BuildingService } from './Building.service';

export class HelpRequestService {
  private helpRequestRepository: Repository<HelpRequest>;
  private visitSessionRepository: Repository<VisitSession>;
  private buildingService: BuildingService;

  constructor() {
    this.helpRequestRepository = getRepository(HelpRequest);
    this.visitSessionRepository = getRepository(VisitSession);
    this.buildingService = new BuildingService();
  }

  async createHelpRequest(
    data: CreateHelpRequestDto,
    ownerId: string
  ): Promise<HelpRequestResponse> {
    // Validate visit session ownership through building ownership
    const session = await this.visitSessionRepository.findOne({
      where: { id: data.visitSessionId },
      relations: ['visitorCard', 'visitorCard.building'],
    });

    if (!session) {
      throw new Error('Visit session not found');
    }

    // Validate building ownership
    const isOwner = await this.buildingService.validateOwnership(
      session.visitorCard.buildingId,
      ownerId
    );

    if (!isOwner) {
      throw new Error('Visit session not found or access denied');
    }

    // Create help request
    const helpRequest = this.helpRequestRepository.create({
      visitSessionId: data.visitSessionId,
      message: data.message.trim(),
      status: HelpRequestStatus.PENDING,
      isSync: false,
    });

    const savedRequest = await this.helpRequestRepository.save(helpRequest);

    return {
      id: savedRequest.id,
      visitSessionId: savedRequest.visitSessionId,
      message: savedRequest.message,
      status: savedRequest.status,
      isSync: savedRequest.isSync,
      createdAt: savedRequest.createdAt,
      updatedAt: savedRequest.updatedAt,
    };
  }
}
