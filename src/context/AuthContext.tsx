import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  apiFetch,
  clearAllStoredTokens,
  extractDemoCodeFromUrl,
  getStoredToken,
  setStoredToken,
} from '../api/client';
import type {
  AuthUser,
  DemoPortalAccount,
  StudentProfile,
  TeacherProfile,
} from '../types/coaching';

export interface DemoState {
  mode: 'none' | 'loading' | 'granted' | 'blocked';
  code: string | null;
  label?: string;
  opensCount?: number;
  maxOpens?: number;
  remaining?: number;
  demoGrantToken?: string;
  accounts?: Record<'teacher' | 'student' | 'parent', DemoPortalAccount[]> | null;
  blockReason?: string;
  blockStatus?: 'exhausted' | 'disabled' | 'invalid';
  localDemoEnabled?: boolean;
}

const pendingDemoOpenRequests = new Map<string, Promise<{ ok: boolean; statusCode: number; data: any }>>();

function openDemoLinkOnce(code: string) {
  let req = pendingDemoOpenRequests.get(code);
  if (!req) {
    req = fetch('/api/demo-links/open', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code }),
    }).then(async (res) => {
      const data = await res.json().catch(() => ({}));
      return { ok: res.ok, statusCode: res.status, data };
    });
    pendingDemoOpenRequests.set(code, req);
  }
  return req;
}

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
  isDemoSession: boolean;
  demoState: DemoState;
  studentProfile: StudentProfile | null;
  teacherProfile: TeacherProfile | null;
  children: StudentProfile[];
  activeChildId: string | null;
  setActiveChildId: (id: string) => void;
  loading: boolean;
  login: (email: string, password: string, expectedPanel?: 'teacher' | 'student' | 'parent') => Promise<void>;
  enterDemoAccount: (email: string, expectedPanel?: 'teacher' | 'student' | 'parent') => Promise<void>;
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
  const [isDemoSession, setIsDemoSession] = useState(false);
  const [demoState, setDemoState] = useState<DemoState>(() => {
    const code = extractDemoCodeFromUrl();
    return code ? { mode: 'loading', code } : { mode: 'none', code: null };
  });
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

  const applySessionData = useCallback(
    async (data: any, saveToken = false) => {
      if (saveToken && data.token) {
        setStoredToken(data.token);
      }
      setUser(data.user);
      setIsDemoSession(Boolean(data.isDemoSession));
      setStudentProfile(data.studentProfile || null);
      setTeacherProfile(data.teacherProfile || null);
      const kids = data.children || [];
      setChildrenList(kids);
      if (kids.length > 0) setActiveChildId(kids[0].id);
      else setActiveChildId(null);
      await refreshNotifications();
    },
    [refreshNotifications]
  );

  const hydrateSession = useCallback(async () => {
    const code = extractDemoCodeFromUrl();
    if (code) {
      try {
        const res = await openDemoLinkOnce(code);
        if (!res.ok) {
          clearAllStoredTokens();
          setUser(null);
          setIsDemoSession(false);
          setDemoState({
            mode: 'blocked',
            code,
            opensCount: res.data?.opensCount,
            maxOpens: res.data?.maxOpens,
            blockReason: res.data?.error || 'Demo link expired or invalid.',
            blockStatus: res.data?.status || 'exhausted',
          });
          setLoading(false);
          return;
        }
        setDemoState({
          mode: 'granted',
          code,
          label: res.data.label,
          opensCount: res.data.opensCount,
          maxOpens: res.data.maxOpens,
          remaining: res.data.remaining,
          demoGrantToken: res.data.demoGrantToken,
          accounts: res.data.accounts,
        });
      } catch {
        setDemoState({
          mode: 'blocked',
          code,
          blockReason: 'Unable to validate demo link with server.',
          blockStatus: 'invalid',
        });
        setLoading(false);
        return;
      }
    } else {
      try {
        const info = await apiFetch<{ localDemoEnabled: boolean; accounts: DemoState['accounts'] }>(
          '/api/auth/local-demo-info'
        );
        setDemoState({
          mode: 'none',
          code: null,
          localDemoEnabled: Boolean(info.localDemoEnabled),
          accounts: info.accounts || null,
        });
      } catch {
        setDemoState({ mode: 'none', code: null, localDemoEnabled: false, accounts: null });
      }
    }

    const token = getStoredToken();
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const data = await apiFetch('/api/auth/me');
      await applySessionData(data, false);
    } catch {
      setStoredToken(null);
      setUser(null);
      setIsDemoSession(false);
    } finally {
      setLoading(false);
    }
  }, [applySessionData]);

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
    await applySessionData(data, true);
  };

  const enterDemoAccount = async (email: string, expectedPanel?: 'teacher' | 'student' | 'parent') => {
    if (demoState.mode === 'granted' && demoState.demoGrantToken) {
      const data = await apiFetch('/api/demo-links/enter', {
        method: 'POST',
        body: JSON.stringify({
          demoGrantToken: demoState.demoGrantToken,
          email,
          expectedPanel,
        }),
      });
      await applySessionData(data, true);
      return;
    }

    if (demoState.localDemoEnabled) {
      const data = await apiFetch('/api/auth/local-demo-enter', {
        method: 'POST',
        body: JSON.stringify({ email, expectedPanel }),
      });
      await applySessionData(data, true);
      return;
    }

    throw new Error('Valid demo link required for 1-click portal access.');
  };

  const logout = () => {
    setStoredToken(null);
    setUser(null);
    setIsDemoSession(false);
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
        isDemoSession,
        demoState,
        studentProfile,
        teacherProfile,
        children: childrenList,
        activeChildId,
        setActiveChildId,
        loading,
        login,
        enterDemoAccount,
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
