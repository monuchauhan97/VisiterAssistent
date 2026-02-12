import { Response, NextFunction } from 'express';
import { SyncService } from '../services/Sync.service';
import { PushSyncDto } from '../types/sync.dto';
import { validatePushSync } from '../utils/syncValidation';
import { AppError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth';

export class SyncController {
  private syncService: SyncService;

  constructor() {
    this.syncService = new SyncService();
  }

  pushSync = async (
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

      const syncData: PushSyncDto = req.body;

      // Validate input
      const validation = validatePushSync(syncData);
      if (!validation.isValid) {
        const error: AppError = new Error(validation.errors.join(', '));
        error.statusCode = 400;
        error.status = 'validation_error';
        throw error;
      }

      // Process sync (ownerId comes from authenticated user)
      const result = await this.syncService.pushSync(
        syncData,
        req.user.userId
      );

      res.status(200).json({
        status: 'success',
        data: {
          synced: result.synced,
          total: syncData.records.length,
          errors: result.errors,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  pullSync = async (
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

      // Get unsynced records (ownerId comes from authenticated user)
      const result = await this.syncService.pullSync(req.user.userId);

      res.status(200).json({
        status: 'success',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };
}
