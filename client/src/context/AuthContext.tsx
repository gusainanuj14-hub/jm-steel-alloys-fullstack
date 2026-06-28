'use client';

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { AdminUser } from '@/types';
import * as authService from '@/services/authService';
import { getAccessToken } from '@/services/apiClient';

interface AuthContextValue {
  admin: AdminUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  const hydrate = useCallback(async () => {
    setIsLoading(true);
    try {
      if (getAccessToken()) {
        const profile = await authService.getProfile();
        setAdmin(profile);
      } else {
        // Try a silent refresh in case we have a valid httpOnly refresh cookie
        // but lost the in-memory/local access token (e.g. fresh tab).
        await authService.refreshSession();
        const profile = await authService.getProfile();
        setAdmin(profile);
      }
    } catch {
      setAdmin(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const login = async (username: string, password: string) => {
    const { admin: loggedInAdmin } = await authService.login({ username, password });
    setAdmin(loggedInAdmin);
  };

  const logout = async () => {
    await authService.logout();
    setAdmin(null);
    router.push('/admin/login');
  };

  return (
    <AuthContext.Provider value={{ admin, isLoading, isAuthenticated: !!admin, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};
