import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiFetch, getStoredToken, setStoredToken } from '../api/client';
import type { AuthUser, StudentProfile, TeacherProfile } from '../types/coaching';

interface NotificationItem {
  id: string;
  category: string;
  title: string;
  message: string;
  link_tab?: string;
  is_read: number;
  created_at: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  studentProfile: StudentProfile | null;
  teacherProfile: TeacherProfile | null;
  children: StudentProfile[];
  activeChildId: string | null;
  setActiveChildId: (id: string) => void;
  loading: boolean;
  login: (email: string, password: string, expectedPanel?: 'teacher' | 'student' | 'parent') => Promise<void>;
  logout: () => void;
  notifications: NotificationItem[];
  unreadCount: number;
  refreshNotifications: () => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  realtimeTick: number;
  liveToast: { title: string; message: string } | null;
  dismissToast: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children: reactChildren }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [studentProfile, setStudentProfile] = useState<StudentProfile | null>(null);
  const [teacherProfile, setTeacherProfile] = useState<TeacherProfile | null>(null);
  const [childrenList, setChildrenList] = useState<StudentProfile[]>([]);
  const [activeChildId, setActiveChildId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [realtimeTick, setRealtimeTick] = useState(0);
  const [liveToast, setLiveToast] = useState<{ title: string; message: string } | null>(null);

  const refreshNotifications = useCallback(async () => {
    if (!getStoredToken()) return;
    try {
      const data = await apiFetch<{ notifications: NotificationItem[]; unreadCount: number }>('/api/notifications');
      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
    } catch {
      // ignore
    }
  }, []);

  const hydrateSession = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const data = await apiFetch('/api/auth/me');
      setUser(data.user);
      setStudentProfile(data.studentProfile || null);
      setTeacherProfile(data.teacherProfile || null);
      const kids = data.children || [];
      setChildrenList(kids);
      if (kids.length > 0) setActiveChildId(kids[0].id);
      await refreshNotifications();
    } catch {
      setStoredToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [refreshNotifications]);

  useEffect(() => {
    hydrateSession();
  }, [hydrateSession]);

  // Real-time SSE connection for cross-panel instant updates & push notifications
  useEffect(() => {
    const token = getStoredToken();
    if (!user || !token) return;

    const es = new EventSource(`/api/events?token=${encodeURIComponent(token)}`);
    es.addEventListener('data_changed', () => {
      setRealtimeTick((t) => t + 1);
    });
    es.addEventListener('notification', (ev: any) => {
      try {
        const payload = JSON.parse(ev.data);
        setLiveToast({ title: payload.title, message: payload.message });
        setTimeout(() => setLiveToast(null), 5500);
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification(payload.title, { body: payload.message, icon: '/icon.svg' });
        }
      } catch {
        // ignore
      }
      refreshNotifications();
      setRealtimeTick((t) => t + 1);
    });

    return () => {
      es.close();
    };
  }, [user, refreshNotifications]);

  const login = async (email: string, password: string, expectedPanel?: 'teacher' | 'student' | 'parent') => {
    const data = await apiFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, expectedPanel }),
    });
    setStoredToken(data.token);
    setUser(data.user);
    setStudentProfile(data.studentProfile || null);
    setTeacherProfile(data.teacherProfile || null);
    const kids = data.children || [];
    setChildrenList(kids);
    if (kids.length > 0) setActiveChildId(kids[0].id);
    else setActiveChildId(null);
    await refreshNotifications();
  };

  const logout = () => {
    setStoredToken(null);
    setUser(null);
    setStudentProfile(null);
    setTeacherProfile(null);
    setChildrenList([]);
    setActiveChildId(null);
    setNotifications([]);
    setUnreadCount(0);
  };

  const markAllNotificationsRead = async () => {
    await apiFetch('/api/notifications/read-all', { method: 'POST' });
    await refreshNotifications();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        studentProfile,
        teacherProfile,
        children: childrenList,
        activeChildId,
        setActiveChildId,
        loading,
        login,
        logout,
        notifications,
        unreadCount,
        refreshNotifications,
        markAllNotificationsRead,
        realtimeTick,
        liveToast,
        dismissToast: () => setLiveToast(null),
      }}
    >
      {reactChildren}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
