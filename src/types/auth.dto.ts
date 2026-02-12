export interface SignupDto {
  name: string;
  email: string;
  password: string;
  role?: 'OWNER' | 'ADMIN';
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
    isSync: boolean;
    createdAt: Date;
    updatedAt: Date;
  };
  token: string;
}
