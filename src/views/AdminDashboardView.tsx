import React, { useEffect, useState } from 'react';
import {
  Bell,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Cpu,
  CreditCard,
  Database,
  Download,
  Link2,
  Megaphone,
  Star,
  TrendingUp,
  Trophy,
  UserCheck,
  Users,
} from 'lucide-react';
import { apiFetch, authFileUrl } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { HoloRobotCore } from '../components/futuristic/HoloRobotCore';
import {
  CircularGauge,
  SmartWeekCalendar,
  TelemetryBarChart,
} from '../components/futuristic/FuturisticCharts';
import type { PanelTab } from '../types/coaching';

export const AdminDashboardView: React.FC<{ onNavigate: (tab: PanelTab) => void }> = ({ onNavigate }) => {
  const { user, isDemoSession, notifications, unreadCount, realtimeTick } = useAuth();
  const [data, setData] = useState<any>(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));

  useEffect(() => {
    apiFetch('/api/dashboard/admin')
      .then((res) => setData(res))
      .catch(() => {});
  }, [realtimeTick]);

  if (!data) {
    return (
      <div className="p-8 glass-panel rounded-3xl text-center text-sm text-slate-500">
        Initializing Institute Neural Command Center...
      </div>
    );
  }

  const kpis = [
    { label: 'Total Students', value: data.totalStudents, icon: Users, color: 'from-blue-600 to-cyan-400', tab: 'students' as PanelTab },
    { label: 'Active Classes', value: data.upcomingClasses.length, icon: Cpu, color: 'from-violet-600 to-indigo-500', tab: 'teachers' as PanelTab },
    { label: "Today's Schedule", value: data.todaysClasses.length, icon: Calendar, color: 'from-sky-500 to-blue-600', tab: 'schedules' as PanelTab },
    { label: 'Attendance Stats', value: `${data.monthlyAttendancePct}%`, icon: CheckCircle2, color: 'from-emerald-500 to-teal-400', tab: 'attendance' as PanelTab },
    { label: 'Upcoming Tests', value: data.upcomingTests.length, icon: Trophy, color: 'from-purple-600 to-pink-500', tab: 'tests' as PanelTab },
    { label: 'Pending Assignments', value: data.pendingHomeworkCount, icon: ClipboardCheck, color: 'from-amber-500 to-orange-500', tab: 'homework' as PanelTab },
  ];

  const scheduledDates = (data.upcomingClasses || []).map((c: any) => c.schedule_date);
  const classesForSelectedDate = (data.upcomingClasses || []).filter((c: any) => c.schedule_date === selectedDate);

  return (
    <div className="space-y-6">
      {/* Robotics Command Center Hero */}
      <div className="hud-surface robot-hud cyber-corners servo-rail rounded-3xl p-6 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center relative overflow-hidden">
        <div className="lg:col-span-8 space-y-2.5 z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/35 text-[10px] font-mono font-bold text-cyan-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>ROBOTICS COMMAND CENTER • CLASSES 1–12 • LIVE SYNC</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight">
            Welcome, {user?.full_name}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
            Real-time control across {data.totalStudents} Students, {data.totalTeachers} Faculty, CBSE &amp; BSEB Syllabus CMS, Live Attendance, Online Exams &amp; Parent Telemetry.
          </p>
          {user?.role === 'admin' && (
            <div className="flex flex-wrap gap-2 pt-2">
              {!isDemoSession && (
                <button
                  type="button"
                  onClick={() => onNavigate('demo-links')}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-xs font-extrabold text-emerald-200 transition"
                >
                  <Link2 className="w-3.5 h-3.5 text-emerald-300" />
                  <span>Client Demo Links (10x)</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onNavigate('reviews')}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-xs font-extrabold text-amber-200 transition"
              >
                <Star className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
                <span>Reviews &amp; QR Share</span>
              </button>
              <a
                href={authFileUrl('/api/admin/backup', true)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold transition"
              >
                <Download className="w-3.5 h-3.5 text-cyan-300" />
                <span>JSON Backup</span>
              </a>
              <a
                href={authFileUrl('/api/admin/backup-db', true)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-xs font-extrabold shadow-glow-blue transition"
              >
                <Database className="w-3.5 h-3.5" />
                <span>SQLite Backup</span>
              </a>
            </div>
          )}
        </div>
        <div className="lg:col-span-4 z-10">
          <HoloRobotCore
            variant="compact"
            statusLabel="TEACHER AI CO-PILOT"
            onClick={() => onNavigate('ai-tutor')}
          />
        </div>
      </div>

      {/* Telemetry KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5">
        {kpis.map((k) => (
          <button
            key={k.label}
            type="button"
            onClick={() => onNavigate(k.tab)}
            className="glass-card cyber-corners rounded-2xl p-4 text-left group hover:-translate-y-0.5"
          >
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${k.color} text-white flex items-center justify-center shadow-md mb-3 group-hover:scale-105 transition-transform`}>
              <k.icon className="w-5 h-5" />
            </div>
            <p className="text-2xl font-extrabold font-display text-slate-900 dark:text-white">{k.value}</p>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-0.5">{k.label}</p>
          </button>
        ))}
      </div>

      {/* Data Visualizations + Smart Calendar Timetable */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 glass-panel rounded-3xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold font-display flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-cyan-400" />
              <span>Interactive Academic Telemetry</span>
            </h2>
            <button onClick={() => onNavigate('reports')} className="text-xs font-bold text-cyan-500 hover:underline">
              Full Reports →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
            <div className="sm:col-span-5 flex items-center justify-around p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10">
              <CircularGauge
                value={data.monthlyAttendancePct}
                size={94}
                label="Attendance"
                sublabel="Monthly"
                colorFrom="#10b981"
                colorTo="#22d3ee"
              />
              <CircularGauge
                value={data.avgPerformancePct}
                size={94}
                label="Avg Score"
                sublabel={`${data.attemptsCount} Tests`}
                colorFrom="#3b82f6"
                colorTo="#8b5cf6"
              />
            </div>

            <div className="sm:col-span-7">
              <TelemetryBarChart
                items={(data.subjectPerformance || []).map((sp: any) => ({
                  label: sp.subject,
                  value: Math.round(sp.avg_pct || 0),
                }))}
                accent="blue"
              />
            </div>
          </div>

          {/* Fee Collection Telemetry */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-mono uppercase text-emerald-500 font-bold">Fees Collected</p>
                <p className="text-xl font-extrabold font-display text-emerald-600 dark:text-emerald-300">
                  ₹{Number(data.feeSummary.collected).toLocaleString('en-IN')}
                </p>
              </div>
              <CreditCard className="w-5 h-5 text-emerald-500" />
            </div>
            <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-mono uppercase text-amber-500 font-bold">
                  Pending ({data.feeSummary.pending_count})
                </p>
                <p className="text-xl font-extrabold font-display text-amber-600 dark:text-amber-300">
                  ₹{Number(data.feeSummary.pending).toLocaleString('en-IN')}
                </p>
              </div>
              {user?.role === 'admin' && (
                <button onClick={() => onNavigate('fees')} className="text-xs font-bold text-amber-500 hover:underline">
                  Manage →
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Smart Calendar & Modern Timetable */}
        <div className="lg:col-span-5 glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold font-display flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-500" />
              <span>Smart Calendar &amp; Timetable</span>
            </h2>
            <button onClick={() => onNavigate('schedules')} className="text-xs font-bold text-cyan-500 hover:underline">
              Edit Timetable →
            </button>
          </div>

          <SmartWeekCalendar
            scheduledDates={scheduledDates}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
          />

          <div className="space-y-2 max-h-56 overflow-y-auto">
            {classesForSelectedDate.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">No classes scheduled on {selectedDate}.</p>
            ) : (
              classesForSelectedDate.map((c: any) => (
                <div key={c.id} className="p-3 rounded-2xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold">{c.class_level} • {c.subject}</span>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-500">
                      {c.mode}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {c.start_time}–{c.end_time} • {c.teacher_name} • {c.room_or_link}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Real-Time Notification Panel + Upcoming Tests + Broadcasts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="glass-panel rounded-3xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold font-display flex items-center gap-2">
              <Bell className="w-4 h-4 text-cyan-400" />
              <span>Real-Time Notifications ({unreadCount})</span>
            </h3>
            <button onClick={() => onNavigate('notifications')} className="text-xs font-bold text-cyan-500">
              All →
            </button>
          </div>
          <div className="space-y-2 max-h-56 overflow-y-auto">
            {notifications.slice(0, 5).map((n) => (
              <div key={n.id} className="p-3 rounded-2xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10">
                <p className="text-xs font-bold">{n.title}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">{n.message}</p>
              </div>
            ))}
            {notifications.length === 0 && <p className="text-xs text-slate-500">All caught up!</p>}
          </div>
        </div>

        <div className="glass-panel rounded-3xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold font-display flex items-center gap-2">
              <Trophy className="w-4 h-4 text-violet-400" />
              <span>Upcoming Tests</span>
            </h3>
            <button onClick={() => onNavigate('tests')} className="text-xs font-bold text-cyan-500">
              Manage →
            </button>
          </div>
          <div className="space-y-2 max-h-56 overflow-y-auto">
            {data.upcomingTests.map((t: any) => (
              <div key={t.id} className="p-3 rounded-2xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10">
                <p className="text-xs font-extrabold">{t.title}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {t.board} {t.class_level} • {t.subject} • {t.total_marks}M • {t.scheduled_date}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-panel rounded-3xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold font-display flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-amber-400" />
              <span>Institute Broadcasts</span>
            </h3>
            <button onClick={() => onNavigate('messages')} className="text-xs font-bold text-cyan-500">
              Broadcast →
            </button>
          </div>
          <div className="space-y-2 max-h-56 overflow-y-auto">
            {data.announcements.map((a: any) => (
              <div key={a.id} className="p-3 rounded-2xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10">
                <p className="text-xs font-extrabold text-cyan-500">{a.subject_tag}</p>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">{a.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
