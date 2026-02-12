import { Repository } from 'typeorm';
import { getRepository } from '../config/database';
import { Feedback } from '../models/Feedback.entity';
import { VisitSession } from '../models/VisitSession.entity';
import { CreateFeedbackDto, FeedbackResponse } from '../types/feedback.dto';
import { BuildingService } from './Building.service';

export class FeedbackService {
  private feedbackRepository: Repository<Feedback>;
  private visitSessionRepository: Repository<VisitSession>;
  private buildingService: BuildingService;

  constructor() {
    this.feedbackRepository = getRepository(Feedback);
    this.visitSessionRepository = getRepository(VisitSession);
    this.buildingService = new BuildingService();
  }

  async createFeedback(
    data: CreateFeedbackDto,
    ownerId: string
  ): Promise<FeedbackResponse> {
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

    // Create feedback
    const feedback = this.feedbackRepository.create({
      visitSessionId: data.visitSessionId,
      rating: data.rating,
      comment: data.comment?.trim(),
      isSync: false,
    });

    const savedFeedback = await this.feedbackRepository.save(feedback);

    return {
      id: savedFeedback.id,
      visitSessionId: savedFeedback.visitSessionId,
      rating: savedFeedback.rating,
      comment: savedFeedback.comment,
      isSync: savedFeedback.isSync,
      createdAt: savedFeedback.createdAt,
      updatedAt: savedFeedback.updatedAt,
    };
  }
}
