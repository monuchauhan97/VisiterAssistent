import { Response, NextFunction } from 'express';
import { VisitorCardService } from '../services/VisitorCard.service';
import { CreateVisitorCardDto } from '../types/visitorCard.dto';
import { validateCreateVisitorCard } from '../utils/visitorCardValidation';
import { AppError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth';

export class VisitorCardController {
  private visitorCardService: VisitorCardService;

  constructor() {
    this.visitorCardService = new VisitorCardService();
  }

  createVisitorCard = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        const error: AppError = new Error('Authentication required');
        error.statusCode = 401;
        error.status = 'authentication_error';
        throw error;
      }

      const cardData: CreateVisitorCardDto = req.body;

      // Validate input
      const validation = validateCreateVisitorCard(cardData);
      if (!validation.isValid) {
        const error: AppError = new Error(validation.errors.join(', '));
        error.statusCode = 400;
        error.status = 'validation_error';
        throw error;
      }

      // Create visitor card (ownerId comes from authenticated user)
      const result = await this.visitorCardService.createVisitorCard(
        cardData,
        req.user.userId
      );

      res.status(201).json({
        status: 'success',
        data: result,
      });
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message === 'Building not found' ||
          error.message === 'Building not found or access denied' ||
          error.message === 'Destination element not found' ||
          error.message === 'Destination element does not belong to the specified building')
      ) {
        const notFoundError: AppError = new Error(error.message);
        notFoundError.statusCode = 404;
        notFoundError.status = 'not_found';
        next(notFoundError);
      } else {
        next(error);
      }
    }
  };

  getVisitorCardById = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        const error: AppError = new Error('Authentication required');
        error.statusCode = 401;
        error.status = 'authentication_error';
        throw error;
      }

      const cardId = req.params.id;

      if (!cardId) {
        const error: AppError = new Error('Visitor card ID is required');
        error.statusCode = 400;
        error.status = 'validation_error';
        throw error;
      }

      // Get visitor card (ownership validated in service)
      const card = await this.visitorCardService.getVisitorCardById(
        cardId,
        req.user.userId
      );

      res.status(200).json({
        status: 'success',
        data: card,
      });
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message === 'Visitor card not found' ||
          error.message === 'Visitor card not found or access denied')
      ) {
        const notFoundError: AppError = new Error(error.message);
        notFoundError.statusCode = 404;
        notFoundError.status = 'not_found';
        next(notFoundError);
      } else {
        next(error);
      }
    }
  };

  listVisitorCards = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        const error: AppError = new Error('Authentication required');
        error.statusCode = 401;
        error.status = 'authentication_error';
        throw error;
      }

      const cards = await this.visitorCardService.listVisitorCards(
        req.user.userId
      );

      res.status(200).json({
        status: 'success',
        data: cards,
        count: cards.length,
      });
    } catch (error) {
      next(error);
    }
  };
}
