import { Response, NextFunction } from 'express';
import { BuildingService } from '../services/Building.service';
import { CreateBuildingDto } from '../types/building.dto';
import { validateCreateBuilding } from '../utils/buildingValidation';
import { AppError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth';

export class BuildingController {
  private buildingService: BuildingService;

  constructor() {
    this.buildingService = new BuildingService();
  }

  createBuilding = async (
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

      const buildingData: CreateBuildingDto = req.body;

      // Validate input
      const validation = validateCreateBuilding(buildingData);
      if (!validation.isValid) {
        const error: AppError = new Error(validation.errors.join(', '));
        error.statusCode = 400;
        error.status = 'validation_error';
        throw error;
      }

      // Create building (ownerId comes from authenticated user)
      const result = await this.buildingService.createBuilding(
        buildingData,
        req.user.userId
      );

      res.status(201).json({
        status: 'success',
        data: result,
      });
    } catch (error) {
      if (error instanceof Error && error.message === 'Owner not found') {
        const notFoundError: AppError = new Error('Owner not found');
        notFoundError.statusCode = 404;
        notFoundError.status = 'not_found';
        next(notFoundError);
      } else {
        next(error);
      }
    }
  };

  getBuildings = async (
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

      // Get buildings for the authenticated owner
      const buildings = await this.buildingService.getBuildingsByOwner(
        req.user.userId
      );

      res.status(200).json({
        status: 'success',
        data: buildings,
        count: buildings.length,
      });
    } catch (error) {
      next(error);
    }
  };
}
