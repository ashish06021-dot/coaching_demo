import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Circle,
  Download,
  Eye,
  FileText,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { apiFetch, authFileUrl } from '../api/client';
import { useAuth } from '../context/AuthContext';
import {
  CLASS_LEVELS,
  LIBRARY_CATEGORIES,
  PYQ_PAPER_TYPES,
  STREAMS_11_12,
  type PanelTab,
} from '../types/coaching';

export const SyllabusView: React.FC<{
  onOpenPdf: (pdf: { title: string; fileUrl: string; subtitle?: string }) => void;
  onNavigate: (tab: PanelTab) => void;
}> = ({ onOpenPdf, onNavigate }) => {
  const { user, studentProfile, realtimeTick } = useAuth();
  const isStaff = user?.role === 'admin' || user?.role === 'teacher';

  const [board, setBoard] = useState<'CBSE' | 'BSEB'>(studentProfile?.board || 'CBSE');
  const [classLevel, setClassLevel] = useState<string>(studentProfile?.class_level || 'Class 10');
  const [stream, setStream] = useState<string>(studentProfile?.stream || 'Science');
  const [subjects, setSubjects] = useState<any[]>([]);
  const [activeSubId, setActiveSubId] = useState<string>('');
  const [activeTopic, setActiveTopic] = useState<any | null>(null);
  const [showAddSubject, setShowAddSubject] = useState(false);
  const [showAddChapter, setShowAddChapter] = useState(false);
  const [showAddTopic, setShowAddTopic] = useState<string | null>(null);

  const [newSub, setNewSub] = useState({ subjectName: '', code: '', description: '' });
  const [newChap, setNewChap] = useState({ chapterNumber: '1', title: '', learningObjectives: '', estimatedHours: '6' });
  const [newTopic, setNewTopic] = useState({ title: '', summary: '', keyFormulas: '', studyMaterialNotes: '' });

  const isSenior = classLevel === 'Class 11' || classLevel === 'Class 12';

  const load = async () => {
    const effectiveStream = isSenior ? stream : 'General';
    const res = await apiFetch(
      `/api/syllabus?board=${board}&classLevel=${encodeURIComponent(classLevel)}&stream=${encodeURIComponent(effectiveStream)}`
    );
    setSubjects(res.subjects);
    if (res.subjects.length > 0) {
      const keep = res.subjects.find((s: any) => s.id === activeSubId) || res.subjects[0];
      setActiveSubId(keep.id);
    } else {
      setActiveSubId('');
    }
  };

  useEffect(() => {
    load().catch(() => {});
  }, [board, classLevel, stream, realtimeTick]);

  const activeSubject = subjects.find((s) => s.id === activeSubId) || subjects[0];

  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/api/syllabus/subjects', {
      method: 'POST',
      body: JSON.stringify({
        board,
        classLevel,
        stream: isSenior ? stream : 'General',
        ...newSub,
      }),
    });
    setShowAddSubject(false);
    setNewSub({ subjectName: '', code: '', description: '' });
    await load();
  };

  const handleAddChapter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSubject) return;
    await apiFetch('/api/syllabus/chapters', {
      method: 'POST',
      body: JSON.stringify({ subjectId: activeSubject.id, ...newChap }),
    });
    setShowAddChapter(false);
    setNewChap({ chapterNumber: '1', title: '', learningObjectives: '', estimatedHours: '6' });
    await load();
  };

  const handleAddTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!showAddTopic) return;
    await apiFetch('/api/syllabus/topics', {
      method: 'POST',
      body: JSON.stringify({ chapterId: showAddTopic, ...newTopic }),
    });
    setShowAddTopic(null);
    setNewTopic({ title: '', summary: '', keyFormulas: '', studyMaterialNotes: '' });
    await load();
  };

  const toggleTopicProgress = async (topicId: string, current: boolean) => {
    await apiFetch(`/api/syllabus/topics/${topicId}/progress`, {
      method: 'POST',
      body: JSON.stringify({ completed: !current }),
    });
    await load();
  };

  const deleteChapter = async (chapterId: string) => {
    await apiFetch(`/api/syllabus/chapters/${chapterId}`, { method: 'DELETE' });
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold font-display">
            Academic Syllabus CMS (Class 1–12 • CBSE &amp; BSEB)
          </h1>
          <p className="text-xs text-slate-500">
            Board → Class → Stream → Subject → Chapter → Topic → Study Material → Questions → Tests
          </p>
        </div>
        {isStaff && (
          <button
            type="button"
            onClick={() => setShowAddSubject(!showAddSubject)}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-extrabold"
          >
            <Plus className="w-4 h-4" />
            <span>Add Syllabus Subject</span>
          </button>
        )}
      </div>

      {/* Board / Class / Stream Filters */}
      <div className="glass-panel rounded-3xl p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {(['CBSE', 'BSEB'] as const).map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => setBoard(b)}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold transition ${
                board === b ? 'bg-blue-600 text-white shadow-md' : 'bg-slate-100 dark:bg-slate-800'
              }`}
            >
              {b === 'CBSE' ? 'NCERT / CBSE Board' : 'Bihar Board (BSEB)'}
            </button>
          ))}

          {isSenior && (
            <div className="flex flex-wrap gap-1.5 ml-auto">
              {STREAMS_11_12.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStream(st)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                    stream === st ? 'bg-violet-600 text-white' : 'bg-slate-100 dark:bg-slate-800'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CLASS_LEVELS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setClassLevel(c)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                classLevel === c
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800/70 hover:bg-blue-500/15'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {showAddSubject && isStaff && (
        <form onSubmit={handleAddSubject} className="glass-panel rounded-3xl p-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input required placeholder="Subject Name (e.g. Geography)" value={newSub.subjectName} onChange={(e) => setNewSub({ ...newSub, subjectName: e.target.value })} className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <input placeholder="Code (e.g. GEO-12)" value={newSub.code} onChange={(e) => setNewSub({ ...newSub, code: e.target.value })} className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <button type="submit" className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-extrabold">Save Subject</button>
        </form>
      )}

      {/* Subject Pills */}
      <div className="flex flex-wrap gap-2">
        {subjects.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => {
              setActiveSubId(s.id);
              setActiveTopic(null);
            }}
            className={`px-4 py-2 rounded-2xl text-xs font-extrabold border transition ${
              activeSubject?.id === s.id
                ? 'bg-blue-600 text-white border-blue-500 shadow-md'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-blue-400'
            }`}
          >
            {s.subject_name}
          </button>
        ))}
      </div>

      {activeSubject && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Chapters & Topics Tree */}
          <div className="lg:col-span-7 space-y-4">
            <div className="glass-panel rounded-3xl p-5 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-extrabold font-display">
                  {activeSubject.board} • {activeSubject.class_level} • {activeSubject.subject_name}
                </h2>
                <p className="text-xs text-slate-500">{activeSubject.description}</p>
              </div>
              {isStaff && (
                <button
                  type="button"
                  onClick={() => setShowAddChapter(!showAddChapter)}
                  className="px-3 py-1.5 rounded-xl bg-violet-600 text-white text-xs font-bold"
                >
                  + Add Chapter
                </button>
              )}
            </div>

            {showAddChapter && isStaff && (
              <form onSubmit={handleAddChapter} className="glass-panel rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input type="number" placeholder="Chapter #" value={newChap.chapterNumber} onChange={(e) => setNewChap({ ...newChap, chapterNumber: e.target.value })} className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
                <input required placeholder="Chapter Title *" value={newChap.title} onChange={(e) => setNewChap({ ...newChap, title: e.target.value })} className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
                <input placeholder="Learning Objectives" value={newChap.learningObjectives} onChange={(e) => setNewChap({ ...newChap, learningObjectives: e.target.value })} className="sm:col-span-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
                <button type="submit" className="sm:col-span-2 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold">Add Chapter</button>
              </form>
            )}

            {activeSubject.chapters.map((ch: any) => (
              <div key={ch.id} className="glass-card rounded-3xl p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-500">
                      Chapter {ch.chapter_number} • {ch.estimated_hours} hrs
                    </span>
                    <h3 className="text-base font-extrabold mt-1">{ch.title}</h3>
                    <p className="text-xs text-slate-500">{ch.learning_objectives}</p>
                  </div>
                  {isStaff && (
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => setShowAddTopic(showAddTopic === ch.id ? null : ch.id)}
                        className="px-2.5 py-1 rounded-lg bg-blue-500/15 text-blue-500 text-[11px] font-bold"
                      >
                        + Topic
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteChapter(ch.id)}
                        className="p-1.5 rounded-lg bg-rose-500/15 text-rose-500"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {showAddTopic === ch.id && isStaff && (
                  <form onSubmit={handleAddTopic} className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800 space-y-2">
                    <input required placeholder="Topic Title *" value={newTopic.title} onChange={(e) => setNewTopic({ ...newTopic, title: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 text-xs" />
                    <input placeholder="Summary" value={newTopic.summary} onChange={(e) => setNewTopic({ ...newTopic, summary: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 text-xs" />
                    <input placeholder="Key Formulas / Dates" value={newTopic.keyFormulas} onChange={(e) => setNewTopic({ ...newTopic, keyFormulas: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 text-xs" />
                    <textarea placeholder="Study Material Notes" value={newTopic.studyMaterialNotes} onChange={(e) => setNewTopic({ ...newTopic, studyMaterialNotes: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 text-xs" />
                    <button type="submit" className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold">Save Topic</button>
                  </form>
                )}

                <div className="space-y-2">
                  {ch.topics.map((top: any) => (
                    <div
                      key={top.id}
                      className={`p-3 rounded-2xl border flex items-center justify-between gap-2 cursor-pointer transition ${
                        activeTopic?.id === top.id
                          ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-500'
                          : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 hover:border-blue-400'
                      }`}
                      onClick={() => setActiveTopic(top)}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold truncate">{top.title}</p>
                        <p className="text-[11px] text-slate-500 truncate">{top.summary}</p>
                      </div>
                      {user?.role === 'student' && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleTopicProgress(top.id, top.studentCompleted);
                          }}
                          className="shrink-0 text-emerald-500"
                          title="Toggle Topic Completion"
                        >
                          {top.studentCompleted ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5 text-slate-400" />}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Right: Topic Study Material, Questions, Linked Books & Tests */}
          <div className="lg:col-span-5 space-y-4">
            <div className="glass-panel rounded-3xl p-5 space-y-3">
              <h3 className="text-sm font-extrabold font-display flex items-center gap-2 text-blue-500">
                <BookOpen className="w-4 h-4" />
                <span>{activeTopic ? activeTopic.title : 'Select a Topic to Study'}</span>
              </h3>
              {activeTopic ? (
                <div className="space-y-3 text-xs">
                  <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60">
                    <p className="font-bold text-slate-500 uppercase text-[10px]">Study Material Notes</p>
                    <p className="mt-1 text-slate-700 dark:text-slate-200 leading-relaxed">{activeTopic.study_material_notes}</p>
                  </div>
                  {activeTopic.key_formulas && (
                    <div className="p-3 rounded-2xl bg-blue-500/10 border border-blue-500/20">
                      <p className="font-bold text-blue-500 uppercase text-[10px]">Key Formulas &amp; Facts</p>
                      <p className="mt-1 font-mono text-xs">{activeTopic.key_formulas}</p>
                    </div>
                  )}
                  {activeTopic.practiceQuestions?.length > 0 && (
                    <div className="space-y-2">
                      <p className="font-bold text-violet-500 uppercase text-[10px]">Topic Concept Questions</p>
                      {activeTopic.practiceQuestions.map((pq: any, i: number) => (
                        <div key={i} className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 space-y-1">
                          <p className="font-bold">{pq.q}</p>
                          <p className="text-emerald-500 font-semibold">Answer: {pq.answer}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-xs text-slate-500">Click any topic on the left to inspect study notes, key formulas, and practice questions.</p>
              )}
            </div>

            <div className="glass-panel rounded-3xl p-5 space-y-2.5">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-violet-500">
                Connected Study PDFs &amp; Tests
              </h3>
              {activeSubject.relatedMaterials?.map((m: any) => (
                <button
                  key={m.id}
                  onClick={() => onOpenPdf({ title: m.title, fileUrl: `/api/library/${m.id}/file`, subtitle: m.category })}
                  className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-blue-500/10 text-left text-xs font-bold"
                >
                  <span className="truncate">{m.title}</span>
                  <Eye className="w-4 h-4 text-blue-500 shrink-0" />
                </button>
              ))}
              {activeSubject.relatedTests?.map((t: any) => (
                <button
                  key={t.id}
                  onClick={() => onNavigate('tests')}
                  className="w-full flex items-center justify-between p-2.5 rounded-xl bg-emerald-500/10 text-left text-xs font-bold text-emerald-600 dark:text-emerald-300"
                >
                  <span>Test: {t.title} ({t.total_marks}M)</span>
                  <span>Open →</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const LibraryView: React.FC<{
  onOpenPdf: (pdf: { title: string; fileUrl: string; subtitle?: string }) => void;
}> = ({ onOpenPdf }) => {
  const { user, realtimeTick } = useAuth();
  const isStaff = user?.role === 'admin' || user?.role === 'teacher';

  const [resources, setResources] = useState<any[]>([]);
  const [board, setBoard] = useState('ALL');
  const [classLevel, setClassLevel] = useState('ALL');
  const [category, setCategory] = useState('ALL');
  const [q, setQ] = useState('');
  const [showUpload, setShowUpload] = useState(false);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [msg, setMsg] = useState('');

  const [form, setForm] = useState({
    title: '',
    category: 'NCERT Textbooks',
    board: 'CBSE',
    classLevel: 'Class 10',
    subject: 'Mathematics',
    chapter: 'Full Book',
    academicYear: '2026',
  });

  const load = async () => {
    const params = new URLSearchParams();
    if (board !== 'ALL') params.set('board', board);
    if (classLevel !== 'ALL') params.set('classLevel', classLevel);
    if (category !== 'ALL') params.set('category', category);
    if (q.trim()) params.set('q', q.trim());
    const res = await apiFetch(`/api/library?${params.toString()}`);
    setResources(res.resources);
  };

  useEffect(() => {
    load().catch(() => {});
  }, [board, classLevel, category, q, realtimeTick]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pdfFile) {
      setMsg('Please choose a PDF file to upload.');
      return;
    }
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    fd.append('file', pdfFile);
    await apiFetch('/api/library', { method: 'POST', body: fd });
    setShowUpload(false);
    setPdfFile(null);
    setForm({ ...form, title: '' });
    setMsg('PDF uploaded and students/parents notified!');
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold font-display">NCERT &amp; BSEB Digital Library</h1>
          <p className="text-xs text-slate-500">All 11 study material categories with live PDF viewing &amp; direct download</p>
        </div>
        {isStaff && (
          <button
            type="button"
            onClick={() => setShowUpload(!showUpload)}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-extrabold"
          >
            <Upload className="w-4 h-4" />
            <span>Upload Book / Notes PDF</span>
          </button>
        )}
      </div>

      {msg && <div className="p-3 rounded-xl bg-emerald-500/15 text-xs font-bold text-emerald-500">{msg}</div>}

      {showUpload && isStaff && (
        <form onSubmit={handleUpload} className="glass-panel rounded-3xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input required placeholder="Book / Material Title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="sm:col-span-2 px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold">
            {LIBRARY_CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
          </select>
          <select value={form.board} onChange={(e) => setForm({ ...form, board: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold">
            <option value="CBSE">NCERT / CBSE</option>
            <option value="BSEB">BSEB</option>
          </select>
          <select value={form.classLevel} onChange={(e) => setForm({ ...form, classLevel: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold">
            {CLASS_LEVELS.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <input required placeholder="Subject *" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <input placeholder="Chapter" value={form.chapter} onChange={(e) => setForm({ ...form, chapter: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <input placeholder="Academic Year" value={form.academicYear} onChange={(e) => setForm({ ...form, academicYear: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <input type="file" accept=".pdf,application/pdf" required onChange={(e) => setPdfFile(e.target.files?.[0] || null)} className="sm:col-span-2 lg:col-span-3 text-xs" />
          <button type="submit" className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold">Publish PDF</button>
        </form>
      )}

      {/* Search & Filters */}
      <div className="glass-panel rounded-3xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search book, subject, chapter..." className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
        </div>
        <select value={board} onChange={(e) => setBoard(e.target.value)} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold">
          <option value="ALL">All Boards (CBSE &amp; BSEB)</option>
          <option value="CBSE">NCERT / CBSE</option>
          <option value="BSEB">BSEB Bihar Board</option>
        </select>
        <select value={classLevel} onChange={(e) => setClassLevel(e.target.value)} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold">
          <option value="ALL">All Classes (1–12)</option>
          {CLASS_LEVELS.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold">
          <option value="ALL">All 11 Categories</option>
          {LIBRARY_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {resources.map((r) => (
          <div key={r.id} className="glass-card rounded-3xl p-5 flex flex-col justify-between space-y-3">
            <div className="space-y-1.5">
              <div className="flex flex-wrap gap-1.5">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-500">{r.category}</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-500">{r.board} • {r.class_level}</span>
              </div>
              <h3 className="text-sm font-extrabold">{r.title}</h3>
              <p className="text-xs text-slate-500">{r.subject} • {r.chapter}</p>
              <p className="text-[11px] text-slate-400">Year: {r.academic_year} • Uploaded: {r.upload_date} • {r.file_size_kb} KB</p>
            </div>
            <div className="flex items-center gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => onOpenPdf({ title: r.title, fileUrl: `/api/library/${r.id}/file`, subtitle: `${r.board} • ${r.class_level} • ${r.subject}` })}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>View PDF</span>
              </button>
              <a
                href={authFileUrl(`/api/library/${r.id}/file`, true)}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-emerald-500/20 text-xs font-bold"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const PyqView: React.FC<{
  onOpenPdf: (pdf: { title: string; fileUrl: string; subtitle?: string }) => void;
}> = ({ onOpenPdf }) => {
  const { user, realtimeTick } = useAuth();
  const isStaff = user?.role === 'admin' || user?.role === 'teacher';

  const [papers, setPapers] = useState<any[]>([]);
  const [board, setBoard] = useState('ALL');
  const [classLevel, setClassLevel] = useState('ALL');
  const [paperType, setPaperType] = useState('ALL');
  const [year, setYear] = useState('ALL');
  const [solved, setSolved] = useState('ALL');
  const [showUpload, setShowUpload] = useState(false);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [form, setForm] = useState({
    title: '',
    paperType: 'BSEB Class 10 PYQs',
    board: 'BSEB',
    classLevel: 'Class 10',
    subject: 'Mathematics',
    chapter: 'Full Syllabus',
    academicYear: '2026',
    isSolved: 'true',
  });

  const load = async () => {
    const params = new URLSearchParams();
    if (board !== 'ALL') params.set('board', board);
    if (classLevel !== 'ALL') params.set('classLevel', classLevel);
    if (paperType !== 'ALL') params.set('paperType', paperType);
    if (year !== 'ALL') params.set('year', year);
    if (solved !== 'ALL') params.set('solved', solved);
    const res = await apiFetch(`/api/pyqs?${params.toString()}`);
    setPapers(res.papers);
  };

  useEffect(() => {
    load().catch(() => {});
  }, [board, classLevel, paperType, year, solved, realtimeTick]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pdfFile) return;
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    fd.append('file', pdfFile);
    await apiFetch('/api/pyqs', { method: 'POST', body: fd });
    setShowUpload(false);
    setPdfFile(null);
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold font-display">Previous Year Question Papers (PYQ Vault)</h1>
          <p className="text-xs text-slate-500">BSEB Class 10 &amp; 12 PYQs, NCERT practice sets, solved/unsolved &amp; year-wise downloadable PDFs</p>
        </div>
        {isStaff && (
          <button
            type="button"
            onClick={() => setShowUpload(!showUpload)}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-violet-600 text-white text-xs font-extrabold"
          >
            <Upload className="w-4 h-4" />
            <span>Upload PYQ Paper</span>
          </button>
        )}
      </div>

      {showUpload && isStaff && (
        <form onSubmit={handleUpload} className="glass-panel rounded-3xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input required placeholder="PYQ Paper Title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="sm:col-span-2 px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <select value={form.paperType} onChange={(e) => setForm({ ...form, paperType: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold">
            {PYQ_PAPER_TYPES.map((pt) => <option key={pt} value={pt}>{pt}</option>)}
          </select>
          <select value={form.board} onChange={(e) => setForm({ ...form, board: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold">
            <option value="BSEB">BSEB</option>
            <option value="CBSE">NCERT / CBSE</option>
          </select>
          <select value={form.classLevel} onChange={(e) => setForm({ ...form, classLevel: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold">
            {CLASS_LEVELS.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <input required placeholder="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <input required placeholder="Year (e.g. 2025)" value={form.academicYear} onChange={(e) => setForm({ ...form, academicYear: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs" />
          <select value={form.isSolved} onChange={(e) => setForm({ ...form, isSolved: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold">
            <option value="true">Solved Paper</option>
            <option value="false">Unsolved Paper</option>
          </select>
          <input type="file" accept=".pdf,application/pdf" required onChange={(e) => setPdfFile(e.target.files?.[0] || null)} className="sm:col-span-3 text-xs" />
          <button type="submit" className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold">Save PYQ</button>
        </form>
      )}

      {/* PYQ Filters */}
      <div className="glass-panel rounded-3xl p-4 grid grid-cols-2 lg:grid-cols-5 gap-3">
        <select value={paperType} onChange={(e) => setPaperType(e.target.value)} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold">
          <option value="ALL">All Paper Types</option>
          {PYQ_PAPER_TYPES.map((pt) => <option key={pt} value={pt}>{pt}</option>)}
        </select>
        <select value={board} onChange={(e) => setBoard(e.target.value)} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold">
          <option value="ALL">All Boards</option>
          <option value="BSEB">BSEB</option>
          <option value="CBSE">NCERT / CBSE</option>
        </select>
        <select value={classLevel} onChange={(e) => setClassLevel(e.target.value)} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold">
          <option value="ALL">All Classes</option>
          {CLASS_LEVELS.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={year} onChange={(e) => setYear(e.target.value)} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold">
          <option value="ALL">All Years</option>
          {['2026', '2025', '2024', '2023', '2022', '2021'].map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
        <select value={solved} onChange={(e) => setSolved(e.target.value)} className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold">
          <option value="ALL">Solved &amp; Unsolved</option>
          <option value="1">Solved Papers</option>
          <option value="0">Unsolved Papers</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {papers.map((p) => (
          <div key={p.id} className="glass-card rounded-3xl p-5 space-y-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-500">{p.paper_type}</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-500">{p.board} • {p.class_level} • {p.academic_year}</span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${p.is_solved ? 'bg-emerald-500/15 text-emerald-500' : 'bg-amber-500/15 text-amber-500'}`}>
                {p.is_solved ? 'Solved' : 'Unsolved'}
              </span>
            </div>
            <h3 className="text-sm font-extrabold">{p.title}</h3>
            <p className="text-xs text-slate-500">{p.subject} • {p.chapter}</p>
            <div className="flex items-center gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => onOpenPdf({ title: p.title, fileUrl: `/api/pyqs/${p.id}/file`, subtitle: `${p.board} • ${p.class_level} • ${p.academic_year}` })}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>View Paper PDF</span>
              </button>
              <a
                href={authFileUrl(`/api/pyqs/${p.id}/file`, true)}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
