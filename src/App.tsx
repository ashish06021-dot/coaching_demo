import React, { useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LoginScreen } from './components/LoginScreen';
import { AppShell } from './components/AppShell';
import { PdfViewerModal } from './components/PdfViewerModal';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { AdminDashboardView } from './views/AdminDashboardView';
import { StudentDashboardView, ParentDashboardView } from './views/StudentAndParentDashboards';
import { TeacherManagementView, StudentManagementView } from './views/TeacherStudentMgmtView';
import { ScheduleManagementView, AttendanceView } from './views/ScheduleAttendanceView';
import { SyllabusView, LibraryView, PyqView } from './views/SyllabusLibraryPyqView';
import { StudyPlannerView, HomeworkView, TestsAndResultsView } from './views/StudyHomeworkTestsView';
import {
  CompetitiveZoneView,
  FeesManagementView,
  MessagingView,
  AiTutorView,
} from './views/CompetitiveFeesChatAiView';
import {
  NotificationsCenterView,
  ReportsAnalyticsView,
  SettingsView,
} from './views/SystemExtrasView';
import { DemoLinksView } from './views/DemoLinksView';
import { PublicReviewView } from './views/PublicReviewView';
import { ReviewsView } from './views/ReviewsView';
import type { PanelTab } from './types/coaching';

const PortalRouter: React.FC = () => {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState<PanelTab>('overview');
  const [pdfPreview, setPdfPreview] = useState<{ title: string; fileUrl: string; subtitle?: string } | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    setActiveTab('overview');
  }, [user?.id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-navy-950 text-white flex items-center justify-center text-sm font-bold">
        Loading Coaching Demo...
      </div>
    );
  }

  if (!user) {
    return <LoginScreen />;
  }

  const renderTab = () => {
    switch (activeTab) {
      case 'overview':
        if (user.role === 'admin' || user.role === 'teacher') return <AdminDashboardView onNavigate={setActiveTab} />;
        if (user.role === 'student') return <StudentDashboardView onNavigate={setActiveTab} />;
        return <ParentDashboardView onNavigate={setActiveTab} />;
      case 'teachers':
        return <TeacherManagementView />;
      case 'students':
        return <StudentManagementView />;
      case 'schedules':
        return <ScheduleManagementView />;
      case 'attendance':
        return <AttendanceView />;
      case 'syllabus':
        return <SyllabusView onOpenPdf={setPdfPreview} onNavigate={setActiveTab} />;
      case 'library':
        return <LibraryView onOpenPdf={setPdfPreview} />;
      case 'pyqs':
        return <PyqView onOpenPdf={setPdfPreview} />;
      case 'competitive':
        return <CompetitiveZoneView />;
      case 'study-planner':
        return <StudyPlannerView />;
      case 'homework':
        return <HomeworkView />;
      case 'tests':
        return <TestsAndResultsView initialMode="tests" />;
      case 'results':
        return <TestsAndResultsView initialMode="results" />;
      case 'fees':
        return <FeesManagementView />;
      case 'messages':
        return <MessagingView />;
      case 'notifications':
        return <NotificationsCenterView onNavigate={setActiveTab} />;
      case 'reports':
        return <ReportsAnalyticsView />;
      case 'demo-links':
        return <DemoLinksView />;
      case 'reviews':
        return <ReviewsView />;
      case 'settings':
        return <SettingsView />;
      case 'ai-tutor':
        return <AiTutorView />;
      default:
        return null;
    }
  };

  return (
    <AppShell activeTab={activeTab} onChangeTab={setActiveTab} onOpenSearch={() => setSearchOpen(true)}>
      {renderTab()}
      <PdfViewerModal pdf={pdfPreview} onClose={() => setPdfPreview(null)} />
      <GlobalSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onNavigate={setActiveTab}
        onOpenPdf={setPdfPreview}
      />
    </AppShell>
  );
};

export function App() {
  if (typeof window !== 'undefined' && window.location.pathname.startsWith('/review')) {
    return <PublicReviewView />;
  }
  return (
    <AuthProvider>
      <PortalRouter />
    </AuthProvider>
  );
}

export default App;
