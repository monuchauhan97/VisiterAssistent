'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { authService } from '@/services/auth.service';
import { env } from '@/lib/env';
import type { User, LoginCredentials, SignupCredentials } from '@/types/auth';

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  signup: (credentials: SignupCredentials) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function getStoredAuth(): { user: User; token: string } | null {
  if (typeof window === 'undefined') return null;
  const stored = localStorage.getItem(env.authTokenKey);
  if (!stored) return null;
  try {
    const parsed = JSON.parse(stored) as { user: User; token: string };
    return parsed.user && parsed.token ? parsed : null;
  } catch {
    return null;
  }
}

function setStoredAuth(user: User, token: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(env.authTokenKey, JSON.stringify({ user, token }));
}

function clearStoredAuth(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(env.authTokenKey);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadStoredAuth = useCallback(() => {
    const stored = getStoredAuth();
    if (stored) {
      setUser(stored.user);
      setToken(stored.token);
    } else {
      setUser(null);
      setToken(null);
    }
  }, []);

  useEffect(() => {
    loadStoredAuth();
    setIsLoading(false);
  }, [loadStoredAuth]);

  useEffect(() => {
    const handleLogout = () => {
      setUser(null);
      setToken(null);
    };
    window.addEventListener('auth:logout', handleLogout);
    return () => window.removeEventListener('auth:logout', handleLogout);
  }, []);

  const login = useCallback(async (credentials: LoginCredentials) => {
    const data = await authService.login(credentials);
    setStoredAuth(data.user, data.token);
    setUser(data.user);
    setToken(data.token);
  }, []);

  const signup = useCallback(async (credentials: SignupCredentials) => {
    const data = await authService.signup(credentials);
    setStoredAuth(data.user, data.token);
    setUser(data.user);
    setToken(data.token);
  }, []);

  const logout = useCallback(() => {
    clearStoredAuth();
    setUser(null);
    setToken(null);
  }, []);

  const value: AuthContextValue = {
    user,
    token,
    isLoading,
    isAuthenticated: !!user && !!token,
    login,
    signup,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
