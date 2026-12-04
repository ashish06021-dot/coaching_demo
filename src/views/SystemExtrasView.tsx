import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  Bell,
  CheckCheck,
  Database,
  Download,
  Moon,
  Settings,
  ShieldCheck,
  Smartphone,
  Sun,
} from 'lucide-react';
import { apiFetch, authFileUrl } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { CircularGauge, TelemetryBarChart } from '../components/futuristic/FuturisticCharts';
import type { PanelTab } from '../types/coaching';

export const NotificationsCenterView: React.FC<{ onNavigate: (tab: PanelTab) => void }> = ({ onNavigate }) => {
  const { notifications, unreadCount, markAllNotificationsRead } = useAuth();
  const [filter, setFilter] = useState('all');

  const filtered = notifications.filter((n) => filter === 'all' || n.category === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold font-display flex items-center gap-2">
            <Bell className="w-6 h-6 text-cyan-400" />
            <span>Real-Time Notifications Center</span>
          </h1>
          <p className="text-xs text-slate-500">
            Live SSE push feed for schedules, absences, homework, PDF uploads, test results &amp; fee updates ({unreadCount} unread)
          </p>
        </div>
        <button
          type="button"
          onClick={() => markAllNotificationsRead()}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold"
        >
          <CheckCheck className="w-4 h-4" />
          <span>Mark All Read</span>
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {['all', 'schedule', 'attendance', 'homework', 'material', 'pyq', 'test', 'result', 'fee', 'announcement'].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilter(cat)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition ${
              filter === cat ? 'bg-blue-600 text-white' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="space-y-2.5">
        {filtered.length === 0 ? (
          <div className="glass-panel rounded-3xl p-8 text-center text-xs text-slate-500">
            No notifications in this category yet.
          </div>
        ) : (
          filtered.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => n.link_tab && onNavigate(n.link_tab as PanelTab)}
              className={`w-full text-left glass-card rounded-2xl p-4 flex items-start justify-between gap-3 ${
                n.is_read ? 'opacity-80' : 'border-l-4 border-l-cyan-400'
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full bg-blue-500/15 text-cyan-500">
                    {n.category}
                  </span>
                  {!n.is_read && <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />}
                </div>
                <p className="text-sm font-extrabold mt-1">{n.title}</p>
                <p className="text-xs text-slate-500 dark:text-slate-300 mt-0.5">{n.message}</p>
              </div>
              <span className="text-[10px] text-slate-400 shrink-0">{n.created_at}</span>
            </button>
          ))
        )}
      </div>
    </div>
  );
};

export const ReportsAnalyticsView: React.FC = () => {
  const { user, realtimeTick } = useAuth();
  const [adminData, setAdminData] = useState<any>(null);
  const [students, setStudents] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([apiFetch('/api/dashboard/admin'), apiFetch('/api/students')])
      .then(([d, s]) => {
        setAdminData(d);
        setStudents(s.students || []);
      })
      .catch(() => {});
  }, [realtimeTick]);

  if (!adminData) {
    return <div className="p-8 glass-panel rounded-3xl text-center text-xs text-slate-500">Loading Telemetry Reports...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold font-display flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-violet-400" />
            <span>Institute Telemetry &amp; Performance Reports</span>
          </h1>
          <p className="text-xs text-slate-500">Live student attendance, exam score analytics &amp; fee collection ledger</p>
        </div>
        {user?.role === 'admin' && (
          <div className="flex gap-2">
            <a href={authFileUrl('/api/admin/backup', true)} className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold">
              <Download className="w-4 h-4" />
              <span>Export JSON</span>
            </a>
            <a href={authFileUrl('/api/admin/backup-db', true)} className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-violet-600 text-white text-xs font-bold">
              <Database className="w-4 h-4" />
              <span>SQLite DB</span>
            </a>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="glass-panel rounded-3xl p-6 flex items-center justify-around">
          <CircularGauge
            value={adminData.monthlyAttendancePct}
            size={112}
            label="Monthly Attendance"
            sublabel="Institute Wide"
            colorFrom="#10b981"
            colorTo="#22d3ee"
          />
          <CircularGauge
            value={adminData.avgPerformancePct}
            size={112}
            label="Test Average"
            sublabel={`${adminData.attemptsCount} Attempts`}
            colorFrom="#3b82f6"
            colorTo="#8b5cf6"
          />
        </div>

        <div className="md:col-span-2 glass-panel rounded-3xl p-6 space-y-3">
          <h2 className="text-sm font-extrabold font-display">Subject-Wise Test Performance</h2>
          <TelemetryBarChart
            items={(adminData.subjectPerformance || []).map((sp: any) => ({
              label: sp.subject,
              value: Math.round(sp.avg_pct || 0),
            }))}
            accent="violet"
          />
        </div>
      </div>

      <div className="glass-panel rounded-3xl p-6 space-y-3">
        <h2 className="text-sm font-extrabold font-display">Student Academic &amp; Attendance Telemetry</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {students.map((s) => (
            <div key={s.id} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-extrabold">{s.full_name} ({s.roll_number})</p>
                <p className="text-xs text-slate-500">{s.board} • {s.class_level} • {s.batch_name}</p>
              </div>
              <div className="text-right text-xs font-mono">
                <p className="text-emerald-500 font-bold">Att: {s.attendancePct}%</p>
                <p className="text-cyan-500 font-bold">Score: {s.avgTestPct}%</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const SettingsView: React.FC = () => {
  const { user } = useAuth();
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'));
  const [pushStatus, setPushStatus] = useState<string>(() =>
    'Notification' in window ? Notification.permission : 'unsupported'
  );

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    if (next) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('vidyaverse_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('vidyaverse_theme', 'light');
    }
  };

  const requestPush = async () => {
    if ('Notification' in window) {
      const perm = await Notification.requestPermission();
      setPushStatus(perm);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold font-display flex items-center gap-2">
          <Settings className="w-6 h-6 text-cyan-400" />
          <span>Platform Control &amp; System Settings</span>
        </h1>
        <p className="text-xs text-slate-500">Appearance, Push Notifications, PWA App mode, &amp; Database Backup</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="glass-panel rounded-3xl p-6 space-y-4">
          <h2 className="text-sm font-extrabold font-display flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-blue-500" />
            <span>Active Session &amp; Interface Theme</span>
          </h2>
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 text-xs space-y-1">
            <p><strong>Signed In:</strong> {user?.full_name}</p>
            <p><strong>Email:</strong> {user?.email}</p>
            <p><strong>Access Role:</strong> {user?.role?.toUpperCase()}</p>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-white/10 text-xs font-extrabold"
          >
            <span>Theme Mode: {isDark ? 'Obsidian Midnight Dark' : 'Precision Light'}</span>
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-blue-600" />}
          </button>
        </div>

        <div className="glass-panel rounded-3xl p-6 space-y-4">
          <h2 className="text-sm font-extrabold font-display flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-cyan-400" />
            <span>Notifications &amp; Database Backups</span>
          </h2>
          <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 text-xs">
            <span>Browser Push Alerts: <strong className="uppercase text-cyan-500">{pushStatus}</strong></span>
            <button type="button" onClick={requestPush} className="px-3 py-1.5 rounded-xl bg-blue-600 text-white font-bold">
              Enable Push
            </button>
          </div>
          {user?.role === 'admin' && (
            <div className="flex flex-wrap gap-2">
              <a href={authFileUrl('/api/admin/backup', true)} className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold">
                <Download className="w-4 h-4" />
                <span>JSON Backup</span>
              </a>
              <a href={authFileUrl('/api/admin/backup-db', true)} className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-violet-600 text-white text-xs font-bold">
                <Database className="w-4 h-4" />
                <span>Download SQLite DB</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
