export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  isSync: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthData {
  user: User;
  token: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupCredentials {
  name: string;
  email: string;
  password: string;
  role?: 'OWNER' | 'ADMIN';
}
