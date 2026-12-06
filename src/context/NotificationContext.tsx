import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { notificationApi } from '../services/portalApi';
import type { NotificationItem } from '../types/portal';
import { useAuth } from './AuthContext';

interface NotificationContextValue {
  unreadCount: number;
  items: NotificationItem[];
  refreshNotifications: () => Promise<void>;
  markRead: (id: string) => Promise<void>;
  markAllRead: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextValue | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);
  const [items, setItems] = useState<NotificationItem[]>([]);

  const refreshNotifications = useCallback(async () => {
    if (!user) {
      setUnreadCount(0);
      setItems([]);
      return;
    }
    try {
      const feed = await notificationApi.getFeed();
      setUnreadCount(feed.unreadCount);
      setItems(feed.items);
    } catch {
      // Ignore transient polling failures
    }
  }, [user]);

  useEffect(() => {
    refreshNotifications();
    if (!user) return;
    const interval = setInterval(refreshNotifications, 60_000);
    return () => clearInterval(interval);
  }, [user, refreshNotifications]);

  const markRead = useCallback(async (id: string) => {
    await notificationApi.markRead(id);
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    setUnreadCount((prev) => Math.max(0, prev - 1));
  }, []);

  const markAllRead = useCallback(async () => {
    await notificationApi.markAllRead();
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnreadCount(0);
  }, []);

  return (
    <NotificationContext.Provider value={{ unreadCount, items, refreshNotifications, markRead, markAllRead }}>
      {children}
    </NotificationContext.Provider>
  );
};

export function useNotifications(): NotificationContextValue {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error('useNotifications must be used within NotificationProvider');
  }
  return ctx;
}
