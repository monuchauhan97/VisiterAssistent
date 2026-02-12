import { Response, NextFunction } from 'express';
import { FloorService } from '../services/Floor.service';
import { CreateFloorDto } from '../types/floor.dto';
import { validateCreateFloor } from '../utils/floorValidation';
import { AppError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth';

export class FloorController {
  private floorService: FloorService;

  constructor() {
    this.floorService = new FloorService();
  }

  createFloor = async (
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

      const floorData: CreateFloorDto = req.body;

      // Validate input
      const validation = validateCreateFloor(floorData);
      if (!validation.isValid) {
        const error: AppError = new Error(validation.errors.join(', '));
        error.statusCode = 400;
        error.status = 'validation_error';
        throw error;
      }

      // Create floor (ownerId comes from authenticated user)
      const result = await this.floorService.createFloor(
        floorData,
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
          error.message === 'Building not found or access denied')
      ) {
        const notFoundError: AppError = new Error(error.message);
        notFoundError.statusCode = 404;
        notFoundError.status = 'not_found';
        next(notFoundError);
      } else if (
        error instanceof Error &&
        error.message.includes('already exists')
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

  getFloorsByBuilding = async (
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

      const buildingId = req.params.id;

      if (!buildingId) {
        const error: AppError = new Error('Building ID is required');
        error.statusCode = 400;
        error.status = 'validation_error';
        throw error;
      }

      // Get floors for the building (ownership validated in service)
      const floors = await this.floorService.getFloorsByBuilding(
        buildingId,
        req.user.userId
      );

      res.status(200).json({
        status: 'success',
        data: floors,
        count: floors.length,
      });
    } catch (error) {
      if (
        error instanceof Error &&
        error.message === 'Building not found or access denied'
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
