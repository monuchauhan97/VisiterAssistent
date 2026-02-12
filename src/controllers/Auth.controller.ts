import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/Auth.service';
import { SignupDto, LoginDto } from '../types/auth.dto';
import { validateSignup, validateLogin } from '../utils/validation';
import { AppError } from '../middleware/errorHandler';

export class AuthController {
  private authService: AuthService;

  constructor() {
    this.authService = new AuthService();
  }

  signup = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const signupData: SignupDto = req.body;

      // Validate input
      const validation = validateSignup(signupData);
      if (!validation.isValid) {
        const error: AppError = new Error(validation.errors.join(', '));
        error.statusCode = 400;
        error.status = 'validation_error';
        throw error;
      }

      // Create user
      const result = await this.authService.signup(signupData);

      res.status(201).json({
        status: 'success',
        data: result,
      });
    } catch (error) {
      // Handle duplicate email error
      if (error instanceof Error && error.message === 'User with this email already exists') {
        const duplicateError: AppError = new Error('User with this email already exists');
        duplicateError.statusCode = 409;
        duplicateError.status = 'conflict';
        next(duplicateError);
      } else {
        next(error);
      }
    }
  };

  login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const loginData: LoginDto = req.body;

      // Validate input
      const validation = validateLogin(loginData);
      if (!validation.isValid) {
        const error: AppError = new Error(validation.errors.join(', '));
        error.statusCode = 400;
        error.status = 'validation_error';
        throw error;
      }

      // Authenticate user
      const result = await this.authService.login(loginData);

      res.status(200).json({
        status: 'success',
        data: result,
      });
    } catch (error) {
      // Handle authentication errors
      if (error instanceof Error && (error.message === 'Invalid email or password')) {
        const authError: AppError = new Error('Invalid email or password');
        authError.statusCode = 401;
        authError.status = 'authentication_error';
        next(authError);
      } else {
        next(error);
      }
    }
  };
}
