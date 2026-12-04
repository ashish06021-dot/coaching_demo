import React, { useCallback, useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  MessageSquareHeart,
  QrCode,
  Share2,
  Star,
  Trash2,
} from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';

interface ReviewItem {
  id: string;
  reviewer_name: string;
  reviewer_role: string;
  rating: number;
  feedback: string;
  suggestions?: string | null;
  created_at: string;
}

export const ReviewsView: React.FC = () => {
  const { user, isDemoSession, realtimeTick } = useAuth();
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [total, setTotal] = useState(0);
  const [avgRating, setAvgRating] = useState(0);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [starFilter, setStarFilter] = useState<number>(0);

  const reviewUrl = typeof window !== 'undefined' ? `${window.location.origin}/review` : '/review';
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    `Hello! Please share your review and feedback for Coaching Demo here: ${reviewUrl}`
  )}`;

  useEffect(() => {
    QRCode.toDataURL(reviewUrl, {
      width: 220,
      margin: 2,
      color: { dark: '#020617', light: '#ffffff' },
    })
      .then((url) => setQrDataUrl(url))
      .catch(() => {});
  }, [reviewUrl]);

  const loadReviews = useCallback(async () => {
    if (user?.role !== 'admin') {
      setLoading(false);
      return;
    }
    try {
      const data = await apiFetch<{ reviews: ReviewItem[]; total: number; avgRating: number }>('/api/admin/reviews');
      setReviews(data.reviews || []);
      setTotal(data.total || 0);
      setAvgRating(data.avgRating || 0);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [user?.role]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews, realtimeTick]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(reviewUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiFetch(`/api/admin/reviews/${id}`, { method: 'DELETE' });
      setReviews((prev) => prev.filter((r) => r.id !== id));
      setTotal((prev) => Math.max(0, prev - 1));
    } catch {
      // ignore
    }
  };

  const visibleReviews = starFilter === 0 ? reviews : reviews.filter((r) => r.rating === starFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold font-display flex items-center gap-2">
            <MessageSquareHeart className="w-6 h-6 text-cyan-400" />
            <span>Student &amp; Client Review System</span>
          </h1>
          <p className="text-xs text-slate-500">
            Share the review link or QR code on WhatsApp to collect ratings, written feedback &amp; suggestions
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href="/review"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white text-xs font-extrabold shadow-glow-blue"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Review Us</span>
          </a>
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-200 dark:bg-white/10 text-xs font-extrabold"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4 text-cyan-400" />}
            <span>{copied ? 'Copied Review Link!' : 'Copy Review Link'}</span>
          </button>
        </div>
      </div>

      {/* Shareable Review Link + WhatsApp + QR Code Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 glass-panel rounded-3xl p-6 space-y-4">
          <h2 className="text-sm font-extrabold font-display flex items-center gap-2">
            <Share2 className="w-4 h-4 text-cyan-400" />
            <span>Shareable Coaching Review Page Link</span>
          </h2>
          <div className="p-3.5 rounded-2xl bg-slate-100 dark:bg-slate-900/70 border border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-2">
            <code className="text-xs font-mono text-cyan-600 dark:text-cyan-300 break-all">{reviewUrl}</code>
            <button
              type="button"
              onClick={handleCopy}
              className="px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-bold flex items-center gap-1 shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Link'}</span>
            </button>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold transition"
            >
              <Share2 className="w-4 h-4" />
              <span>Share on WhatsApp</span>
            </a>
            <a
              href="/review"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-200 dark:bg-white/10 text-xs font-bold"
            >
              <ExternalLink className="w-4 h-4 text-cyan-400" />
              <span>Open Mobile Review Page</span>
            </a>
          </div>
          {user?.role === 'admin' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10">
                <p className="text-xs text-slate-500">Total Reviews</p>
                <p className="text-2xl font-extrabold font-display mt-0.5">{total}</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10">
                <p className="text-xs text-slate-500">Average Rating</p>
                <p className="text-2xl font-extrabold font-display text-amber-400 mt-0.5 flex items-center gap-1">
                  <span>{avgRating || '—'}</span>
                  <Star className="w-5 h-5 fill-amber-400" />
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 col-span-2 sm:col-span-1">
                <p className="text-xs text-slate-500">5-Star Reviews</p>
                <p className="text-2xl font-extrabold font-display text-emerald-400 mt-0.5">
                  {reviews.filter((r) => r.rating === 5).length}
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-4 glass-panel rounded-3xl p-6 flex flex-col items-center justify-center text-center space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-cyan-400">
            <QrCode className="w-4 h-4" />
            <span>SCAN QR TO REVIEW</span>
          </div>
          {qrDataUrl ? (
            <img src={qrDataUrl} alt="Review Page QR Code" className="w-40 h-40 rounded-2xl border border-white/20 bg-white p-1.5" />
          ) : (
            <div className="w-40 h-40 rounded-2xl bg-slate-200 dark:bg-white/10 flex items-center justify-center text-xs">
              Generating QR...
            </div>
          )}
          {qrDataUrl && (
            <a
              href={qrDataUrl}
              download="coaching-demo-review-qr.png"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-bold"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download QR</span>
            </a>
          )}
        </div>
      </div>

      {/* Admin Submitted Reviews List */}
      {user?.role === 'admin' && (
        <div className="glass-panel rounded-3xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold font-display">Submitted Client &amp; Student Reviews ({visibleReviews.length})</h2>
            <div className="flex flex-wrap gap-1.5">
              {[0, 5, 4, 3, 2, 1].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStarFilter(s)}
                  className={`px-2.5 py-1 rounded-xl text-xs font-bold ${
                    starFilter === s
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {s === 0 ? 'All' : `${s}★`}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <p className="text-xs text-slate-500">Loading submitted reviews...</p>
          ) : visibleReviews.length === 0 ? (
            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-white/[0.02] text-center text-xs text-slate-500">
              No reviews submitted yet. Share the link or scan the QR code above to submit the first review!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {visibleReviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-extrabold">{rev.reviewer_name}</p>
                      <p className="text-[11px] text-slate-500">
                        {rev.reviewer_role} • {rev.created_at}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star
                            key={n}
                            className={`w-3.5 h-3.5 ${
                              n <= rev.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-500'
                            }`}
                          />
                        ))}
                      </div>
                      {!isDemoSession && (
                        <button
                          type="button"
                          onClick={() => handleDelete(rev.id)}
                          className="p-1 rounded-lg bg-rose-500/15 text-rose-400 hover:bg-rose-500/25"
                          title="Delete review"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">{rev.feedback}</p>
                  {rev.suggestions && (
                    <p className="text-[11px] text-cyan-600 dark:text-cyan-300 bg-cyan-500/10 px-2.5 py-1.5 rounded-xl">
                      <strong>Suggestion:</strong> {rev.suggestions}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
