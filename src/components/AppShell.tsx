import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  Bell,
  BookOpen,
  Bot,
  Calendar,
  Check,
  CheckSquare,
  ClipboardCheck,
  Copy,
  CreditCard,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Link2,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  Search,
  Settings,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Sun,
  Target,
  Trophy,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { MiniRobotEmblem } from './futuristic/HoloRobotCore';
import type { PanelTab } from '../types/coaching';

interface NavItem {
  id: PanelTab;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

export function getNavForRole(role: string, isDemoSession = false): NavItem[] {
  if (role === 'admin' || role === 'teacher') {
    const items: NavItem[] = [
      { id: 'overview', label: 'Overview', shortLabel: 'Overview', icon: LayoutDashboard },
      { id: 'teachers', label: 'My Classes', shortLabel: 'Classes', icon: UserCheck },
      { id: 'students', label: 'Students', shortLabel: 'Students', icon: Users },
      { id: 'attendance', label: 'Attendance', shortLabel: 'Attend', icon: CheckSquare },
      { id: 'schedules', label: 'Timetable', shortLabel: 'Timetable', icon: Calendar },
      { id: 'study-planner', label: 'Study Materials', shortLabel: 'Materials', icon: Target },
      { id: 'syllabus', label: 'Syllabus CMS (1–12)', shortLabel: 'Syllabus', icon: BookOpen },
      { id: 'homework', label: 'Homework', shortLabel: 'HW', icon: ClipboardCheck },
      { id: 'library', label: 'Digital Library', shortLabel: 'Library', icon: FileText },
      { id: 'pyqs', label: 'PYQ Management', shortLabel: 'PYQs', icon: Sparkles },
      { id: 'tests', label: 'Test Management', shortLabel: 'Tests', icon: Trophy },
      { id: 'competitive', label: 'Competitive Zone', shortLabel: 'Compete', icon: GraduationCap },
      { id: 'messages', label: 'Messages', shortLabel: 'Chat', icon: MessageSquare },
      { id: 'notifications', label: 'Notifications', shortLabel: 'Alerts', icon: Bell },
      { id: 'reports', label: 'Reports', shortLabel: 'Reports', icon: BarChart3 },
      { id: 'ai-tutor', label: 'AI Assistant', shortLabel: 'AI Core', icon: Bot },
      { id: 'settings', label: 'Settings', shortLabel: 'Settings', icon: Settings },
    ];
    if (role === 'admin') {
      items.splice(15, 0, { id: 'fees', label: 'Fees & Receipts', shortLabel: 'Fees', icon: CreditCard });
      items.splice(17, 0, { id: 'reviews', label: 'Client Reviews', shortLabel: 'Reviews', icon: Star });
      if (!isDemoSession) {
        items.splice(18, 0, { id: 'demo-links', label: 'Demo Links (10x)', shortLabel: 'Links', icon: Link2 });
      }
    }
    return items;
  }

  if (role === 'student') {
    return [
      { id: 'overview', label: 'Learning Cockpit', shortLabel: 'Home', icon: LayoutDashboard },
      { id: 'syllabus', label: 'My Subjects (1–12)', shortLabel: 'Subjects', icon: BookOpen },
      { id: 'library', label: 'My Digital Library', shortLabel: 'Library', icon: FileText },
      { id: 'study-planner', label: 'Daily Study Planner', shortLabel: 'Planner', icon: Target },
      { id: 'competitive', label: 'Math / Reasoning / GK', shortLabel: 'Practice', icon: GraduationCap },
      { id: 'pyqs', label: 'Previous Year Papers', shortLabel: 'PYQs', icon: Sparkles },
      { id: 'tests', label: 'Online Tests', shortLabel: 'Tests', icon: Trophy },
      { id: 'attendance', label: 'Attendance', shortLabel: 'Attend', icon: UserCheck },
      { id: 'homework', label: 'Homework', shortLabel: 'Homework', icon: ClipboardCheck },
      { id: 'results', label: 'Performance Analytics', shortLabel: 'Analytics', icon: BarChart3 },
      { id: 'schedules', label: 'Timetable', shortLabel: 'Timetable', icon: Calendar },
      { id: 'ai-tutor', label: '3D AI Tutor', shortLabel: 'AI Tutor', icon: Bot },
      { id: 'messages', label: 'Teacher Messages', shortLabel: 'Chat', icon: MessageSquare },
      { id: 'notifications', label: 'Notifications', shortLabel: 'Alerts', icon: Bell },
      { id: 'reviews', label: 'Review Us', shortLabel: 'Review', icon: Star },
    ];
  }

  // Parent
  return [
    { id: 'overview', label: 'Academic Overview', shortLabel: 'Overview', icon: LayoutDashboard },
    { id: 'attendance', label: 'Attendance & Report', shortLabel: 'Attend', icon: UserCheck },
    { id: 'results', label: 'Subject & Exam Results', shortLabel: 'Results', icon: Trophy },
    { id: 'homework', label: 'Homework Completion', shortLabel: 'Homework', icon: ClipboardCheck },
    { id: 'schedules', label: 'Upcoming Classes', shortLabel: 'Classes', icon: Calendar },
    { id: 'fees', label: 'Fee Status & Receipts', shortLabel: 'Fees', icon: CreditCard },
    { id: 'messages', label: 'Teacher Messages', shortLabel: 'Chat', icon: MessageSquare },
    { id: 'notifications', label: 'Notifications', shortLabel: 'Alerts', icon: Bell },
    { id: 'reviews', label: 'Review Us', shortLabel: 'Review', icon: Star },
  ];
}

interface AppShellProps {
  activeTab: PanelTab;
  onChangeTab: (tab: PanelTab) => void;
  onOpenSearch: () => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  activeTab,
  onChangeTab,
  onOpenSearch,
  children,
}) => {
  const {
    user,
    isDemoSession,
    demoState,
    logout,
    notifications,
    unreadCount,
    markAllNotificationsRead,
    liveToast,
    dismissToast,
    children: parentChildren,
    activeChildId,
    setActiveChildId,
  } = useAuth();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('vidyaverse_theme');
    return saved ? saved === 'dark' : true;
  });
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const [copiedReviewLink, setCopiedReviewLink] = useState(false);

  const copyReviewUrl = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/review`);
      setCopiedReviewLink(true);
      setTimeout(() => setCopiedReviewLink(false), 2000);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      localStorage.setItem('vidyaverse_theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('vidyaverse_theme', 'light');
    }
  }, [isDark]);

  useEffect(() => {
    const handler = (e: any) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (!user) return null;

  const navItems = getNavForRole(user.role, isDemoSession);
  const roleTheme =
    user.role === 'admin' || user.role === 'teacher'
      ? {
          badge: user.role === 'admin' ? 'COMMAND CENTER' : 'FACULTY HUD',
          gradient: 'from-blue-600 via-indigo-600 to-violet-600',
          pillBg: 'bg-violet-500/15 text-violet-600 dark:text-cyan-300 border-cyan-400/30',
          activeNav: 'bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 text-white shadow-glow-blue border border-cyan-400/30',
        }
      : user.role === 'student'
        ? {
            badge: 'NEURAL COCKPIT',
            gradient: 'from-cyan-500 via-blue-600 to-indigo-600',
            pillBg: 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border-cyan-400/30',
            activeNav: 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-glow-cyan border border-cyan-300/40',
          }
        : {
            badge: 'PARENT TELEMETRY',
            gradient: 'from-emerald-500 via-teal-600 to-blue-600',
            pillBg: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-400/30',
            activeNav: 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-glow-emerald border border-emerald-300/40',
          };

  const bottomNavItems = navItems.slice(0, 5);

  const enableBrowserPush = async () => {
    if ('Notification' in window && Notification.permission === 'default') {
      await Notification.requestPermission();
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#02040a] grid-backdrop text-slate-900 dark:text-slate-100 flex flex-col">
      {liveToast && (
        <div className="fixed top-20 right-4 z-50 max-w-sm glass-panel rounded-2xl p-4 border-l-4 border-l-cyan-400 animate-fade-in-up shadow-2xl">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-extrabold text-cyan-500">{liveToast.title}</p>
              <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5">{liveToast.message}</p>
            </div>
            <button onClick={dismissToast} className="text-slate-400 hover:text-slate-200">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Top Sticky Futuristic Robotics Glass Navbar */}
      <header className="sticky top-0 z-30 h-16 bg-white/85 dark:bg-[#040816]/90 backdrop-blur-2xl border-b border-slate-200 dark:border-cyan-400/20 px-3 sm:px-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="lg:hidden p-2 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10"
            aria-label="Open Navigation"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="w-9 h-9 rounded-xl bg-[#07122b] border border-cyan-400/45 flex items-center justify-center shadow-glow-cyan shrink-0">
            <MiniRobotEmblem className="w-7 h-7" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-display font-extrabold text-sm sm:text-base tracking-wider truncate">
                COACHING DEMO
              </span>
              <span className={`hidden sm:inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-mono font-extrabold border ${roleTheme.pillBg}`}>
                {roleTheme.badge}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {user.full_name}
            </p>
          </div>
        </div>

        {user.role === 'parent' && parentChildren.length > 0 && (
          <div className="hidden md:flex items-center gap-2 bg-slate-100 dark:bg-white/5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10">
            <span className="text-[11px] font-bold text-slate-500">Child:</span>
            <select
              value={activeChildId || ''}
              onChange={(e) => setActiveChildId(e.target.value)}
              className="bg-transparent text-xs font-extrabold text-emerald-500 focus:outline-none"
            >
              {parentChildren.map((ch) => (
                <option key={ch.id} value={ch.id} className="bg-white dark:bg-[#060c1f] text-slate-900 dark:text-white">
                  {ch.full_name} ({ch.class_level} • {ch.board})
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="flex items-center gap-1.5 sm:gap-2">
          {demoState.mode === 'granted' && (
            <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-[11px] font-mono font-bold text-emerald-500 dark:text-emerald-300">
              <span>DEMO {demoState.opensCount}/{demoState.maxOpens}</span>
            </span>
          )}
          <a
            href="/review"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/35 text-xs font-extrabold text-amber-600 dark:text-amber-300 transition"
          >
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span>Review Us</span>
          </a>
          <button
            type="button"
            onClick={copyReviewUrl}
            className="hidden xl:flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-slate-100 dark:bg-white/5 hover:border-cyan-400/40 border border-transparent text-xs font-bold transition"
            title="Copy Shareable Review Link"
          >
            {copiedReviewLink ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5 text-cyan-400" />}
            <span>{copiedReviewLink ? 'Copied!' : 'Copy Review Link'}</span>
          </button>
          <button
            type="button"
            onClick={onOpenSearch}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-white/5 hover:border-cyan-400/40 border border-transparent text-xs font-semibold transition"
          >
            <Search className="w-4 h-4 text-cyan-400" />
            <span className="hidden sm:inline">Neural Search</span>
          </button>

          {installPrompt && (
            <button
              type="button"
              onClick={() => installPrompt.prompt()}
              className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold shadow-glow-blue"
            >
              <Smartphone className="w-4 h-4" />
              <span>Install App</span>
            </button>
          )}

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen(!notifOpen);
                enableBrowserPush();
              }}
              className="relative p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-transparent hover:border-cyan-400/30 transition"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-extrabold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 glass-panel rounded-2xl p-3 shadow-2xl z-50 border border-slate-200 dark:border-cyan-400/25">
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-200 dark:border-white/10">
                  <span className="text-xs font-extrabold">Live Notifications ({unreadCount})</span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        onChangeTab('notifications');
                        setNotifOpen(false);
                      }}
                      className="text-[11px] font-bold text-cyan-400 hover:underline"
                    >
                      View All
                    </button>
                    <button
                      type="button"
                      onClick={() => markAllNotificationsRead()}
                      className="text-[11px] font-bold text-blue-500 hover:underline"
                    >
                      Mark read
                    </button>
                  </div>
                </div>
                <div className="max-h-80 overflow-y-auto space-y-2">
                  {notifications.length === 0 ? (
                    <p className="text-xs text-slate-500 py-4 text-center">No notifications yet.</p>
                  ) : (
                    notifications.slice(0, 8).map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          if (n.link_tab) onChangeTab(n.link_tab as PanelTab);
                          setNotifOpen(false);
                        }}
                        className={`w-full text-left p-2.5 rounded-xl border transition ${
                          n.is_read
                            ? 'bg-slate-50/50 dark:bg-white/[0.02] border-slate-200/60 dark:border-white/5'
                            : 'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-cyan-400/30'
                        }`}
                      >
                        <p className="text-xs font-bold">{n.title}</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-300 mt-0.5">{n.message}</p>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsDark(!isDark)}
            className="p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 transition"
            aria-label="Toggle theme"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </button>

          <button
            type="button"
            onClick={logout}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 text-xs font-bold transition"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      <div className="flex-1 flex">
        {/* Desktop Obsidian Glass Sidebar */}
        <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-white/85 dark:bg-[#040816]/85 backdrop-blur-2xl border-r border-slate-200 dark:border-white/10 p-3 space-y-1 sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeTab(item.id)}
                className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? roleTheme.activeNav
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06]'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <item.icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === 'notifications' && unreadCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-extrabold">
                    {unreadCount}
                  </span>
                )}
              </button>
            );
          })}
        </aside>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div className="fixed inset-0 bg-slate-950/75" onClick={() => setMobileMenuOpen(false)} />
            <div className="relative w-72 max-w-[82vw] bg-white dark:bg-[#040816] h-full p-4 overflow-y-auto space-y-1.5 shadow-2xl border-r border-white/10">
              <div className="flex items-center justify-between pb-3 mb-2 border-b border-slate-200 dark:border-white/10">
                <span className="font-display font-extrabold text-sm">COACHING DEMO MENU</span>
                <button onClick={() => setMobileMenuOpen(false)} className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/10">
                  <X className="w-4 h-4" />
                </button>
              </div>
              {user.role === 'parent' && parentChildren.length > 0 && (
                <select
                  value={activeChildId || ''}
                  onChange={(e) => setActiveChildId(e.target.value)}
                  className="w-full mb-2 px-3 py-2 rounded-xl bg-slate-100 dark:bg-white/10 text-xs font-bold"
                >
                  {parentChildren.map((ch) => (
                    <option key={ch.id} value={ch.id}>
                      {ch.full_name} ({ch.class_level})
                    </option>
                  ))}
                </select>
              )}
              {navItems.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onChangeTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-bold ${
                      active ? roleTheme.activeNav : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
                    }`}
                  >
                    <item.icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <main className="flex-1 p-3.5 sm:p-6 lg:p-7 pb-24 lg:pb-8 min-w-0">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>

      {/* Floating Quick 3D Robotics AI Assistant Orb (for Teacher & Student) */}
      {user.role !== 'parent' && activeTab !== 'ai-tutor' && (
        <button
          type="button"
          onClick={() => onChangeTab('ai-tutor')}
          className="hidden lg:flex cyber-corners fixed bottom-6 right-6 z-40 items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-[#07122b] to-[#0c1d45] border border-cyan-400/50 shadow-glow-cyan hover:scale-105 transition-transform text-white"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <MiniRobotEmblem className="w-6 h-6" />
          <span className="text-xs font-mono font-extrabold tracking-wide">AI ROBOT TUTOR</span>
        </button>
      )}

      {/* Mobile Bottom Nav */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-[#040816]/95 backdrop-blur-2xl border-t border-slate-200 dark:border-white/10 px-2 py-1.5 grid grid-cols-5 gap-1">
        {bottomNavItems.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeTab(item.id)}
              className={`flex flex-col items-center justify-center py-2 px-1 rounded-xl text-[10px] font-bold transition ${
                active ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-glow-blue' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <item.icon className="w-4 h-4 mb-0.5" />
              <span className="truncate max-w-full">{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
