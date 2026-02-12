import { SignupDto, LoginDto } from '../types/auth.dto';

export const validateSignup = (data: Partial<SignupDto>): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if (!data.name || typeof data.name !== 'string' || data.name.trim().length === 0) {
    errors.push('Name is required and must be a non-empty string');
  }

  if (data.name && data.name.length > 255) {
    errors.push('Name must not exceed 255 characters');
  }

  if (!data.email || typeof data.email !== 'string') {
    errors.push('Email is required and must be a valid string');
  } else {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) {
      errors.push('Email must be a valid email address');
    }
    if (data.email.length > 255) {
      errors.push('Email must not exceed 255 characters');
    }
  }

  if (!data.password || typeof data.password !== 'string') {
    errors.push('Password is required and must be a valid string');
  } else {
    if (data.password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    }
    if (data.password.length > 100) {
      errors.push('Password must not exceed 100 characters');
    }
  }

  if (data.role && data.role !== 'OWNER' && data.role !== 'ADMIN') {
    errors.push('Role must be either OWNER or ADMIN');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

export const validateLogin = (data: Partial<LoginDto>): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if (!data.email || typeof data.email !== 'string') {
    errors.push('Email is required and must be a valid string');
  } else {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) {
      errors.push('Email must be a valid email address');
    }
  }

  if (!data.password || typeof data.password !== 'string') {
    errors.push('Password is required and must be a valid string');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};
