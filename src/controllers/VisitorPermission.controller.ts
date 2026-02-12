import { Response, NextFunction } from 'express';
import { VisitorPermissionService } from '../services/VisitorPermission.service';
import {
  CreateVisitorPermissionDto,
  UpdateVisitorPermissionDto,
} from '../types/visitorPermission.dto';
import {
  validateCreateVisitorPermission,
  validateUpdateVisitorPermission,
} from '../utils/visitorPermissionValidation';
import { AppError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth';

export class VisitorPermissionController {
  private visitorPermissionService: VisitorPermissionService;

  constructor() {
    this.visitorPermissionService = new VisitorPermissionService();
  }

  createVisitorPermission = async (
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

      const permissionData: CreateVisitorPermissionDto = req.body;

      // Validate input
      const validation = validateCreateVisitorPermission(permissionData);
      if (!validation.isValid) {
        const error: AppError = new Error(validation.errors.join(', '));
        error.statusCode = 400;
        error.status = 'validation_error';
        throw error;
      }

      // Create visitor permission (ownerId comes from authenticated user)
      const result =
        await this.visitorPermissionService.createVisitorPermission(
          permissionData,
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
          error.message === 'Visitor card not found or access denied')
      ) {
        const notFoundError: AppError = new Error(error.message);
        notFoundError.statusCode = 404;
        notFoundError.status = 'not_found';
        next(notFoundError);
      } else if (
        error instanceof Error &&
        error.message.includes('already exist')
      ) {
        const conflictError: AppError = new Error(error.message);
        conflictError.statusCode = 409;
        conflictError.status = 'conflict';
        next(conflictError);
      } else {
        next(error);
      }
    }
  };

  getVisitorPermissionByCardId = async (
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

      const visitorCardId = req.params.visitorCardId;
      if (!visitorCardId) {
        const error: AppError = new Error('Visitor card ID is required');
        error.statusCode = 400;
        error.status = 'validation_error';
        throw error;
      }

      const permission =
        await this.visitorPermissionService.getVisitorPermissionByCardId(
          visitorCardId,
          req.user.userId
        );

      res.status(200).json({
        status: 'success',
        data: permission,
      });
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message === 'Visitor card not found' ||
          error.message === 'Visitor card not found or access denied' ||
          error.message === 'Visitor permission not found')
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

  upsertVisitorPermission = async (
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

      const visitorCardId = req.params.visitorCardId;
      if (!visitorCardId) {
        const error: AppError = new Error('Visitor card ID is required');
        error.statusCode = 400;
        error.status = 'validation_error';
        throw error;
      }

      const updates = req.body as UpdateVisitorPermissionDto;
      const validation = validateUpdateVisitorPermission(
        updates as unknown as Record<string, unknown>
      );
      if (!validation.isValid) {
        const error: AppError = new Error(validation.errors.join(', '));
        error.statusCode = 400;
        error.status = 'validation_error';
        throw error;
      }

      const result = await this.visitorPermissionService.upsertVisitorPermission(
        visitorCardId,
        updates,
        req.user.userId
      );

      res.status(200).json({
        status: 'success',
        data: result,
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
}
