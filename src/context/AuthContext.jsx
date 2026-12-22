import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiClient, TOKEN_STORAGE_KEY } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshProfile = useCallback(async () => {
    const { data } = await apiClient.get('/auth/me');
    setUser(data);
    return data;
  }, []);

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      const token = localStorage.getItem(TOKEN_STORAGE_KEY);
      if (!token) {
        if (active) setLoading(false);
        return;
      }

      try {
        const { data } = await apiClient.get('/auth/me');
        if (active && data?.email) {
          setUser(data);
        }
      } catch {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    restoreSession();
    return () => {
      active = false;
    };
  }, []);

  const registerDonor = useCallback(async (payload) => {
    const { data } = await apiClient.post('/auth/register', payload);
    return data;
  }, []);

  const loginUser = useCallback(async ({ email, password }) => {
    const { data } = await apiClient.post('/auth/login', { email, password });
    if (data?.token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
    }
    setUser(data.user);
    return data.user;
  }, []);

  const updateUserProfile = useCallback(async (updates) => {
    const { data } = await apiClient.patch('/auth/profile', updates);
    setUser(data.user);
    return data.user;
  }, []);

  const logoutUser = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        registerDonor,
        loginUser,
        updateUserProfile,
        refreshProfile,
        logoutUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
