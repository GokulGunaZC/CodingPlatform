import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, AuthResponse } from '@/types';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  role: string | null;
  setAuth: (authResponse: AuthResponse) => void;
  setUser: (user: User) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      role: null,
      
      setAuth: (authResponse: AuthResponse) => {
        // Store tokens in localStorage for axios interceptor
        localStorage.setItem('accessToken', authResponse.token);
        localStorage.setItem('refreshToken', authResponse.token); // Backend returns same token for now
        
        set({
          user: {
            id: authResponse.userId,
            username: authResponse.username,
            email: authResponse.email,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          accessToken: authResponse.token,
          refreshToken: authResponse.token,
          isAuthenticated: true,
          role: authResponse.role ?? 'User',
        });
      },
      
      setUser: (user: User) => {
        set({ user });
      },
      
      logout: () => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
          role: null,
        });
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
        role: state.role,
      }),
    }
  )
);
