export type UserRole = 'admin' | 'teacher' | 'student' | 'parent';

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
  full_name: string;
  phone?: string | null;
  avatar_url?: string | null;
}

export interface StudentProfile {
  id: string;
  user_id: string;
  roll_number: string;
  board: 'CBSE' | 'BSEB';
  class_level: string;
  stream?: string;
  batch_name: string;
  subjects: string[];
  photo_url?: string | null;
  parent_name: string;
  parent_phone: string;
  parent_email?: string | null;
  admission_date: string;
  monthly_fee_amount: number;
  full_name?: string;
  email?: string;
  relation?: string;
}

export interface TeacherProfile {
  id: string;
  user_id: string;
  employee_code: string;
  qualification: string;
  subjects: string[];
  classes: string[];
  schedule_summary?: string;
  join_date: string;
  todayAttendance?: string;
  full_name?: string;
  email?: string;
  phone?: string;
  role?: string;
}

export type PanelTab =
  | 'overview'
  | 'teachers'
  | 'students'
  | 'schedules'
  | 'attendance'
  | 'syllabus'
  | 'library'
  | 'pyqs'
  | 'competitive'
  | 'study-planner'
  | 'homework'
  | 'tests'
  | 'results'
  | 'fees'
  | 'messages'
  | 'notifications'
  | 'reports'
  | 'demo-links'
  | 'reviews'
  | 'settings'
  | 'ai-tutor';

export interface DemoPortalAccount {
  label: string;
  email: string;
  note: string;
}

export interface DemoLinkRecord {
  id: string;
  code: string;
  label: string;
  max_opens: number;
  opens_count: number;
  is_active: number;
  last_opened_at?: string | null;
  created_at: string;
}

export const CLASS_LEVELS = [
  'Class 1',
  'Class 2',
  'Class 3',
  'Class 4',
  'Class 5',
  'Class 6',
  'Class 7',
  'Class 8',
  'Class 9',
  'Class 10',
  'Class 11',
  'Class 12',
] as const;

export const STREAMS_11_12 = ['Science', 'Commerce', 'Arts / Humanities'] as const;

export const LIBRARY_CATEGORIES = [
  'NCERT Textbooks',
  'BSEB Textbooks',
  'Class Notes',
  'Chapter-wise Notes',
  'Reference Books',
  'Important Questions',
  'Practice Worksheets',
  'Model Papers',
  'Sample Papers',
  'Revision Notes',
  'Question Banks',
] as const;

export const PYQ_PAPER_TYPES = [
  'BSEB Class 10 PYQs',
  'BSEB Class 12 PYQs',
  'NCERT-based Practice Questions',
  'Chapter-wise PYQs',
  'Subject-wise PYQs',
  'Year-wise Question Papers',
  'Model Question Papers',
  'Solved Papers',
  'Unsolved Papers',
] as const;
