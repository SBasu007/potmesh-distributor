import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { Distributor } from '@/types/distributor';
import * as SecureStore from 'expo-secure-store';

interface AuthContextType {
  distributor: Distributor | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  isLoggedIn: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [distributor, setDistributor] = useState<Distributor | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check for existing session on mount
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const savedDistributor = await SecureStore.getItemAsync('distributor');
        if (savedDistributor) {
          const parsed = JSON.parse(savedDistributor);
          setDistributor(parsed);
          console.log(' Restored session for distributor:', parsed.id);
        }
      } catch (error) {
        console.error(' Failed to restore session:', error);
      } finally {
        setIsLoading(false);
      }
    };

    restoreSession();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    try {
      console.log('🔄 Attempting login for:', email);
      const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000';
      console.log('📡 Using API URL:', API_BASE_URL);
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 second timeout

      const response = await fetch(`${API_BASE_URL}/api/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      console.log('📡 Login response status:', response.status);

      if (!response.ok) {
        let errorMessage = 'Login failed';
        try {
          const error = await response.json();
          console.error('❌ Server error response:', error);
          errorMessage = error.message || error.error || 'Login failed';
        } catch (e) {
          console.error('❌ Could not parse error response:', e);
          errorMessage = `HTTP ${response.status}: Login failed`;
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();
      console.log('✅ Login successful for distributor ID:', data.distributor.id, 'Email:', data.distributor.email);
      
      // Save to secure storage first
      await SecureStore.setItemAsync('distributor', JSON.stringify(data.distributor));
      
      // Then update state - this triggers re-render
      console.log('🔄 Setting distributor state...');
      setDistributor(data.distributor);
      console.log('📍 Distributor state updated:', data.distributor.id);
    } catch (error) {
      console.error('❌ Login error:', error);
      if (error instanceof TypeError && error.message.includes('Failed to fetch')) {
        throw new Error('Cannot connect to server. Please check your internet connection or API URL.');
      }
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error('Login request timed out. Please try again.');
      }
      throw error;
    }
  }, []);

  const logout = async () => {
    try {
      console.log('🔄 Logging out distributor:', distributor?.id);
      await SecureStore.deleteItemAsync('distributor');
      setDistributor(null);
      console.log('✅ Logout successful');
    } catch (error) {
      console.error('❌ Logout error:', error);
      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        distributor,
        isLoading,
        login,
        logout,
        isLoggedIn: distributor !== null,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
