import { Response, NextFunction } from 'express';
import { HelpRequestService } from '../services/HelpRequest.service';
import { CreateHelpRequestDto } from '../types/helpRequest.dto';
import { validateCreateHelpRequest } from '../utils/helpRequestValidation';
import { AppError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth';

export class HelpRequestController {
  private helpRequestService: HelpRequestService;

  constructor() {
    this.helpRequestService = new HelpRequestService();
  }

  createHelpRequest = async (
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

      const requestData: CreateHelpRequestDto = req.body;

      // Validate input
      const validation = validateCreateHelpRequest(requestData);
      if (!validation.isValid) {
        const error: AppError = new Error(validation.errors.join(', '));
        error.statusCode = 400;
        error.status = 'validation_error';
        throw error;
      }

      // Create help request (ownerId comes from authenticated user)
      const result = await this.helpRequestService.createHelpRequest(
        requestData,
        req.user.userId
      );

      res.status(201).json({
        status: 'success',
        data: result,
      });
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message === 'Visit session not found' ||
          error.message === 'Visit session not found or access denied')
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
}
