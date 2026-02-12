import { Request, Response, NextFunction } from 'express';
import { verifyToken, JwtPayload } from '../utils/jwt';
import { AppError } from './errorHandler';

export interface AuthRequest extends Request {
  user?: JwtPayload;
}

export const authenticate = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      const error: AppError = new Error('Authentication required');
      error.statusCode = 401;
      error.status = 'authentication_error';
      throw error;
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    try {
      const payload = verifyToken(token);
      req.user = payload;
      next();
    } catch (error) {
      const authError: AppError = new Error('Invalid or expired token');
      authError.statusCode = 401;
      authError.status = 'authentication_error';
      throw authError;
    }
  } catch (error) {
    next(error);
  }
};

export const authorizeOwner = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  try {
    if (!req.user) {
      const error: AppError = new Error('Authentication required');
      error.statusCode = 401;
      error.status = 'authentication_error';
      throw error;
    }

    if (req.user.role !== 'OWNER') {
      const error: AppError = new Error('Access denied. OWNER role required');
      error.statusCode = 403;
      error.status = 'authorization_error';
      throw error;
    }

    next();
  } catch (error) {
    next(error);
  }
};
