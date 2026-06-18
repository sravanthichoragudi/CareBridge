import React, { createContext, useContext, useEffect, useState } from 'react';
import { signin, signup as signupApi, fetchCurrentUser, setAuthToken } from '../services/api/index.js';

const AuthContext = createContext(null);

const extractApiError = (err) => {
  if (!err) return 'Authentication failed';
  if (err.response?.data?.error) return err.response.data.error;
  if (err.message) return err.message;
  return 'Authentication failed';
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (token) {
      setAuthToken(token);
      if (!user) {
        validateToken();
      } else {
        setIsLoading(false);
      }
    } else {
      setIsLoading(false);
    }
  }, [token, user]);

  const validateToken = async () => {
    try {
      const data = await fetchCurrentUser();
      if (data && data.user) {
        setUser(data.user);
      } else {
        clearAuth();
      }
    } catch (err) {
      console.error('Token validation error:', err);
      clearAuth();
    } finally {
      setIsLoading(false);
    }
  };

  const clearAuth = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setAuthToken(null);
  };

  const login = async (email, password) => {
    try {
      const data = await signin(email, password);
      if (!data?.token) {
        throw new Error(data?.error || 'Failed to sign in');
      }
      localStorage.setItem('token', data.token);
      setAuthToken(data.token);
      setUser(data.user);
      setToken(data.token);
      return data.user;
    } catch (err) {
      throw new Error(extractApiError(err));
    }
  };

  const signup = async (name, email, password, role = 'patient') => {
    try {
      const data = await signupApi(name, email, password, role);
      if (!data?.token) {
        throw new Error(data?.error || 'Failed to create account');
      }
      localStorage.setItem('token', data.token);
      setAuthToken(data.token);
      setUser(data.user);
      setToken(data.token);
      return data.user;
    } catch (err) {
      throw new Error(extractApiError(err));
    }
  };

  const logout = () => {
    clearAuth();
  };

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}
