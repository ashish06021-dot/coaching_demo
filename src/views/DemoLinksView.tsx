import React, { useCallback, useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Link2,
  Plus,
  Power,
  RotateCcw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { apiFetch } from '../api/client';
import type { DemoLinkRecord } from '../types/coaching';

export const DemoLinksView: React.FC = () => {
  const [links, setLinks] = useState<DemoLinkRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [label, setLabel] = useState('Client Demo');
  const [maxOpens, setMaxOpens] = useState(10);
  const [creating, setCreating] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const loadLinks = useCallback(async () => {
    setError('');
    try {
      const data = await apiFetch<{ links: DemoLinkRecord[] }>('/api/admin/demo-links');
      setLinks(data.links || []);
    } catch (err: any) {
      setError(err.message || 'Unable to load demo links.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLinks();
  }, [loadLinks]);

  const buildShareUrl = (code: string) => `${window.location.origin}/demo/${code}`;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setError('');
    try {
      const data = await apiFetch<{ link: DemoLinkRecord }>('/api/admin/demo-links', {
        method: 'POST',
        body: JSON.stringify({ label: label.trim() || 'Client Demo', maxOpens }),
      });
      setLinks((prev) => [data.link, ...prev]);
      setLabel('Client Demo');
    } catch (err: any) {
      setError(err.message || 'Failed to create demo link.');
    } finally {
      setCreating(false);
    }
  };

  const handleCopy = async (link: DemoLinkRecord) => {
    try {
      await navigator.clipboard.writeText(buildShareUrl(link.code));
      setCopiedId(link.id);
      setTimeout(() => setCopiedId((curr) => (curr === link.id ? null : curr)), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleUpdate = async (id: string, patch: { isActive?: boolean; reset?: boolean }) => {
    setError('');
    try {
      const data = await apiFetch<{ link: DemoLinkRecord }>(`/api/admin/demo-links/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
      setLinks((prev) => prev.map((item) => (item.id === id ? data.link : item)));
    } catch (err: any) {
      setError(err.message || 'Failed to update demo link.');
    }
  };

  const handleDelete = async (id: string) => {
    setError('');
    try {
      await apiFetch(`/api/admin/demo-links/${id}`, { method: 'DELETE' });
      setLinks((prev) => prev.filter((item) => item.id !== id));
    } catch (err: any) {
      setError(err.message || 'Failed to delete demo link.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold font-display flex items-center gap-2">
          <Link2 className="w-6 h-6 text-cyan-400" />
          <span>Limited Client Demo Links (Max 10 Opens)</span>
        </h1>
        <p className="text-xs text-slate-500">
          Generate shareable client demo URLs. Each link automatically stops working once its max open limit (default 10) is reached.
        </p>
      </div>

      <form onSubmit={handleCreate} className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2 text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider">
          <ShieldCheck className="w-4 h-4" />
          <span>Create New Shareable Client Link</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-6">
            <label className="block text-xs font-bold mb-1">Client / Demo Label</label>
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="e.g., Client 1 - Patna Coaching"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-sm"
            />
          </div>
          <div className="md:col-span-3">
            <label className="block text-xs font-bold mb-1">Max Opens Allowed</label>
            <input
              type="number"
              min={1}
              max={1000}
              value={maxOpens}
              onChange={(e) => setMaxOpens(Number(e.target.value) || 10)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-sm font-mono"
            />
          </div>
          <div className="md:col-span-3">
            <button
              type="submit"
              disabled={creating}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-extrabold text-sm shadow-glow-blue flex items-center justify-center gap-1.5 disabled:opacity-60"
            >
              <Plus className="w-4 h-4" />
              <span>{creating ? 'Creating...' : 'Generate Link'}</span>
            </button>
          </div>
        </div>
        {error && (
          <p className="text-xs font-semibold text-rose-400">{error}</p>
        )}
      </form>

      <div className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold font-display">Generated Client Links ({links.length})</h2>
        </div>

        {loading ? (
          <p className="text-xs text-slate-500 py-4">Loading demo links...</p>
        ) : links.length === 0 ? (
          <p className="text-xs text-slate-500 py-4">
            No demo links created yet. Click <strong>Generate Link</strong> above to create a 10-open client link.
          </p>
        ) : (
          <div className="space-y-3">
            {links.map((link) => {
              const exhausted = link.opens_count >= link.max_opens;
              const disabled = link.is_active !== 1;
              const remaining = Math.max(0, link.max_opens - link.opens_count);
              const pct = Math.min(100, Math.round((link.opens_count / Math.max(1, link.max_opens)) * 100));
              const shareUrl = buildShareUrl(link.code);

              return (
                <div
                  key={link.id}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-extrabold">{link.label}</span>
                        {disabled ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-slate-500/20 text-slate-400">
                            DISABLED
                          </span>
                        ) : exhausted ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-rose-500/20 text-rose-400">
                            LIMIT REACHED ({link.opens_count}/{link.max_opens})
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-400">
                            ACTIVE • {remaining} OPENS LEFT
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-mono text-cyan-500 dark:text-cyan-300 break-all">{shareUrl}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleCopy(link)}
                        className="px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-bold flex items-center gap-1"
                      >
                        {copiedId === link.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedId === link.id ? 'Copied' : 'Copy URL'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleUpdate(link.id, { reset: true, isActive: true })}
                        className="px-2.5 py-1.5 rounded-xl bg-slate-200 dark:bg-white/10 text-xs font-bold flex items-center gap-1"
                        title="Reset open count to 0"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reset</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleUpdate(link.id, { isActive: disabled })}
                        className="px-2.5 py-1.5 rounded-xl bg-slate-200 dark:bg-white/10 text-xs font-bold flex items-center gap-1"
                      >
                        <Power className="w-3.5 h-3.5" />
                        <span>{disabled ? 'Enable' : 'Disable'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(link.id)}
                        className="p-1.5 rounded-xl bg-rose-500/15 text-rose-400 hover:bg-rose-500/25"
                        title="Delete link"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="h-2 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          exhausted ? 'bg-rose-500' : 'bg-gradient-to-r from-cyan-400 to-blue-500'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[11px] font-mono text-slate-500">
                      <span>Used: {link.opens_count} / {link.max_opens} opens</span>
                      <span>{link.last_opened_at ? `Last opened: ${link.last_opened_at} UTC` : 'Not opened yet'}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
