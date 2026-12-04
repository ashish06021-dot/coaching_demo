import React, { useEffect, useState } from 'react';
import { Calendar, Plus, Clock, MapPin, Video, CheckCircle2, XCircle } from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { CLASS_LEVELS } from '../types/coaching';

export const ScheduleManagementView: React.FC = () => {
  const { user, studentProfile, children: parentChildren, activeChildId, realtimeTick } = useAuth();
  const isStaff = user?.role === 'admin' || user?.role === 'teacher';
  const [schedules, setSchedules] = useState<any[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [filterClass, setFilterClass] = useState('ALL');
  const [showForm, setShowForm] = useState(false);
  const [msg, setMsg] = useState('');

  const [form, setForm] = useState({
    classLevel: 'Class 10',
    board: 'CBSE',
    batchName: 'Sankalp Board Batch A',
    subject: 'Mathematics',
    teacherId: '',
    scheduleDate: new Date().toISOString().slice(0, 10),
    startTime: '10:00',
    endTime: '11:15',
    mode: 'Classroom',
    roomOrLink: 'Hall A-101',
  });

  const load = async () => {
    let url = '/api/schedules';
    if (user?.role === 'student' && studentProfile) {
      url += `?classLevel=${encodeURIComponent(studentProfile.class_level)}&board=${encodeURIComponent(studentProfile.board)}`;
    } else if (user?.role === 'parent') {
      const child = parentChildren.find((c) => c.id === activeChildId) || parentChildren[0];
      if (child) url += `?classLevel=${encodeURIComponent(child.class_level)}&board=${encodeURIComponent(child.board)}`;
    } else if (filterClass !== 'ALL') {
      url += `?classLevel=${encodeURIComponent(filterClass)}`;
    }
    const res = await apiFetch(url);
    setSchedules(res.schedules);
    if (isStaff) {
      const tRes = await apiFetch('/api/teachers');
      setTeachers(tRes.teachers);
      if (!form.teacherId && tRes.teachers[0]) {
        setForm((prev) => ({ ...prev, teacherId: tRes.teachers[0].id }));
      }
    }
  };

  useEffect(() => {
    load().catch(() => {});
  }, [filterClass, activeChildId, realtimeTick]);

  const createSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/api/schedules', { method: 'POST', body: JSON.stringify(form) });
    setShowForm(false);
    setMsg('Class scheduled & automatic notifications sent to students and parents!');
    await load();
  };

  const updateStatus = async (id: string, status: string) => {
    await apiFetch(`/api/schedules/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) });
    setMsg(`Class marked as ${status} & students/parents notified.`);
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold font-display">Class Schedule &amp; Daily Timetable</h1>
          <p className="text-xs text-slate-500">Classes 1 to 12 • Classroom &amp; Online sessions with automatic Student/Parent notifications</p>
        </div>
        <div className="flex items-center gap-2">
          {isStaff && (
            <>
              <select
                value={filterClass}
                onChange={(e) => setFilterClass(e.target.value)}
                className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold"
              >
                <option value="ALL">All Classes</option>
                {CLASS_LEVELS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <button
                type="button"
                onClick={() => setShowForm(!showForm)}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-extrabold"
              >
                <Plus className="w-4 h-4" />
                <span>Schedule Class</span>
              </button>
            </>
          )}
        </div>
      </div>

      {msg && (
        <div className="p-3 rounded-xl bg-blue-500/15 border border-blue-500/30 text-xs font-bold text-blue-600 dark:text-blue-300">
          {msg}
        </div>
      )}

      {showForm && isStaff && (
        <form onSubmit={createSchedule} className="glass-panel rounded-3xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          <select value={form.classLevel} onChange={(e) => setForm({ ...form, classLevel: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold">
            {CLASS_LEVELS.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={form.board} onChange={(e) => setForm({ ...form, board: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold">
            <option value="CBSE">NCERT / CBSE</option>
            <option value="BSEB">BSEB</option>
            <option value="ALL">All Boards</option>
          </select>
          <input required placeholder="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />

          <select value={form.teacherId} onChange={(e) => setForm({ ...form, teacherId: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold">
            {teachers.map((t) => <option key={t.id} value={t.id}>{t.full_name}</option>)}
          </select>
          <input type="date" required value={form.scheduleDate} onChange={(e) => setForm({ ...form, scheduleDate: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <div className="grid grid-cols-2 gap-2">
            <input type="time" required value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} className="px-2.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
            <input type="time" required value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} className="px-2.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          </div>

          <select value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold">
            <option value="Classroom">Classroom</option>
            <option value="Online">Online Live Class</option>
          </select>
          <input placeholder="Room / Online Meet URL" value={form.roomOrLink} onChange={(e) => setForm({ ...form, roomOrLink: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <button type="submit" className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold">
            Save &amp; Notify Students/Parents
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {schedules.map((s) => (
          <div key={s.id} className="glass-card rounded-3xl p-5 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-500">{s.class_level}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-500">{s.board}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    s.status === 'Cancelled'
                      ? 'bg-rose-500/15 text-rose-500'
                      : s.status === 'Completed'
                        ? 'bg-emerald-500/15 text-emerald-500'
                        : 'bg-sky-500/15 text-sky-500'
                  }`}>
                    {s.status}
                  </span>
                </div>
                <h3 className="text-base font-extrabold mt-1.5">{s.subject}</h3>
                <p className="text-xs text-slate-500">Faculty: {s.teacher_name} • {s.batch_name}</p>
              </div>
              {isStaff && s.status === 'Scheduled' && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => updateStatus(s.id, 'Completed')}
                    className="p-2 rounded-xl bg-emerald-500/15 text-emerald-500 hover:bg-emerald-500/25"
                    title="Mark Completed"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => updateStatus(s.id, 'Cancelled')}
                    className="p-2 rounded-xl bg-rose-500/15 text-rose-500 hover:bg-rose-500/25"
                    title="Cancel & Notify"
                  >
                    <XCircle className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-300 pt-1">
              <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-blue-500" /> {s.schedule_date} ({s.day_of_week})</span>
              <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-violet-500" /> {s.start_time} – {s.end_time}</span>
              <span className="flex items-center gap-1">
                {s.mode === 'Online' ? <Video className="w-3.5 h-3.5 text-emerald-500" /> : <MapPin className="w-3.5 h-3.5 text-amber-500" />}
                {s.room_or_link}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const AttendanceView: React.FC = () => {
  const { user, activeChildId, realtimeTick } = useAuth();
  const isStaff = user?.role === 'admin' || user?.role === 'teacher';
  const [records, setRecords] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [markClass, setMarkClass] = useState('Class 10');
  const [markSubject, setMarkSubject] = useState('Mathematics');
  const [markDate, setMarkDate] = useState(new Date().toISOString().slice(0, 10));
  const [statuses, setStatuses] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState('');

  const load = async () => {
    const query = user?.role === 'parent' && activeChildId ? `?studentId=${encodeURIComponent(activeChildId)}` : '';
    const res = await apiFetch(`/api/attendance${query}`);
    setRecords(res.records);
    setSummary(res.summary);
    if (isStaff) {
      const sRes = await apiFetch('/api/students');
      setStudents(sRes.students);
      const initial: Record<string, string> = {};
      for (const s of sRes.students) initial[s.id] = 'Present';
      setStatuses(initial);
    }
  };

  useEffect(() => {
    load().catch(() => {});
  }, [activeChildId, realtimeTick]);

  const submitAttendance = async () => {
    const classStudents = students.filter((s) => s.class_level === markClass);
    const entries = classStudents.map((s) => ({
      studentId: s.id,
      status: statuses[s.id] || 'Present',
    }));
    await apiFetch('/api/attendance/mark', {
      method: 'POST',
      body: JSON.stringify({ entries, subject: markSubject, date: markDate }),
    });
    setMsg('Attendance saved! Absentee parents have been notified automatically.');
    await load();
  };

  const classStudents = students.filter((s) => s.class_level === markClass);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold font-display">Attendance &amp; Monthly Reports</h1>
        <p className="text-xs text-slate-500">Automatic monthly counts, percentages, subject-wise breakdown &amp; instant parent absence alerts</p>
      </div>

      {summary && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          <div className="glass-card rounded-2xl p-4">
            <p className="text-2xl font-extrabold font-display text-blue-500">{summary.totalConducted}</p>
            <p className="text-xs text-slate-500">Conducted This Month</p>
          </div>
          <div className="glass-card rounded-2xl p-4">
            <p className="text-2xl font-extrabold font-display text-emerald-500">{summary.attended}</p>
            <p className="text-xs text-slate-500">Classes Attended</p>
          </div>
          <div className="glass-card rounded-2xl p-4">
            <p className="text-2xl font-extrabold font-display text-rose-500">{summary.absences}</p>
            <p className="text-xs text-slate-500">Classes Missed (Absent)</p>
          </div>
          <div className="glass-card rounded-2xl p-4">
            <p className="text-2xl font-extrabold font-display text-violet-500">{summary.percentage}%</p>
            <p className="text-xs text-slate-500">Monthly Attendance %</p>
          </div>
        </div>
      )}

      {isStaff && (
        <div className="glass-panel rounded-3xl p-5 space-y-4">
          <h2 className="text-base font-extrabold font-display">Mark Daily Class Attendance</h2>
          <div className="flex flex-wrap gap-3">
            <select value={markClass} onChange={(e) => setMarkClass(e.target.value)} className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold">
              {CLASS_LEVELS.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <input value={markSubject} onChange={(e) => setMarkSubject(e.target.value)} placeholder="Subject" className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
            <input type="date" value={markDate} onChange={(e) => setMarkDate(e.target.value)} className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          </div>

          {msg && <div className="p-3 rounded-xl bg-emerald-500/15 text-xs font-bold text-emerald-500">{msg}</div>}

          {classStudents.length === 0 ? (
            <p className="text-xs text-slate-500">No students enrolled in {markClass} yet.</p>
          ) : (
            <div className="space-y-2">
              {classStudents.map((s) => (
                <div key={s.id} className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60">
                  <div>
                    <p className="text-xs font-extrabold">{s.full_name} ({s.roll_number})</p>
                    <p className="text-[11px] text-slate-500">Parent: {s.parent_name} • {s.parent_phone}</p>
                  </div>
                  <div className="flex gap-1.5">
                    {['Present', 'Absent', 'Late', 'Leave'].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setStatuses({ ...statuses, [s.id]: st })}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                          statuses[s.id] === st
                            ? st === 'Absent'
                              ? 'bg-rose-600 text-white'
                              : 'bg-blue-600 text-white'
                            : 'bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={submitAttendance}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold"
              >
                Save Attendance &amp; Auto-Notify Parents
              </button>
            </div>
          )}
        </div>
      )}

      {summary?.subjectBreakdown?.length > 0 && (
        <div className="glass-panel rounded-3xl p-5 space-y-3">
          <h2 className="text-sm font-extrabold font-display">Subject-Wise Attendance Breakdown</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {summary.subjectBreakdown.map((sb: any) => (
              <div key={sb.subject} className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <div className="flex justify-between text-xs font-extrabold">
                  <span>{sb.subject}</span>
                  <span className="text-blue-500">{sb.percentage}%</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  Attended {sb.attended}/{sb.conducted} • Missed {sb.absent}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="glass-panel rounded-3xl p-5 space-y-3">
        <h2 className="text-sm font-extrabold font-display">Detailed Attendance Log</h2>
        <div className="space-y-1.5 max-h-72 overflow-y-auto">
          {records.map((r) => (
            <div key={r.id} className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50">
              <span>
                {r.student_name ? <strong>{r.student_name} • </strong> : null}
                {r.attendance_date} • {r.class_level} • {r.subject}
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                r.status === 'Absent'
                  ? 'bg-rose-500/15 text-rose-500'
                  : r.status === 'Present'
                    ? 'bg-emerald-500/15 text-emerald-500'
                    : 'bg-amber-500/15 text-amber-500'
              }`}>
                {r.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
