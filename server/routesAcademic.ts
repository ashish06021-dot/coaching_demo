import { Router } from 'express';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import { v4 as uuidv4 } from 'uuid';
import { db } from './db.ts';
import {
  type AuthedRequest,
  getStudentForUser,
  getTeacherForUser,
  requireAuth,
  requireRoles,
} from './auth.ts';
import {
  broadcastEvent,
  createNotificationsForUsers,
  getUsersForClassScope,
  logActivity,
} from './realtime.ts';
import { COMPETITIVE_CATALOG } from './seedCompetitiveData.ts';

export const academicRouter = Router();

const makeUploader = (folder: string) =>
  multer({
    storage: multer.diskStorage({
      destination: (_req, _file, cb) => {
        const dir = path.join(process.cwd(), 'uploads', folder);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        cb(null, dir);
      },
      filename: (_req, file, cb) => {
        const ext = path.extname(file.originalname) || '.pdf';
        cb(null, `${folder}-${Date.now()}-${uuidv4().slice(0, 6)}${ext}`);
      },
    }),
  });

const libraryUpload = makeUploader('library');
const pyqUpload = makeUploader('pyqs');
const homeworkUpload = makeUploader('homework');

// ───────────────────────────────────────────────────────────────────────────
// 4. COMPLETE ACADEMIC SYLLABUS CMS (Board → Class → Stream → Subject → Chapter → Topic)
// ───────────────────────────────────────────────────────────────────────────
academicRouter.get('/syllabus', requireAuth, (req: AuthedRequest, res) => {
  const { board, classLevel, stream } = req.query;
  const student = req.user!.role === 'student' ? getStudentForUser(req.user!.id) : null;

  let query = `SELECT * FROM syllabus_subjects WHERE 1=1`;
  const params: any[] = [];
  if (board && board !== 'ALL') {
    query += ` AND board = ?`;
    params.push(board);
  }
  if (classLevel && classLevel !== 'ALL') {
    query += ` AND class_level = ?`;
    params.push(classLevel);
  }
  if (stream && stream !== 'ALL') {
    query += ` AND (stream = ? OR stream = 'General')`;
    params.push(stream);
  }
  query += ` ORDER BY subject_name ASC`;

  const subjects = db.prepare(query).all(...params) as any[];
  const progressRows = student
    ? (db.prepare(`SELECT topic_id, completed FROM student_topic_progress WHERE student_id = ?`).all(student.id) as any[])
    : [];
  const progressMap = new Map(progressRows.map((p) => [p.topic_id, p.completed === 1]));

  const fullTree = subjects.map((sub) => {
    const chapters = db
      .prepare(`SELECT * FROM syllabus_chapters WHERE subject_id = ? ORDER BY chapter_number ASC`)
      .all(sub.id) as any[];

    const enrichedChapters = chapters.map((ch) => {
      const topics = db
        .prepare(`SELECT * FROM syllabus_topics WHERE chapter_id = ? ORDER BY rowid ASC`)
        .all(ch.id) as any[];
      return {
        ...ch,
        topics: topics.map((t) => ({
          ...t,
          practiceQuestions: JSON.parse(t.practice_questions_json || '[]'),
          studentCompleted: progressMap.get(t.id) || false,
        })),
      };
    });

    const relatedMaterials = db
      .prepare(
        `SELECT id, title, category, file_path FROM library_resources
         WHERE board = ? AND class_level = ? AND LOWER(subject) = LOWER(?) LIMIT 5`
      )
      .all(sub.board, sub.class_level, sub.subject_name);

    const relatedTests = db
      .prepare(
        `SELECT id, title, test_type, total_marks, scheduled_date FROM tests
         WHERE board = ? AND class_level = ? AND LOWER(subject) = LOWER(?)`
      )
      .all(sub.board, sub.class_level, sub.subject_name);

    return {
      ...sub,
      chapters: enrichedChapters,
      relatedMaterials,
      relatedTests,
    };
  });

  res.json({ subjects: fullTree });
});

academicRouter.post('/syllabus/subjects', requireAuth, requireRoles('admin', 'teacher'), (req: AuthedRequest, res) => {
  const { board, classLevel, stream, subjectName, code, description } = req.body;
  if (!board || !classLevel || !subjectName) {
    res.status(400).json({ error: 'Board, class level, and subject name are required.' });
    return;
  }
  const id = `sub-${uuidv4().slice(0, 8)}`;
  db.prepare(
    `INSERT INTO syllabus_subjects (id, board, class_level, stream, subject_name, code, description)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(id, board, classLevel, stream || 'General', subjectName.trim(), code || '', description || '');

  logActivity(req.user!, 'Syllabus Subject Added', `${board} ${classLevel} (${stream || 'General'}) — ${subjectName}`);
  broadcastEvent('data_changed', { scope: 'syllabus' });
  res.json({ success: true, id });
});

academicRouter.post('/syllabus/chapters', requireAuth, requireRoles('admin', 'teacher'), (req: AuthedRequest, res) => {
  const { subjectId, chapterNumber, title, learningObjectives, estimatedHours } = req.body;
  if (!subjectId || !title) {
    res.status(400).json({ error: 'subjectId and title are required.' });
    return;
  }
  const id = `chap-${uuidv4().slice(0, 8)}`;
  db.prepare(
    `INSERT INTO syllabus_chapters (id, subject_id, chapter_number, title, learning_objectives, estimated_hours)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(id, subjectId, Number(chapterNumber) || 1, title.trim(), learningObjectives || '', Number(estimatedHours) || 4);
  logActivity(req.user!, 'Syllabus Chapter Added', `Added chapter "${title}"`);
  broadcastEvent('data_changed', { scope: 'syllabus' });
  res.json({ success: true, id });
});

academicRouter.patch('/syllabus/chapters/:id', requireAuth, requireRoles('admin', 'teacher'), (req: AuthedRequest, res) => {
  const { title, learningObjectives, estimatedHours, isCompleted } = req.body;
  db.prepare(
    `UPDATE syllabus_chapters
     SET title = COALESCE(?, title),
         learning_objectives = COALESCE(?, learning_objectives),
         estimated_hours = COALESCE(?, estimated_hours),
         is_completed = COALESCE(?, is_completed)
     WHERE id = ?`
  ).run(
    title || null,
    learningObjectives !== undefined ? learningObjectives : null,
    estimatedHours !== undefined ? Number(estimatedHours) : null,
    isCompleted !== undefined ? (isCompleted ? 1 : 0) : null,
    String(req.params.id)
  );
  broadcastEvent('data_changed', { scope: 'syllabus' });
  res.json({ success: true });
});

academicRouter.delete('/syllabus/chapters/:id', requireAuth, requireRoles('admin', 'teacher'), (req, res) => {
  db.prepare(`DELETE FROM syllabus_chapters WHERE id = ?`).run(String(req.params.id));
  broadcastEvent('data_changed', { scope: 'syllabus' });
  res.json({ success: true });
});

academicRouter.post('/syllabus/topics', requireAuth, requireRoles('admin', 'teacher'), (req: AuthedRequest, res) => {
  const { chapterId, title, summary, keyFormulas, studyMaterialNotes, practiceQuestions } = req.body;
  if (!chapterId || !title) {
    res.status(400).json({ error: 'chapterId and title are required.' });
    return;
  }
  const id = `top-${uuidv4().slice(0, 8)}`;
  db.prepare(
    `INSERT INTO syllabus_topics (id, chapter_id, title, summary, key_formulas, study_material_notes, practice_questions_json)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    chapterId,
    title.trim(),
    summary || '',
    keyFormulas || '',
    studyMaterialNotes || '',
    JSON.stringify(Array.isArray(practiceQuestions) ? practiceQuestions : [])
  );
  logActivity(req.user!, 'Syllabus Topic Added', `Added topic "${title}"`);
  broadcastEvent('data_changed', { scope: 'syllabus' });
  res.json({ success: true, id });
});

academicRouter.post('/syllabus/topics/:id/progress', requireAuth, requireRoles('student'), (req: AuthedRequest, res) => {
  const stu = getStudentForUser(req.user!.id);
  if (!stu) {
    res.status(404).json({ error: 'Student profile missing.' });
    return;
  }
  const completed = req.body.completed ? 1 : 0;
  db.prepare(
    `INSERT INTO student_topic_progress (id, student_id, topic_id, completed, updated_at)
     VALUES (?, ?, ?, ?, datetime('now'))
     ON CONFLICT(student_id, topic_id) DO UPDATE SET completed = excluded.completed, updated_at = datetime('now')`
  ).run(uuidv4(), stu.id, String(req.params.id), completed);
  broadcastEvent('data_changed', { scope: 'syllabus' });
  res.json({ success: true, completed: completed === 1 });
});

// ───────────────────────────────────────────────────────────────────────────
// 5. NCERT & BSEB DIGITAL LIBRARY (Upload, View, Download, Filter)
// ───────────────────────────────────────────────────────────────────────────
academicRouter.get('/library', requireAuth, (req: AuthedRequest, res) => {
  const { board, classLevel, subject, category, year, q } = req.query;
  let query = `SELECT lr.*, u.full_name as uploaded_by_name
               FROM library_resources lr
               JOIN users u ON u.id = lr.uploaded_by
               WHERE 1=1`;
  const params: any[] = [];

  // Students only see resources for their board/class or all permitted if board/class matches
  if (req.user!.role === 'student') {
    const stu = getStudentForUser(req.user!.id);
    if (stu && !classLevel) {
      // Allow browsing their class or explicitly selected filters
    }
  }

  if (board && board !== 'ALL') {
    query += ` AND lr.board = ?`;
    params.push(board);
  }
  if (classLevel && classLevel !== 'ALL') {
    query += ` AND lr.class_level = ?`;
    params.push(classLevel);
  }
  if (subject && subject !== 'ALL') {
    query += ` AND LOWER(lr.subject) = LOWER(?)`;
    params.push(subject);
  }
  if (category && category !== 'ALL') {
    query += ` AND lr.category = ?`;
    params.push(category);
  }
  if (year && year !== 'ALL') {
    query += ` AND lr.academic_year = ?`;
    params.push(year);
  }
  if (q && String(q).trim()) {
    const like = `%${String(q).trim().toLowerCase()}%`;
    query += ` AND (LOWER(lr.title) LIKE ? OR LOWER(lr.chapter) LIKE ? OR LOWER(lr.subject) LIKE ?)`;
    params.push(like, like, like);
  }
  query += ` ORDER BY lr.upload_date DESC, lr.rowid DESC`;

  const resources = db.prepare(query).all(...params);
  res.json({ resources });
});

academicRouter.post(
  '/library',
  requireAuth,
  requireRoles('admin', 'teacher'),
  libraryUpload.single('file'),
  (req: AuthedRequest, res) => {
    const { title, category, board, classLevel, subject, chapter, academicYear } = req.body;
    if (!title || !category || !board || !classLevel || !subject || !req.file) {
      res.status(400).json({ error: 'Book name, category, board, class, subject, and PDF file are required.' });
      return;
    }

    const id = `lib-${uuidv4().slice(0, 8)}`;
    const sizeKb = Math.max(1, Math.round(req.file.size / 1024));
    const uploadDate = new Date().toISOString().slice(0, 10);

    db.prepare(
      `INSERT INTO library_resources (id, title, category, board, class_level, subject, chapter, academic_year, file_name, file_path, file_size_kb, uploaded_by, upload_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      title.trim(),
      category,
      board,
      classLevel,
      subject.trim(),
      chapter?.trim() || 'Full Chapter',
      academicYear || '2026',
      req.file.originalname,
      `/uploads/library/${req.file.filename}`,
      sizeKb,
      req.user!.id,
      uploadDate
    );

    const targets = getUsersForClassScope(classLevel, board);
    createNotificationsForUsers(
      targets.allUserIds,
      'material',
      `New ${category} Uploaded`,
      `${board} ${classLevel} (${subject}): "${title}" is now available to view & download.`,
      'library'
    );

    logActivity(req.user!, 'Library PDF Uploaded', `${title} (${board} ${classLevel} ${subject})`);
    broadcastEvent('data_changed', { scope: 'library' });
    res.json({ success: true, id });
  }
);

academicRouter.get('/library/:id/file', requireAuth, (req, res) => {
  const row = db.prepare(`SELECT * FROM library_resources WHERE id = ?`).get(String(req.params.id)) as any;
  if (!row) {
    res.status(404).json({ error: 'PDF resource not found.' });
    return;
  }
  const absPath = path.join(process.cwd(), row.file_path.replace(/^\/+/, ''));
  if (!fs.existsSync(absPath)) {
    res.status(404).json({ error: 'Stored PDF file missing on disk.' });
    return;
  }
  const isDownload = req.query.download === '1';
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `${isDownload ? 'attachment' : 'inline'}; filename="${row.file_name.replace(/"/g, '')}"`
  );
  res.sendFile(absPath);
});

academicRouter.delete('/library/:id', requireAuth, requireRoles('admin', 'teacher'), (req, res) => {
  db.prepare(`DELETE FROM library_resources WHERE id = ?`).run(String(req.params.id));
  broadcastEvent('data_changed', { scope: 'library' });
  res.json({ success: true });
});

// ───────────────────────────────────────────────────────────────────────────
// 6. PREVIOUS YEAR QUESTION PAPERS (PYQ)
// ───────────────────────────────────────────────────────────────────────────
academicRouter.get('/pyqs', requireAuth, (req, res) => {
  const { board, classLevel, subject, paperType, year, solved, q } = req.query;
  let query = `SELECT p.*, u.full_name as uploaded_by_name
               FROM pyq_papers p
               JOIN users u ON u.id = p.uploaded_by
               WHERE 1=1`;
  const params: any[] = [];
  if (board && board !== 'ALL') {
    query += ` AND p.board = ?`;
    params.push(board);
  }
  if (classLevel && classLevel !== 'ALL') {
    query += ` AND p.class_level = ?`;
    params.push(classLevel);
  }
  if (subject && subject !== 'ALL') {
    query += ` AND LOWER(p.subject) = LOWER(?)`;
    params.push(subject);
  }
  if (paperType && paperType !== 'ALL') {
    query += ` AND p.paper_type = ?`;
    params.push(paperType);
  }
  if (year && year !== 'ALL') {
    query += ` AND p.academic_year = ?`;
    params.push(year);
  }
  if (solved === '1' || solved === '0') {
    query += ` AND p.is_solved = ?`;
    params.push(Number(solved));
  }
  if (q && String(q).trim()) {
    const like = `%${String(q).trim().toLowerCase()}%`;
    query += ` AND (LOWER(p.title) LIKE ? OR LOWER(p.subject) LIKE ? OR LOWER(p.chapter) LIKE ?)`;
    params.push(like, like, like);
  }
  query += ` ORDER BY p.academic_year DESC, p.upload_date DESC`;
  const papers = db.prepare(query).all(...params);
  res.json({ papers });
});

academicRouter.post(
  '/pyqs',
  requireAuth,
  requireRoles('admin', 'teacher'),
  pyqUpload.single('file'),
  (req: AuthedRequest, res) => {
    const { title, paperType, board, classLevel, subject, chapter, academicYear, isSolved } = req.body;
    if (!title || !paperType || !board || !classLevel || !subject || !academicYear || !req.file) {
      res.status(400).json({ error: 'Title, paper type, board, class, subject, year, and PDF file are required.' });
      return;
    }
    const id = `pyq-${uuidv4().slice(0, 8)}`;
    const uploadDate = new Date().toISOString().slice(0, 10);
    db.prepare(
      `INSERT INTO pyq_papers (id, title, paper_type, board, class_level, subject, chapter, academic_year, is_solved, file_name, file_path, uploaded_by, upload_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      title.trim(),
      paperType,
      board,
      classLevel,
      subject.trim(),
      chapter?.trim() || 'Full Syllabus',
      academicYear,
      isSolved === 'false' || isSolved === '0' ? 0 : 1,
      req.file.originalname,
      `/uploads/pyqs/${req.file.filename}`,
      req.user!.id,
      uploadDate
    );

    const targets = getUsersForClassScope(classLevel, board);
    createNotificationsForUsers(
      targets.allUserIds,
      'pyq',
      `New PYQ Paper Uploaded (${academicYear})`,
      `${board} ${classLevel} ${subject}: "${title}" is now ready for PDF download.`,
      'pyqs'
    );

    logActivity(req.user!, 'PYQ Uploaded', `${title} (${academicYear})`);
    broadcastEvent('data_changed', { scope: 'pyqs' });
    res.json({ success: true, id });
  }
);

academicRouter.get('/pyqs/:id/file', requireAuth, (req, res) => {
  const row = db.prepare(`SELECT * FROM pyq_papers WHERE id = ?`).get(String(req.params.id)) as any;
  if (!row) {
    res.status(404).json({ error: 'PYQ paper not found.' });
    return;
  }
  const absPath = path.join(process.cwd(), row.file_path.replace(/^\/+/, ''));
  if (!fs.existsSync(absPath)) {
    res.status(404).json({ error: 'Stored PDF missing.' });
    return;
  }
  const isDownload = req.query.download === '1';
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `${isDownload ? 'attachment' : 'inline'}; filename="${row.file_name.replace(/"/g, '')}"`
  );
  res.sendFile(absPath);
});

// ───────────────────────────────────────────────────────────────────────────
// 8. DAILY STUDY PLANNER & HOMEWORK
// ───────────────────────────────────────────────────────────────────────────
academicRouter.get('/study-plans', requireAuth, (req: AuthedRequest, res) => {
  const { classLevel, board } = req.query;
  let query = `SELECT sp.*, u.full_name as teacher_name
               FROM study_plans sp
               LEFT JOIN teachers t ON t.id = sp.teacher_id
               LEFT JOIN users u ON u.id = t.user_id
               WHERE 1=1`;
  const params: any[] = [];
  if (req.user!.role === 'student') {
    const stu = getStudentForUser(req.user!.id);
    if (stu) {
      query += ` AND sp.class_level = ? AND sp.board = ?`;
      params.push(stu.class_level, stu.board);
    }
  } else {
    if (classLevel && classLevel !== 'ALL') {
      query += ` AND sp.class_level = ?`;
      params.push(classLevel);
    }
    if (board && board !== 'ALL') {
      query += ` AND sp.board = ?`;
      params.push(board);
    }
  }
  query += ` ORDER BY sp.plan_date DESC, sp.rowid DESC`;
  res.json({ studyPlans: db.prepare(query).all(...params) });
});

academicRouter.post('/study-plans', requireAuth, requireRoles('admin', 'teacher'), (req: AuthedRequest, res) => {
  const { classLevel, board, subject, chapter, topic, learningObjectives, homeworkText, revisionDate, weeklyTestDate, planDate } = req.body;
  if (!classLevel || !subject || !chapter || !topic || !learningObjectives) {
    res.status(400).json({ error: 'Class, subject, chapter, topic, and learning objectives are required.' });
    return;
  }
  const teacher = getTeacherForUser(req.user!.id);
  const id = `sp-${uuidv4().slice(0, 8)}`;
  const pDate = planDate || new Date().toISOString().slice(0, 10);

  db.prepare(
    `INSERT INTO study_plans (id, class_level, board, subject, chapter, topic, learning_objectives, homework_text, revision_date, weekly_test_date, plan_date, chapter_completed, teacher_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)`
  ).run(
    id,
    classLevel,
    board || 'CBSE',
    subject,
    chapter,
    topic,
    learningObjectives,
    homeworkText || '',
    revisionDate || '',
    weeklyTestDate || '',
    pDate,
    teacher?.id || null
  );

  // If homework is attached in study plan, also create a homework assignment and notify!
  if (homeworkText && homeworkText.trim() && teacher) {
    const due = new Date();
    due.setDate(due.getDate() + 2);
    db.prepare(
      `INSERT INTO homework_assignments (id, title, class_level, board, subject, chapter, description, due_date, teacher_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(`hw-${uuidv4().slice(0, 8)}`, `${chapter}: ${topic}`, classLevel, board || 'CBSE', subject, chapter, homeworkText.trim(), due.toISOString().slice(0, 10), teacher.id);
  }

  const targets = getUsersForClassScope(classLevel, board);
  createNotificationsForUsers(
    targets.allUserIds,
    'study-plan',
    `Daily Study Plan: ${subject}`,
    `Today's target for ${classLevel}: ${chapter} — ${topic}.`,
    'study-planner'
  );

  logActivity(req.user!, 'Study Plan Created', `${classLevel} ${subject}: ${chapter}`);
  broadcastEvent('data_changed', { scope: 'study-plans' });
  res.json({ success: true, id });
});

academicRouter.patch('/study-plans/:id/toggle', requireAuth, requireRoles('admin', 'teacher'), (req, res) => {
  const planId = String(req.params.id);
  const row = db.prepare(`SELECT chapter_completed FROM study_plans WHERE id = ?`).get(planId) as any;
  if (!row) {
    res.status(404).json({ error: 'Study plan not found.' });
    return;
  }
  const nextVal = row.chapter_completed ? 0 : 1;
  db.prepare(`UPDATE study_plans SET chapter_completed = ? WHERE id = ?`).run(nextVal, planId);
  broadcastEvent('data_changed', { scope: 'study-plans' });
  res.json({ success: true, chapterCompleted: nextVal === 1 });
});

academicRouter.get('/homework', requireAuth, (req: AuthedRequest, res) => {
  if (req.user!.role === 'student') {
    const stu = getStudentForUser(req.user!.id);
    if (!stu) {
      res.json({ homework: [] });
      return;
    }
    const rows = db
      .prepare(
        `SELECT h.*, u.full_name as teacher_name, hs.id as submission_id, hs.answer_text, hs.status as submission_status, hs.teacher_feedback, hs.marks, hs.submitted_at
         FROM homework_assignments h
         JOIN teachers t ON t.id = h.teacher_id
         JOIN users u ON u.id = t.user_id
         LEFT JOIN homework_submissions hs ON hs.homework_id = h.id AND hs.student_id = ?
         WHERE h.class_level = ? AND h.board = ?
         ORDER BY h.due_date ASC`
      )
      .all(stu.id, stu.class_level, stu.board);
    res.json({ homework: rows });
    return;
  }

  const assignments = db
    .prepare(
      `SELECT h.*, u.full_name as teacher_name
       FROM homework_assignments h
       JOIN teachers t ON t.id = h.teacher_id
       JOIN users u ON u.id = t.user_id
       ORDER BY h.created_at DESC`
    )
    .all() as any[];

  const enriched = assignments.map((hw) => {
    const submissions = db
      .prepare(
        `SELECT hs.*, u.full_name as student_name, s.roll_number
         FROM homework_submissions hs
         JOIN students s ON s.id = hs.student_id
         JOIN users u ON u.id = s.user_id
         WHERE hs.homework_id = ?`
      )
      .all(hw.id);
    return { ...hw, submissions };
  });
  res.json({ homework: enriched });
});

academicRouter.post(
  '/homework',
  requireAuth,
  requireRoles('admin', 'teacher'),
  homeworkUpload.single('file'),
  (req: AuthedRequest, res) => {
    const { title, classLevel, board, subject, chapter, description, dueDate } = req.body;
    if (!title || !classLevel || !subject || !description || !dueDate) {
      res.status(400).json({ error: 'Title, class, subject, description, and due date are required.' });
      return;
    }
    const teacher = getTeacherForUser(req.user!.id);
    if (!teacher) {
      res.status(400).json({ error: 'Teacher profile required.' });
      return;
    }
    const id = `hw-${uuidv4().slice(0, 8)}`;
    const attachPath = req.file ? `/uploads/homework/${req.file.filename}` : null;
    db.prepare(
      `INSERT INTO homework_assignments (id, title, class_level, board, subject, chapter, description, due_date, attachment_path, teacher_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(id, title.trim(), classLevel, board || 'CBSE', subject, chapter || 'General', description, dueDate, attachPath, teacher.id);

    const targets = getUsersForClassScope(classLevel, board);
    createNotificationsForUsers(
      targets.allUserIds,
      'homework',
      `New Homework: ${subject}`,
      `${classLevel}: "${title}" uploaded (Due: ${dueDate}).`,
      'homework'
    );

    logActivity(req.user!, 'Homework Assigned', `${classLevel} ${subject}: ${title}`);
    broadcastEvent('data_changed', { scope: 'homework' });
    res.json({ success: true, id });
  }
);

academicRouter.post(
  '/homework/:id/submit',
  requireAuth,
  requireRoles('student'),
  homeworkUpload.single('file'),
  (req: AuthedRequest, res) => {
    const stu = getStudentForUser(req.user!.id);
    if (!stu) {
      res.status(404).json({ error: 'Student profile not found.' });
      return;
    }
    const { answerText } = req.body;
    const attachPath = req.file ? `/uploads/homework/${req.file.filename}` : null;
    if (!answerText && !attachPath) {
      res.status(400).json({ error: 'Enter your homework answer or attach a file.' });
      return;
    }
    db.prepare(
      `INSERT INTO homework_submissions (id, homework_id, student_id, answer_text, attachment_path, status, submitted_at)
       VALUES (?, ?, ?, ?, ?, 'Submitted', datetime('now'))
       ON CONFLICT(homework_id, student_id) DO UPDATE SET answer_text = excluded.answer_text, attachment_path = COALESCE(excluded.attachment_path, homework_submissions.attachment_path), status = 'Submitted', submitted_at = datetime('now')`
    ).run(uuidv4(), String(req.params.id), stu.id, answerText || '', attachPath);

    broadcastEvent('data_changed', { scope: 'homework' });
    res.json({ success: true });
  }
);

academicRouter.patch('/homework/submissions/:id/review', requireAuth, requireRoles('admin', 'teacher'), (req: AuthedRequest, res) => {
  const { status, teacherFeedback, marks } = req.body;
  db.prepare(
    `UPDATE homework_submissions
     SET status = COALESCE(?, status),
         teacher_feedback = COALESCE(?, teacher_feedback),
         marks = COALESCE(?, marks)
     WHERE id = ?`
  ).run(status || 'Reviewed', teacherFeedback || '', marks !== undefined ? Number(marks) : null, String(req.params.id));
  broadcastEvent('data_changed', { scope: 'homework' });
  res.json({ success: true });
});

// ───────────────────────────────────────────────────────────────────────────
// 7. COMPETITIVE EXAMINATION ZONE
// ───────────────────────────────────────────────────────────────────────────
academicRouter.get('/competitive/catalog', requireAuth, (_req, res) => {
  res.json({ catalog: COMPETITIVE_CATALOG });
});

academicRouter.get('/competitive/questions', requireAuth, (req, res) => {
  const { domain, topic, dailyOnly } = req.query;
  let query = `SELECT * FROM competitive_questions WHERE 1=1`;
  const params: any[] = [];
  if (domain && domain !== 'ALL') {
    query += ` AND domain = ?`;
    params.push(domain);
  }
  if (topic && topic !== 'ALL') {
    query += ` AND topic = ?`;
    params.push(topic);
  }
  if (dailyOnly === '1') {
    query += ` AND is_daily_challenge = 1`;
  }
  const rows = db.prepare(query).all(...params) as any[];
  res.json({
    questions: rows.map((q) => ({ ...q, options: JSON.parse(q.options_json || '[]') })),
  });
});

academicRouter.post('/competitive/attempt', requireAuth, requireRoles('student'), (req: AuthedRequest, res) => {
  const stu = getStudentForUser(req.user!.id);
  if (!stu) {
    res.status(404).json({ error: 'Student profile required.' });
    return;
  }
  const { domain, topic, answers } = req.body;
  const questionIds = Object.keys(answers || {});
  if (questionIds.length === 0) {
    res.status(400).json({ error: 'No answers submitted.' });
    return;
  }
  let score = 0;
  const details: any[] = [];
  for (const qid of questionIds) {
    const q = db.prepare(`SELECT * FROM competitive_questions WHERE id = ?`).get(qid) as any;
    if (!q) continue;
    const correct = answers[qid] === q.correct_option;
    if (correct) score += 1;
    details.push({ id: qid, correct, correctOption: q.correct_option, explanation: q.explanation });
  }
  db.prepare(
    `INSERT INTO competitive_attempts (id, student_id, domain, topic, score, total_questions)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(uuidv4(), stu.id, domain || 'Mixed', topic || 'Practice Quiz', score, details.length);

  broadcastEvent('data_changed', { scope: 'competitive' });
  res.json({ score, total: details.length, details });
});

academicRouter.get('/competitive/leaderboard', requireAuth, (_req, res) => {
  const leaderboard = db
    .prepare(
      `SELECT s.id as student_id, u.full_name, s.class_level, s.board,
              SUM(ca.score) as total_points,
              SUM(ca.total_questions) as total_attempted,
              COUNT(ca.id) as quizzes_taken
       FROM competitive_attempts ca
       JOIN students s ON s.id = ca.student_id
       JOIN users u ON u.id = s.user_id
       GROUP BY s.id
       ORDER BY total_points DESC`
    )
    .all();
  res.json({ leaderboard });
});
