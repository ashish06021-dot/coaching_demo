import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Plus,
  Send,
  Target,
  Trophy,
  Upload,
} from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { CLASS_LEVELS } from '../types/coaching';

export const StudyPlannerView: React.FC = () => {
  const { user, realtimeTick } = useAuth();
  const isStaff = user?.role === 'admin' || user?.role === 'teacher';
  const [plans, setPlans] = useState<any[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    classLevel: 'Class 10',
    board: 'CBSE',
    subject: 'Mathematics',
    chapter: '',
    topic: '',
    learningObjectives: '',
    homeworkText: '',
    revisionDate: '',
    weeklyTestDate: '',
  });

  const load = async () => {
    const res = await apiFetch('/api/study-plans');
    setPlans(res.studyPlans);
  };

  useEffect(() => {
    load().catch(() => {});
  }, [realtimeTick]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/api/study-plans', { method: 'POST', body: JSON.stringify(form) });
    setShowAdd(false);
    setForm({ ...form, chapter: '', topic: '', learningObjectives: '', homeworkText: '' });
    await load();
  };

  const toggleCompleted = async (id: string) => {
    await apiFetch(`/api/study-plans/${id}/toggle`, { method: 'PATCH' });
    await load();
  };

  const completedCount = plans.filter((p) => p.chapter_completed).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold font-display">Intelligent Daily Study Planner</h1>
          <p className="text-xs text-slate-500">
            Completed: {completedCount} • Pending: {plans.length - completedCount} • Daily targets, homework, revision &amp; weekly tests
          </p>
        </div>
        {isStaff && (
          <button type="button" onClick={() => setShowAdd(!showAdd)} className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-extrabold">
            <Plus className="w-4 h-4" />
            <span>Create Daily Lesson Plan</span>
          </button>
        )}
      </div>

      {showAdd && isStaff && (
        <form onSubmit={handleCreate} className="glass-panel rounded-3xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <select value={form.classLevel} onChange={(e) => setForm({ ...form, classLevel: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold">
            {CLASS_LEVELS.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={form.board} onChange={(e) => setForm({ ...form, board: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold">
            <option value="CBSE">NCERT / CBSE</option>
            <option value="BSEB">BSEB</option>
          </select>
          <input required placeholder="Subject *" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <input required placeholder="Chapter *" value={form.chapter} onChange={(e) => setForm({ ...form, chapter: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <input required placeholder="Topic *" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <input placeholder="Assign Homework (auto-creates HW)" value={form.homeworkText} onChange={(e) => setForm({ ...form, homeworkText: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <input required placeholder="Learning Objectives *" value={form.learningObjectives} onChange={(e) => setForm({ ...form, learningObjectives: e.target.value })} className="sm:col-span-2 lg:col-span-3 px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-500 mb-1">Revision Date</span>
            <input type="date" value={form.revisionDate} onChange={(e) => setForm({ ...form, revisionDate: e.target.value })} className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-500 mb-1">Weekly Test Date</span>
            <input type="date" value={form.weeklyTestDate} onChange={(e) => setForm({ ...form, weeklyTestDate: e.target.value })} className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          </div>
          <button type="submit" className="self-end px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold">Save Study Plan</button>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {plans.map((p) => (
          <div key={p.id} className="glass-card rounded-3xl p-5 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-500">
                  {p.board} • {p.class_level} • {p.subject}
                </span>
                <h3 className="text-base font-extrabold mt-1">{p.chapter} — {p.topic}</h3>
              </div>
              {isStaff ? (
                <button
                  type="button"
                  onClick={() => toggleCompleted(p.id)}
                  className={`px-3 py-1 rounded-xl text-[11px] font-bold ${
                    p.chapter_completed ? 'bg-emerald-500/15 text-emerald-500' : 'bg-amber-500/15 text-amber-500'
                  }`}
                >
                  {p.chapter_completed ? 'Completed ✓' : 'Mark Complete'}
                </button>
              ) : (
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${p.chapter_completed ? 'bg-emerald-500/15 text-emerald-500' : 'bg-amber-500/15 text-amber-500'}`}>
                  {p.chapter_completed ? 'Completed' : 'Pending Target'}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300"><strong>Target:</strong> {p.learning_objectives}</p>
            {p.homework_text && <p className="text-xs text-blue-600 dark:text-blue-400"><strong>Homework:</strong> {p.homework_text}</p>}
            <p className="text-[11px] text-slate-500">
              Plan Date: {p.plan_date} {p.revision_date ? `• Revision: ${p.revision_date}` : ''} {p.weekly_test_date ? `• Weekly Test: ${p.weekly_test_date}` : ''}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export const HomeworkView: React.FC = () => {
  const { user, activeChildId, realtimeTick } = useAuth();
  const isStaff = user?.role === 'admin' || user?.role === 'teacher';
  const [homework, setHomework] = useState<any[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [hwFiles, setHwFiles] = useState<Record<string, File | null>>({});
  const [msg, setMsg] = useState('');
  const [form, setForm] = useState({
    title: '',
    classLevel: 'Class 10',
    board: 'CBSE',
    subject: 'Mathematics',
    chapter: '',
    description: '',
    dueDate: new Date().toISOString().slice(0, 10),
  });

  const load = async () => {
    if (user?.role === 'parent') {
      const q = activeChildId ? `?studentId=${encodeURIComponent(activeChildId)}` : '';
      const res = await apiFetch(`/api/dashboard/parent${q}`);
      setHomework(res.homeworkStatus || []);
      return;
    }
    const res = await apiFetch('/api/homework');
    setHomework(res.homework);
  };

  useEffect(() => {
    load().catch(() => {});
  }, [activeChildId, realtimeTick]);

  const createHw = async (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    await apiFetch('/api/homework', { method: 'POST', body: fd });
    setShowAdd(false);
    setMsg('Homework assigned & students/parents notified!');
    await load();
  };

  const submitStudentHw = async (hwId: string) => {
    const fd = new FormData();
    fd.append('answerText', answers[hwId] || '');
    if (hwFiles[hwId]) fd.append('file', hwFiles[hwId]!);
    await apiFetch(`/api/homework/${hwId}/submit`, { method: 'POST', body: fd });
    setMsg('Homework submitted successfully!');
    await load();
  };

  const reviewSubmission = async (subId: string) => {
    await apiFetch(`/api/homework/submissions/${subId}/review`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'Reviewed', teacherFeedback: 'Well done!', marks: 20 }),
    });
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold font-display">Daily Homework &amp; Submissions</h1>
          <p className="text-xs text-slate-500">Assign homework, submit solutions with attachments &amp; track parent-visible completion</p>
        </div>
        {isStaff && (
          <button type="button" onClick={() => setShowAdd(!showAdd)} className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-extrabold">
            <Plus className="w-4 h-4" />
            <span>Assign Homework</span>
          </button>
        )}
      </div>

      {msg && <div className="p-3 rounded-xl bg-emerald-500/15 text-xs font-bold text-emerald-500">{msg}</div>}

      {showAdd && isStaff && (
        <form onSubmit={createHw} className="glass-panel rounded-3xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <input required placeholder="Homework Title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <select value={form.classLevel} onChange={(e) => setForm({ ...form, classLevel: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold">
            {CLASS_LEVELS.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={form.board} onChange={(e) => setForm({ ...form, board: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold">
            <option value="CBSE">CBSE</option>
            <option value="BSEB">BSEB</option>
          </select>
          <input required placeholder="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <input placeholder="Chapter" value={form.chapter} onChange={(e) => setForm({ ...form, chapter: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <input type="date" required value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <textarea required placeholder="Homework Instructions *" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="sm:col-span-2 lg:col-span-3 px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <button type="submit" className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold">Publish Homework</button>
        </form>
      )}

      <div className="space-y-4">
        {homework.map((hw) => (
          <div key={hw.id} className="glass-card rounded-3xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-500">
                  {hw.board} • {hw.class_level} • {hw.subject}
                </span>
                <h3 className="text-base font-extrabold mt-1">{hw.title}</h3>
                <p className="text-xs text-slate-500">Due: {hw.due_date} • Chapter: {hw.chapter}</p>
              </div>
              {user?.role !== 'admin' && user?.role !== 'teacher' && (
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                  hw.submission_status ? 'bg-emerald-500/15 text-emerald-500' : 'bg-amber-500/15 text-amber-500'
                }`}>
                  {hw.submission_status || 'Pending'}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">{hw.description}</p>

            {user?.role === 'student' && (
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
                {hw.teacher_feedback && (
                  <p className="text-xs text-emerald-500 font-bold">
                    Teacher Feedback: {hw.teacher_feedback} (Marks: {hw.marks ?? '—'})
                  </p>
                )}
                <textarea
                  placeholder="Write your homework solution or summary..."
                  value={answers[hw.id] ?? hw.answer_text ?? ''}
                  onChange={(e) => setAnswers({ ...answers, [hw.id]: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="flex items-center gap-1.5 text-xs text-blue-500 font-bold cursor-pointer">
                    <Upload className="w-4 h-4" />
                    <span>{hwFiles[hw.id]?.name || 'Attach PDF/Image'}</span>
                    <input type="file" className="hidden" onChange={(e) => setHwFiles({ ...hwFiles, [hw.id]: e.target.files?.[0] || null })} />
                  </label>
                  <button type="button" onClick={() => submitStudentHw(hw.id)} className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold">
                    <Send className="w-3.5 h-3.5" />
                    <span>{hw.submission_status ? 'Update Submission' : 'Submit Homework'}</span>
                  </button>
                </div>
              </div>
            )}

            {isStaff && hw.submissions?.length > 0 && (
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
                <p className="text-[11px] font-bold uppercase text-violet-500">Student Submissions ({hw.submissions.length})</p>
                {hw.submissions.map((sub: any) => (
                  <div key={sub.id} className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs">
                    <div>
                      <strong>{sub.student_name}</strong> ({sub.roll_number}): {sub.answer_text}
                    </div>
                    {sub.status === 'Reviewed' ? (
                      <span className="text-emerald-500 font-bold">Reviewed ({sub.marks}/20)</span>
                    ) : (
                      <button type="button" onClick={() => reviewSubmission(sub.id)} className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-bold">
                        Mark Reviewed (20/20)
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export const TestsAndResultsView: React.FC<{ initialMode?: 'tests' | 'results' }> = ({
  initialMode = 'tests',
}) => {
  const { user, activeChildId, realtimeTick } = useAuth();
  const isStaff = user?.role === 'admin' || user?.role === 'teacher';
  const [tests, setTests] = useState<any[]>([]);
  const [attempts, setAttempts] = useState<any[]>([]);
  const [activeTest, setActiveTest] = useState<any | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitSummary, setSubmitSummary] = useState<any | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [gradeInputs, setGradeInputs] = useState<Record<string, { score: string; remarks: string }>>({});
  const [newTest, setNewTest] = useState({
    title: '',
    testType: 'Weekly Test',
    board: 'CBSE',
    classLevel: 'Class 10',
    subject: 'Mathematics',
    durationMinutes: '30',
    q1Text: '',
    q1OptA: '',
    q1OptB: '',
    q1OptC: '',
    q1OptD: '',
    q1Correct: '',
  });

  const load = async () => {
    const q = user?.role === 'parent' && activeChildId ? `?studentId=${encodeURIComponent(activeChildId)}` : '';
    const [tRes, aRes] = await Promise.all([
      user?.role !== 'parent' ? apiFetch('/api/tests') : Promise.resolve({ tests: [] }),
      apiFetch(`/api/tests/attempts${q}`),
    ]);
    setTests(tRes.tests || []);
    setAttempts(aRes.attempts || []);
  };

  useEffect(() => {
    load().catch(() => {});
  }, [activeChildId, realtimeTick]);

  const handleCreateTest = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/api/tests', {
      method: 'POST',
      body: JSON.stringify({
        title: newTest.title,
        testType: newTest.testType,
        board: newTest.board,
        classLevel: newTest.classLevel,
        subject: newTest.subject,
        durationMinutes: Number(newTest.durationMinutes),
        questions: [
          {
            questionType: 'MCQ',
            questionText: newTest.q1Text,
            options: [newTest.q1OptA, newTest.q1OptB, newTest.q1OptC, newTest.q1OptD],
            correctAnswer: newTest.q1Correct || newTest.q1OptA,
            explanation: 'Conceptually verified answer.',
            marks: 5,
          },
        ],
      }),
    });
    setShowCreate(false);
    await load();
  };

  const handleAttemptSubmit = async () => {
    if (!activeTest) return;
    const res = await apiFetch(`/api/tests/${activeTest.id}/attempt`, {
      method: 'POST',
      body: JSON.stringify({ answers }),
    });
    setSubmitSummary(res);
    setActiveTest(null);
    await load();
  };

  const gradeDescriptive = async (attemptId: string) => {
    const g = gradeInputs[attemptId] || { score: '5', remarks: 'Good conceptual proof!' };
    await apiFetch(`/api/tests/attempts/${attemptId}/grade`, {
      method: 'PATCH',
      body: JSON.stringify({ descriptiveScore: Number(g.score), teacherRemarks: g.remarks }),
    });
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold font-display">
            {initialMode === 'results' ? 'Results & Performance Analysis' : 'Tests, Online Exams & Grading'}
          </h1>
          <p className="text-xs text-slate-500">MCQ auto-checking, descriptive answer submissions, teacher grading &amp; subject analytics</p>
        </div>
        {isStaff && (
          <button type="button" onClick={() => setShowCreate(!showCreate)} className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-extrabold">
            <Plus className="w-4 h-4" />
            <span>Create Online Test</span>
          </button>
        )}
      </div>

      {showCreate && isStaff && (
        <form onSubmit={handleCreateTest} className="glass-panel rounded-3xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <input required placeholder="Test Title *" value={newTest.title} onChange={(e) => setNewTest({ ...newTest, title: e.target.value })} className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <select value={newTest.testType} onChange={(e) => setNewTest({ ...newTest, testType: e.target.value })} className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold">
            {['Online MCQ Test', 'Subject-wise Test', 'Chapter-wise Test', 'Weekly Test', 'Monthly Test', 'Full Syllabus Test', 'Mock Examination'].map((tt) => <option key={tt} value={tt}>{tt}</option>)}
          </select>
          <select value={newTest.board} onChange={(e) => setNewTest({ ...newTest, board: e.target.value })} className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold">
            <option value="CBSE">CBSE</option>
            <option value="BSEB">BSEB</option>
          </select>
          <select value={newTest.classLevel} onChange={(e) => setNewTest({ ...newTest, classLevel: e.target.value })} className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold">
            {CLASS_LEVELS.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <input required placeholder="Subject" value={newTest.subject} onChange={(e) => setNewTest({ ...newTest, subject: e.target.value })} className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <input required placeholder="MCQ Question 1 *" value={newTest.q1Text} onChange={(e) => setNewTest({ ...newTest, q1Text: e.target.value })} className="sm:col-span-2 lg:col-span-3 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <input required placeholder="Option A *" value={newTest.q1OptA} onChange={(e) => setNewTest({ ...newTest, q1OptA: e.target.value })} className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <input required placeholder="Option B *" value={newTest.q1OptB} onChange={(e) => setNewTest({ ...newTest, q1OptB: e.target.value })} className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <input required placeholder="Option C *" value={newTest.q1OptC} onChange={(e) => setNewTest({ ...newTest, q1OptC: e.target.value })} className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <input required placeholder="Option D *" value={newTest.q1OptD} onChange={(e) => setNewTest({ ...newTest, q1OptD: e.target.value })} className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <input required placeholder="Exact Correct Option Text *" value={newTest.q1Correct} onChange={(e) => setNewTest({ ...newTest, q1Correct: e.target.value })} className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <button type="submit" className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-extrabold">Publish Test</button>
        </form>
      )}

      {submitSummary && (
        <div className="glass-panel rounded-3xl p-5 border-2 border-emerald-500/40 space-y-2">
          <h3 className="text-base font-extrabold text-emerald-500">
            Test Submitted! Obtained: {submitSummary.totalObtained}/{submitSummary.totalMarks} ({submitSummary.status})
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Correct MCQs: {submitSummary.correctCount} • Incorrect MCQs: {submitSummary.incorrectCount}
          </p>
        </div>
      )}

      {/* Active Student Test Runner */}
      {activeTest && (
        <div className="glass-panel rounded-3xl p-6 space-y-4 border-2 border-blue-500/40">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-extrabold">{activeTest.title}</h2>
              <p className="text-xs text-slate-500">{activeTest.subject} • {activeTest.total_marks} Marks • {activeTest.duration_minutes} mins</p>
            </div>
            <button onClick={() => setActiveTest(null)} className="text-xs font-bold text-rose-500">Cancel</button>
          </div>
          {activeTest.questions.map((q: any, idx: number) => (
            <div key={q.id} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 space-y-2.5">
              <p className="text-xs font-extrabold">Q{idx + 1} ({q.question_type} • {q.marks}M): {q.question_text}</p>
              {q.question_type === 'MCQ' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt: string) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setAnswers({ ...answers, [q.id]: opt })}
                      className={`p-2.5 rounded-xl text-left text-xs font-semibold border transition ${
                        answers[q.id] === opt
                          ? 'bg-blue-600 text-white border-blue-500'
                          : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              ) : (
                <textarea
                  rows={3}
                  placeholder="Write your step-by-step descriptive answer..."
                  value={answers[q.id] || ''}
                  onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs"
                />
              )}
            </div>
          ))}
          <button type="button" onClick={handleAttemptSubmit} className="px-6 py-3 rounded-xl bg-emerald-600 text-white text-xs font-extrabold">
            Submit Exam Answers
          </button>
        </div>
      )}

      {/* Available Tests */}
      {tests.length > 0 && !activeTest && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {tests.map((t) => (
            <div key={t.id} className="glass-card rounded-3xl p-5 flex flex-col justify-between space-y-3">
              <div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-500">
                  {t.test_type} • {t.board} • {t.class_level}
                </span>
                <h3 className="text-base font-extrabold mt-1">{t.title}</h3>
                <p className="text-xs text-slate-500">
                  {t.subject} • {t.questions?.length || 0} Questions • {t.total_marks} Marks • {t.duration_minutes} min
                </p>
              </div>
              {user?.role === 'student' && (
                <button
                  type="button"
                  onClick={() => {
                    setAnswers({});
                    setSubmitSummary(null);
                    setActiveTest(t);
                  }}
                  className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold"
                >
                  {t.myAttempt ? 'Retake Test' : 'Start Online Test'}
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Attempts / Grading / Results */}
      <div className="glass-panel rounded-3xl p-5 space-y-3">
        <h2 className="text-base font-extrabold font-display flex items-center gap-2">
          <Trophy className="w-4 h-4 text-amber-500" />
          <span>{isStaff ? 'Submitted Exam Papers (Auto + Manual Grading)' : 'Performance Report & Marks'}</span>
        </h2>
        {attempts.length === 0 ? (
          <p className="text-xs text-slate-500">No exam attempts recorded yet.</p>
        ) : (
          <div className="space-y-3">
            {attempts.map((a) => {
              const pct = a.total_marks > 0 ? Math.round((a.total_obtained / a.total_marks) * 100) : 0;
              return (
                <div key={a.id} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-extrabold">
                        {a.student_name ? `${a.student_name} (${a.roll_number}) — ` : ''}
                        {a.test_title}
                      </p>
                      <p className="text-xs text-slate-500">
                        {a.subject} • MCQ: {a.mcq_score} • Descriptive: {a.descriptive_score} • Total: <strong>{a.total_obtained}/{a.total_marks} ({pct}%)</strong>
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      a.status === 'Graded' ? 'bg-emerald-500/15 text-emerald-500' : 'bg-amber-500/15 text-amber-500'
                    }`}>
                      {a.status}
                    </span>
                  </div>
                  {a.teacher_remarks && <p className="text-xs text-blue-500 font-semibold">Remarks: {a.teacher_remarks}</p>}
                  {isStaff && a.status === 'Pending Review' && (
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200 dark:border-slate-700">
                      <input
                        type="number"
                        placeholder="Descriptive Marks"
                        value={gradeInputs[a.id]?.score || ''}
                        onChange={(e) => setGradeInputs({ ...gradeInputs, [a.id]: { score: e.target.value, remarks: gradeInputs[a.id]?.remarks || '' } })}
                        className="w-36 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs"
                      />
                      <input
                        placeholder="Teacher Remarks"
                        value={gradeInputs[a.id]?.remarks || ''}
                        onChange={(e) => setGradeInputs({ ...gradeInputs, [a.id]: { score: gradeInputs[a.id]?.score || '5', remarks: e.target.value } })}
                        className="flex-1 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => gradeDescriptive(a.id)}
                        className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold"
                      >
                        Publish Result
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
