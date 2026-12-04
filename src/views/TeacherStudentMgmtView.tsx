import React, { useEffect, useState } from 'react';
import {
  UserPlus,
  Trash2,
  CheckCircle2,
  Edit3,
  Activity,
  Phone,
  Mail,
  Upload,
  Eye,
  X,
} from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { CLASS_LEVELS, STREAMS_11_12 } from '../types/coaching';

export const TeacherManagementView: React.FC = () => {
  const { realtimeTick } = useAuth();
  const [teachers, setTeachers] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: 'Teacher@123',
    qualification: '',
    subjects: 'Mathematics, Physics',
    classes: 'Class 9, Class 10, Class 11, Class 12',
    scheduleSummary: 'Mon–Sat • 09:00 AM – 03:00 PM',
  });
  const [statusMsg, setStatusMsg] = useState('');

  const load = async () => {
    const [tRes, lRes] = await Promise.all([apiFetch('/api/teachers'), apiFetch('/api/activity-logs')]);
    setTeachers(tRes.teachers);
    setLogs(lRes.logs);
  };

  useEffect(() => {
    load().catch(() => {});
  }, [realtimeTick]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg('');
    try {
      await apiFetch('/api/teachers', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          subjects: form.subjects.split(',').map((s) => s.trim()).filter(Boolean),
          classes: form.classes.split(',').map((s) => s.trim()).filter(Boolean),
        }),
      });
      setShowAdd(false);
      setStatusMsg('Teacher added & scheduled successfully!');
      await load();
    } catch (err: any) {
      setStatusMsg(err.message);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    await apiFetch(`/api/teachers/${editing.id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        qualification: editing.qualification,
        scheduleSummary: editing.schedule_summary,
        subjects: editing.subjectsStr.split(',').map((s: string) => s.trim()).filter(Boolean),
        classes: editing.classesStr.split(',').map((s: string) => s.trim()).filter(Boolean),
      }),
    });
    setEditing(null);
    setStatusMsg('Teacher profile & assignments updated.');
    await load();
  };

  const markAttendance = async (teacherId: string, status: string) => {
    await apiFetch('/api/teachers/attendance', {
      method: 'POST',
      body: JSON.stringify({ teacherId, status }),
    });
    await load();
  };

  const removeTeacher = async (teacherId: string) => {
    await apiFetch(`/api/teachers/${teacherId}`, { method: 'DELETE' });
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold font-display">Teacher Management &amp; Attendance</h1>
          <p className="text-xs text-slate-500">Add faculty, assign subjects &amp; classes, set schedules, mark attendance &amp; audit activity</p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd(!showAdd)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold shadow-md"
        >
          <UserPlus className="w-4 h-4" />
          <span>Add Teacher</span>
        </button>
      </div>

      {statusMsg && (
        <div className="p-3 rounded-xl bg-blue-500/15 border border-blue-500/30 text-xs font-bold text-blue-600 dark:text-blue-300">
          {statusMsg}
        </div>
      )}

      {showAdd && (
        <form onSubmit={handleCreate} className="glass-panel rounded-3xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          <input required placeholder="Full Name *" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <input required type="email" placeholder="Email *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <input required placeholder="Qualification (e.g., M.Sc. Maths) *" value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <input placeholder="Subjects (comma separated)" value={form.subjects} onChange={(e) => setForm({ ...form, subjects: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <input placeholder="Classes (comma separated)" value={form.classes} onChange={(e) => setForm({ ...form, classes: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <input placeholder="Schedule Summary" value={form.scheduleSummary} onChange={(e) => setForm({ ...form, scheduleSummary: e.target.value })} className="sm:col-span-2 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <button type="submit" className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold">
            Save Teacher Account
          </button>
        </form>
      )}

      {editing && (
        <form onSubmit={handleSaveEdit} className="glass-panel rounded-3xl p-5 space-y-3 border-2 border-blue-500/40">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold">Edit Assignments: {editing.full_name}</h3>
            <button type="button" onClick={() => setEditing(null)}><X className="w-4 h-4" /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input value={editing.qualification} onChange={(e) => setEditing({ ...editing, qualification: e.target.value })} placeholder="Qualification" className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
            <input value={editing.schedule_summary || ''} onChange={(e) => setEditing({ ...editing, schedule_summary: e.target.value })} placeholder="Schedule" className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
            <input value={editing.subjectsStr} onChange={(e) => setEditing({ ...editing, subjectsStr: e.target.value })} placeholder="Subjects" className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
            <input value={editing.classesStr} onChange={(e) => setEditing({ ...editing, classesStr: e.target.value })} placeholder="Classes" className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          </div>
          <button type="submit" className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold">Save Changes</button>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {teachers.map((t) => (
          <div key={t.id} className="glass-card rounded-3xl p-5 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-blue-500/15 text-blue-500">
                    {t.employee_code}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-500">
                    Today: {t.todayAttendance}
                  </span>
                </div>
                <h3 className="text-base font-extrabold mt-1">{t.full_name}</h3>
                <p className="text-xs text-slate-500">{t.qualification}</p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setEditing({
                      ...t,
                      subjectsStr: (t.subjects || []).join(', '),
                      classesStr: (t.classes || []).join(', '),
                    })
                  }
                  className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:text-blue-500"
                  title="Edit Teacher"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => removeTeacher(t.id)}
                  className="p-2 rounded-xl bg-rose-500/10 text-rose-500 hover:bg-rose-500/20"
                  title="Remove Teacher"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="text-xs space-y-1 text-slate-600 dark:text-slate-300">
              <p className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-slate-400" /> {t.email} • <Phone className="w-3.5 h-3.5 text-slate-400" /> {t.phone}</p>
              <p><strong>Subjects:</strong> {(t.subjects || []).join(', ')}</p>
              <p><strong>Classes:</strong> {(t.classes || []).join(', ')}</p>
              <p><strong>Schedule:</strong> {t.schedule_summary}</p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-200 dark:border-slate-800">
              <span className="text-[11px] font-bold text-slate-500 mr-1">Mark Today:</span>
              {['Present', 'Absent', 'Leave'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => markAttendance(t.id, st)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                    t.todayAttendance === st
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 hover:bg-blue-500/20'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Teacher & Institute Activity Feed */}
      <div className="glass-panel rounded-3xl p-5 space-y-3">
        <h2 className="text-sm font-extrabold font-display flex items-center gap-2">
          <Activity className="w-4 h-4 text-violet-500" />
          <span>Teacher &amp; Admin Activity Log</span>
        </h2>
        <div className="space-y-1.5 max-h-60 overflow-y-auto">
          {logs.map((l) => (
            <div key={l.id} className="flex items-center justify-between text-xs py-1.5 px-3 rounded-xl bg-slate-50 dark:bg-slate-900/50">
              <span><strong>{l.actor_name}</strong> — <span className="text-blue-500 font-bold">{l.action}:</span> {l.details}</span>
              <span className="text-[10px] text-slate-400 shrink-0 ml-2">{l.created_at}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const StudentManagementView: React.FC = () => {
  const { realtimeTick } = useAuth();
  const [students, setStudents] = useState<any[]>([]);
  const [filterClass, setFilterClass] = useState('ALL');
  const [showAdd, setShowAdd] = useState(false);
  const [detail, setDetail] = useState<any | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [msg, setMsg] = useState('');
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    board: 'CBSE',
    classLevel: 'Class 10',
    stream: 'General',
    batchName: 'Sankalp Board Batch A',
    subjects: 'Mathematics, Science, English, Hindi',
    parentName: '',
    parentPhone: '',
    parentEmail: '',
    admissionDate: new Date().toISOString().slice(0, 10),
    monthlyFeeAmount: '1800',
  });

  const load = async () => {
    const res = await apiFetch('/api/students');
    setStudents(res.students);
  };

  useEffect(() => {
    load().catch(() => {});
  }, [realtimeTick]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (photoFile) fd.append('photo', photoFile);
      const res = await apiFetch('/api/students', { method: 'POST', body: fd });
      setMsg(`Registered student! Roll No: ${res.rollNumber} (Student password: Student@123)`);
      setShowAdd(false);
      setPhotoFile(null);
      await load();
    } catch (err: any) {
      setMsg(err.message);
    }
  };

  const inspectStudent = async (id: string) => {
    const data = await apiFetch(`/api/students/${id}`);
    setDetail(data);
  };

  const filtered = students.filter((s) => filterClass === 'ALL' || s.class_level === filterClass);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold font-display">Student Directory &amp; Profiles</h1>
          <p className="text-xs text-slate-500">Register students with photo, batch, parent contact, progress, attendance &amp; fees</p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={filterClass}
            onChange={(e) => setFilterClass(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold"
          >
            <option value="ALL">All Classes (1–12)</option>
            {CLASS_LEVELS.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setShowAdd(!showAdd)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold"
          >
            <UserPlus className="w-4 h-4" />
            <span>Register Student</span>
          </button>
        </div>
      </div>

      {msg && (
        <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs font-bold text-emerald-600 dark:text-emerald-300">
          {msg}
        </div>
      )}

      {showAdd && (
        <form onSubmit={handleRegister} className="glass-panel rounded-3xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          <input required placeholder="Student Full Name *" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <input required type="email" placeholder="Student Email *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <input placeholder="Student Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />

          <select value={form.board} onChange={(e) => setForm({ ...form, board: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold">
            <option value="CBSE">NCERT / CBSE</option>
            <option value="BSEB">Bihar Board (BSEB)</option>
          </select>

          <select value={form.classLevel} onChange={(e) => setForm({ ...form, classLevel: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold">
            {CLASS_LEVELS.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>

          <select value={form.stream} onChange={(e) => setForm({ ...form, stream: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold">
            <option value="General">General (Class 1–10)</option>
            {STREAMS_11_12.map((st) => <option key={st} value={st}>{st}</option>)}
          </select>

          <input placeholder="Batch Name" value={form.batchName} onChange={(e) => setForm({ ...form, batchName: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <input placeholder="Assigned Subjects (comma separated)" value={form.subjects} onChange={(e) => setForm({ ...form, subjects: e.target.value })} className="sm:col-span-2 px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />

          <input required placeholder="Parent Name *" value={form.parentName} onChange={(e) => setForm({ ...form, parentName: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <input required placeholder="Parent Phone *" value={form.parentPhone} onChange={(e) => setForm({ ...form, parentPhone: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <input type="email" placeholder="Parent Email (auto-links Parent Login)" value={form.parentEmail} onChange={(e) => setForm({ ...form, parentEmail: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />

          <input type="date" value={form.admissionDate} onChange={(e) => setForm({ ...form, admissionDate: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <input type="number" placeholder="Monthly Fee (INR)" value={form.monthlyFeeAmount} onChange={(e) => setForm({ ...form, monthlyFeeAmount: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <label className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-dashed border-slate-400 text-xs cursor-pointer">
            <Upload className="w-4 h-4 text-blue-500" />
            <span className="truncate">{photoFile ? photoFile.name : 'Student Photo (Optional)'}</span>
            <input type="file" accept="image/*" className="hidden" onChange={(e) => setPhotoFile(e.target.files?.[0] || null)} />
          </label>

          <button type="submit" className="sm:col-span-2 lg:col-span-3 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold">
            Complete Registration
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((s) => (
          <div key={s.id} className="glass-card rounded-3xl p-5 space-y-3">
            <div className="flex items-center gap-3">
              {s.photo_url ? (
                <img src={s.photo_url} alt={s.full_name} className="w-12 h-12 rounded-2xl object-cover border border-blue-500/30" />
              ) : (
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-violet-600 text-white font-extrabold flex items-center justify-center">
                  {s.full_name?.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-extrabold truncate">{s.full_name}</p>
                <p className="text-[11px] text-slate-500">{s.roll_number} • {s.board} • {s.class_level}</p>
              </div>
              <button
                type="button"
                onClick={() => inspectStudent(s.id)}
                className="p-2 rounded-xl bg-blue-500/15 text-blue-500 hover:bg-blue-500/25"
                title="View Full Profile"
              >
                <Eye className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                <p className="text-xs font-extrabold text-emerald-500">{s.attendancePct}%</p>
                <p className="text-[10px] text-slate-500">Attendance</p>
              </div>
              <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                <p className="text-xs font-extrabold text-blue-500">{s.avgTestPct}%</p>
                <p className="text-[10px] text-slate-500">Avg Score</p>
              </div>
              <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                <p className="text-xs font-extrabold text-amber-500">₹{s.pendingFee}</p>
                <p className="text-[10px] text-slate-500">Fee Due</p>
              </div>
            </div>

            <div className="text-[11px] text-slate-500 space-y-0.5">
              <p><strong>Batch:</strong> {s.batch_name} ({s.stream})</p>
              <p><strong>Parent:</strong> {s.parent_name} ({s.parent_phone})</p>
              <p><strong>Admitted:</strong> {s.admission_date}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Student Full Profile Modal */}
      {detail && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl glass-panel rounded-3xl p-6 max-h-[85vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <div>
                <h2 className="text-lg font-extrabold">{detail.student.full_name}</h2>
                <p className="text-xs text-slate-500">
                  {detail.student.roll_number} • {detail.student.board} {detail.student.class_level} ({detail.student.stream})
                </p>
              </div>
              <button onClick={() => setDetail(null)} className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-xs space-y-1">
              <p><strong>Subjects:</strong> {detail.student.subjects.join(', ')}</p>
              <p><strong>Parent:</strong> {detail.student.parent_name} • {detail.student.parent_phone}</p>
            </div>

            <div>
              <h3 className="text-xs font-extrabold uppercase text-blue-500 mb-2">Attendance History</h3>
              <div className="space-y-1 max-h-40 overflow-y-auto">
                {detail.attendanceHistory.map((a: any) => (
                  <div key={a.id} className="flex justify-between text-xs p-2 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                    <span>{a.attendance_date} • {a.subject}</span>
                    <span className={`font-bold ${a.status === 'Absent' ? 'text-rose-500' : 'text-emerald-500'}`}>{a.status}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-extrabold uppercase text-violet-500 mb-2">Test Marks</h3>
              <div className="space-y-1">
                {detail.testResults.length === 0 ? (
                  <p className="text-xs text-slate-500">No tests attempted yet.</p>
                ) : (
                  detail.testResults.map((r: any) => (
                    <div key={r.id} className="flex justify-between text-xs p-2 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <span>{r.test_title} ({r.subject})</span>
                      <span className="font-bold text-blue-500">{r.total_obtained}/{r.total_marks} ({r.status})</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
