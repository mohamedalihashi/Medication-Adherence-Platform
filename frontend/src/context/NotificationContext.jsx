import { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import notificationService from '@/services/notificationService';
import { getSocket } from '@/lib/socket';
import { useAuthContext } from './AuthContext';

const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
  const { user } = useAuthContext();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await notificationService.list({ limit: 50 });
      setNotifications(res.data);
      setUnreadCount(res.unreadCount || 0);
    } finally {
      setLoading(false);
    }
  }, [user]);

  const markAsRead = useCallback(async (id) => {
    await notificationService.markAsRead(id);
    setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
    setUnreadCount((c) => Math.max(0, c - 1));
  }, []);

  const markAllAsRead = useCallback(async () => {
    await notificationService.markAllAsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // Listen for real-time notifications via Socket.io.
  useEffect(() => {
    const socket = getSocket();
    if (!socket || !user) return undefined;

    const handler = (notification) => {
      setNotifications((prev) => [notification, ...prev].slice(0, 20));
      setUnreadCount((c) => c + 1);
    };

    socket.on('notification:new', handler);
    return () => socket.off('notification:new', handler);
  }, [user]);

  const value = useMemo(
    () => ({ notifications, unreadCount, loading, fetchNotifications, markAsRead, markAllAsRead }),
    [notifications, unreadCount, loading, fetchNotifications, markAsRead, markAllAsRead]
  );

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
};

export const useNotifications = () => {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotifications must be used within a NotificationProvider');
  return ctx;
};

export default NotificationContext;
