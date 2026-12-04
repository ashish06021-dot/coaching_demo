import React, { useEffect, useState } from 'react';
import {
  Award,
  Bell,
  Bot,
  CheckCircle2,
  CreditCard,
  Download,
  GraduationCap,
  Megaphone,
  MessageSquare,
  Plus,
  Send,
  Sparkles,
  Trophy,
  Upload,
} from 'lucide-react';
import { apiFetch, authFileUrl } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { HoloRobotCore } from '../components/futuristic/HoloRobotCore';
import { CLASS_LEVELS } from '../types/coaching';

export const CompetitiveZoneView: React.FC = () => {
  const { user, realtimeTick } = useAuth();
  const [catalog, setCatalog] = useState<any[]>([]);
  const [activeDomain, setActiveDomain] = useState<string>('Mathematics');
  const [activeTopic, setActiveTopic] = useState<string>('ALL');
  const [dailyOnly, setDailyOnly] = useState(false);
  const [questions, setQuestions] = useState<any[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [quizResult, setQuizResult] = useState<any | null>(null);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);

  const load = async () => {
    const [cRes, lbRes] = await Promise.all([
      apiFetch('/api/competitive/catalog'),
      apiFetch('/api/competitive/leaderboard'),
    ]);
    setCatalog(cRes.catalog);
    setLeaderboard(lbRes.leaderboard);
  };

  const loadQuestions = async () => {
    const params = new URLSearchParams();
    if (activeDomain !== 'ALL') params.set('domain', activeDomain);
    if (activeTopic !== 'ALL') params.set('topic', activeTopic);
    if (dailyOnly) params.set('dailyOnly', '1');
    const qRes = await apiFetch(`/api/competitive/questions?${params.toString()}`);
    setQuestions(qRes.questions);
    setAnswers({});
    setQuizResult(null);
  };

  useEffect(() => {
    load().catch(() => {});
  }, [realtimeTick]);

  useEffect(() => {
    loadQuestions().catch(() => {});
  }, [activeDomain, activeTopic, dailyOnly]);

  const activeCat = catalog.find((c) => c.domain === activeDomain);

  const submitQuiz = async () => {
    if (user?.role === 'student') {
      const res = await apiFetch('/api/competitive/attempt', {
        method: 'POST',
        body: JSON.stringify({
          domain: activeDomain,
          topic: activeTopic === 'ALL' ? `${activeDomain} Practice` : activeTopic,
          answers,
        }),
      });
      setQuizResult(res);
      await load();
    } else {
      // Preview scoring for non-student roles
      let score = 0;
      const details = questions
        .filter((q) => answers[q.id])
        .map((q) => {
          const correct = answers[q.id] === q.correct_option;
          if (correct) score += 1;
          return { id: q.id, correct, correctOption: q.correct_option, explanation: q.explanation };
        });
      setQuizResult({ score, total: details.length, details });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold font-display">Competitive Examination Learning Zone</h1>
          <p className="text-xs text-slate-500">Mathematics, Reasoning, GK (including Bihar GK), English &amp; Hindi • Daily Practice, Mock Quizzes &amp; Leaderboard</p>
        </div>
        <button
          type="button"
          onClick={() => setDailyOnly(!dailyOnly)}
          className={`px-4 py-2 rounded-xl text-xs font-extrabold transition ${
            dailyOnly ? 'bg-amber-500 text-slate-950' : 'bg-slate-100 dark:bg-slate-800'
          }`}
        >
          {dailyOnly ? 'Showing Daily Challenge ✓' : 'Daily Challenge Filter'}
        </button>
      </div>

      {/* 5 Domain Tabs */}
      <div className="flex flex-wrap gap-2">
        {catalog.map((c) => (
          <button
            key={c.domain}
            type="button"
            onClick={() => {
              setActiveDomain(c.domain);
              setActiveTopic('ALL');
            }}
            className={`px-4 py-2.5 rounded-2xl text-xs font-extrabold transition ${
              activeDomain === c.domain
                ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-md'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700'
            }`}
          >
            {c.domain} ({c.topics.length} Topics)
          </button>
        ))}
      </div>

      {/* All Topics Coverage Matrix */}
      {activeCat && (
        <div className="glass-panel rounded-3xl p-4 space-y-2.5">
          <p className="text-[11px] font-bold uppercase text-blue-500">
            {activeCat.domain} Complete Topic Syllabus
          </p>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setActiveTopic('ALL')}
              className={`px-3 py-1 rounded-lg text-[11px] font-bold ${
                activeTopic === 'ALL' ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800'
              }`}
            >
              All Topics
            </button>
            {activeCat.topics.map((t: string) => (
              <button
                key={t}
                type="button"
                onClick={() => setActiveTopic(t)}
                className={`px-3 py-1 rounded-lg text-[11px] font-bold ${
                  activeTopic === t ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800 hover:bg-blue-500/15'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 space-y-3">
          {questions.length === 0 ? (
            <div className="glass-panel rounded-3xl p-8 text-center text-xs text-slate-500">
              No questions matched this exact sub-topic filter yet—select &quot;All Topics&quot; above for the full {activeDomain} practice set!
            </div>
          ) : (
            <>
              {questions.map((q, idx) => {
                const detail = quizResult?.details?.find((d: any) => d.id === q.id);
                return (
                  <div key={q.id} className="glass-card rounded-3xl p-5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-blue-500/15 text-blue-500">
                        {q.topic} • {q.difficulty}
                      </span>
                      {q.is_daily_challenge === 1 && (
                        <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-500">
                          Daily Challenge
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-extrabold">Q{idx + 1}. {q.question_text}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt: string) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setAnswers({ ...answers, [q.id]: opt })}
                          className={`p-2.5 rounded-xl text-left text-xs font-semibold border transition ${
                            answers[q.id] === opt
                              ? 'bg-blue-600 text-white border-blue-500'
                              : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                    {detail && (
                      <div className={`p-3 rounded-xl text-xs ${detail.correct ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300' : 'bg-rose-500/15 text-rose-600 dark:text-rose-300'}`}>
                        <p className="font-extrabold">{detail.correct ? 'Correct!' : `Correct Answer: ${detail.correctOption}`}</p>
                        <p className="mt-0.5">{detail.explanation}</p>
                      </div>
                    )}
                  </div>
                );
              })}

              <button
                type="button"
                onClick={submitQuiz}
                disabled={Object.keys(answers).length === 0}
                className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold disabled:opacity-50"
              >
                Submit Practice Quiz ({Object.keys(answers).length}/{questions.length} Answered)
              </button>

              {quizResult && (
                <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-sm font-extrabold text-emerald-600 dark:text-emerald-300">
                  Score: {quizResult.score} / {quizResult.total}
                </div>
              )}
            </>
          )}
        </div>

        {/* Live Leaderboard */}
        <div className="lg:col-span-4 glass-panel rounded-3xl p-5 space-y-3 h-fit">
          <h2 className="text-base font-extrabold font-display flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-500" />
            <span>Institute Leaderboard</span>
          </h2>
          <div className="space-y-2">
            {leaderboard.map((row, idx) => (
              <div key={row.student_id} className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60">
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-lg bg-blue-600 text-white text-xs font-extrabold flex items-center justify-center">
                    #{idx + 1}
                  </span>
                  <div>
                    <p className="text-xs font-extrabold">{row.full_name}</p>
                    <p className="text-[10px] text-slate-500">{row.board} • {row.class_level} • {row.quizzes_taken} quizzes</p>
                  </div>
                </div>
                <span className="text-xs font-extrabold text-emerald-500">{row.total_points} pts</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const FeesManagementView: React.FC = () => {
  const { user, activeChildId, realtimeTick } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [fees, setFees] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [msg, setMsg] = useState('');
  const [form, setForm] = useState({
    studentId: '',
    title: 'Monthly Tuition Fee',
    feeType: 'Monthly Tuition',
    amount: '1800',
    dueDate: new Date().toISOString().slice(0, 10),
  });

  const load = async () => {
    const q = user?.role === 'parent' && activeChildId ? `?studentId=${encodeURIComponent(activeChildId)}` : '';
    const fRes = await apiFetch(`/api/fees${q}`);
    setFees(fRes.fees);
    if (isAdmin) {
      const sRes = await apiFetch('/api/students');
      setStudents(sRes.students);
      if (!form.studentId && sRes.students[0]) setForm((prev) => ({ ...prev, studentId: sRes.students[0].id }));
    }
  };

  useEffect(() => {
    load().catch(() => {});
  }, [activeChildId, realtimeTick]);

  const createFee = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/api/fees', { method: 'POST', body: JSON.stringify(form) });
    setShowAdd(false);
    setMsg('Fee invoice created & parent notified.');
    await load();
  };

  const recordPayment = async (id: string, amount: number) => {
    const res = await apiFetch(`/api/fees/${id}/pay`, {
      method: 'POST',
      body: JSON.stringify({ paidAmount: amount, paymentMethod: 'UPI' }),
    });
    setMsg(`Payment recorded! Receipt ${res.receiptNumber} issued.`);
    await load();
  };

  const sendReminder = async (id: string) => {
    await apiFetch(`/api/fees/${id}/remind`, { method: 'POST' });
    setMsg('Fee due date reminder sent to parent!');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold font-display">Fees, Payments &amp; Receipts</h1>
          <p className="text-xs text-slate-500">
            {isAdmin ? 'Admin-only fee console: create invoices, record payments, send reminders & issue PDF receipts' : 'View fee history, due dates & download verified PDF payment receipts'}
          </p>
        </div>
        {isAdmin && (
          <button type="button" onClick={() => setShowAdd(!showAdd)} className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-extrabold">
            <Plus className="w-4 h-4" />
            <span>Create Fee Invoice</span>
          </button>
        )}
      </div>

      {msg && <div className="p-3 rounded-xl bg-emerald-500/15 text-xs font-bold text-emerald-500">{msg}</div>}

      {showAdd && isAdmin && (
        <form onSubmit={createFee} className="glass-panel rounded-3xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <select value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold">
            {students.map((s) => <option key={s.id} value={s.id}>{s.full_name} ({s.class_level})</option>)}
          </select>
          <input required placeholder="Invoice Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <select value={form.feeType} onChange={(e) => setForm({ ...form, feeType: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold">
            {['Monthly Tuition', 'Admission Fee', 'Exam Fee', 'Study Material'].map((ft) => <option key={ft} value={ft}>{ft}</option>)}
          </select>
          <input required type="number" placeholder="Amount (INR)" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <input required type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <button type="submit" className="sm:col-span-2 lg:col-span-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold">Save Invoice &amp; Notify Parent</button>
        </form>
      )}

      <div className="space-y-3">
        {fees.map((f) => (
          <div key={f.id} className="glass-card rounded-3xl p-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                  f.status === 'Paid' ? 'bg-emerald-500/15 text-emerald-500' : 'bg-amber-500/15 text-amber-500'
                }`}>
                  {f.status}
                </span>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-blue-500/15 text-blue-500">{f.fee_type}</span>
                {f.receipt_number && <span className="text-[10px] font-mono text-slate-400">{f.receipt_number}</span>}
              </div>
              <h3 className="text-sm font-extrabold mt-1">
                {f.student_name ? `${f.student_name} (${f.roll_number}) — ` : ''}{f.title}
              </h3>
              <p className="text-xs text-slate-500">
                Amount: ₹{f.amount} • Paid: ₹{f.paid_amount} • Due: {f.due_date} {f.paid_date ? `• Paid on ${f.paid_date} (${f.payment_method})` : ''}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {f.status === 'Paid' && f.receipt_number && (
                <a
                  href={authFileUrl(`/api/fees/${f.id}/receipt`, true)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Receipt PDF</span>
                </a>
              )}
              {isAdmin && f.status !== 'Paid' && (
                <>
                  <button
                    type="button"
                    onClick={() => recordPayment(f.id, f.amount)}
                    className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold"
                  >
                    Mark Paid (UPI)
                  </button>
                  <button
                    type="button"
                    onClick={() => sendReminder(f.id)}
                    className="flex items-center gap-1 px-3 py-2 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 text-xs font-bold"
                  >
                    <Bell className="w-3.5 h-3.5" />
                    <span>Remind</span>
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const MessagingView: React.FC = () => {
  const { user, realtimeTick } = useAuth();
  const isStaff = user?.role === 'admin' || user?.role === 'teacher';
  const [messages, setMessages] = useState<any[]>([]);
  const [contacts, setContacts] = useState<any[]>([]);
  const [mode, setMode] = useState<'direct' | 'announcement'>('direct');
  const [recipientUserId, setRecipientUserId] = useState('');
  const [batchScope, setBatchScope] = useState('ALL');
  const [subjectTag, setSubjectTag] = useState('');
  const [body, setBody] = useState('');
  const [attach, setAttach] = useState<File | null>(null);

  const load = async () => {
    const [mRes, cRes] = await Promise.all([apiFetch('/api/messages'), apiFetch('/api/messages/contacts')]);
    setMessages(mRes.messages);
    setContacts(cRes.contacts);
    if (!recipientUserId && cRes.contacts[0]) setRecipientUserId(cRes.contacts[0].id);
  };

  useEffect(() => {
    load().catch(() => {});
  }, [realtimeTick]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('isAnnouncement', String(mode === 'announcement' && isStaff));
    if (mode === 'announcement') fd.append('batchScope', batchScope);
    else fd.append('recipientUserId', recipientUserId);
    fd.append('subjectTag', subjectTag || 'Academic Update');
    fd.append('body', body);
    if (attach) fd.append('file', attach);

    await apiFetch('/api/messages', { method: 'POST', body: fd });
    setBody('');
    setSubjectTag('');
    setAttach(null);
    await load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold font-display">Real-Time Messaging &amp; Announcements</h1>
        <p className="text-xs text-slate-500">Direct chat between Teachers, Students &amp; Parents + Batch announcements with PDF/Image sharing</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <form onSubmit={sendMessage} className="lg:col-span-5 glass-panel rounded-3xl p-5 space-y-3 h-fit">
          {isStaff && (
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setMode('direct')} className={`py-2 rounded-xl text-xs font-bold ${mode === 'direct' ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>
                Direct Message
              </button>
              <button type="button" onClick={() => setMode('announcement')} className={`py-2 rounded-xl text-xs font-bold ${mode === 'announcement' ? 'bg-violet-600 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>
                Batch Announcement
              </button>
            </div>
          )}

          {mode === 'direct' ? (
            <select value={recipientUserId} onChange={(e) => setRecipientUserId(e.target.value)} className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold">
              {contacts.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.full_name} ({c.role.toUpperCase()})
                </option>
              ))}
            </select>
          ) : (
            <select value={batchScope} onChange={(e) => setBatchScope(e.target.value)} className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold">
              <option value="ALL">All Students &amp; Parents</option>
              {CLASS_LEVELS.map((c) => <option key={c} value={c}>{c} Batch</option>)}
            </select>
          )}

          <input placeholder="Subject / Topic Tag (e.g. Trigonometry Doubt)" value={subjectTag} onChange={(e) => setSubjectTag(e.target.value)} className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <textarea required rows={4} placeholder="Write message, academic doubt, or announcement..." value={body} onChange={(e) => setBody(e.target.value)} className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />

          <div className="flex items-center justify-between gap-2">
            <label className="flex items-center gap-1.5 text-xs font-bold text-blue-500 cursor-pointer">
              <Upload className="w-4 h-4" />
              <span>{attach ? attach.name : 'Attach PDF / Image'}</span>
              <input type="file" className="hidden" onChange={(e) => setAttach(e.target.files?.[0] || null)} />
            </label>
            <button type="submit" className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-extrabold">
              <Send className="w-3.5 h-3.5" />
              <span>Send</span>
            </button>
          </div>
        </form>

        <div className="lg:col-span-7 glass-panel rounded-3xl p-5 space-y-3">
          <h2 className="text-sm font-extrabold font-display flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-blue-500" />
            <span>Inbox &amp; Institute Broadcasts</span>
          </h2>
          <div className="space-y-2.5 max-h-[65vh] overflow-y-auto">
            {messages.map((m) => (
              <div key={m.id} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {m.is_announcement === 1 && <Megaphone className="w-3.5 h-3.5 text-amber-500" />}
                    <span className="text-xs font-extrabold">{m.sender_name}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-500">{m.sender_role}</span>
                    {m.recipient_name && <span className="text-[11px] text-slate-500">→ {m.recipient_name}</span>}
                    {m.batch_scope && <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-500">Batch: {m.batch_scope}</span>}
                  </div>
                  <span className="text-[10px] text-slate-400">{m.created_at}</span>
                </div>
                <p className="text-xs font-bold text-blue-600 dark:text-blue-400">{m.subject_tag}</p>
                <p className="text-xs text-slate-700 dark:text-slate-200">{m.body}</p>
                {m.attachment_path && (
                  <a href={m.attachment_path} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-500 hover:underline pt-1">
                    <Download className="w-3.5 h-3.5" />
                    <span>{m.attachment_name || 'Attachment'}</span>
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const AiTutorView: React.FC = () => {
  const { studentProfile } = useAuth();
  const [mode, setMode] = useState<'doubt' | 'math-steps' | 'generate-quiz' | 'revision-plan' | 'vocabulary'>('doubt');
  const [prompt, setPrompt] = useState('');
  const [subject, setSubject] = useState('Mathematics');
  const [classLevel, setClassLevel] = useState(studentProfile?.class_level || 'Class 10');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any | null>(null);
  const [quizSel, setQuizSel] = useState<Record<number, string>>({});

  const askAi = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setLoading(true);
    setQuizSel({});
    try {
      const res = await apiFetch('/api/ai/assist', {
        method: 'POST',
        body: JSON.stringify({
          mode,
          prompt: prompt || (mode === 'revision-plan' ? 'My upcoming exam revision' : mode === 'vocabulary' ? 'Board & Competitive Vocab' : 'Quadratic Formula'),
          subject,
          classLevel,
        }),
      });
      setResult(res);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="hud-surface rounded-3xl p-6 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        <div className="lg:col-span-8 space-y-2">
          <span className="inline-flex px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-[10px] font-mono font-bold text-cyan-300">
            AETHER-X1 NEURAL ASSISTANT • HINDI + ENGLISH
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-display flex items-center gap-2">
            <Bot className="w-7 h-7 text-cyan-400" />
            <span>3D AI Learning &amp; Doubt Mentor</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            Concept-first explanations in simple Hindi &amp; English, step-by-step math solving, interactive quiz generation &amp; personalized revision blueprints.
          </p>
        </div>
        <div className="lg:col-span-4">
          <HoloRobotCore variant="compact" statusLabel="CONCEPT ENGINE ACTIVE" />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'doubt', label: 'AI Doubt Assistant' },
          { id: 'math-steps', label: 'Step-by-Step Math Solver' },
          { id: 'generate-quiz', label: 'Practice Quiz Generator' },
          { id: 'revision-plan', label: 'Revision Suggestions' },
          { id: 'vocabulary', label: 'Vocabulary Practice' },
        ].map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setMode(m.id as any)}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition ${
              mode === m.id ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-md' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <form onSubmit={askAi} className="glass-panel rounded-3xl p-5 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <select value={classLevel} onChange={(e) => setClassLevel(e.target.value)} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold">
            {CLASS_LEVELS.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject (e.g. Mathematics, Physics, History)" className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={
              mode === 'math-steps'
                ? 'Enter equation e.g. x^2 - 5x + 6 = 0 or 3x + 7 = 22 or 25% of 160...'
                : 'Type any topic or doubt in Hindi or English...'
            }
            className="flex-1 px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs"
          />
          <button type="submit" disabled={loading} className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold">
            <Sparkles className="w-4 h-4" />
            <span>{loading ? 'Thinking...' : 'Explain Step-by-Step'}</span>
          </button>
        </div>
      </form>

      {result && (
        <div className="glass-panel rounded-3xl p-6 space-y-4 border border-blue-500/30">
          <h2 className="text-lg font-extrabold font-display text-blue-600 dark:text-blue-400">{result.title}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 text-xs">
              <p className="font-bold uppercase text-[10px] text-blue-500 mb-1">English Explanation</p>
              <p>{result.conceptExplanationEnglish}</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 text-xs">
              <p className="font-bold uppercase text-[10px] text-violet-500 mb-1">सरल हिंदी व्याख्या</p>
              <p>{result.conceptExplanationHindi}</p>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-extrabold uppercase text-emerald-500">Step-by-Step Learning Path</p>
            {result.steps?.map((st: string, i: number) => (
              <div key={i} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 text-xs border border-slate-200 dark:border-slate-700">
                {st}
              </div>
            ))}
          </div>

          {result.generatedQuiz?.length > 0 && (
            <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
              <p className="text-xs font-extrabold uppercase text-amber-500">Interactive Practice Quiz</p>
              {result.generatedQuiz.map((gq: any, idx: number) => (
                <div key={idx} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 space-y-2">
                  <p className="text-xs font-extrabold">{idx + 1}. {gq.q}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {gq.options.map((opt: string) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setQuizSel({ ...quizSel, [idx]: opt })}
                        className={`p-2 rounded-xl text-left text-xs border ${
                          quizSel[idx] === opt
                            ? opt === gq.answer
                              ? 'bg-emerald-600 text-white border-emerald-500'
                              : 'bg-rose-600 text-white border-rose-500'
                            : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                  {quizSel[idx] && <p className="text-[11px] text-blue-500 font-semibold">{gq.explanation}</p>}
                </div>
              ))}
            </div>
          )}

          <p className="text-xs font-semibold text-amber-600 dark:text-amber-400">
            Practice Prompt: {result.practicePrompt}
          </p>
        </div>
      )}
    </div>
  );
};
