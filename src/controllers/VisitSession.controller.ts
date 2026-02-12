import { Response, NextFunction } from 'express';
import { VisitSessionService } from '../services/VisitSession.service';
import { StartVisitSessionDto, StartDemoSessionDto } from '../types/visitSession.dto';
import { validateStartVisitSession } from '../utils/visitSessionValidation';
import { validateStartDemoSession } from '../utils/demoSessionValidation';
import { AppError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth';

export class VisitSessionController {
  private visitSessionService: VisitSessionService;

  constructor() {
    this.visitSessionService = new VisitSessionService();
  }

  startVisitSession = async (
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

      const sessionData: StartVisitSessionDto = req.body;

      // Validate input
      const validation = validateStartVisitSession(sessionData);
      if (!validation.isValid) {
        const error: AppError = new Error(validation.errors.join(', '));
        error.statusCode = 400;
        error.status = 'validation_error';
        throw error;
      }

      // Start visit session (ownerId comes from authenticated user)
      const result = await this.visitSessionService.startVisitSession(
        sessionData,
        req.user.userId
      );

      res.status(201).json({
        status: 'success',
        data: result,
      });
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message === 'Visitor card not found' ||
          error.message === 'Visitor card not found or access denied' ||
          error.message === 'Start location not found' ||
          error.message === 'Start location does not belong to the visitor card building')
      ) {
        const notFoundError: AppError = new Error(error.message);
        notFoundError.statusCode = 404;
        notFoundError.status = 'not_found';
        next(notFoundError);
      } else if (
        error instanceof Error &&
        (error.message === 'Visitor card is not active' ||
          error.message === 'Visitor card has expired' ||
          error.message.includes('active visit session already exists'))
      ) {
        const badRequestError: AppError = new Error(error.message);
        badRequestError.statusCode = 400;
        badRequestError.status = 'bad_request';
        next(badRequestError);
      } else {
        next(error);
      }
    }
  };

  getVisitSessionById = async (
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

      const sessionId = req.params.id;

      if (!sessionId) {
        const error: AppError = new Error('Visit session ID is required');
        error.statusCode = 400;
        error.status = 'validation_error';
        throw error;
      }

      // Get visit session (ownership validated in service)
      const session = await this.visitSessionService.getVisitSessionById(
        sessionId,
        req.user.userId
      );

      res.status(200).json({
        status: 'success',
        data: session,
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

  getStepsBySession = async (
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

      const sessionId = req.params.id;

      if (!sessionId) {
        const error: AppError = new Error('Visit session ID is required');
        error.statusCode = 400;
        error.status = 'validation_error';
        throw error;
      }

      // Get visit steps (ownership validated in service)
      const steps = await this.visitSessionService.getStepsBySession(
        sessionId,
        req.user.userId
      );

      res.status(200).json({
        status: 'success',
        data: steps,
        count: steps.length,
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

  listVisitSessions = async (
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

      const { from, to } = req.query as { from?: string; to?: string };

      const fromDate = from ? new Date(from) : undefined;
      const toDate = to ? new Date(to) : undefined;

      if (fromDate && Number.isNaN(fromDate.getTime())) {
        const error: AppError = new Error('Invalid from date');
        error.statusCode = 400;
        error.status = 'validation_error';
        throw error;
      }

      if (toDate && Number.isNaN(toDate.getTime())) {
        const error: AppError = new Error('Invalid to date');
        error.statusCode = 400;
        error.status = 'validation_error';
        throw error;
      }

      const sessions = await this.visitSessionService.listVisitSessions(
        req.user.userId,
        fromDate,
        toDate
      );

      res.status(200).json({
        status: 'success',
        data: sessions,
        count: sessions.length,
      });
    } catch (error) {
      next(error);
    }
  };

  startDemoSession = async (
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

      const sessionData: StartDemoSessionDto = req.body;

      // Validate input
      const validation = validateStartDemoSession(sessionData);
      if (!validation.isValid) {
        const error: AppError = new Error(validation.errors.join(', '));
        error.statusCode = 400;
        error.status = 'validation_error';
        throw error;
      }

      // Start demo session (ownerId comes from authenticated user)
      const result = await this.visitSessionService.startDemoSession(
        sessionData,
        req.user.userId
      );

      res.status(201).json({
        status: 'success',
        data: result,
        message: 'Demo session started - data will not be persisted',
      });
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message === 'Building not found' ||
          error.message === 'Building not found or access denied' ||
          error.message === 'Start location not found' ||
          error.message === 'Start location does not belong to the specified building')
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
