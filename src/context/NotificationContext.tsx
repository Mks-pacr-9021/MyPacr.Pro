import React, { createContext, useContext, useState, useEffect } from 'react';
import { NotificationItem } from '../types';
import { db } from '../services/db';
import { useAuth } from './AuthContext';

interface NotificationContextType {
  notifications: NotificationItem[];
  unreadCount: number;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  refreshNotifications: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const loadNotifs = () => {
    if (user) {
      const list = db.getNotifications(user.id);
      setNotifications(list);
    } else {
      setNotifications([]);
    }
  };

  useEffect(() => {
    loadNotifs();
    const unsub = db.subscribe(loadNotifs);
    return () => unsub();
  }, [user]);

  const markAsRead = (id: string) => {
    db.markNotificationAsRead(id);
    loadNotifs();
  };

  const markAllAsRead = () => {
    if (user) {
      db.markAllNotificationsAsRead(user.id);
      loadNotifs();
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        markAsRead,
        markAllAsRead,
        refreshNotifications: loadNotifs,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) throw new Error('useNotifications must be used within a NotificationProvider');
  return context;
};
