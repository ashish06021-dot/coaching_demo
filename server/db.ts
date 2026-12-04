import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import fs from 'node:fs';

const DATA_DIR = path.join(process.cwd(), 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

export const DB_PATH = path.join(DATA_DIR, 'coaching.db');
export const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA foreign_keys = ON;
  PRAGMA journal_mode = WAL;
`);

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('admin', 'teacher', 'student', 'parent')),
      full_name TEXT NOT NULL,
      phone TEXT,
      avatar_url TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS teachers (
      id TEXT PRIMARY KEY,
      user_id TEXT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      employee_code TEXT UNIQUE NOT NULL,
      qualification TEXT NOT NULL,
      subjects_json TEXT NOT NULL,
      classes_json TEXT NOT NULL,
      schedule_summary TEXT,
      join_date TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'active'
    );

    CREATE TABLE IF NOT EXISTS students (
      id TEXT PRIMARY KEY,
      user_id TEXT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      roll_number TEXT UNIQUE NOT NULL,
      board TEXT NOT NULL CHECK (board IN ('CBSE', 'BSEB')),
      class_level TEXT NOT NULL,
      stream TEXT,
      batch_name TEXT NOT NULL,
      subjects_json TEXT NOT NULL,
      photo_url TEXT,
      parent_name TEXT NOT NULL,
      parent_phone TEXT NOT NULL,
      parent_email TEXT,
      admission_date TEXT NOT NULL,
      monthly_fee_amount INTEGER NOT NULL DEFAULT 1500,
      status TEXT NOT NULL DEFAULT 'active'
    );

    CREATE TABLE IF NOT EXISTS parent_students (
      id TEXT PRIMARY KEY,
      parent_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
      relation TEXT NOT NULL DEFAULT 'Guardian',
      UNIQUE(parent_user_id, student_id)
    );

    CREATE TABLE IF NOT EXISTS syllabus_subjects (
      id TEXT PRIMARY KEY,
      board TEXT NOT NULL CHECK (board IN ('CBSE', 'BSEB')),
      class_level TEXT NOT NULL,
      stream TEXT NOT NULL DEFAULT 'General',
      subject_name TEXT NOT NULL,
      code TEXT,
      description TEXT
    );

    CREATE TABLE IF NOT EXISTS syllabus_chapters (
      id TEXT PRIMARY KEY,
      subject_id TEXT NOT NULL REFERENCES syllabus_subjects(id) ON DELETE CASCADE,
      chapter_number INTEGER NOT NULL,
      title TEXT NOT NULL,
      learning_objectives TEXT,
      estimated_hours INTEGER NOT NULL DEFAULT 4,
      is_completed INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS syllabus_topics (
      id TEXT PRIMARY KEY,
      chapter_id TEXT NOT NULL REFERENCES syllabus_chapters(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      summary TEXT,
      key_formulas TEXT,
      study_material_notes TEXT,
      practice_questions_json TEXT NOT NULL DEFAULT '[]'
    );

    CREATE TABLE IF NOT EXISTS student_topic_progress (
      id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
      topic_id TEXT NOT NULL REFERENCES syllabus_topics(id) ON DELETE CASCADE,
      completed INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(student_id, topic_id)
    );

    CREATE TABLE IF NOT EXISTS class_schedules (
      id TEXT PRIMARY KEY,
      class_level TEXT NOT NULL,
      board TEXT NOT NULL DEFAULT 'ALL',
      batch_name TEXT NOT NULL DEFAULT 'All Batches',
      subject TEXT NOT NULL,
      teacher_id TEXT NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
      day_of_week TEXT NOT NULL,
      schedule_date TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      mode TEXT NOT NULL CHECK (mode IN ('Classroom', 'Online')),
      room_or_link TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Scheduled' CHECK (status IN ('Scheduled', 'Cancelled', 'Completed')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS attendance_records (
      id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
      class_level TEXT NOT NULL,
      subject TEXT NOT NULL,
      attendance_date TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('Present', 'Absent', 'Late', 'Leave')),
      marked_by TEXT NOT NULL REFERENCES users(id),
      remarks TEXT,
      UNIQUE(student_id, subject, attendance_date)
    );

    CREATE TABLE IF NOT EXISTS teacher_attendance (
      id TEXT PRIMARY KEY,
      teacher_id TEXT NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
      attendance_date TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('Present', 'Absent', 'Late', 'Leave')),
      remarks TEXT,
      UNIQUE(teacher_id, attendance_date)
    );

    CREATE TABLE IF NOT EXISTS library_resources (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      board TEXT NOT NULL,
      class_level TEXT NOT NULL,
      subject TEXT NOT NULL,
      chapter TEXT NOT NULL,
      academic_year TEXT NOT NULL,
      file_name TEXT NOT NULL,
      file_path TEXT NOT NULL,
      file_size_kb INTEGER NOT NULL DEFAULT 0,
      uploaded_by TEXT NOT NULL REFERENCES users(id),
      upload_date TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS pyq_papers (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      paper_type TEXT NOT NULL,
      board TEXT NOT NULL,
      class_level TEXT NOT NULL,
      subject TEXT NOT NULL,
      chapter TEXT NOT NULL DEFAULT 'Full Syllabus',
      academic_year TEXT NOT NULL,
      is_solved INTEGER NOT NULL DEFAULT 1,
      file_name TEXT NOT NULL,
      file_path TEXT NOT NULL,
      uploaded_by TEXT NOT NULL REFERENCES users(id),
      upload_date TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS study_plans (
      id TEXT PRIMARY KEY,
      class_level TEXT NOT NULL,
      board TEXT NOT NULL DEFAULT 'CBSE',
      subject TEXT NOT NULL,
      chapter TEXT NOT NULL,
      topic TEXT NOT NULL,
      learning_objectives TEXT NOT NULL,
      homework_text TEXT,
      revision_date TEXT,
      weekly_test_date TEXT,
      plan_date TEXT NOT NULL,
      chapter_completed INTEGER NOT NULL DEFAULT 0,
      teacher_id TEXT REFERENCES teachers(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS homework_assignments (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      class_level TEXT NOT NULL,
      board TEXT NOT NULL DEFAULT 'CBSE',
      subject TEXT NOT NULL,
      chapter TEXT NOT NULL,
      description TEXT NOT NULL,
      due_date TEXT NOT NULL,
      attachment_path TEXT,
      teacher_id TEXT NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS homework_submissions (
      id TEXT PRIMARY KEY,
      homework_id TEXT NOT NULL REFERENCES homework_assignments(id) ON DELETE CASCADE,
      student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
      answer_text TEXT,
      attachment_path TEXT,
      status TEXT NOT NULL DEFAULT 'Submitted' CHECK (status IN ('Submitted', 'Reviewed', 'Needs Revision')),
      teacher_feedback TEXT,
      marks INTEGER,
      submitted_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(homework_id, student_id)
    );

    CREATE TABLE IF NOT EXISTS tests (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      test_type TEXT NOT NULL,
      board TEXT NOT NULL,
      class_level TEXT NOT NULL,
      subject TEXT NOT NULL,
      chapter TEXT NOT NULL DEFAULT 'Full Syllabus',
      duration_minutes INTEGER NOT NULL DEFAULT 30,
      total_marks INTEGER NOT NULL DEFAULT 20,
      scheduled_date TEXT NOT NULL,
      created_by TEXT NOT NULL REFERENCES users(id),
      status TEXT NOT NULL DEFAULT 'Published'
    );

    CREATE TABLE IF NOT EXISTS test_questions (
      id TEXT PRIMARY KEY,
      test_id TEXT NOT NULL REFERENCES tests(id) ON DELETE CASCADE,
      question_type TEXT NOT NULL CHECK (question_type IN ('MCQ', 'Descriptive')),
      question_text TEXT NOT NULL,
      options_json TEXT NOT NULL DEFAULT '[]',
      correct_answer TEXT,
      explanation TEXT,
      marks INTEGER NOT NULL DEFAULT 2
    );

    CREATE TABLE IF NOT EXISTS test_attempts (
      id TEXT PRIMARY KEY,
      test_id TEXT NOT NULL REFERENCES tests(id) ON DELETE CASCADE,
      student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
      answers_json TEXT NOT NULL,
      mcq_score INTEGER NOT NULL DEFAULT 0,
      descriptive_score INTEGER NOT NULL DEFAULT 0,
      total_obtained INTEGER NOT NULL DEFAULT 0,
      total_marks INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'Graded' CHECK (status IN ('Pending Review', 'Graded')),
      teacher_remarks TEXT,
      submitted_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS fee_records (
      id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      fee_type TEXT NOT NULL CHECK (fee_type IN ('Monthly Tuition', 'Admission Fee', 'Exam Fee', 'Study Material')),
      amount INTEGER NOT NULL,
      due_date TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Paid', 'Pending', 'Overdue')),
      paid_amount INTEGER NOT NULL DEFAULT 0,
      paid_date TEXT,
      receipt_number TEXT,
      payment_method TEXT,
      managed_by TEXT REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      sender_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      recipient_user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
      batch_scope TEXT,
      subject_tag TEXT,
      body TEXT NOT NULL,
      attachment_path TEXT,
      attachment_name TEXT,
      is_announcement INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      category TEXT NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      link_tab TEXT,
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS competitive_questions (
      id TEXT PRIMARY KEY,
      domain TEXT NOT NULL,
      topic TEXT NOT NULL,
      difficulty TEXT NOT NULL,
      question_text TEXT NOT NULL,
      options_json TEXT NOT NULL,
      correct_option TEXT NOT NULL,
      explanation TEXT NOT NULL,
      is_daily_challenge INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS competitive_attempts (
      id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
      domain TEXT NOT NULL,
      topic TEXT NOT NULL,
      score INTEGER NOT NULL,
      total_questions INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS activity_logs (
      id TEXT PRIMARY KEY,
      actor_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      actor_name TEXT NOT NULL,
      actor_role TEXT NOT NULL,
      action TEXT NOT NULL,
      details TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS demo_links (
      id TEXT PRIMARY KEY,
      code TEXT UNIQUE NOT NULL,
      label TEXT NOT NULL DEFAULT 'Client Demo',
      max_opens INTEGER NOT NULL DEFAULT 10,
      opens_count INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
      last_opened_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS coaching_reviews (
      id TEXT PRIMARY KEY,
      reviewer_name TEXT NOT NULL DEFAULT 'Anonymous',
      reviewer_role TEXT NOT NULL DEFAULT 'Client / Student',
      rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
      feedback TEXT NOT NULL,
      suggestions TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}
