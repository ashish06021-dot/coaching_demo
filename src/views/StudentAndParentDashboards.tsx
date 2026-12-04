import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  Download,
  FileText,
  GraduationCap,
  Megaphone,
  MessageSquare,
  Play,
  Sparkles,
  Target,
  Trophy,
  UserCheck,
} from 'lucide-react';
import { apiFetch, authFileUrl } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { HoloRobotCore } from '../components/futuristic/HoloRobotCore';
import { CircularGauge, TelemetryBarChart } from '../components/futuristic/FuturisticCharts';
import type { PanelTab } from '../types/coaching';

interface MissionBlock {
  id: string;
  title: string;
  duration: string;
  tab: PanelTab;
  accent: string;
  barGradient: string;
  progress: number;
}

const DEFAULT_MISSIONS: MissionBlock[] = [
  { id: 'm-math', title: 'Mathematics', duration: '30 Minutes', tab: 'competitive', accent: 'text-cyan-400', barGradient: 'from-cyan-400 to-blue-600', progress: 70 },
  { id: 'm-reas', title: 'Reasoning', duration: '20 Minutes', tab: 'competitive', accent: 'text-violet-400', barGradient: 'from-violet-500 to-indigo-600', progress: 50 },
  { id: 'm-gk', title: 'General Knowledge', duration: '15 Minutes', tab: 'competitive', accent: 'text-emerald-400', barGradient: 'from-emerald-400 to-teal-500', progress: 60 },
  { id: 'm-rev', title: 'Revision', duration: '20 Minutes', tab: 'study-planner', accent: 'text-amber-400', barGradient: 'from-amber-400 to-orange-500', progress: 40 },
];

export const StudentDashboardView: React.FC<{ onNavigate: (tab: PanelTab) => void }> = ({ onNavigate }) => {
  const { user, realtimeTick } = useAuth();
  const [data, setData] = useState<any>(null);
  const [completedMissions, setCompletedMissions] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(`coaching_demo_missions_${new Date().toISOString().slice(0, 10)}`);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    apiFetch('/api/dashboard/student')
      .then((res) => setData(res))
      .catch(() => {});
  }, [realtimeTick]);

  const toggleMission = (id: string) => {
    const next = { ...completedMissions, [id]: !completedMissions[id] };
    setCompletedMissions(next);
    localStorage.setItem(`coaching_demo_missions_${new Date().toISOString().slice(0, 10)}`, JSON.stringify(next));
  };

  if (!data) {
    return <div className="p-8 glass-panel rounded-3xl text-center text-sm text-slate-500">Initializing Neural Student Cockpit...</div>;
  }

  const { student, classes, attendance, homework, results, upcomingTests, syllabusProgress, studyPlans, announcements } = data;
  const pctSyllabus = syllabusProgress.totalTopics > 0 ? Math.round((syllabusProgress.completedTopics / syllabusProgress.totalTopics) * 100) : 0;
  const missionsDone = DEFAULT_MISSIONS.filter((m) => completedMissions[m.id]).length;
  const missionPct = Math.round((missionsDone / DEFAULT_MISSIONS.length) * 100);
  const avgScore =
    results.length > 0
      ? Math.round(
          results.reduce((acc: number, r: any) => acc + (r.total_marks > 0 ? (r.total_obtained / r.total_marks) * 100 : 0), 0) /
            results.length
        )
      : 0;

  return (
    <div className="space-y-6">
      {/* Futuristic Robotics Student Cockpit Hero */}
      <div className="hud-surface robot-hud cyber-corners servo-rail rounded-3xl p-6 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-8 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-[10px] font-mono font-bold text-cyan-300">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span>{student.board} • {student.class_level} ({student.stream}) • {student.roll_number}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight">
            Welcome back, {user?.full_name}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            Batch: {student.batch_name} • Active Subjects: {student.subjects.join(', ')}
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button onClick={() => onNavigate('competitive')} className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-xs font-extrabold shadow-glow-cyan">
              Launch Practice Lab →
            </button>
            <button onClick={() => onNavigate('tests')} className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold">
              Online Tests ({upcomingTests.length})
            </button>
          </div>
        </div>
        <div className="lg:col-span-4">
          <HoloRobotCore variant="compact" statusLabel="3D AI TUTOR READY" onClick={() => onNavigate('ai-tutor')} />
        </div>
      </div>

      {/* Circular Progress Telemetry + TODAY'S LEARNING MISSION */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Today's Learning Mission */}
        <div className="lg:col-span-7 glass-panel cyber-corners rounded-3xl p-5 sm:p-6 space-y-4 border border-cyan-400/25">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[10px] font-mono font-bold uppercase tracking-widest text-cyan-500">
                MISSION-BASED LEARNING CONSOLE
              </p>
              <h2 className="text-lg font-extrabold font-display">TODAY&apos;S LEARNING MISSION</h2>
            </div>
            <span className="px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-xs font-mono font-extrabold text-cyan-500">
              {missionsDone}/{DEFAULT_MISSIONS.length} Complete
            </span>
          </div>

          <div className="space-y-3">
            {DEFAULT_MISSIONS.map((m) => {
              const done = Boolean(completedMissions[m.id]);
              const pct = done ? 100 : m.progress;
              return (
                <div
                  key={m.id}
                  className={`p-3.5 rounded-2xl border transition-all ${
                    done
                      ? 'bg-emerald-500/10 border-emerald-500/35'
                      : 'bg-slate-50 dark:bg-white/[0.03] border-slate-200 dark:border-white/10'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => toggleMission(m.id)}
                        className={`w-6 h-6 rounded-full border flex items-center justify-center transition ${
                          done ? 'bg-emerald-500 border-emerald-400 text-white' : 'border-slate-400 dark:border-white/25'
                        }`}
                        title="Toggle Mission Complete"
                      >
                        {done && <CheckCircle2 className="w-4 h-4" />}
                      </button>
                      <div>
                        <span className="text-sm font-extrabold">{m.title}</span>
                        <span className={`ml-2 text-xs font-mono font-bold ${m.accent}`}>– {m.duration}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate(m.tab)}
                      className="flex items-center gap-1 px-3 py-1 rounded-xl bg-blue-600/15 hover:bg-blue-600 text-blue-600 dark:text-cyan-300 hover:text-white text-[11px] font-bold transition"
                    >
                      <Play className="w-3 h-3" />
                      <span>Start</span>
                    </button>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${done ? 'from-emerald-400 to-teal-500' : m.barGradient} transition-all duration-500`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Circular Progress Gauges & Performance Analytics */}
        <div className="lg:col-span-5 glass-panel rounded-3xl p-5 sm:p-6 space-y-5">
          <h2 className="text-base font-extrabold font-display flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-cyan-400" />
            <span>Personalized Learning Progress</span>
          </h2>
          <div className="grid grid-cols-3 gap-2 py-2">
            <CircularGauge
              value={missionPct}
              size={88}
              label="Daily Mission"
              sublabel={`${missionsDone}/4 Done`}
              colorFrom="#06b6d4"
              colorTo="#3b82f6"
            />
            <CircularGauge
              value={pctSyllabus}
              size={88}
              label="Syllabus"
              sublabel={`${syllabusProgress.completedTopics}/${syllabusProgress.totalTopics}`}
              colorFrom="#3b82f6"
              colorTo="#8b5cf6"
            />
            <CircularGauge
              value={attendance.attendancePct}
              size={88}
              label="Attendance"
              sublabel={`${attendance.attended}/${attendance.totalConducted}`}
              colorFrom="#10b981"
              colorTo="#22d3ee"
            />
          </div>

          <div className="pt-2 border-t border-slate-200 dark:border-white/10 space-y-2">
            <div className="flex justify-between text-xs font-bold">
              <span>Test Performance Average</span>
              <span className="text-cyan-500 font-mono">{avgScore}% ({results.length} tests)</span>
            </div>
            <TelemetryBarChart
              items={results.slice(0, 3).map((r: any) => ({
                label: r.test_title,
                value: r.total_marks > 0 ? Math.round((r.total_obtained / r.total_marks) * 100) : 0,
              }))}
              accent="blue"
            />
          </div>
        </div>
      </div>

      {/* All Core Learning Modules Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-5 gap-3">
        {[
          { label: 'My Subjects', icon: BookOpen, tab: 'syllabus' as PanelTab, color: 'text-blue-400' },
          { label: 'My Digital Library', icon: FileText, tab: 'library' as PanelTab, color: 'text-cyan-400' },
          { label: 'Daily Study Planner', icon: Target, tab: 'study-planner' as PanelTab, color: 'text-emerald-400' },
          { label: 'Math Practice', icon: GraduationCap, tab: 'competitive' as PanelTab, color: 'text-violet-400' },
          { label: 'Reasoning Zone', icon: Sparkles, tab: 'competitive' as PanelTab, color: 'text-sky-400' },
          { label: 'General Knowledge', icon: Trophy, tab: 'competitive' as PanelTab, color: 'text-amber-400' },
          { label: 'Previous Year Papers', icon: FileText, tab: 'pyqs' as PanelTab, color: 'text-indigo-400' },
          { label: 'Online Tests', icon: Trophy, tab: 'tests' as PanelTab, color: 'text-purple-400' },
          { label: `Homework (${homework.filter((h: any) => !h.submission_status).length})`, icon: ClipboardCheck, tab: 'homework' as PanelTab, color: 'text-rose-400' },
          { label: 'Attendance', icon: UserCheck, tab: 'attendance' as PanelTab, color: 'text-teal-400' },
        ].map((q) => (
          <button
            key={q.label}
            type="button"
            onClick={() => onNavigate(q.tab)}
            className="glass-card rounded-2xl p-3.5 flex items-center gap-2.5 text-left hover:-translate-y-0.5"
          >
            <q.icon className={`w-5 h-5 ${q.color} shrink-0`} />
            <span className="text-xs font-extrabold">{q.label}</span>
          </button>
        ))}
      </div>

      {/* Timetable & Announcements */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="glass-panel rounded-3xl p-5 space-y-3">
          <div className="flex justify-between items-center">
            <h2 className="text-sm font-extrabold font-display flex items-center gap-2"><Calendar className="w-4 h-4 text-cyan-400" /> My Class Timetable</h2>
            <button onClick={() => onNavigate('schedules')} className="text-xs font-bold text-cyan-500">Full Schedule →</button>
          </div>
          {classes.map((c: any) => (
            <div key={c.id} className="p-3 rounded-2xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 text-xs flex justify-between items-center">
              <div>
                <p className="font-extrabold">{c.subject} ({c.teacher_name})</p>
                <p className="text-slate-500">{c.schedule_date} • {c.start_time}–{c.end_time} • {c.room_or_link}</p>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-500 text-[10px] font-bold">{c.mode}</span>
            </div>
          ))}
        </div>

        <div className="glass-panel rounded-3xl p-5 space-y-3">
          <div className="flex justify-between items-center">
            <h2 className="text-sm font-extrabold font-display flex items-center gap-2"><Target className="w-4 h-4 text-emerald-400" /> Study Targets &amp; Notices</h2>
            <button onClick={() => onNavigate('study-planner')} className="text-xs font-bold text-cyan-500">Planner →</button>
          </div>
          {studyPlans.map((sp: any) => (
            <div key={sp.id} className="p-3 rounded-2xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 text-xs">
              <p className="font-extrabold">{sp.subject}: {sp.chapter} — {sp.topic}</p>
              <p className="text-slate-500 mt-0.5">{sp.learning_objectives}</p>
            </div>
          ))}
          {announcements.map((a: any) => (
            <div key={a.id} className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-xs">
              <p className="font-extrabold text-amber-500">{a.subject_tag}</p>
              <p className="mt-0.5">{a.body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const ParentDashboardView: React.FC<{ onNavigate: (tab: PanelTab) => void }> = ({ onNavigate }) => {
  const { activeChildId, setActiveChildId, realtimeTick } = useAuth();
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    const q = activeChildId ? `?studentId=${encodeURIComponent(activeChildId)}` : '';
    apiFetch(`/api/dashboard/parent${q}`)
      .then((res) => setData(res))
      .catch(() => {});
  }, [activeChildId, realtimeTick]);

  if (!data || !data.activeChild) {
    return <div className="p-8 glass-panel rounded-3xl text-center text-sm text-slate-500">Loading Parent Academic Telemetry...</div>;
  }

  const { children, activeChild, attendance, subjectProgress, homeworkStatus, testMarks, upcomingExams, schedule, announcements, feeHistory } = data;
  const hwDone = homeworkStatus.filter((h: any) => Boolean(h.submission_status)).length;
  const hwPct = homeworkStatus.length > 0 ? Math.round((hwDone / homeworkStatus.length) * 100) : 100;
  const totalTopics = subjectProgress.reduce((a: number, s: any) => a + (s.total_topics || 0), 0);
  const doneTopics = subjectProgress.reduce((a: number, s: any) => a + (s.completed_topics || 0), 0);
  const sylPct = totalTopics > 0 ? Math.round((doneTopics / totalTopics) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="hud-surface robot-hud cyber-corners servo-rail rounded-3xl p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4 border border-emerald-400/30">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-[10px] font-mono font-bold text-emerald-300">
            PARENT ACADEMIC TELEMETRY • {activeChild.board} • {activeChild.class_level}
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-display mt-2">
            Monitoring: {activeChild.full_name}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            Roll: {activeChild.roll_number} • Batch: {activeChild.batch_name}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {children.length > 1 && (
            <select
              value={activeChild.id}
              onChange={(e) => setActiveChildId(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl bg-white text-slate-900 text-xs font-extrabold"
            >
              {children.map((ch: any) => (
                <option key={ch.id} value={ch.id}>
                  Switch Child: {ch.full_name} ({ch.class_level})
                </option>
              ))}
            </select>
          )}
          <button onClick={() => onNavigate('messages')} className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-xs font-extrabold shadow-glow-emerald">
            <MessageSquare className="w-4 h-4" />
            <span>Teacher Messages</span>
          </button>
        </div>
      </div>

      {/* Circular Telemetry + Monthly Class Report */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 glass-panel rounded-3xl p-6 flex items-center justify-around">
          <CircularGauge
            value={attendance.attendancePct}
            size={96}
            label="Attendance %"
            sublabel={`${attendance.attended}/${attendance.totalConducted} Days`}
            colorFrom="#10b981"
            colorTo="#22d3ee"
          />
          <CircularGauge
            value={hwPct}
            size={96}
            label="Homework"
            sublabel={`${hwDone}/${homeworkStatus.length} Done`}
            colorFrom="#3b82f6"
            colorTo="#8b5cf6"
          />
          <CircularGauge
            value={sylPct}
            size={96}
            label="Syllabus"
            sublabel={`${doneTopics}/${totalTopics}`}
            colorFrom="#8b5cf6"
            colorTo="#22d3ee"
          />
        </div>

        <div className="lg:col-span-7 glass-panel rounded-3xl p-6 grid grid-cols-2 sm:grid-cols-4 gap-3 items-center">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10">
            <p className="text-2xl font-extrabold font-display text-blue-500">{attendance.totalConducted}</p>
            <p className="text-xs text-slate-500 mt-0.5">Classes Conducted</p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10">
            <p className="text-2xl font-extrabold font-display text-emerald-500">{attendance.attended}</p>
            <p className="text-xs text-slate-500 mt-0.5">Classes Attended</p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10">
            <p className="text-2xl font-extrabold font-display text-rose-500">{attendance.missed}</p>
            <p className="text-xs text-slate-500 mt-0.5">Classes Missed</p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10">
            <p className="text-2xl font-extrabold font-display text-cyan-400">{attendance.attendancePct}%</p>
            <p className="text-xs text-slate-500 mt-0.5">Monthly Rate</p>
          </div>
        </div>
      </div>

      {/* Subject Performance & Examination Results */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="glass-panel rounded-3xl p-5 space-y-3">
          <h2 className="text-sm font-extrabold font-display flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-emerald-400" />
            <span>Subject Performance &amp; Syllabus Progress</span>
          </h2>
          <TelemetryBarChart
            items={subjectProgress.map((sp: any) => ({
              label: sp.subject_name,
              value: sp.total_topics > 0 ? Math.round((sp.completed_topics / sp.total_topics) * 100) : 0,
              hint: `${sp.completed_topics}/${sp.total_topics}`,
            }))}
            accent="emerald"
          />
        </div>

        <div className="glass-panel rounded-3xl p-5 space-y-3">
          <div className="flex justify-between items-center">
            <h2 className="text-sm font-extrabold font-display flex items-center gap-2"><Trophy className="w-4 h-4 text-amber-400" /> Examination Results &amp; Upcoming Tests</h2>
            <button onClick={() => onNavigate('results')} className="text-xs font-bold text-emerald-500">All Marks →</button>
          </div>
          {testMarks.length === 0 ? (
            <p className="text-xs text-slate-500">No completed tests yet.</p>
          ) : (
            testMarks.map((tm: any) => (
              <div key={tm.id} className="p-3 rounded-2xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 text-xs flex justify-between">
                <span><strong>{tm.test_title}</strong> ({tm.subject})</span>
                <span className="font-extrabold text-cyan-400">{tm.total_obtained}/{tm.total_marks} ({tm.status})</span>
              </div>
            ))
          )}
          {upcomingExams.map((ue: any) => (
            <div key={ue.id} className="p-3 rounded-2xl bg-violet-500/10 border border-violet-400/25 text-xs">
              <strong>Upcoming Exam:</strong> {ue.title} • {ue.scheduled_date} ({ue.total_marks}M)
            </div>
          ))}
        </div>
      </div>

      {/* Homework Completion, Fee Status & Upcoming Classes */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="glass-panel rounded-3xl p-5 space-y-2.5">
          <h3 className="text-sm font-extrabold font-display flex items-center gap-2"><ClipboardCheck className="w-4 h-4 text-blue-400" /> Homework Completion</h3>
          {homeworkStatus.map((hw: any) => (
            <div key={hw.id} className="p-3 rounded-2xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 text-xs flex justify-between items-center">
              <div>
                <p className="font-bold">{hw.title}</p>
                <p className="text-[11px] text-slate-500">{hw.subject} • Due {hw.due_date}</p>
              </div>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${hw.submission_status ? 'bg-emerald-500/15 text-emerald-400' : 'bg-amber-500/15 text-amber-400'}`}>
                {hw.submission_status || 'Pending'}
              </span>
            </div>
          ))}
        </div>

        <div className="glass-panel rounded-3xl p-5 space-y-2.5">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-extrabold font-display flex items-center gap-2"><CreditCard className="w-4 h-4 text-emerald-400" /> Fee Status</h3>
            <button onClick={() => onNavigate('fees')} className="text-xs font-bold text-emerald-500">All Fees →</button>
          </div>
          {feeHistory.map((f: any) => (
            <div key={f.id} className="p-3 rounded-2xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 text-xs flex justify-between items-center">
              <div>
                <p className="font-bold">{f.title}</p>
                <p className="text-[11px] text-slate-500">₹{f.amount} • {f.status}</p>
              </div>
              {f.status === 'Paid' && (
                <a href={authFileUrl(`/api/fees/${f.id}/receipt`, true)} target="_blank" rel="noreferrer" className="p-2 rounded-lg bg-blue-600 text-white" title="Download Receipt">
                  <Download className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          ))}
        </div>

        <div className="glass-panel rounded-3xl p-5 space-y-2.5">
          <h3 className="text-sm font-extrabold font-display flex items-center gap-2"><Megaphone className="w-4 h-4 text-amber-400" /> Upcoming Classes &amp; Notices</h3>
          {schedule.slice(0, 3).map((s: any) => (
            <div key={s.id} className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] text-xs">
              <strong>{s.subject}</strong> • {s.schedule_date} {s.start_time}–{s.end_time} ({s.mode})
            </div>
          ))}
          {announcements.slice(0, 3).map((a: any) => (
            <div key={a.id} className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs">
              <strong className="text-amber-500">{a.subject_tag}:</strong> {a.body}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
