import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Check,
  Copy,
  Cpu,
  GraduationCap,
  KeyRound,
  Layers,
  Lock,
  Mail,
  ShieldCheck,
  Star,
  Users,
  Zap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { NeuralCanvas } from './futuristic/NeuralCanvas';
import { HoloRobotCore, MiniRobotEmblem } from './futuristic/HoloRobotCore';

type PanelChoice = 'teacher' | 'student' | 'parent';

export const LoginScreen: React.FC = () => {
  const { login, enterDemoAccount, demoState } = useAuth();
  const authBoxRef = useRef<HTMLDivElement>(null);
  const [panel, setPanel] = useState<PanelChoice>('teacher');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [copiedReviewLink, setCopiedReviewLink] = useState(false);

  const handleCopyReviewLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/review`);
      setCopiedReviewLink(true);
      setTimeout(() => setCopiedReviewLink(false), 2000);
    } catch {
      // ignore
    }
  };

  if (demoState.mode === 'blocked') {
    return (
      <div className="min-h-screen bg-[#02040a] grid-backdrop text-white relative overflow-hidden flex items-center justify-center p-4">
        <div className="absolute inset-0">
          <NeuralCanvas density={36} />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#02040a]/60 to-[#02040a]" />
        </div>
        <div className="relative z-10 max-w-lg w-full cyber-corners servo-rail rounded-3xl bg-gradient-to-b from-[#0b1633]/95 via-[#060d22]/95 to-[#030612] border border-rose-500/45 p-7 sm:p-9 text-center space-y-5 shadow-[0_24px_80px_rgba(244,63,94,0.2)] backdrop-blur-2xl">
          <div className="w-16 h-16 rounded-2xl bg-rose-500/15 border border-rose-400/40 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-8 h-8 text-rose-400" />
          </div>
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/15 border border-rose-400/35 text-[11px] font-mono font-bold text-rose-300">
              <span>ACCESS LOCKED • DEMO LINK EXPIRED</span>
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-white">
              Demo Link Limit Reached
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              {demoState.blockReason || 'This limited demo link can no longer be opened.'}
            </p>
            <p className="text-xs text-cyan-300/90 font-medium">
              Is demo link se maximum opens ki limit poori ho chuki hai. Naya demo link pane ke liye administrator se sampark karein.
            </p>
          </div>
          {demoState.maxOpens !== undefined && (
            <div className="p-3.5 rounded-2xl bg-[#030714] border border-white/10 text-xs font-mono flex items-center justify-between">
              <span className="text-slate-400">Link Usage Count</span>
              <span className="font-bold text-rose-300">
                {demoState.opensCount ?? demoState.maxOpens} / {demoState.maxOpens} Opens Used
              </span>
            </div>
          )}
        </div>
      </div>
    );
  }

  const selectPanel = (choice: PanelChoice, scroll = false) => {
    setPanel(choice);
    setError('');
    if (scroll) {
      authBoxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password, panel);
    } catch (err: any) {
      setError(err.message || 'Sign in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickDemoEnter = async (accEmail: string) => {
    setError('');
    setSubmitting(true);
    try {
      await enterDemoAccount(accEmail, panel);
    } catch (err: any) {
      setError(err.message || 'Demo login failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const canQuickEnter =
    (demoState.mode === 'granted' || Boolean(demoState.localDemoEnabled)) && Boolean(demoState.accounts);
  const quickAccounts = canQuickEnter && demoState.accounts ? demoState.accounts[panel] || [] : [];

  const portals: {
    id: PanelChoice;
    title: string;
    subtitle: string;
    badge: string;
    icon: React.ComponentType<{ className?: string }>;
    borderGlow: string;
    orbGradient: string;
    ctaLabel: string;
  }[] = [
    {
      id: 'teacher',
      title: 'Teacher Portal',
      subtitle: 'Command Center for Class 1–12 Syllabus CMS, Attendance, Timetable, Exams & Analytics.',
      badge: 'COMMAND ENGINE',
      icon: Cpu,
      borderGlow: 'hover:border-violet-400/60 hover:shadow-glow-violet',
      orbGradient: 'from-blue-600 via-indigo-600 to-violet-600',
      ctaLabel: 'Launch Teacher Command',
    },
    {
      id: 'student',
      title: 'Student Portal',
      subtitle: 'Mission-based Learning Cockpit with NCERT/BSEB Books, PYQs, Online Tests & AI Tutor.',
      badge: 'NEURAL COCKPIT',
      icon: GraduationCap,
      borderGlow: 'hover:border-cyan-400/60 hover:shadow-glow-cyan',
      orbGradient: 'from-cyan-500 via-blue-600 to-indigo-600',
      ctaLabel: 'Enter Student Cockpit',
    },
    {
      id: 'parent',
      title: 'Parent Portal',
      subtitle: 'Real-Time Academic Telemetry: Live Attendance, Subject Marks, Homework & Fee Receipts.',
      badge: 'TRUST TELEMETRY',
      icon: ShieldCheck,
      borderGlow: 'hover:border-emerald-400/60 hover:shadow-glow-emerald',
      orbGradient: 'from-emerald-500 via-teal-600 to-blue-600',
      ctaLabel: 'Open Parent Monitor',
    },
  ];

  const activePortal = portals.find((p) => p.id === panel)!;

  return (
    <div className="min-h-screen bg-[#02040a] grid-backdrop text-white relative overflow-hidden">
      {/* Animated Neural Network Canvas Backdrop */}
      <div className="absolute inset-0 h-[780px]">
        <NeuralCanvas density={48} />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#02040a]/40 to-[#02040a]" />
      </div>

      {/* Top Glass Robotics Header */}
      <header className="relative z-20 max-w-7xl mx-auto px-4 sm:px-8 pt-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#07122b] border border-cyan-400/45 flex items-center justify-center shadow-glow-cyan">
            <MiniRobotEmblem className="w-9 h-9" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display font-extrabold text-base sm:text-lg tracking-wider text-white">
                COACHING DEMO
              </span>
              <span className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-400/35 text-[9px] font-mono font-bold text-cyan-300">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>ROBOTICS OS</span>
              </span>
            </div>
            <p className="text-[10px] font-mono uppercase tracking-widest text-cyan-300">
              AI • ROBOTICS • CLASSES 1–12 COMMAND PLATFORM
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/review"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-xs font-extrabold text-amber-200 transition"
          >
            <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
            <span>Review Us</span>
          </a>
          <button
            type="button"
            onClick={handleCopyReviewLink}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-bold transition"
          >
            {copiedReviewLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-cyan-300" />}
            <span>{copiedReviewLink ? 'Copied!' : 'Copy Review Link'}</span>
          </button>
          <button
            type="button"
            onClick={() => selectPanel('teacher', true)}
            className="hidden md:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-bold transition"
          >
            <Lock className="w-3.5 h-3.5 text-cyan-400" />
            <span>Portal Sign In</span>
          </button>
          <button
            type="button"
            onClick={() => selectPanel('student', true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:opacity-95 text-xs font-extrabold shadow-glow-blue transition"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Start Learning</span>
          </button>
        </div>
      </header>

      {/* Limited Demo Status Banner (when opened via /demo/<code>) */}
      {demoState.mode === 'granted' && (
        <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-8 pt-4">
          <div className="px-4 py-2.5 rounded-2xl bg-emerald-500/15 border border-emerald-400/40 backdrop-blur-xl flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 font-bold text-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>CLIENT DEMO LINK ACTIVE: {demoState.label || 'Client Demo'}</span>
            </div>
            <div className="font-mono font-bold text-cyan-200">
              Open {demoState.opensCount} of {demoState.maxOpens} • {demoState.remaining} opens remaining
            </div>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 pt-10 pb-8 lg:pt-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-cyan-400/30 text-[11px] font-mono font-bold text-cyan-300">
            <Bot className="w-4 h-4" />
            <span>NEXT-GEN AI &amp; ROBOTICS INSPIRED EDUCATION PLATFORM</span>
          </div>

          <h1 className="text-4xl sm:text-5xl xl:text-6xl font-extrabold font-display tracking-tight leading-[1.05] bg-gradient-to-r from-white via-blue-100 to-cyan-300 bg-clip-text text-transparent">
            THE FUTURE OF LEARNING STARTS HERE
          </h1>

          <p className="text-base sm:text-xl text-slate-300 font-medium max-w-2xl leading-relaxed">
            One Intelligent Platform. Complete Learning. Unlimited Possibilities.
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => selectPanel('teacher', true)}
              className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 hover:scale-[1.02] text-sm font-extrabold shadow-glow-blue transition flex items-center gap-2"
            >
              <span>Teacher / Admin Login</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => selectPanel('student', true)}
              className="px-6 py-3.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-cyan-400/40 text-sm font-extrabold backdrop-blur-xl transition flex items-center gap-2"
            >
              <GraduationCap className="w-4 h-4 text-cyan-300" />
              <span>Student Cockpit</span>
            </button>
            <button
              type="button"
              onClick={() => selectPanel('parent', true)}
              className="px-6 py-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/15 text-sm font-bold backdrop-blur-xl transition flex items-center gap-2"
            >
              <Users className="w-4 h-4 text-emerald-400" />
              <span>Parent Portal</span>
            </button>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-2 max-w-lg">
            {[
              { metric: 'Classes 1–12', label: 'CBSE & BSEB Streams' },
              { metric: 'AETHER-X1', label: '3D Robotics Core' },
              { metric: '3 Portals', label: 'Real-Time RBAC' },
            ].map((stat) => (
              <div key={stat.metric} className="cyber-corners p-3 rounded-2xl bg-[#061028]/80 border border-cyan-400/20 backdrop-blur-md">
                <p className="text-sm font-extrabold font-display text-cyan-300">{stat.metric}</p>
                <p className="text-[11px] font-mono text-slate-400">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Large Futuristic 3D Robotics AI Visual */}
        <div className="lg:col-span-5 flex items-center justify-center">
          <HoloRobotCore variant="hero" onClick={() => selectPanel('student', true)} />
        </div>
      </section>

      {/* Three Premium Robotics Portal Cards */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 py-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {portals.map((p, idx) => {
            const selected = panel === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => selectPanel(p.id, true)}
                className={`group cyber-corners servo-rail text-left rounded-3xl p-6 bg-gradient-to-b from-[#0b1633]/95 via-[#060d22]/95 to-[#030612] border backdrop-blur-2xl transition-all duration-300 hover:-translate-y-1.5 ${
                  selected ? 'border-cyan-400/80 shadow-glow-cyan' : `border-cyan-400/20 ${p.borderGlow}`
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  {/* 3D-Inspired Robotic Pod Icon Emblem */}
                  <div className={`relative w-14 h-14 rounded-2xl bg-gradient-to-tr ${p.orbGradient} p-[1px] shadow-lg group-hover:scale-105 transition-transform`}>
                    <div className="w-full h-full rounded-2xl bg-[#040a1a]/90 backdrop-blur-xl flex items-center justify-center">
                      <p.icon className="w-7 h-7 text-cyan-300" />
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold tracking-widest px-2.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/25 text-cyan-300">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>0{idx + 1} // {p.badge}</span>
                  </span>
                </div>
                <h2 className="text-xl font-extrabold font-display text-white">{p.title}</h2>
                <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">{p.subtitle}</p>
                <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-mono font-extrabold text-cyan-300 group-hover:translate-x-1 transition-transform">
                  <span>{p.ctaLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Glassmorphic Robotics Portal Sign-In Terminal */}
      <section ref={authBoxRef} className="relative z-10 max-w-4xl mx-auto px-4 sm:px-8 pt-4 pb-16">
        <div className="cyber-corners servo-rail rounded-3xl bg-gradient-to-br from-[#091533]/95 via-[#050b1d]/95 to-[#02040a] border border-cyan-400/35 p-6 sm:p-8 shadow-[0_24px_80px_rgba(34,211,238,0.16)] backdrop-blur-2xl grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          <div className="md:col-span-7 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${activePortal.orbGradient} flex items-center justify-center`}>
                <activePortal.icon className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-[10px] font-mono uppercase tracking-widest text-cyan-300">
                  SECURE AUTHENTICATION GATEWAY
                </p>
                <h3 className="text-lg font-extrabold font-display text-white">{activePortal.title}</h3>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Account Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-cyan-400 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter email..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#030714] border border-white/15 text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-cyan-400 absolute left-3.5 top-3" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#030714] border border-white/15 text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
                  />
                </div>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs font-semibold text-rose-300">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className={`w-full py-3 rounded-xl bg-gradient-to-r ${activePortal.orbGradient} text-white font-extrabold text-sm shadow-glow-blue hover:opacity-95 transition flex items-center justify-center gap-2 disabled:opacity-60`}
              >
                <span>{submitting ? 'Authenticating...' : `Sign In to ${activePortal.title}`}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>

          <div className="md:col-span-5 space-y-2.5">
            {canQuickEnter ? (
              <>
                <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-cyan-300">
                  <Layers className="w-3.5 h-3.5" />
                  <span>
                    {demoState.mode === 'granted'
                      ? `1-Click Demo ${panel} Access`
                      : `Local ${panel} Quick Access`}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Click any profile below to enter the {panel} portal directly:
                </p>
                <div className="space-y-2">
                  {quickAccounts.map((acc) => (
                    <button
                      key={acc.email}
                      type="button"
                      disabled={submitting}
                      onClick={() => handleQuickDemoEnter(acc.email)}
                      className="w-full flex items-center justify-between p-3 rounded-2xl bg-white/[0.04] hover:bg-blue-500/15 border border-white/10 hover:border-cyan-400/40 text-left transition disabled:opacity-60"
                    >
                      <div className="min-w-0 pr-2">
                        <p className="text-xs font-extrabold text-white truncate">{acc.label}</p>
                        <p className="text-[11px] text-slate-400 truncate">
                          {acc.note} • {acc.email}
                        </p>
                      </div>
                      <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-lg bg-cyan-500/20 text-cyan-200 shrink-0">
                        Open →
                      </span>
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div className="p-4 rounded-2xl bg-white/[0.04] border border-cyan-400/25 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-cyan-300">
                  <KeyRound className="w-4 h-4" />
                  <span>PROTECTED DEMO PORTAL</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Client demo access requires a valid <strong>10-open Demo Link</strong> (<code className="text-cyan-300">/demo/...</code>).
                </p>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Institute Administrators can sign in on the left using their credentials to manage classes and generate limited client demo links.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
