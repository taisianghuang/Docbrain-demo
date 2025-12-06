import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/api';

interface AuthContextType {
  token: string | null;
  isAuthenticated: boolean;
  login: (formData: FormData) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(localStorage.getItem('docbrain_token'));
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    // Simple check on mount
    const storedToken = localStorage.getItem('docbrain_token');
    if (storedToken) {
      setToken(storedToken);
    }
  }, []);

  const login = async (formData: FormData) => {
    setIsLoading(true);
    try {
      const data = await authService.login(formData);
      setToken(data.access_token);
      localStorage.setItem('docbrain_token', data.access_token);
    } catch (error) {
      console.error("Login failed", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setToken(null);
    localStorage.removeItem('docbrain_token');
    window.location.hash = '/login';
  };

  return (
    <AuthContext.Provider value={{ token, isAuthenticated: !!token, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};