'use client';

import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { User } from '@/lib/types';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const mockUsers: Record<string, { password: string; user: User }> = {
  'admin@coreinventory.com': {
    password: 'password123',
    user: {
      id: 'user-1',
      email: 'admin@coreinventory.com',
      name: 'Admin User',
      role: 'admin',
      warehouse: 'Main Warehouse',
    },
  },
  'manager@coreinventory.com': {
    password: 'password123',
    user: {
      id: 'user-2',
      email: 'manager@coreinventory.com',
      name: 'John Manager',
      role: 'manager',
      warehouse: 'Main Warehouse',
    },
  },
  'staff@coreinventory.com': {
    password: 'password123',
    user: {
      id: 'user-3',
      email: 'staff@coreinventory.com',
      name: 'Jane Staff',
      role: 'staff',
      warehouse: 'Main Warehouse',
    },
  },
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [initialized, setInitialized] = useState(false);

  // Initialize from localStorage on client-side mount
  useEffect(() => {
    const stored = localStorage.getItem('auth-user');
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch {
        localStorage.removeItem('auth-user');
      }
    }
    setInitialized(true);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 500));

      const mockUser = mockUsers[email];
      if (!mockUser || mockUser.password !== password) {
        throw new Error('Invalid email or password');
      }

      setUser(mockUser.user);
      // Persist to localStorage
      if (typeof window !== 'undefined') {
        localStorage.setItem('auth-user', JSON.stringify(mockUser.user));
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth-user');
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (undefined === context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
