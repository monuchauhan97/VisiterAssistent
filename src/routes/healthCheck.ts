import { Router, Request, Response } from 'express';
import AppDataSource from '../config/database';

export const healthCheckRouter = Router();

healthCheckRouter.get('/', async (req: Request, res: Response) => {
  try {
    if (!AppDataSource.isInitialized) {
      throw new Error('Database not initialized');
    }

    // Test database connection
    await AppDataSource.query('SELECT 1');
    res.status(200).json({
      status: 'ok',
      message: 'Server is healthy',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res.status(503).json({
      status: 'error',
      message: 'Database connection failed',
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString(),
    });
  }
});
