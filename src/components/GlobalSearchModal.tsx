import React, { useEffect, useState } from 'react';
import { Search, X, BookOpen, FileText, Award, ArrowRight } from 'lucide-react';
import { apiFetch } from '../api/client';
import type { PanelTab } from '../types/coaching';

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (tab: PanelTab) => void;
  onOpenPdf: (pdf: { title: string; fileUrl: string; subtitle?: string }) => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  open,
  onClose,
  onNavigate,
  onOpenPdf,
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{ syllabus: any[]; library: any[]; pyqs: any[] }>({
    syllabus: [],
    library: [],
    pyqs: [],
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || !query.trim()) {
      setResults({ syllabus: [], library: [], pyqs: [] });
      return;
    }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await apiFetch(`/api/search?q=${encodeURIComponent(query.trim())}`);
        setResults(data);
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [query, open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-start justify-center pt-16 px-4">
      <div className="w-full max-w-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-blue-500/30 rounded-3xl shadow-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3">
          <Search className="w-5 h-5 text-blue-500 shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search syllabus chapters, NCERT/BSEB PDFs, PYQs, years..."
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-white focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-4 space-y-4">
          {loading && <p className="text-xs text-slate-500">Searching database...</p>}

          {!query.trim() && (
            <p className="text-xs text-slate-500 text-center py-6">
              Type a topic, subject, book, or year (e.g. &quot;Quadratic&quot;, &quot;History&quot;, &quot;BSEB&quot;, &quot;2025&quot;)
            </p>
          )}

          {results.syllabus.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-blue-500 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" />
                <span>Syllabus Topics</span>
              </p>
              {results.syllabus.map((s) => (
                <button
                  key={s.id}
                  onClick={() => {
                    onNavigate('syllabus');
                    onClose();
                  }}
                  className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-left transition"
                >
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">{s.topic_title}</p>
                    <p className="text-[11px] text-slate-500">
                      {s.board} • {s.class_level} • {s.subject_name} ({s.chapter_title})
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400" />
                </button>
              ))}
            </div>
          )}

          {results.library.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-violet-500 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" />
                <span>Digital Library PDFs</span>
              </p>
              {results.library.map((l) => (
                <button
                  key={l.id}
                  onClick={() => {
                    onOpenPdf({
                      title: l.title,
                      fileUrl: `/api/library/${l.id}/file`,
                      subtitle: `${l.board} • ${l.class_level} • ${l.category}`,
                    });
                    onClose();
                  }}
                  className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-violet-50 dark:hover:bg-violet-950/40 text-left transition"
                >
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">{l.title}</p>
                    <p className="text-[11px] text-slate-500">
                      {l.board} • {l.class_level} • {l.category}
                    </p>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-violet-500/15 text-violet-500">
                    Open PDF
                  </span>
                </button>
              ))}
            </div>
          )}

          {results.pyqs.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-500 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5" />
                <span>PYQ Papers</span>
              </p>
              {results.pyqs.map((p) => (
                <button
                  key={p.id}
                  onClick={() => {
                    onOpenPdf({
                      title: p.title,
                      fileUrl: `/api/pyqs/${p.id}/file`,
                      subtitle: `${p.board} • ${p.class_level} • ${p.academic_year}`,
                    });
                    onClose();
                  }}
                  className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-left transition"
                >
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">{p.title}</p>
                    <p className="text-[11px] text-slate-500">
                      {p.paper_type} • {p.academic_year}
                    </p>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-500">
                    View Paper
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
