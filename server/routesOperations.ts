import { Router } from 'express';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import { v4 as uuidv4 } from 'uuid';
import { db } from './db.ts';
import {
  type AuthedRequest,
  canAccessStudent,
  getChildrenForParent,
  getStudentForUser,
  requireAuth,
  requireRoles,
} from './auth.ts';
import {
  broadcastEvent,
  createNotificationsForUsers,
  getParentsForStudent,
  getUsersForClassScope,
  logActivity,
} from './realtime.ts';
import { streamFeeReceiptPdf } from './pdfGenerator.ts';
import { runAiLearningAssistant } from './aiTutor.ts';

export const operationsRouter = Router();

const msgUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => {
      const dir = path.join(process.cwd(), 'uploads', 'messages');
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      cb(null, dir);
    },
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname) || '.bin';
      cb(null, `msg-${Date.now()}-${uuidv4().slice(0, 6)}${ext}`);
    },
  }),
});

// ───────────────────────────────────────────────────────────────────────────
// 9. ATTENDANCE MANAGEMENT (Auto calculations + Absentee Parent Notification)
// ───────────────────────────────────────────────────────────────────────────
operationsRouter.get('/attendance', requireAuth, (req: AuthedRequest, res) => {
  const { classLevel, subject, month, studentId } = req.query;
  const targetMonth = String(month || new Date().toISOString().slice(0, 7));

  if (req.user!.role === 'student') {
    const stu = getStudentForUser(req.user!.id);
    if (!stu) {
      res.status(404).json({ error: 'Student not found.' });
      return;
    }
    const rows = db
      .prepare(
        `SELECT * FROM attendance_records
         WHERE student_id = ? AND substr(attendance_date, 1, 7) = ?
         ORDER BY attendance_date DESC`
      )
      .all(stu.id, targetMonth) as any[];
    res.json({ records: rows, summary: summarizeAttendance(rows) });
    return;
  }

  if (req.user!.role === 'parent') {
    const children = getChildrenForParent(req.user!.id);
    const activeId = String(studentId || children[0]?.id || '');
    if (!activeId || !canAccessStudent(req.user!, activeId)) {
      res.status(403).json({ error: 'Access denied to this child’s attendance.' });
      return;
    }
    const rows = db
      .prepare(
        `SELECT * FROM attendance_records
         WHERE student_id = ? AND substr(attendance_date, 1, 7) = ?
         ORDER BY attendance_date DESC`
      )
      .all(activeId, targetMonth) as any[];
    res.json({ records: rows, summary: summarizeAttendance(rows) });
    return;
  }

  // Teacher / Admin
  let query = `SELECT ar.*, u.full_name as student_name, s.roll_number, s.board
               FROM attendance_records ar
               JOIN students s ON s.id = ar.student_id
               JOIN users u ON u.id = s.user_id
               WHERE substr(ar.attendance_date, 1, 7) = ?`;
  const params: any[] = [targetMonth];
  if (classLevel && classLevel !== 'ALL') {
    query += ` AND ar.class_level = ?`;
    params.push(classLevel);
  }
  if (subject && subject !== 'ALL') {
    query += ` AND ar.subject = ?`;
    params.push(subject);
  }
  if (studentId && studentId !== 'ALL') {
    query += ` AND ar.student_id = ?`;
    params.push(studentId);
  }
  query += ` ORDER BY ar.attendance_date DESC, u.full_name ASC`;

  const rows = db.prepare(query).all(...params) as any[];
  res.json({ records: rows, summary: summarizeAttendance(rows) });
});

function summarizeAttendance(rows: any[]) {
  const totalConducted = rows.length;
  const attended = rows.filter((r) => r.status === 'Present' || r.status === 'Late').length;
  const absences = rows.filter((r) => r.status === 'Absent').length;
  const leaves = rows.filter((r) => r.status === 'Leave').length;
  const percentage = totalConducted > 0 ? Math.round((attended / totalConducted) * 100) : 100;

  const bySubject: Record<string, { conducted: number; attended: number; absent: number }> = {};
  for (const r of rows) {
    if (!bySubject[r.subject]) bySubject[r.subject] = { conducted: 0, attended: 0, absent: 0 };
    bySubject[r.subject].conducted += 1;
    if (r.status === 'Present' || r.status === 'Late') bySubject[r.subject].attended += 1;
    if (r.status === 'Absent') bySubject[r.subject].absent += 1;
  }

  return {
    totalConducted,
    attended,
    absences,
    leaves,
    percentage,
    subjectBreakdown: Object.entries(bySubject).map(([subject, v]) => ({
      subject,
      ...v,
      percentage: v.conducted > 0 ? Math.round((v.attended / v.conducted) * 100) : 100,
    })),
  };
}

operationsRouter.post('/attendance/mark', requireAuth, requireRoles('admin', 'teacher'), (req: AuthedRequest, res) => {
  const { entries, subject, date } = req.body;
  if (!Array.isArray(entries) || entries.length === 0 || !subject) {
    res.status(400).json({ error: 'entries array and subject are required.' });
    return;
  }
  const attDate = date || new Date().toISOString().slice(0, 10);
  const upsert = db.prepare(
    `INSERT INTO attendance_records (id, student_id, class_level, subject, attendance_date, status, marked_by, remarks)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(student_id, subject, attendance_date)
     DO UPDATE SET status = excluded.status, marked_by = excluded.marked_by, remarks = excluded.remarks`
  );

  for (const item of entries) {
    const stu = db
      .prepare(
        `SELECT s.*, u.full_name FROM students s JOIN users u ON u.id = s.user_id WHERE s.id = ?`
      )
      .get(item.studentId) as any;
    if (!stu) continue;

    upsert.run(uuidv4(), stu.id, stu.class_level, subject, attDate, item.status, req.user!.id, item.remarks || '');

    if (item.status === 'Absent') {
      const parentUserIds = getParentsForStudent(stu.id);
      createNotificationsForUsers(
        [...parentUserIds, stu.user_id],
        'attendance',
        `Absence Alert: ${stu.full_name}`,
        `${stu.full_name} (${stu.class_level}) was marked ABSENT for ${subject} on ${attDate}.`,
        'attendance'
      );
    }
  }

  logActivity(req.user!, 'Attendance Marked', `Marked ${entries.length} student(s) for ${subject} on ${attDate}`);
  broadcastEvent('data_changed', { scope: 'attendance' });
  res.json({ success: true });
});

// ───────────────────────────────────────────────────────────────────────────
// 11. TEST AND EXAMINATION SYSTEM (MCQ Auto + Manual Descriptive Grading)
// ───────────────────────────────────────────────────────────────────────────
operationsRouter.get('/tests', requireAuth, (req: AuthedRequest, res) => {
  const { classLevel, board, subject } = req.query;
  const student = req.user!.role === 'student' ? getStudentForUser(req.user!.id) : null;

  let query = `SELECT t.*, u.full_name as creator_name
               FROM tests t JOIN users u ON u.id = t.created_by WHERE 1=1`;
  const params: any[] = [];
  if (student) {
    query += ` AND t.class_level = ? AND t.board = ?`;
    params.push(student.class_level, student.board);
  } else {
    if (classLevel && classLevel !== 'ALL') {
      query += ` AND t.class_level = ?`;
      params.push(classLevel);
    }
    if (board && board !== 'ALL') {
      query += ` AND t.board = ?`;
      params.push(board);
    }
  }
  if (subject && subject !== 'ALL') {
    query += ` AND LOWER(t.subject) = LOWER(?)`;
    params.push(subject);
  }
  query += ` ORDER BY t.scheduled_date DESC, t.rowid DESC`;

  const tests = db.prepare(query).all(...params) as any[];
  const enriched = tests.map((t) => {
    const questions = db
      .prepare(`SELECT * FROM test_questions WHERE test_id = ? ORDER BY rowid ASC`)
      .all(t.id) as any[];
    const formattedQuestions = questions.map((q) => ({
      id: q.id,
      test_id: q.test_id,
      question_type: q.question_type,
      question_text: q.question_text,
      options: JSON.parse(q.options_json || '[]'),
      marks: q.marks,
      ...(req.user!.role === 'admin' || req.user!.role === 'teacher'
        ? { correct_answer: q.correct_answer, explanation: q.explanation }
        : {}),
    }));

    const myAttempt = student
      ? db
          .prepare(`SELECT * FROM test_attempts WHERE test_id = ? AND student_id = ? ORDER BY submitted_at DESC LIMIT 1`)
          .get(t.id, student.id)
      : null;

    return {
      ...t,
      questions: formattedQuestions,
      myAttempt,
    };
  });

  res.json({ tests: enriched });
});

operationsRouter.post('/tests', requireAuth, requireRoles('admin', 'teacher'), (req: AuthedRequest, res) => {
  const { title, testType, board, classLevel, subject, chapter, durationMinutes, scheduledDate, questions } = req.body;
  if (!title || !testType || !board || !classLevel || !subject || !Array.isArray(questions) || questions.length === 0) {
    res.status(400).json({ error: 'Title, test type, board, class, subject, and at least 1 question are required.' });
    return;
  }

  const testId = `test-${uuidv4().slice(0, 8)}`;
  const totalMarks = questions.reduce((acc: number, q: any) => acc + (Number(q.marks) || 2), 0);
  const sDate = scheduledDate || new Date().toISOString().slice(0, 10);

  db.prepare(
    `INSERT INTO tests (id, title, test_type, board, class_level, subject, chapter, duration_minutes, total_marks, scheduled_date, created_by, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Published')`
  ).run(testId, title.trim(), testType, board, classLevel, subject, chapter || 'Full Syllabus', Number(durationMinutes) || 30, totalMarks, sDate, req.user!.id);

  const insQ = db.prepare(
    `INSERT INTO test_questions (id, test_id, question_type, question_text, options_json, correct_answer, explanation, marks)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );
  for (const q of questions) {
    insQ.run(
      `tq-${uuidv4().slice(0, 8)}`,
      testId,
      q.questionType || 'MCQ',
      q.questionText,
      JSON.stringify(Array.isArray(q.options) ? q.options : []),
      q.correctAnswer || '',
      q.explanation || '',
      Number(q.marks) || 2
    );
  }

  const targets = getUsersForClassScope(classLevel, board);
  createNotificationsForUsers(
    targets.allUserIds,
    'test',
    `New ${testType}: ${subject}`,
    `${board} ${classLevel} test "${title}" (${totalMarks} marks) scheduled for ${sDate}.`,
    'tests'
  );

  logActivity(req.user!, 'Test Created', `${title} (${board} ${classLevel} ${subject})`);
  broadcastEvent('data_changed', { scope: 'tests' });
  res.json({ success: true, testId });
});

operationsRouter.post('/tests/:id/attempt', requireAuth, requireRoles('student'), (req: AuthedRequest, res) => {
  const stu = getStudentForUser(req.user!.id);
  if (!stu) {
    res.status(404).json({ error: 'Student not found.' });
    return;
  }
  const test = db.prepare(`SELECT * FROM tests WHERE id = ?`).get(String(req.params.id)) as any;
  if (!test) {
    res.status(404).json({ error: 'Test not found.' });
    return;
  }
  const questions = db.prepare(`SELECT * FROM test_questions WHERE test_id = ?`).all(test.id) as any[];
  const answers = req.body.answers || {};

  let mcqScore = 0;
  let hasDescriptive = false;
  let correctCount = 0;
  let incorrectCount = 0;
  const breakdown: any[] = [];

  for (const q of questions) {
    const ans = String(answers[q.id] || '').trim();
    if (q.question_type === 'MCQ') {
      const isRight = ans === q.correct_answer;
      if (isRight) {
        mcqScore += q.marks;
        correctCount += 1;
      } else {
        incorrectCount += 1;
      }
      breakdown.push({
        questionId: q.id,
        questionText: q.question_text,
        type: 'MCQ',
        studentAnswer: ans,
        correctAnswer: q.correct_answer,
        explanation: q.explanation,
        marksAwarded: isRight ? q.marks : 0,
        maxMarks: q.marks,
      });
    } else {
      hasDescriptive = true;
      breakdown.push({
        questionId: q.id,
        questionText: q.question_text,
        type: 'Descriptive',
        studentAnswer: ans,
        correctAnswer: q.correct_answer,
        explanation: q.explanation,
        marksAwarded: 0,
        maxMarks: q.marks,
      });
    }
  }

  const status = hasDescriptive ? 'Pending Review' : 'Graded';
  const attemptId = `att-${uuidv4().slice(0, 8)}`;

  db.prepare(
    `INSERT INTO test_attempts (id, test_id, student_id, answers_json, mcq_score, descriptive_score, total_obtained, total_marks, status)
     VALUES (?, ?, ?, ?, ?, 0, ?, ?, ?)`
  ).run(attemptId, test.id, stu.id, JSON.stringify(answers), mcqScore, mcqScore, test.total_marks, status);

  if (!hasDescriptive) {
    const parentIds = getParentsForStudent(stu.id);
    createNotificationsForUsers(
      [...parentIds, stu.user_id],
      'result',
      `Test Result Published: ${test.subject}`,
      `${req.user!.full_name} scored ${mcqScore}/${test.total_marks} in "${test.title}".`,
      'results'
    );
  }

  broadcastEvent('data_changed', { scope: 'tests' });
  res.json({
    attemptId,
    status,
    mcqScore,
    totalObtained: mcqScore,
    totalMarks: test.total_marks,
    correctCount,
    incorrectCount,
    breakdown,
  });
});

operationsRouter.get('/tests/attempts', requireAuth, (req: AuthedRequest, res) => {
  if (req.user!.role === 'student') {
    const stu = getStudentForUser(req.user!.id);
    if (!stu) {
      res.json({ attempts: [] });
      return;
    }
    const rows = db
      .prepare(
        `SELECT ta.*, t.title as test_title, t.subject, t.test_type, t.scheduled_date
         FROM test_attempts ta JOIN tests t ON t.id = ta.test_id
         WHERE ta.student_id = ? ORDER BY ta.submitted_at DESC`
      )
      .all(stu.id);
    res.json({ attempts: rows });
    return;
  }

  if (req.user!.role === 'parent') {
    const children = getChildrenForParent(req.user!.id);
    const childId = String(req.query.studentId || children[0]?.id || '');
    if (!childId || !canAccessStudent(req.user!, childId)) {
      res.status(403).json({ error: 'Access denied.' });
      return;
    }
    const rows = db
      .prepare(
        `SELECT ta.*, t.title as test_title, t.subject, t.test_type, t.scheduled_date
         FROM test_attempts ta JOIN tests t ON t.id = ta.test_id
         WHERE ta.student_id = ? ORDER BY ta.submitted_at DESC`
      )
      .all(childId);
    res.json({ attempts: rows });
    return;
  }

  // Teacher / Admin
  const rows = db
    .prepare(
      `SELECT ta.*, t.title as test_title, t.subject, t.class_level, t.board, u.full_name as student_name, s.roll_number
       FROM test_attempts ta
       JOIN tests t ON t.id = ta.test_id
       JOIN students s ON s.id = ta.student_id
       JOIN users u ON u.id = s.user_id
       ORDER BY ta.submitted_at DESC`
    )
    .all() as any[];

  const enriched = rows.map((r) => {
    const qs = db.prepare(`SELECT * FROM test_questions WHERE test_id = ?`).all(r.test_id) as any[];
    return {
      ...r,
      answers: JSON.parse(r.answers_json || '{}'),
      questions: qs,
    };
  });

  res.json({ attempts: enriched });
});

operationsRouter.patch('/tests/attempts/:id/grade', requireAuth, requireRoles('admin', 'teacher'), (req: AuthedRequest, res) => {
  const attempt = db.prepare(`SELECT * FROM test_attempts WHERE id = ?`).get(String(req.params.id)) as any;
  if (!attempt) {
    res.status(404).json({ error: 'Attempt not found.' });
    return;
  }
  const descScore = Number(req.body.descriptiveScore) || 0;
  const totalObtained = Math.min(attempt.total_marks, attempt.mcq_score + descScore);
  const remarks = req.body.teacherRemarks || '';

  db.prepare(
    `UPDATE test_attempts
     SET descriptive_score = ?, total_obtained = ?, status = 'Graded', teacher_remarks = ?
     WHERE id = ?`
  ).run(descScore, totalObtained, remarks, attempt.id);

  const test = db.prepare(`SELECT title, subject FROM tests WHERE id = ?`).get(attempt.test_id) as any;
  const stu = db.prepare(`SELECT s.id, s.user_id, u.full_name FROM students s JOIN users u ON u.id = s.user_id WHERE s.id = ?`).get(attempt.student_id) as any;
  if (stu) {
    const parentIds = getParentsForStudent(stu.id);
    createNotificationsForUsers(
      [...parentIds, stu.user_id],
      'result',
      `Test Graded & Result Out: ${test?.subject || ''}`,
      `${stu.full_name} scored ${totalObtained}/${attempt.total_marks} in "${test?.title || 'Test'}".`,
      'results'
    );
  }

  logActivity(req.user!, 'Test Graded', `Graded attempt ${attempt.id} -> ${totalObtained}/${attempt.total_marks}`);
  broadcastEvent('data_changed', { scope: 'tests' });
  res.json({ success: true, totalObtained });
});

// ───────────────────────────────────────────────────────────────────────────
// 12. FEES & PAYMENT MANAGEMENT (Strict Admin-Only Mutating Control)
// ───────────────────────────────────────────────────────────────────────────
operationsRouter.get('/fees', requireAuth, (req: AuthedRequest, res) => {
  if (req.user!.role === 'teacher') {
    res.status(403).json({ error: 'Only authorized administrators can manage or access institute fee records.' });
    return;
  }

  if (req.user!.role === 'student') {
    const stu = getStudentForUser(req.user!.id);
    if (!stu) {
      res.json({ fees: [] });
      return;
    }
    const fees = db.prepare(`SELECT * FROM fee_records WHERE student_id = ? ORDER BY due_date DESC`).all(stu.id);
    res.json({ fees });
    return;
  }

  if (req.user!.role === 'parent') {
    const children = getChildrenForParent(req.user!.id);
    const activeId = String(req.query.studentId || children[0]?.id || '');
    if (!activeId || !canAccessStudent(req.user!, activeId)) {
      res.status(403).json({ error: 'Access denied to this child’s fee records.' });
      return;
    }
    const fees = db.prepare(`SELECT * FROM fee_records WHERE student_id = ? ORDER BY due_date DESC`).all(activeId);
    res.json({ fees });
    return;
  }

  // Admin
  const fees = db
    .prepare(
      `SELECT f.*, u.full_name as student_name, s.roll_number, s.class_level, s.board, s.parent_name, s.parent_phone
       FROM fee_records f
       JOIN students s ON s.id = f.student_id
       JOIN users u ON u.id = s.user_id
       ORDER BY f.due_date DESC`
    )
    .all();
  res.json({ fees });
});

operationsRouter.post('/fees', requireAuth, requireRoles('admin'), (req: AuthedRequest, res) => {
  const { studentId, title, feeType, amount, dueDate } = req.body;
  if (!studentId || !title || !feeType || !amount || !dueDate) {
    res.status(400).json({ error: 'studentId, title, feeType, amount, and dueDate are required.' });
    return;
  }
  const id = `fee-${uuidv4().slice(0, 8)}`;
  db.prepare(
    `INSERT INTO fee_records (id, student_id, title, fee_type, amount, due_date, status, paid_amount, managed_by)
     VALUES (?, ?, ?, ?, ?, ?, 'Pending', 0, ?)`
  ).run(id, studentId, title.trim(), feeType, Number(amount), dueDate, req.user!.id);

  const parentIds = getParentsForStudent(studentId);
  createNotificationsForUsers(
    parentIds,
    'fee',
    `New Fee Invoice: ${title}`,
    `Amount INR ${amount} (${feeType}) due on ${dueDate}.`,
    'fees'
  );

  logActivity(req.user!, 'Fee Invoice Created', `${title} (INR ${amount}) for student ${studentId}`);
  broadcastEvent('data_changed', { scope: 'fees' });
  res.json({ success: true, id });
});

operationsRouter.post('/fees/:id/pay', requireAuth, requireRoles('admin'), (req: AuthedRequest, res) => {
  const fee = db.prepare(`SELECT * FROM fee_records WHERE id = ?`).get(String(req.params.id)) as any;
  if (!fee) {
    res.status(404).json({ error: 'Fee record not found.' });
    return;
  }
  const paidAmount = Number(req.body.paidAmount) || fee.amount;
  const method = req.body.paymentMethod || 'UPI';
  const paidDate = new Date().toISOString().slice(0, 10);
  const receiptNumber = `RCP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 8999)}`;

  db.prepare(
    `UPDATE fee_records
     SET status = 'Paid', paid_amount = ?, paid_date = ?, receipt_number = ?, payment_method = ?, managed_by = ?
     WHERE id = ?`
  ).run(paidAmount, paidDate, receiptNumber, method, req.user!.id, fee.id);

  const parentIds = getParentsForStudent(fee.student_id);
  createNotificationsForUsers(
    parentIds,
    'fee',
    `Fee Receipt Generated (${receiptNumber})`,
    `Payment of INR ${paidAmount} received for "${fee.title}" via ${method}.`,
    'fees'
  );

  logActivity(req.user!, 'Fee Payment Recorded', `${receiptNumber} • INR ${paidAmount} (${method})`);
  broadcastEvent('data_changed', { scope: 'fees' });
  res.json({ success: true, receiptNumber });
});

operationsRouter.post('/fees/:id/remind', requireAuth, requireRoles('admin'), (req: AuthedRequest, res) => {
  const fee = db.prepare(`SELECT * FROM fee_records WHERE id = ?`).get(String(req.params.id)) as any;
  if (!fee) {
    res.status(404).json({ error: 'Fee record not found.' });
    return;
  }
  const parentIds = getParentsForStudent(fee.student_id);
  createNotificationsForUsers(
    parentIds,
    'fee',
    `Fee Due Reminder: ${fee.title}`,
    `Reminder: INR ${fee.amount - fee.paid_amount} is due by ${fee.due_date}.`,
    'fees'
  );
  res.json({ success: true });
});

operationsRouter.get('/fees/:id/receipt', requireAuth, (req: AuthedRequest, res) => {
  const row = db
    .prepare(
      `SELECT f.*, u.full_name as student_name, s.roll_number, s.class_level, s.board, s.parent_name
       FROM fee_records f
       JOIN students s ON s.id = f.student_id
       JOIN users u ON u.id = s.user_id
       WHERE f.id = ?`
    )
    .get(String(req.params.id)) as any;

  if (!row) {
    res.status(404).json({ error: 'Receipt not found.' });
    return;
  }
  if (req.user!.role !== 'admin' && !canAccessStudent(req.user!, row.student_id)) {
    res.status(403).json({ error: 'Access denied to this fee receipt.' });
    return;
  }
  if (row.status !== 'Paid' || !row.receipt_number) {
    res.status(400).json({ error: 'Receipt is available only after payment is recorded.' });
    return;
  }
  streamFeeReceiptPdf(res, {
    receiptNumber: row.receipt_number,
    studentName: row.student_name,
    rollNumber: row.roll_number,
    classLevel: row.class_level,
    board: row.board,
    parentName: row.parent_name,
    feeTitle: row.title,
    feeType: row.fee_type,
    amount: row.amount,
    paidAmount: row.paid_amount,
    paidDate: row.paid_date,
    paymentMethod: row.payment_method || 'UPI',
  });
});

// ───────────────────────────────────────────────────────────────────────────
// 10. MESSAGING, ANNOUNCEMENTS & NOTIFICATIONS
// ───────────────────────────────────────────────────────────────────────────
operationsRouter.get('/messages/contacts', requireAuth, (req: AuthedRequest, res) => {
  if (req.user!.role === 'admin' || req.user!.role === 'teacher') {
    const users = db
      .prepare(`SELECT id, full_name, email, role FROM users WHERE id != ? ORDER BY role ASC, full_name ASC`)
      .all(req.user!.id);
    res.json({ contacts: users });
    return;
  }
  // Students & Parents only contact teachers/admins
  const teachers = db
    .prepare(`SELECT id, full_name, email, role FROM users WHERE role IN ('admin', 'teacher') ORDER BY full_name ASC`)
    .all();
  res.json({ contacts: teachers });
});

operationsRouter.get('/messages', requireAuth, (req: AuthedRequest, res) => {
  const uid = req.user!.id;
  let studentClass = '';
  if (req.user!.role === 'student') {
    studentClass = getStudentForUser(uid)?.class_level || '';
  } else if (req.user!.role === 'parent') {
    studentClass = getChildrenForParent(uid)[0]?.class_level || '';
  }

  const rows =
    req.user!.role === 'admin' || req.user!.role === 'teacher'
      ? db
          .prepare(
            `SELECT m.*, su.full_name as sender_name, su.role as sender_role, ru.full_name as recipient_name
             FROM messages m
             JOIN users su ON su.id = m.sender_user_id
             LEFT JOIN users ru ON ru.id = m.recipient_user_id
             ORDER BY m.created_at DESC LIMIT 80`
          )
          .all()
      : db
          .prepare(
            `SELECT m.*, su.full_name as sender_name, su.role as sender_role, ru.full_name as recipient_name
             FROM messages m
             JOIN users su ON su.id = m.sender_user_id
             LEFT JOIN users ru ON ru.id = m.recipient_user_id
             WHERE m.sender_user_id = ?
                OR m.recipient_user_id = ?
                OR (m.is_announcement = 1 AND (m.batch_scope = 'ALL' OR m.batch_scope = ?))
             ORDER BY m.created_at DESC LIMIT 80`
          )
          .all(uid, uid, studentClass);

  res.json({ messages: rows });
});

operationsRouter.post('/messages', requireAuth, msgUpload.single('file'), (req: AuthedRequest, res) => {
  const { recipientUserId, batchScope, subjectTag, body, isAnnouncement } = req.body;
  if (!body || !String(body).trim()) {
    res.status(400).json({ error: 'Message body is required.' });
    return;
  }
  const makeAnnouncement =
    (isAnnouncement === 'true' || isAnnouncement === true || isAnnouncement === '1') &&
    (req.user!.role === 'admin' || req.user!.role === 'teacher');

  const id = `msg-${uuidv4().slice(0, 8)}`;
  const attachPath = req.file ? `/uploads/messages/${req.file.filename}` : null;
  const attachName = req.file ? req.file.originalname : null;

  db.prepare(
    `INSERT INTO messages (id, sender_user_id, recipient_user_id, batch_scope, subject_tag, body, attachment_path, attachment_name, is_announcement)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    req.user!.id,
    makeAnnouncement ? null : recipientUserId || null,
    makeAnnouncement ? batchScope || 'ALL' : null,
    subjectTag || 'General',
    String(body).trim(),
    attachPath,
    attachName,
    makeAnnouncement ? 1 : 0
  );

  if (makeAnnouncement) {
    if (!batchScope || batchScope === 'ALL') {
      const allUsers = db.prepare(`SELECT id FROM users WHERE id != ?`).all(req.user!.id) as { id: string }[];
      createNotificationsForUsers(
        allUsers.map((u) => u.id),
        'announcement',
        `Announcement: ${subjectTag || 'Institute Notice'}`,
        String(body).trim().slice(0, 140),
        'messages'
      );
    } else {
      const targets = getUsersForClassScope(batchScope);
      createNotificationsForUsers(
        targets.allUserIds,
        'announcement',
        `Batch Notice (${batchScope}): ${subjectTag || 'Update'}`,
        String(body).trim().slice(0, 140),
        'messages'
      );
    }
  } else if (recipientUserId) {
    createNotificationsForUsers(
      [recipientUserId],
      'message',
      `New Message from ${req.user!.full_name}`,
      String(body).trim().slice(0, 140),
      'messages'
    );
  }

  broadcastEvent('data_changed', { scope: 'messages' });
  res.json({ success: true, id });
});

operationsRouter.get('/notifications', requireAuth, (req: AuthedRequest, res) => {
  const rows = db
    .prepare(`SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 40`)
    .all(req.user!.id);
  const unreadCount = (rows as any[]).filter((n) => n.is_read === 0).length;
  res.json({ notifications: rows, unreadCount });
});

operationsRouter.post('/notifications/read-all', requireAuth, (req: AuthedRequest, res) => {
  db.prepare(`UPDATE notifications SET is_read = 1 WHERE user_id = ?`).run(req.user!.id);
  broadcastEvent('data_changed', { scope: 'notifications' }, [req.user!.id]);
  res.json({ success: true });
});

// ───────────────────────────────────────────────────────────────────────────
// GLOBAL SEARCH & 13. AI LEARNING ASSISTANT
// ───────────────────────────────────────────────────────────────────────────
operationsRouter.get('/search', requireAuth, (req, res) => {
  const q = String(req.query.q || '').trim().toLowerCase();
  if (!q) {
    res.json({ syllabus: [], library: [], pyqs: [] });
    return;
  }
  const like = `%${q}%`;
  const syllabus = db
    .prepare(
      `SELECT st.id, st.title as topic_title, sc.title as chapter_title, ss.subject_name, ss.class_level, ss.board
       FROM syllabus_topics st
       JOIN syllabus_chapters sc ON sc.id = st.chapter_id
       JOIN syllabus_subjects ss ON ss.id = sc.subject_id
       WHERE LOWER(st.title) LIKE ? OR LOWER(sc.title) LIKE ? OR LOWER(ss.subject_name) LIKE ?
       LIMIT 12`
    )
    .all(like, like, like);

  const library = db
    .prepare(
      `SELECT id, title, category, board, class_level, subject FROM library_resources
       WHERE LOWER(title) LIKE ? OR LOWER(subject) LIKE ? OR LOWER(chapter) LIKE ? LIMIT 10`
    )
    .all(like, like, like);

  const pyqs = db
    .prepare(
      `SELECT id, title, paper_type, board, class_level, subject, academic_year FROM pyq_papers
       WHERE LOWER(title) LIKE ? OR LOWER(subject) LIKE ? OR academic_year LIKE ? LIMIT 10`
    )
    .all(like, like, like);

  res.json({ syllabus, library, pyqs });
});

operationsRouter.post('/ai/assist', requireAuth, async (req: AuthedRequest, res) => {
  try {
    let weakTopics: string[] = [];
    if (req.user!.role === 'student') {
      const stu = getStudentForUser(req.user!.id);
      if (stu) {
        const pendingPlans = db
          .prepare(`SELECT chapter FROM study_plans WHERE class_level = ? AND chapter_completed = 0 LIMIT 4`)
          .all(stu.class_level) as { chapter: string }[];
        weakTopics = pendingPlans.map((p) => p.chapter);
      }
    }
    const result = await runAiLearningAssistant({ ...req.body, weakTopics });
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'AI Assistant request failed.' });
  }
});
