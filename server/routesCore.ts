import { Router, type Response } from 'express';
import crypto from 'node:crypto';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import { v4 as uuidv4 } from 'uuid';
import { db, DB_PATH } from './db.ts';
import {
  type AuthedRequest,
  getChildrenForParent,
  getStudentForUser,
  getTeacherForUser,
  hashPassword,
  isDirectLocalhost,
  requireAuth,
  requireRoles,
  signDemoGrant,
  signToken,
  verifyDemoGrant,
  verifyPassword,
  canAccessStudent,
} from './auth.ts';
import {
  broadcastEvent,
  createNotificationsForUsers,
  getUsersForClassScope,
  logActivity,
  registerSseClient,
} from './realtime.ts';

export const coreRouter = Router();

const avatarUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => {
      const dir = path.join(process.cwd(), 'uploads', 'avatars');
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      cb(null, dir);
    },
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname) || '.png';
      cb(null, `avatar-${Date.now()}-${uuidv4().slice(0, 6)}${ext}`);
    },
  }),
});

// ───────────────────────────────────────────────────────────────────────────
// AUTHENTICATION, LIMITED DEMO LINKS & REAL-TIME SSE
// ───────────────────────────────────────────────────────────────────────────
type PortalPanel = 'teacher' | 'student' | 'parent';

const DEMO_PORTAL_ACCOUNTS: Record<PortalPanel, { label: string; email: string; note: string }[]> = {
  teacher: [
    {
      label: 'Institute Admin (Full Command + Fees)',
      email: 'admin@vidyaverse.in',
      note: 'Dr. Arvind Verma • Admin',
    },
    {
      label: 'Senior Faculty (Maths & Physics)',
      email: 'anand@vidyaverse.in',
      note: 'Prof. Anand Kumar • Teacher',
    },
  ],
  student: [
    {
      label: 'Class 10 CBSE Student',
      email: 'aarav@vidyaverse.in',
      note: 'Aarav Sharma • VV-10-001',
    },
    {
      label: 'Class 12 BSEB Science',
      email: 'ananya@vidyaverse.in',
      note: 'Ananya Verma • VV-12-002',
    },
    {
      label: 'Class 12 CBSE Arts',
      email: 'rohan@vidyaverse.in',
      note: 'Rohan Singh • VV-12-003',
    },
  ],
  parent: [
    {
      label: 'Parent of Aarav (10) & Diya (8)',
      email: 'rajesh.parent@vidyaverse.in',
      note: 'Rajesh Sharma • Multi-Child',
    },
    {
      label: 'Parent of Ananya (12 BSEB)',
      email: 'sunita.parent@vidyaverse.in',
      note: 'Sunita Verma',
    },
  ],
};

const ALLOWED_DEMO_EMAILS = new Set(
  Object.values(DEMO_PORTAL_ACCOUNTS)
    .flat()
    .map((acc) => acc.email.toLowerCase())
);

function sendAuthSession(res: Response, user: any, expectedPanel?: string, demoCode?: string) {
  if (expectedPanel === 'teacher' && user.role !== 'admin' && user.role !== 'teacher') {
    res.status(403).json({ error: 'This account does not belong to the Teacher / Admin Panel.' });
    return;
  }
  if (expectedPanel === 'student' && user.role !== 'student') {
    res.status(403).json({ error: 'This account does not belong to the Student Panel.' });
    return;
  }
  if (expectedPanel === 'parent' && user.role !== 'parent') {
    res.status(403).json({ error: 'This account does not belong to the Parent Panel.' });
    return;
  }

  const safeUser = {
    id: user.id,
    email: user.email,
    role: user.role,
    full_name: user.full_name,
    phone: user.phone,
    avatar_url: user.avatar_url,
  };

  const token = signToken(safeUser, demoCode ? { demoCode } : undefined);
  const studentProfile = user.role === 'student' ? getStudentForUser(user.id) : null;
  const teacherProfile = user.role === 'teacher' || user.role === 'admin' ? getTeacherForUser(user.id) : null;
  const children = user.role === 'parent' ? getChildrenForParent(user.id) : [];

  res.json({
    token,
    user: safeUser,
    studentProfile,
    teacherProfile,
    children,
    isDemoSession: Boolean(demoCode),
  });
}

function requireDirectAdmin(req: AuthedRequest, res: Response): boolean {
  if (req.demoCode) {
    res.status(403).json({ error: 'Demo link management requires direct administrator sign-in.' });
    return false;
  }
  return true;
}

coreRouter.post('/auth/login', (req, res) => {
  const { email, password, expectedPanel } = req.body;
  if (!email || !password) {
    res.status(400).json({ error: 'Email and password are required.' });
    return;
  }

  const user = db
    .prepare('SELECT * FROM users WHERE LOWER(email) = LOWER(?)')
    .get(String(email).trim()) as any;

  if (!user || !verifyPassword(String(password), user.password_hash)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  sendAuthSession(res, user, expectedPanel);
});

coreRouter.get('/auth/local-demo-info', (req, res) => {
  if (!isDirectLocalhost(req)) {
    res.json({ localDemoEnabled: false, accounts: null });
    return;
  }
  res.json({ localDemoEnabled: true, accounts: DEMO_PORTAL_ACCOUNTS });
});

coreRouter.post('/auth/local-demo-enter', (req, res) => {
  if (!isDirectLocalhost(req)) {
    res.status(403).json({ error: 'Local quick access is only available directly on localhost.' });
    return;
  }
  const cleanEmail = String(req.body?.email || '').trim().toLowerCase();
  if (!ALLOWED_DEMO_EMAILS.has(cleanEmail)) {
    res.status(400).json({ error: 'Selected account is not available for quick demo.' });
    return;
  }
  const user = db.prepare('SELECT * FROM users WHERE LOWER(email) = LOWER(?)').get(cleanEmail) as any;
  if (!user) {
    res.status(404).json({ error: 'Demo account not found.' });
    return;
  }
  sendAuthSession(res, user, req.body?.expectedPanel);
});

coreRouter.post('/demo-links/open', (req, res) => {
  const code = String(req.body?.code || '').trim();
  if (!code) {
    res.status(400).json({ error: 'Demo link code is required.', status: 'invalid' });
    return;
  }

  const result = db
    .prepare(
      `UPDATE demo_links
       SET opens_count = opens_count + 1,
           last_opened_at = datetime('now')
       WHERE code = ? AND is_active = 1 AND opens_count < max_opens`
    )
    .run(code);

  const row = db.prepare('SELECT * FROM demo_links WHERE code = ?').get(code) as any;
  if (!row) {
    res.status(404).json({ error: 'Invalid demo link. Please ask the administrator for a valid link.', status: 'invalid' });
    return;
  }

  if (result.changes === 0) {
    if (row.is_active !== 1) {
      res.status(410).json({
        error: 'This demo link has been disabled by the administrator.',
        status: 'disabled',
        opensCount: row.opens_count,
        maxOpens: row.max_opens,
      });
      return;
    }
    res.status(410).json({
      error: `Demo link limit reached (${row.opens_count}/${row.max_opens} opens used).`,
      status: 'exhausted',
      opensCount: row.opens_count,
      maxOpens: row.max_opens,
    });
    return;
  }

  const demoGrantToken = signDemoGrant(row.code, row.opens_count);
  res.json({
    allowed: true,
    code: row.code,
    label: row.label,
    opensCount: row.opens_count,
    maxOpens: row.max_opens,
    remaining: Math.max(0, row.max_opens - row.opens_count),
    demoGrantToken,
    accounts: DEMO_PORTAL_ACCOUNTS,
  });
});

coreRouter.post('/demo-links/enter', (req, res) => {
  const { demoGrantToken, email, expectedPanel } = req.body || {};
  const grant = verifyDemoGrant(String(demoGrantToken || ''));
  if (!grant) {
    res.status(401).json({ error: 'Demo access pass expired. Please reopen your demo link.' });
    return;
  }

  const link = db.prepare('SELECT * FROM demo_links WHERE code = ?').get(grant.code) as any;
  if (!link || link.is_active !== 1 || link.opens_count > link.max_opens) {
    res.status(410).json({ error: 'This demo link has expired or been disabled.' });
    return;
  }

  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!ALLOWED_DEMO_EMAILS.has(cleanEmail)) {
    res.status(400).json({ error: 'Invalid demo account selected.' });
    return;
  }

  const user = db.prepare('SELECT * FROM users WHERE LOWER(email) = LOWER(?)').get(cleanEmail) as any;
  if (!user) {
    res.status(404).json({ error: 'Demo account not found.' });
    return;
  }

  sendAuthSession(res, user, expectedPanel, link.code);
});

coreRouter.get('/auth/me', requireAuth, (req: AuthedRequest, res) => {
  const user = req.user!;
  const studentProfile = user.role === 'student' ? getStudentForUser(user.id) : null;
  const teacherProfile = user.role === 'teacher' || user.role === 'admin' ? getTeacherForUser(user.id) : null;
  const children = user.role === 'parent' ? getChildrenForParent(user.id) : [];
  res.json({
    user,
    studentProfile,
    teacherProfile,
    children,
    isDemoSession: Boolean(req.demoCode),
  });
});

coreRouter.get('/events', requireAuth, (req: AuthedRequest, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  const cleanup = registerSseClient(req.user!.id, req.user!.role, res);
  const heartbeat = setInterval(() => {
    try {
      res.write(`: keepalive\n\n`);
    } catch {
      clearInterval(heartbeat);
    }
  }, 25000);

  req.on('close', () => {
    clearInterval(heartbeat);
    cleanup();
  });
});

// ───────────────────────────────────────────────────────────────────────────
// REAL-TIME ROLE DASHBOARDS
// ───────────────────────────────────────────────────────────────────────────
coreRouter.get('/dashboard/admin', requireAuth, requireRoles('admin', 'teacher'), (_req, res) => {
  const today = new Date().toISOString().slice(0, 10);
  const monthPrefix = today.slice(0, 7);

  const totalStudents = (db.prepare("SELECT COUNT(*) as c FROM students WHERE status = 'active'").get() as any).c;
  const totalTeachers = (db.prepare("SELECT COUNT(*) as c FROM teachers WHERE status = 'active'").get() as any).c;
  const todaysClasses = db
    .prepare(
      `SELECT cs.*, u.full_name as teacher_name
       FROM class_schedules cs
       JOIN teachers t ON t.id = cs.teacher_id
       JOIN users u ON u.id = t.user_id
       WHERE cs.schedule_date = ?
       ORDER BY cs.start_time ASC`
    )
    .all(today);

  const upcomingClasses = db
    .prepare(
      `SELECT cs.*, u.full_name as teacher_name
       FROM class_schedules cs
       JOIN teachers t ON t.id = cs.teacher_id
       JOIN users u ON u.id = t.user_id
       WHERE cs.schedule_date >= ? AND cs.status = 'Scheduled'
       ORDER BY cs.schedule_date ASC, cs.start_time ASC
       LIMIT 10`
    )
    .all(today);

  const attStats = db
    .prepare(
      `SELECT
         COUNT(*) as total,
         SUM(CASE WHEN status IN ('Present', 'Late') THEN 1 ELSE 0 END) as attended
       FROM attendance_records
       WHERE substr(attendance_date, 1, 7) = ?`
    )
    .get(monthPrefix) as any;

  const monthlyAttendancePct =
    attStats && attStats.total > 0 ? Math.round((attStats.attended / attStats.total) * 100) : 100;

  const pendingHomeworkCount = (
    db
      .prepare(
        `SELECT COUNT(*) as c FROM homework_assignments WHERE due_date >= ?`
      )
      .get(today) as any
  ).c;

  const upcomingTests = db
    .prepare(`SELECT * FROM tests WHERE scheduled_date >= ? ORDER BY scheduled_date ASC LIMIT 6`)
    .all(today);

  const perfRow = db
    .prepare(
      `SELECT AVG(CASE WHEN total_marks > 0 THEN (total_obtained * 100.0 / total_marks) ELSE 0 END) as avg_pct,
              COUNT(*) as attempts_count
       FROM test_attempts`
    )
    .get() as any;

  const feeSummary = db
    .prepare(
      `SELECT
         COALESCE(SUM(paid_amount), 0) as collected,
         COALESCE(SUM(CASE WHEN status != 'Paid' THEN (amount - paid_amount) ELSE 0 END), 0) as pending,
         COUNT(CASE WHEN status != 'Paid' THEN 1 END) as pending_count
       FROM fee_records`
    )
    .get() as any;

  const announcements = db
    .prepare(
      `SELECT m.*, u.full_name as sender_name, u.role as sender_role
       FROM messages m
       JOIN users u ON u.id = m.sender_user_id
       WHERE m.is_announcement = 1
       ORDER BY m.created_at DESC
       LIMIT 8`
    )
    .all();

  const subjectPerformance = db
    .prepare(
      `SELECT t.subject,
              ROUND(AVG(CASE WHEN ta.total_marks > 0 THEN (ta.total_obtained * 100.0 / ta.total_marks) ELSE 0 END), 1) as avg_pct
       FROM test_attempts ta
       JOIN tests t ON t.id = ta.test_id
       GROUP BY t.subject`
    )
    .all();

  res.json({
    totalStudents,
    totalTeachers,
    todaysClasses,
    upcomingClasses,
    monthlyAttendancePct,
    pendingHomeworkCount,
    upcomingTests,
    avgPerformancePct: perfRow?.avg_pct ? Math.round(perfRow.avg_pct) : 0,
    attemptsCount: perfRow?.attempts_count || 0,
    feeSummary,
    announcements,
    subjectPerformance,
  });
});

coreRouter.get('/dashboard/student', requireAuth, requireRoles('student'), (req: AuthedRequest, res) => {
  const stu = getStudentForUser(req.user!.id);
  if (!stu) {
    res.status(404).json({ error: 'Student profile not found.' });
    return;
  }
  const today = new Date().toISOString().slice(0, 10);
  const monthPrefix = today.slice(0, 7);

  const classes = db
    .prepare(
      `SELECT cs.*, u.full_name as teacher_name
       FROM class_schedules cs
       JOIN teachers t ON t.id = cs.teacher_id
       JOIN users u ON u.id = t.user_id
       WHERE cs.class_level = ? AND (cs.board = 'ALL' OR cs.board = ?)
       ORDER BY cs.schedule_date ASC, cs.start_time ASC`
    )
    .all(stu.class_level, stu.board);

  const attRows = db
    .prepare(
      `SELECT * FROM attendance_records
       WHERE student_id = ? AND substr(attendance_date, 1, 7) = ?
       ORDER BY attendance_date DESC`
    )
    .all(stu.id, monthPrefix) as any[];

  const totalConducted = attRows.length;
  const attended = attRows.filter((r) => r.status === 'Present' || r.status === 'Late').length;
  const missed = attRows.filter((r) => r.status === 'Absent').length;
  const attendancePct = totalConducted > 0 ? Math.round((attended / totalConducted) * 100) : 100;

  const homework = db
    .prepare(
      `SELECT h.*, hs.status as submission_status, hs.marks, hs.teacher_feedback
       FROM homework_assignments h
       LEFT JOIN homework_submissions hs ON hs.homework_id = h.id AND hs.student_id = ?
       WHERE h.class_level = ? AND (h.board = ? OR h.board = 'ALL')
       ORDER BY h.due_date ASC`
    )
    .all(stu.id, stu.class_level, stu.board);

  const results = db
    .prepare(
      `SELECT ta.*, t.title as test_title, t.subject, t.test_type, t.scheduled_date
       FROM test_attempts ta
       JOIN tests t ON t.id = ta.test_id
       WHERE ta.student_id = ?
       ORDER BY ta.submitted_at DESC`
    )
    .all(stu.id);

  const upcomingTests = db
    .prepare(
      `SELECT * FROM tests
       WHERE class_level = ? AND board = ? AND scheduled_date >= ?
       ORDER BY scheduled_date ASC`
    )
    .all(stu.class_level, stu.board, today);

  const syllabusProgress = db
    .prepare(
      `SELECT
         COUNT(st.id) as total_topics,
         SUM(CASE WHEN COALESCE(stp.completed, 0) = 1 THEN 1 ELSE 0 END) as completed_topics
       FROM syllabus_topics st
       JOIN syllabus_chapters sc ON sc.id = st.chapter_id
       JOIN syllabus_subjects ss ON ss.id = sc.subject_id
       LEFT JOIN student_topic_progress stp ON stp.topic_id = st.id AND stp.student_id = ?
       WHERE ss.board = ? AND ss.class_level = ?
         AND (ss.stream = 'General' OR ss.stream = ?)`
    )
    .get(stu.id, stu.board, stu.class_level, stu.stream || 'General') as any;

  const studyPlans = db
    .prepare(
      `SELECT * FROM study_plans
       WHERE class_level = ? AND board = ?
       ORDER BY plan_date DESC LIMIT 8`
    )
    .all(stu.class_level, stu.board);

  const announcements = db
    .prepare(
      `SELECT m.*, u.full_name as sender_name
       FROM messages m
       JOIN users u ON u.id = m.sender_user_id
       WHERE m.is_announcement = 1 AND (m.batch_scope = 'ALL' OR m.batch_scope = ?)
       ORDER BY m.created_at DESC LIMIT 6`
    )
    .all(stu.class_level);

  res.json({
    student: { ...stu, subjects: JSON.parse(stu.subjects_json || '[]') },
    classes,
    attendance: { totalConducted, attended, missed, attendancePct, records: attRows },
    homework,
    results,
    upcomingTests,
    syllabusProgress: {
      totalTopics: syllabusProgress?.total_topics || 0,
      completedTopics: syllabusProgress?.completed_topics || 0,
    },
    studyPlans,
    announcements,
  });
});

coreRouter.get('/dashboard/parent', requireAuth, requireRoles('parent'), (req: AuthedRequest, res) => {
  const children = getChildrenForParent(req.user!.id);
  if (children.length === 0) {
    res.json({ children: [], activeChild: null });
    return;
  }
  const requestedId = req.query.studentId ? String(req.query.studentId) : children[0].id;
  const child = children.find((c) => c.id === requestedId);
  if (!child || !canAccessStudent(req.user!, child.id)) {
    res.status(403).json({ error: 'Access denied to this student record.' });
    return;
  }

  const today = new Date().toISOString().slice(0, 10);
  const monthPrefix = today.slice(0, 7);

  const attRows = db
    .prepare(
      `SELECT * FROM attendance_records
       WHERE student_id = ? AND substr(attendance_date, 1, 7) = ?
       ORDER BY attendance_date DESC`
    )
    .all(child.id, monthPrefix) as any[];

  const totalConducted = attRows.length;
  const attended = attRows.filter((r) => r.status === 'Present' || r.status === 'Late').length;
  const missed = attRows.filter((r) => r.status === 'Absent').length;
  const attendancePct = totalConducted > 0 ? Math.round((attended / totalConducted) * 100) : 100;

  const subjectAttendanceMap: Record<string, { conducted: number; attended: number }> = {};
  for (const r of attRows) {
    if (!subjectAttendanceMap[r.subject]) subjectAttendanceMap[r.subject] = { conducted: 0, attended: 0 };
    subjectAttendanceMap[r.subject].conducted += 1;
    if (r.status === 'Present' || r.status === 'Late') subjectAttendanceMap[r.subject].attended += 1;
  }

  const homeworkStatus = db
    .prepare(
      `SELECT h.*, hs.status as submission_status, hs.marks, hs.teacher_feedback
       FROM homework_assignments h
       LEFT JOIN homework_submissions hs ON hs.homework_id = h.id AND hs.student_id = ?
       WHERE h.class_level = ? AND h.board = ?
       ORDER BY h.due_date ASC`
    )
    .all(child.id, child.class_level, child.board);

  const testMarks = db
    .prepare(
      `SELECT ta.*, t.title as test_title, t.subject, t.test_type, t.scheduled_date
       FROM test_attempts ta
       JOIN tests t ON t.id = ta.test_id
       WHERE ta.student_id = ?
       ORDER BY ta.submitted_at DESC`
    )
    .all(child.id);

  const upcomingExams = db
    .prepare(
      `SELECT * FROM tests
       WHERE class_level = ? AND board = ? AND scheduled_date >= ?
       ORDER BY scheduled_date ASC`
    )
    .all(child.class_level, child.board, today);

  const schedule = db
    .prepare(
      `SELECT cs.*, u.full_name as teacher_name
       FROM class_schedules cs
       JOIN teachers t ON t.id = cs.teacher_id
       JOIN users u ON u.id = t.user_id
       WHERE cs.class_level = ? AND (cs.board = 'ALL' OR cs.board = ?)
       ORDER BY cs.schedule_date ASC, cs.start_time ASC`
    )
    .all(child.class_level, child.board);

  const announcements = db
    .prepare(
      `SELECT m.*, u.full_name as sender_name
       FROM messages m
       JOIN users u ON u.id = m.sender_user_id
       WHERE m.is_announcement = 1 AND (m.batch_scope = 'ALL' OR m.batch_scope = ?)
       ORDER BY m.created_at DESC LIMIT 8`
    )
    .all(child.class_level);

  const feeHistory = db
    .prepare(`SELECT * FROM fee_records WHERE student_id = ? ORDER BY due_date DESC`)
    .all(child.id);

  const subjectProgress = db
    .prepare(
      `SELECT ss.subject_name,
              COUNT(st.id) as total_topics,
              SUM(CASE WHEN COALESCE(stp.completed, 0) = 1 THEN 1 ELSE 0 END) as completed_topics
       FROM syllabus_subjects ss
       JOIN syllabus_chapters sc ON sc.subject_id = ss.id
       JOIN syllabus_topics st ON st.chapter_id = sc.id
       LEFT JOIN student_topic_progress stp ON stp.topic_id = st.id AND stp.student_id = ?
       WHERE ss.board = ? AND ss.class_level = ? AND (ss.stream = 'General' OR ss.stream = ?)
       GROUP BY ss.subject_name`
    )
    .all(child.id, child.board, child.class_level, child.stream || 'General');

  res.json({
    children: children.map((c) => ({ ...c, subjects: JSON.parse(c.subjects_json || '[]') })),
    activeChild: { ...child, subjects: JSON.parse(child.subjects_json || '[]') },
    attendance: {
      totalConducted,
      attended,
      missed,
      attendancePct,
      records: attRows,
      bySubject: Object.entries(subjectAttendanceMap).map(([subject, s]) => ({
        subject,
        conducted: s.conducted,
        attended: s.attended,
        pct: s.conducted > 0 ? Math.round((s.attended / s.conducted) * 100) : 100,
      })),
    },
    subjectProgress,
    homeworkStatus,
    testMarks,
    upcomingExams,
    schedule,
    announcements,
    feeHistory,
  });
});

// ───────────────────────────────────────────────────────────────────────────
// TEACHER MANAGEMENT (Admin/Teacher)
// ───────────────────────────────────────────────────────────────────────────
coreRouter.get('/teachers', requireAuth, (_req, res) => {
  const rows = db
    .prepare(
      `SELECT t.*, u.full_name, u.email, u.phone, u.role, u.avatar_url
       FROM teachers t
       JOIN users u ON u.id = t.user_id
       ORDER BY t.employee_code ASC`
    )
    .all() as any[];

  const today = new Date().toISOString().slice(0, 10);
  const attToday = db
    .prepare(`SELECT * FROM teacher_attendance WHERE attendance_date = ?`)
    .all(today) as any[];
  const attMap = new Map(attToday.map((a) => [a.teacher_id, a.status]));

  res.json({
    teachers: rows.map((r) => ({
      ...r,
      subjects: JSON.parse(r.subjects_json || '[]'),
      classes: JSON.parse(r.classes_json || '[]'),
      todayAttendance: attMap.get(r.id) || 'Not Marked',
    })),
  });
});

coreRouter.post('/teachers', requireAuth, requireRoles('admin', 'teacher'), (req: AuthedRequest, res) => {
  const { fullName, email, phone, password, qualification, subjects, classes, scheduleSummary } = req.body;
  if (!fullName || !email || !qualification) {
    res.status(400).json({ error: 'Full name, email, and qualification are required.' });
    return;
  }
  const exists = db.prepare('SELECT id FROM users WHERE LOWER(email) = LOWER(?)').get(String(email).trim());
  if (exists) {
    res.status(409).json({ error: 'A user with this email already exists.' });
    return;
  }

  const userId = `usr-tchr-${uuidv4().slice(0, 8)}`;
  const teacherId = `tchr-${uuidv4().slice(0, 8)}`;
  const empCode = `FAC-${Math.floor(200 + Math.random() * 799)}`;

  db.prepare(
    `INSERT INTO users (id, email, password_hash, role, full_name, phone) VALUES (?, ?, ?, 'teacher', ?, ?)`
  ).run(userId, String(email).trim(), hashPassword(password || 'Teacher@123'), fullName.trim(), phone || '');

  db.prepare(
    `INSERT INTO teachers (id, user_id, employee_code, qualification, subjects_json, classes_json, schedule_summary, join_date, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active')`
  ).run(
    teacherId,
    userId,
    empCode,
    qualification,
    JSON.stringify(Array.isArray(subjects) ? subjects : []),
    JSON.stringify(Array.isArray(classes) ? classes : []),
    scheduleSummary || 'Mon–Sat • 09:00 AM – 03:00 PM',
    new Date().toISOString().slice(0, 10)
  );

  logActivity(req.user!, 'Teacher Added', `Added teacher ${fullName} (${empCode})`);
  broadcastEvent('data_changed', { scope: 'teachers' });
  res.json({ success: true, teacherId });
});

coreRouter.patch('/teachers/:id', requireAuth, requireRoles('admin', 'teacher'), (req: AuthedRequest, res) => {
  const { qualification, subjects, classes, scheduleSummary, fullName, phone } = req.body;
  const teacherId = String(req.params.id);
  const row = db.prepare('SELECT * FROM teachers WHERE id = ?').get(teacherId) as any;
  if (!row) {
    res.status(404).json({ error: 'Teacher not found.' });
    return;
  }
  if (fullName || phone !== undefined) {
    db.prepare('UPDATE users SET full_name = COALESCE(?, full_name), phone = COALESCE(?, phone) WHERE id = ?').run(
      fullName || null,
      phone !== undefined ? phone : null,
      row.user_id
    );
  }
  db.prepare(
    `UPDATE teachers
     SET qualification = COALESCE(?, qualification),
         subjects_json = COALESCE(?, subjects_json),
         classes_json = COALESCE(?, classes_json),
         schedule_summary = COALESCE(?, schedule_summary)
     WHERE id = ?`
  ).run(
    qualification || null,
    subjects ? JSON.stringify(subjects) : null,
    classes ? JSON.stringify(classes) : null,
    scheduleSummary || null,
    teacherId
  );
  logActivity(req.user!, 'Teacher Updated', `Updated assignments/schedule for teacher ${teacherId}`);
  broadcastEvent('data_changed', { scope: 'teachers' });
  res.json({ success: true });
});

coreRouter.delete('/teachers/:id', requireAuth, requireRoles('admin', 'teacher'), (req: AuthedRequest, res) => {
  const teacherId = String(req.params.id);
  const row = db.prepare('SELECT * FROM teachers WHERE id = ?').get(teacherId) as any;
  if (!row) {
    res.status(404).json({ error: 'Teacher not found.' });
    return;
  }
  if (row.user_id === req.user!.id) {
    res.status(400).json({ error: 'Cannot delete the currently logged-in account.' });
    return;
  }
  db.prepare('DELETE FROM users WHERE id = ?').run(row.user_id);
  logActivity(req.user!, 'Teacher Removed', `Removed teacher ${teacherId}`);
  broadcastEvent('data_changed', { scope: 'teachers' });
  res.json({ success: true });
});

coreRouter.post('/teachers/attendance', requireAuth, requireRoles('admin', 'teacher'), (req: AuthedRequest, res) => {
  const { teacherId, date, status, remarks } = req.body;
  if (!teacherId || !status) {
    res.status(400).json({ error: 'teacherId and status are required.' });
    return;
  }
  const attDate = date || new Date().toISOString().slice(0, 10);
  db.prepare(
    `INSERT INTO teacher_attendance (id, teacher_id, attendance_date, status, remarks)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(teacher_id, attendance_date) DO UPDATE SET status = excluded.status, remarks = excluded.remarks`
  ).run(uuidv4(), teacherId, attDate, status, remarks || '');
  logActivity(req.user!, 'Teacher Attendance', `Marked teacher ${teacherId} as ${status} on ${attDate}`);
  broadcastEvent('data_changed', { scope: 'teachers' });
  res.json({ success: true });
});

coreRouter.get('/activity-logs', requireAuth, requireRoles('admin', 'teacher'), (_req, res) => {
  const logs = db.prepare(`SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT 40`).all();
  res.json({ logs });
});

// ───────────────────────────────────────────────────────────────────────────
// STUDENT MANAGEMENT (Teacher/Admin + Own/Child access)
// ───────────────────────────────────────────────────────────────────────────
coreRouter.get('/students', requireAuth, requireRoles('admin', 'teacher'), (_req, res) => {
  const rows = db
    .prepare(
      `SELECT s.*, u.full_name, u.email, u.phone, u.avatar_url
       FROM students s
       JOIN users u ON u.id = s.user_id
       ORDER BY s.class_level ASC, u.full_name ASC`
    )
    .all() as any[];

  const enriched = rows.map((s) => {
    const att = db
      .prepare(
        `SELECT COUNT(*) as total,
                SUM(CASE WHEN status IN ('Present','Late') THEN 1 ELSE 0 END) as attended
         FROM attendance_records WHERE student_id = ?`
      )
      .get(s.id) as any;

    const perf = db
      .prepare(
        `SELECT AVG(CASE WHEN total_marks > 0 THEN (total_obtained * 100.0 / total_marks) ELSE 0 END) as avg_pct
         FROM test_attempts WHERE student_id = ?`
      )
      .get(s.id) as any;

    const fee = db
      .prepare(
        `SELECT COALESCE(SUM(CASE WHEN status != 'Paid' THEN (amount - paid_amount) ELSE 0 END), 0) as due
         FROM fee_records WHERE student_id = ?`
      )
      .get(s.id) as any;

    return {
      ...s,
      subjects: JSON.parse(s.subjects_json || '[]'),
      attendancePct: att?.total > 0 ? Math.round((att.attended / att.total) * 100) : 100,
      avgTestPct: perf?.avg_pct ? Math.round(perf.avg_pct) : 0,
      pendingFee: fee?.due || 0,
    };
  });

  res.json({ students: enriched });
});

coreRouter.get('/students/:id', requireAuth, (req: AuthedRequest, res) => {
  const studentId = String(req.params.id);
  if (!canAccessStudent(req.user!, studentId)) {
    res.status(403).json({ error: 'Access denied. You cannot view another student’s private record.' });
    return;
  }
  const s = db
    .prepare(
      `SELECT s.*, u.full_name, u.email, u.phone, u.avatar_url
       FROM students s JOIN users u ON u.id = s.user_id WHERE s.id = ?`
    )
    .get(studentId) as any;
  if (!s) {
    res.status(404).json({ error: 'Student not found.' });
    return;
  }
  const attendanceHistory = db
    .prepare(`SELECT * FROM attendance_records WHERE student_id = ? ORDER BY attendance_date DESC`)
    .all(studentId);
  const feeRecords = db
    .prepare(`SELECT * FROM fee_records WHERE student_id = ? ORDER BY due_date DESC`)
    .all(studentId);
  const testResults = db
    .prepare(
      `SELECT ta.*, t.title as test_title, t.subject
       FROM test_attempts ta JOIN tests t ON t.id = ta.test_id
       WHERE ta.student_id = ? ORDER BY ta.submitted_at DESC`
    )
    .all(studentId);

  res.json({
    student: { ...s, subjects: JSON.parse(s.subjects_json || '[]') },
    attendanceHistory,
    feeRecords,
    testResults,
  });
});

coreRouter.post(
  '/students',
  requireAuth,
  requireRoles('admin', 'teacher'),
  avatarUpload.single('photo'),
  (req: AuthedRequest, res) => {
    const {
      fullName,
      email,
      phone,
      password,
      board,
      classLevel,
      stream,
      batchName,
      subjects,
      parentName,
      parentPhone,
      parentEmail,
      admissionDate,
      monthlyFeeAmount,
    } = req.body;

    if (!fullName || !email || !classLevel || !board || !parentName || !parentPhone) {
      res.status(400).json({ error: 'Student name, email, board, class, parent name, and parent phone are required.' });
      return;
    }

    const exists = db.prepare('SELECT id FROM users WHERE LOWER(email) = LOWER(?)').get(String(email).trim());
    if (exists) {
      res.status(409).json({ error: 'A student account with this email already exists.' });
      return;
    }

    const stuUserId = `usr-stu-${uuidv4().slice(0, 8)}`;
    const stuId = `stu-${uuidv4().slice(0, 8)}`;
    const rollNo = `VV-${classLevel.replace(/\D/g, '') || '00'}-${Math.floor(100 + Math.random() * 899)}`;
    const photoUrl = req.file ? `/uploads/avatars/${req.file.filename}` : null;
    const parsedSubjects =
      typeof subjects === 'string'
        ? subjects.startsWith('[')
          ? JSON.parse(subjects)
          : subjects.split(',').map((s: string) => s.trim()).filter(Boolean)
        : Array.isArray(subjects)
          ? subjects
          : ['Mathematics', 'Science', 'English', 'Hindi'];

    db.prepare(
      `INSERT INTO users (id, email, password_hash, role, full_name, phone, avatar_url)
       VALUES (?, ?, ?, 'student', ?, ?, ?)`
    ).run(stuUserId, String(email).trim(), hashPassword(password || 'Student@123'), fullName.trim(), phone || parentPhone, photoUrl);

    const feeAmt = Number(monthlyFeeAmount) || 1800;
    const admDate = admissionDate || new Date().toISOString().slice(0, 10);

    db.prepare(
      `INSERT INTO students (id, user_id, roll_number, board, class_level, stream, batch_name, subjects_json, photo_url, parent_name, parent_phone, parent_email, admission_date, monthly_fee_amount)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      stuId,
      stuUserId,
      rollNo,
      board,
      classLevel,
      stream || 'General',
      batchName || `${board} ${classLevel} Batch`,
      JSON.stringify(parsedSubjects),
      photoUrl,
      parentName.trim(),
      parentPhone.trim(),
      parentEmail?.trim() || null,
      admDate,
      feeAmt
    );

    // Link or create parent login automatically when parentEmail is given
    if (parentEmail && String(parentEmail).trim()) {
      const pEmail = String(parentEmail).trim();
      let parentUser = db.prepare('SELECT id FROM users WHERE LOWER(email) = LOWER(?)').get(pEmail) as any;
      if (!parentUser) {
        const pUserId = `usr-par-${uuidv4().slice(0, 8)}`;
        db.prepare(
          `INSERT INTO users (id, email, password_hash, role, full_name, phone) VALUES (?, ?, ?, 'parent', ?, ?)`
        ).run(pUserId, pEmail, hashPassword('Parent@123'), parentName.trim(), parentPhone.trim());
        parentUser = { id: pUserId };
      }
      db.prepare(
        `INSERT OR IGNORE INTO parent_students (id, parent_user_id, student_id, relation) VALUES (?, ?, ?, 'Parent')`
      ).run(uuidv4(), parentUser.id, stuId);
    }

    // Create initial admission/monthly fee record
    const due = new Date();
    due.setDate(due.getDate() + 10);
    db.prepare(
      `INSERT INTO fee_records (id, student_id, title, fee_type, amount, due_date, status, paid_amount, managed_by)
       VALUES (?, ?, ?, 'Monthly Tuition', ?, ?, 'Pending', 0, ?)`
    ).run(uuidv4(), stuId, `First Month Tuition (${classLevel})`, feeAmt, due.toISOString().slice(0, 10), req.user!.id);

    logActivity(req.user!, 'Student Registered', `Registered ${fullName} (${rollNo}) in ${board} ${classLevel}`);
    broadcastEvent('data_changed', { scope: 'students' });
    res.json({ success: true, studentId: stuId, rollNumber: rollNo });
  }
);

// ───────────────────────────────────────────────────────────────────────────
// CLASS SCHEDULE MANAGEMENT (Auto-notifies Students & Parents)
// ───────────────────────────────────────────────────────────────────────────
coreRouter.get('/schedules', requireAuth, (req: AuthedRequest, res) => {
  const { classLevel, board } = req.query;
  let query = `SELECT cs.*, u.full_name as teacher_name
               FROM class_schedules cs
               JOIN teachers t ON t.id = cs.teacher_id
               JOIN users u ON u.id = t.user_id
               WHERE 1=1`;
  const params: any[] = [];
  if (classLevel && classLevel !== 'ALL') {
    query += ` AND cs.class_level = ?`;
    params.push(classLevel);
  }
  if (board && board !== 'ALL') {
    query += ` AND (cs.board = ? OR cs.board = 'ALL')`;
    params.push(board);
  }
  query += ` ORDER BY cs.schedule_date ASC, cs.start_time ASC`;
  const schedules = db.prepare(query).all(...params);
  res.json({ schedules });
});

coreRouter.post('/schedules', requireAuth, requireRoles('admin', 'teacher'), (req: AuthedRequest, res) => {
  const { classLevel, board, batchName, subject, teacherId, scheduleDate, startTime, endTime, mode, roomOrLink } = req.body;
  if (!classLevel || !subject || !teacherId || !scheduleDate || !startTime || !endTime) {
    res.status(400).json({ error: 'Class, subject, teacher, date, start time, and end time are required.' });
    return;
  }
  const id = `sch-${uuidv4().slice(0, 8)}`;
  const dayOfWeek = new Date(scheduleDate).toLocaleDateString('en-US', { weekday: 'long' });

  db.prepare(
    `INSERT INTO class_schedules (id, class_level, board, batch_name, subject, teacher_id, day_of_week, schedule_date, start_time, end_time, mode, room_or_link, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Scheduled')`
  ).run(
    id,
    classLevel,
    board || 'ALL',
    batchName || 'All Batches',
    subject,
    teacherId,
    dayOfWeek,
    scheduleDate,
    startTime,
    endTime,
    mode || 'Classroom',
    roomOrLink || 'Hall 1'
  );

  const targets = getUsersForClassScope(classLevel, board);
  createNotificationsForUsers(
    targets.allUserIds,
    'schedule',
    `New Class Scheduled: ${subject}`,
    `${classLevel} ${subject} scheduled on ${scheduleDate} (${startTime}–${endTime}) via ${mode || 'Classroom'}: ${roomOrLink || 'Hall 1'}.`,
    'timetable'
  );

  logActivity(req.user!, 'Class Scheduled', `${classLevel} ${subject} on ${scheduleDate} ${startTime}-${endTime}`);
  broadcastEvent('data_changed', { scope: 'schedules' });
  res.json({ success: true, id });
});

coreRouter.patch('/schedules/:id', requireAuth, requireRoles('admin', 'teacher'), (req: AuthedRequest, res) => {
  const schedId = String(req.params.id);
  const existing = db.prepare('SELECT * FROM class_schedules WHERE id = ?').get(schedId) as any;
  if (!existing) {
    res.status(404).json({ error: 'Schedule not found.' });
    return;
  }
  const { status, startTime, endTime, scheduleDate, mode, roomOrLink } = req.body;
  db.prepare(
    `UPDATE class_schedules
     SET status = COALESCE(?, status),
         start_time = COALESCE(?, start_time),
         end_time = COALESCE(?, end_time),
         schedule_date = COALESCE(?, schedule_date),
         mode = COALESCE(?, mode),
         room_or_link = COALESCE(?, room_or_link)
     WHERE id = ?`
  ).run(status || null, startTime || null, endTime || null, scheduleDate || null, mode || null, roomOrLink || null, schedId);

  const targets = getUsersForClassScope(existing.class_level, existing.board);
  const msgTitle =
    status === 'Cancelled'
      ? `Class Cancelled: ${existing.subject}`
      : `Class Updated: ${existing.subject}`;
  createNotificationsForUsers(
    targets.allUserIds,
    'schedule',
    msgTitle,
    `${existing.class_level} ${existing.subject} (${scheduleDate || existing.schedule_date} ${startTime || existing.start_time}) is now ${status || 'Updated'}.`,
    'timetable'
  );

  logActivity(req.user!, 'Schedule Updated', `${existing.class_level} ${existing.subject} -> ${status || 'Updated'}`);
  broadcastEvent('data_changed', { scope: 'schedules' });
  res.json({ success: true });
});

// ───────────────────────────────────────────────────────────────────────────
// ADMIN DATA BACKUP
// ───────────────────────────────────────────────────────────────────────────
coreRouter.get('/admin/backup', requireAuth, requireRoles('admin'), (_req, res) => {
  const snapshot = {
    exportedAt: new Date().toISOString(),
    students: db.prepare('SELECT * FROM students').all(),
    teachers: db.prepare('SELECT * FROM teachers').all(),
    schedules: db.prepare('SELECT * FROM class_schedules').all(),
    syllabusSubjects: db.prepare('SELECT * FROM syllabus_subjects').all(),
    libraryResources: db.prepare('SELECT * FROM library_resources').all(),
    pyqPapers: db.prepare('SELECT * FROM pyq_papers').all(),
    tests: db.prepare('SELECT * FROM tests').all(),
    feeRecords: db.prepare('SELECT * FROM fee_records').all(),
  };
  res.setHeader('Content-Disposition', 'attachment; filename="vidyaverse-backup.json"');
  res.json(snapshot);
});

coreRouter.get('/admin/backup-db', requireAuth, requireRoles('admin'), (_req, res) => {
  res.download(DB_PATH, 'coaching.db');
});

// ───────────────────────────────────────────────────────────────────────────
// ADMIN DEMO LINKS (Max-N Opens Per Shareable Link)
// ───────────────────────────────────────────────────────────────────────────
coreRouter.get('/admin/demo-links', requireAuth, requireRoles('admin'), (req: AuthedRequest, res) => {
  if (!requireDirectAdmin(req, res)) return;
  const links = db
    .prepare('SELECT * FROM demo_links ORDER BY datetime(created_at) DESC')
    .all();
  res.json({ links });
});

coreRouter.post('/admin/demo-links', requireAuth, requireRoles('admin'), (req: AuthedRequest, res) => {
  if (!requireDirectAdmin(req, res)) return;
  const rawLabel = String(req.body?.label || 'Client Demo').trim();
  const label = rawLabel.slice(0, 80) || 'Client Demo';
  const parsedMax = Number(req.body?.maxOpens ?? 10);
  const maxOpens = Number.isFinite(parsedMax) ? Math.min(1000, Math.max(1, Math.floor(parsedMax))) : 10;

  const id = `dl-${uuidv4().slice(0, 8)}`;
  const code = `cd-${crypto.randomBytes(5).toString('hex')}`;

  db.prepare(
    `INSERT INTO demo_links (id, code, label, max_opens, opens_count, is_active, created_by)
     VALUES (?, ?, ?, ?, 0, 1, ?)`
  ).run(id, code, label, maxOpens, req.user!.id);

  const link = db.prepare('SELECT * FROM demo_links WHERE id = ?').get(id);
  logActivity(req.user!, 'Demo Link Created', `Created ${label} (${code}) with max ${maxOpens} opens`);
  res.json({ link });
});

coreRouter.patch('/admin/demo-links/:id', requireAuth, requireRoles('admin'), (req: AuthedRequest, res) => {
  if (!requireDirectAdmin(req, res)) return;
  const linkId = String(req.params.id);
  const existing = db.prepare('SELECT * FROM demo_links WHERE id = ?').get(linkId) as any;
  if (!existing) {
    res.status(404).json({ error: 'Demo link not found.' });
    return;
  }

  const nextActive =
    typeof req.body?.isActive === 'boolean' ? (req.body.isActive ? 1 : 0) : existing.is_active;
  const nextOpens = req.body?.reset === true ? 0 : existing.opens_count;
  const parsedMax =
    req.body?.maxOpens !== undefined ? Number(req.body.maxOpens) : existing.max_opens;
  const nextMax = Number.isFinite(parsedMax)
    ? Math.min(1000, Math.max(1, Math.floor(parsedMax)))
    : existing.max_opens;

  db.prepare(
    `UPDATE demo_links
     SET is_active = ?,
         opens_count = ?,
         max_opens = ?
     WHERE id = ?`
  ).run(nextActive, nextOpens, nextMax, linkId);

  const link = db.prepare('SELECT * FROM demo_links WHERE id = ?').get(linkId);
  res.json({ link });
});

coreRouter.delete('/admin/demo-links/:id', requireAuth, requireRoles('admin'), (req: AuthedRequest, res) => {
  if (!requireDirectAdmin(req, res)) return;
  const linkId = String(req.params.id);
  db.prepare('DELETE FROM demo_links WHERE id = ?').run(linkId);
  res.json({ success: true });
});

// ───────────────────────────────────────────────────────────────────────────
// STUDENT & CLIENT REVIEW SYSTEM (Public /review submission + Admin viewer)
// ───────────────────────────────────────────────────────────────────────────
coreRouter.post('/reviews', (req, res) => {
  const rawName = String(req.body?.name || '').trim();
  const reviewerName = rawName.slice(0, 80) || 'Anonymous';
  const reviewerRole = String(req.body?.role || 'Client / Student').trim().slice(0, 40) || 'Client / Student';
  const ratingNum = Number(req.body?.rating);
  const feedback = String(req.body?.feedback || '').trim();
  const suggestions = String(req.body?.suggestions || '').trim();

  if (!Number.isInteger(ratingNum) || ratingNum < 1 || ratingNum > 5) {
    res.status(400).json({ error: 'Please select a star rating between 1 and 5.' });
    return;
  }
  if (!feedback) {
    res.status(400).json({ error: 'Please enter your written feedback.' });
    return;
  }

  const id = `rev-${uuidv4().slice(0, 8)}`;
  db.prepare(
    `INSERT INTO coaching_reviews (id, reviewer_name, reviewer_role, rating, feedback, suggestions)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(id, reviewerName, reviewerRole, ratingNum, feedback.slice(0, 2000), suggestions.slice(0, 2000));

  const admins = db.prepare(`SELECT id FROM users WHERE role = 'admin'`).all() as { id: string }[];
  createNotificationsForUsers(
    admins.map((a) => a.id),
    'announcement',
    `New ${ratingNum}★ Client Review Received`,
    `${reviewerName}: "${feedback.slice(0, 90)}${feedback.length > 90 ? '...' : ''}"`,
    'reviews'
  );
  broadcastEvent('data_changed', { scope: 'reviews' });

  const review = db.prepare('SELECT * FROM coaching_reviews WHERE id = ?').get(id);
  res.json({ success: true, review });
});

coreRouter.get('/admin/reviews', requireAuth, requireRoles('admin'), (_req, res) => {
  const reviews = db
    .prepare('SELECT * FROM coaching_reviews ORDER BY datetime(created_at) DESC')
    .all() as any[];
  const total = reviews.length;
  const avgRating =
    total > 0 ? Math.round((reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / total) * 10) / 10 : 0;
  res.json({ reviews, total, avgRating });
});

coreRouter.delete('/admin/reviews/:id', requireAuth, requireRoles('admin'), (req: AuthedRequest, res) => {
  if (!requireDirectAdmin(req, res)) return;
  const reviewId = String(req.params.id);
  db.prepare('DELETE FROM coaching_reviews WHERE id = ?').run(reviewId);
  broadcastEvent('data_changed', { scope: 'reviews' });
  res.json({ success: true });
});
