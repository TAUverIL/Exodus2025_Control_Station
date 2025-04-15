import { create } from "zustand";
import { v4 as uuidv4 } from "uuid";

export type NotificationType = "user" | "info" | "warning" | "critical";

export interface Notification {
  id: string;
  message: string;
  type: NotificationType;
  timestamp: Date;
  topic?: string;
}

interface NotificationsStore {
  notifications: Notification[];
  filters: {
    info: boolean;
    warning: boolean;
    critical: boolean;
    user: boolean;
  };
  unreadCount: number;

  addNotification: (
    message: string,
    type: NotificationType,
    topic?: string,
  ) => void;
  clearNotifications: () => void;
  markAllAsRead: () => void;
  removeNotification: (id: string) => void;
  toggleFilter: (filter: keyof NotificationsStore["filters"]) => void;
}

export const useNotifications = create<NotificationsStore>((set) => ({
  notifications: [],
  filters: {
    info: true,
    warning: true,
    critical: true,
    user: true,
  },
  unreadCount: 0,

  addNotification: (message, type, topic) => {
    set((state) => {
      const newNotification: Notification = {
        id: uuidv4(),
        message,
        type,
        timestamp: new Date(),
        topic,
      };

      return {
        notifications: [newNotification, ...state.notifications],
        unreadCount: state.unreadCount + 1,
      };
    });
  },

  clearNotifications: () => {
    set({ notifications: [], unreadCount: 0 });
  },

  markAllAsRead: () => {
    set({ unreadCount: 0 });
  },

  removeNotification: (id) => {
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    }));
  },

  toggleFilter: (filter) => {
    set((state) => ({
      filters: {
        ...state.filters,
        [filter]: !state.filters[filter],
      },
    }));
  },
}));
