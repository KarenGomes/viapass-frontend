import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { httpClient } from '../api/httpClient';

/**
 * Papéis do sistema, espelhando `user_role_enum` do back-end.
 *
 * `organizer` e `gate` são aceitos no cadastro público para facilitar a
 * avaliação do desafio. Em produção, criar esses perfis seria ação
 * administrativa — está registrado em docs/NEXT-STEPS.md.
 */
export type UserRole = 'client' | 'organizer' | 'gate';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isLoginModalOpen: boolean;
}

export interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, role?: UserRole) => Promise<void>;
  logout: () => Promise<void>;
  openLoginModal: () => void;
  closeLoginModal: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true,
    isLoginModalOpen: false,
  });

  useEffect(() => {
    const initAuth = async () => {
      const accessToken = localStorage.getItem('viapass_access_token');
      const refreshToken = localStorage.getItem('viapass_refresh_token');

      if (accessToken && refreshToken) {
        try {
          const data = await httpClient.post<AuthResponse>('/api/auth/refresh', { refreshToken });
          localStorage.setItem('viapass_access_token', data.accessToken);
          localStorage.setItem('viapass_refresh_token', data.refreshToken);
          
          setState(prev => ({
            ...prev,
            user: data.user,
            isAuthenticated: true,
            isLoading: false,
          }));
          return;
        } catch (error) {
          localStorage.removeItem('viapass_access_token');
          localStorage.removeItem('viapass_refresh_token');
        }
      }
      
      setState(prev => ({ ...prev, isLoading: false }));
    };

    initAuth();
  }, []);

  const login = async (email: string, password: string) => {
    const data = await httpClient.post<AuthResponse>('/api/auth/login', { email, password });
    localStorage.setItem('viapass_access_token', data.accessToken);
    localStorage.setItem('viapass_refresh_token', data.refreshToken);
    setState(prev => ({ ...prev, user: data.user, isAuthenticated: true, isLoginModalOpen: false }));
  };

  const register = async (
    name: string,
    email: string,
    password: string,
    role: UserRole = 'client',
  ) => {
    const data = await httpClient.post<AuthResponse>('/api/auth/register', {
      name,
      email,
      password,
      role,
    });
    localStorage.setItem('viapass_access_token', data.accessToken);
    localStorage.setItem('viapass_refresh_token', data.refreshToken);
    setState(prev => ({ ...prev, user: data.user, isAuthenticated: true, isLoginModalOpen: false }));
  };

  const logout = async () => {
    try {
      await httpClient.post('/api/auth/logout');
    } catch (e) {
      // Ignore logout errors
    } finally {
      localStorage.removeItem('viapass_access_token');
      localStorage.removeItem('viapass_refresh_token');
      window.location.href = '/';
    }
  };

  const openLoginModal = () => setState(prev => ({ ...prev, isLoginModalOpen: true }));
  const closeLoginModal = () => setState(prev => ({ ...prev, isLoginModalOpen: false }));

  return (
    <AuthContext.Provider value={{ ...state, login, register, logout, openLoginModal, closeLoginModal }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
