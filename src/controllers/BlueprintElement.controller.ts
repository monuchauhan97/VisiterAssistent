import { Response, NextFunction } from 'express';
import { BlueprintElementService } from '../services/BlueprintElement.service';
import { CreateBlueprintElementDto, UpdateBlueprintElementDto } from '../types/blueprintElement.dto';
import { validateCreateBlueprintElement, validateUpdateBlueprintElement } from '../utils/blueprintElementValidation';
import { AppError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth';

export class BlueprintElementController {
  private blueprintElementService: BlueprintElementService;

  constructor() {
    this.blueprintElementService = new BlueprintElementService();
  }

  createBlueprintElement = async (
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

      const elementData: CreateBlueprintElementDto = req.body;

      // Validate input
      const validation = validateCreateBlueprintElement(elementData);
      if (!validation.isValid) {
        const error: AppError = new Error(validation.errors.join(', '));
        error.statusCode = 400;
        error.status = 'validation_error';
        throw error;
      }

      // Create blueprint element (ownerId comes from authenticated user)
      const result = await this.blueprintElementService.createBlueprintElement(
        elementData,
        req.user.userId
      );

      res.status(201).json({
        status: 'success',
        data: result,
      });
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message === 'Floor not found' ||
          error.message === 'Floor not found or access denied')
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

  getBlueprintElementsByFloor = async (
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

      const floorId = req.params.id;

      if (!floorId) {
        const error: AppError = new Error('Floor ID is required');
        error.statusCode = 400;
        error.status = 'validation_error';
        throw error;
      }

      // Get blueprint elements for the floor (ownership validated in service)
      const elements =
        await this.blueprintElementService.getBlueprintElementsByFloor(
          floorId,
          req.user.userId
        );

      res.status(200).json({
        status: 'success',
        data: elements,
        count: elements.length,
      });
    } catch (error) {
      if (
        error instanceof Error &&
        error.message === 'Floor not found or access denied'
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

  updateBlueprintElement = async (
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

      const elementId = req.params.id;
      if (!elementId) {
        const error: AppError = new Error('Blueprint element ID is required');
        error.statusCode = 400;
        error.status = 'validation_error';
        throw error;
      }

      const updates = req.body as UpdateBlueprintElementDto;

      const validation = validateUpdateBlueprintElement(updates as unknown as Record<string, unknown>);
      if (!validation.isValid) {
        const error: AppError = new Error(validation.errors.join(', '));
        error.statusCode = 400;
        error.status = 'validation_error';
        throw error;
      }

      const result = await this.blueprintElementService.updateBlueprintElement(
        elementId,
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
        (error.message === 'Blueprint element not found' ||
          error.message === 'Floor not found or access denied' ||
          error.message === 'Floor not found')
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
