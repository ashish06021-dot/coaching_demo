import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  MessageSquareHeart,
  Send,
  Share2,
  Star,
} from 'lucide-react';
import { MiniRobotEmblem } from '../components/futuristic/HoloRobotCore';
import { NeuralCanvas } from '../components/futuristic/NeuralCanvas';

export const PublicReviewView: React.FC = () => {
  const [name, setName] = useState('');
  const [role, setRole] = useState('Client / Visitor');
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [suggestions, setSuggestions] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<any>(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const shareUrl = typeof window !== 'undefined' ? `${window.location.origin}/review` : '/review';
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    `Please share your valuable feedback & rating for Coaching Demo here: ${shareUrl}`
  )}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          role,
          rating,
          feedback: feedback.trim(),
          suggestions: suggestions.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not submit review.');
      }
      setSubmitted(data.review);
    } catch (err: any) {
      setError(err.message || 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#02040a] grid-backdrop text-white relative overflow-x-hidden flex flex-col">
      <div className="absolute inset-0 h-[520px] pointer-events-none">
        <NeuralCanvas density={32} />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#02040a]/55 to-[#02040a]" />
      </div>

      <header className="relative z-10 max-w-3xl w-full mx-auto px-4 pt-5 flex items-center justify-between gap-2">
        <a
          href="/"
          className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-bold transition"
        >
          <ArrowLeft className="w-4 h-4 text-cyan-300" />
          <span>Back to Portal</span>
        </a>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-bold transition"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-cyan-300" />}
            <span>{copied ? 'Link Copied' : 'Copy Link'}</span>
          </button>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-extrabold transition"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>WhatsApp</span>
          </a>
        </div>
      </header>

      <main className="relative z-10 flex-1 max-w-2xl w-full mx-auto px-4 py-8 flex items-center justify-center">
        {submitted ? (
          <div className="w-full cyber-corners servo-rail rounded-3xl bg-gradient-to-b from-[#0b1633]/95 via-[#060d22]/95 to-[#030612] border border-emerald-400/45 p-6 sm:p-8 text-center space-y-5 shadow-[0_24px_80px_rgba(16,185,129,0.2)]">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9 text-emerald-400" />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-2xl sm:text-3xl font-extrabold font-display">Thank You for Your Review!</h1>
              <p className="text-xs sm:text-sm text-slate-300">
                Your feedback has been recorded and sent directly to the Coaching Demo team.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-[#030714] border border-white/10 text-left space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-cyan-300">{submitted.reviewer_name}</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      className={`w-4 h-4 ${
                        n <= submitted.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-600'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <p className="text-slate-200">{submitted.feedback}</p>
              {submitted.suggestions && (
                <p className="text-slate-400">
                  <strong>Suggestions:</strong> {submitted.suggestions}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                setSubmitted(null);
                setFeedback('');
                setSuggestions('');
              }}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-xs font-extrabold"
            >
              Submit Another Review
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="w-full cyber-corners servo-rail rounded-3xl bg-gradient-to-b from-[#0b1633]/95 via-[#060d22]/95 to-[#030612] border border-cyan-400/35 p-5 sm:p-8 space-y-5 shadow-[0_24px_80px_rgba(34,211,238,0.16)]"
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#07122b] border border-cyan-400/45 flex items-center justify-center shrink-0">
                <MiniRobotEmblem className="w-9 h-9" />
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-300">
                  COACHING DEMO • STUDENT &amp; CLIENT FEEDBACK
                </span>
                <h1 className="text-xl sm:text-2xl font-extrabold font-display flex items-center gap-2">
                  <MessageSquareHeart className="w-5 h-5 text-cyan-400" />
                  <span>Review Our Coaching Platform</span>
                </h1>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-2">
                Star Rating <span className="text-amber-400">*</span>
              </label>
              <div className="flex items-center gap-2 sm:gap-3">
                {[1, 2, 3, 4, 5].map((star) => {
                  const active = star <= (hoverRating || rating);
                  return (
                    <button
                      key={star}
                      type="button"
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setRating(star)}
                      aria-label={`Rate ${star} stars`}
                      className="p-2 rounded-xl bg-[#030714] border border-white/10 hover:border-amber-400/50 transition"
                    >
                      <Star
                        className={`w-7 h-7 sm:w-8 sm:h-8 transition ${
                          active ? 'text-amber-400 fill-amber-400 scale-105' : 'text-slate-600'
                        }`}
                      />
                    </button>
                  );
                })}
                <span className="text-xs font-mono font-bold text-amber-300 ml-1">{rating} / 5</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Your Name <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name or leave blank"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#030714] border border-white/15 text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">I am a</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#030714] border border-white/15 text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
                >
                  <option value="Client / Visitor">Client / Institute Owner</option>
                  <option value="Student">Student</option>
                  <option value="Parent">Parent</option>
                  <option value="Teacher">Teacher</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Written Feedback <span className="text-rose-400">*</span>
              </label>
              <textarea
                required
                rows={3}
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="How was your experience with Coaching Demo design, features, and usability?"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#030714] border border-white/15 text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Suggestions for Improvement <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <textarea
                rows={2}
                value={suggestions}
                onChange={(e) => setSuggestions(e.target.value)}
                placeholder="Any features, design updates, or improvements you would like to see?"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#030714] border border-white/15 text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
              />
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs font-semibold text-rose-300">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 text-white font-extrabold text-sm shadow-glow-blue hover:opacity-95 transition flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? 'Submitting Review...' : 'Submit Review'}</span>
            </button>
          </form>
        )}
      </main>
    </div>
  );
};
