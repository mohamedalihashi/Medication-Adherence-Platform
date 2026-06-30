import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import authService from '@/services/authService';
import { connectSocket, disconnectSocket } from '@/lib/socket';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const persistSession = useCallback((data) => {
    localStorage.setItem('accessToken', data.accessToken);
    localStorage.setItem('refreshToken', data.refreshToken);
    setUser(data.user);
    connectSocket(data.accessToken);
  }, []);

  const login = useCallback(
    async (credentials) => {
      const res = await authService.login(credentials);
      persistSession(res.data);
      return res.data.user;
    },
    [persistSession]
  );

  const register = useCallback(
    async (payload) => {
      const res = await authService.register(payload);
      persistSession(res.data);
      return res.data.user;
    },
    [persistSession]
  );

  const logout = useCallback(() => {
    localStorage.clear();
    disconnectSocket();
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const res = await authService.getProfile();
    setUser(res.data);
    return res.data;
  }, []);

  // Restore the session on first load.
  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      setLoading(false);
      return;
    }
    authService
      .getProfile()
      .then((res) => {
        setUser(res.data);
        connectSocket(token);
      })
      .catch(() => localStorage.clear())
      .finally(() => setLoading(false));
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, register, logout, refreshUser, setUser }),
    [user, loading, login, register, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuthContext = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuthContext must be used within an AuthProvider');
  return ctx;
};

export default AuthContext;
