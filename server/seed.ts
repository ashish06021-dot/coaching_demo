import path from 'node:path';
import { v4 as uuidv4 } from 'uuid';
import { db } from './db.ts';
import { hashPassword } from './auth.ts';
import { ensurePdfExists } from './pdfGenerator.ts';
import { buildFullSyllabusCatalog } from './seedSyllabusData.ts';
import { COMPETITIVE_SEED_QUESTIONS } from './seedCompetitiveData.ts';

const todayStr = () => new Date().toISOString().slice(0, 10);
const daysAgoStr = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
};
const daysAheadStr = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
};

export async function seedDatabaseIfEmpty() {
  const existingUsers = db.prepare('SELECT COUNT(*) as c FROM users').get() as { c: number };
  if (existingUsers.c > 0) return;

  console.log('Seeding VIDYAVERSE Coaching OS database (Classes 1–12 CBSE & BSEB)...');

  // 1. Users (Admin, Teachers, Students, Parents)
  const adminUserId = 'usr-admin-1';
  const teacher1UserId = 'usr-tchr-1';
  const teacher2UserId = 'usr-tchr-2';
  const teacher3UserId = 'usr-tchr-3';

  const stu1UserId = 'usr-stu-1';
  const stu2UserId = 'usr-stu-2';
  const stu3UserId = 'usr-stu-3';
  const stu4UserId = 'usr-stu-4';

  const par1UserId = 'usr-par-1';
  const par2UserId = 'usr-par-2';
  const par3UserId = 'usr-par-3';

  const insertUser = db.prepare(
    `INSERT INTO users (id, email, password_hash, role, full_name, phone, avatar_url)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  );

  insertUser.run(adminUserId, 'admin@vidyaverse.in', hashPassword('Admin@123'), 'admin', 'Dr. Arvind Verma (Director)', '+91 98765 00001', null);
  insertUser.run(teacher1UserId, 'anand@vidyaverse.in', hashPassword('Teacher@123'), 'teacher', 'Prof. Anand Kumar', '+91 98765 11101', null);
  insertUser.run(teacher2UserId, 'priya@vidyaverse.in', hashPassword('Teacher@123'), 'teacher', 'Meera Sharma', '+91 98765 11102', null);
  insertUser.run(teacher3UserId, 'rakesh@vidyaverse.in', hashPassword('Teacher@123'), 'teacher', 'Rakesh Mishra', '+91 98765 11103', null);

  insertUser.run(stu1UserId, 'aarav@vidyaverse.in', hashPassword('Student@123'), 'student', 'Aarav Sharma', '+91 98765 22201', null);
  insertUser.run(stu2UserId, 'ananya@vidyaverse.in', hashPassword('Student@123'), 'student', 'Ananya Verma', '+91 98765 22202', null);
  insertUser.run(stu3UserId, 'rohan@vidyaverse.in', hashPassword('Student@123'), 'student', 'Rohan Singh', '+91 98765 22203', null);
  insertUser.run(stu4UserId, 'diya@vidyaverse.in', hashPassword('Student@123'), 'student', 'Diya Sharma', '+91 98765 22204', null);

  insertUser.run(par1UserId, 'rajesh.parent@vidyaverse.in', hashPassword('Parent@123'), 'parent', 'Rajesh Sharma', '+91 98765 33301', null);
  insertUser.run(par2UserId, 'sunita.parent@vidyaverse.in', hashPassword('Parent@123'), 'parent', 'Sunita Verma', '+91 98765 33302', null);
  insertUser.run(par3UserId, 'vikram.parent@vidyaverse.in', hashPassword('Parent@123'), 'parent', 'Vikram Singh', '+91 98765 33303', null);

  // 2. Teachers
  const insertTeacher = db.prepare(
    `INSERT INTO teachers (id, user_id, employee_code, qualification, subjects_json, classes_json, schedule_summary, join_date, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active')`
  );

  const t1Id = 'tchr-1';
  const t2Id = 'tchr-2';
  const t3Id = 'tchr-3';
  const tAdminId = 'tchr-admin';

  insertTeacher.run(
    tAdminId,
    adminUserId,
    'FAC-001',
    'Ph.D. Physics & Academic Director',
    JSON.stringify(['Physics', 'Mathematics']),
    JSON.stringify(['Class 10', 'Class 11', 'Class 12']),
    'Mon–Sat • 08:00 AM – 01:00 PM',
    '2022-04-01'
  );
  insertTeacher.run(
    t1Id,
    teacher1UserId,
    'FAC-101',
    'M.Sc. Mathematics (IIT Patna), B.Ed.',
    JSON.stringify(['Mathematics', 'Science', 'Physics']),
    JSON.stringify(['Class 8', 'Class 9', 'Class 10', 'Class 11', 'Class 12']),
    'Mon–Sat • 07:30 AM – 03:30 PM',
    '2023-06-15'
  );
  insertTeacher.run(
    t2Id,
    teacher2UserId,
    'FAC-102',
    'M.A. History & English, CTET Qualified',
    JSON.stringify(['English', 'Social Science', 'History', 'Political Science', 'Geography', 'Sociology', 'Psychology']),
    JSON.stringify(['Class 5', 'Class 6', 'Class 7', 'Class 8', 'Class 10', 'Class 11', 'Class 12']),
    'Mon–Sat • 09:00 AM – 04:00 PM',
    '2024-01-10'
  );
  insertTeacher.run(
    t3Id,
    teacher3UserId,
    'FAC-103',
    'M.Sc. Chemistry, M.A. Hindi',
    JSON.stringify(['Chemistry', 'Biology', 'Science', 'Hindi', 'Accountancy', 'Economics', 'Philosophy']),
    JSON.stringify(['Class 6', 'Class 8', 'Class 9', 'Class 10', 'Class 11', 'Class 12']),
    'Mon–Sat • 08:30 AM – 04:30 PM',
    '2024-04-02'
  );

  // 3. Students & Parent Links
  const insertStudent = db.prepare(
    `INSERT INTO students (id, user_id, roll_number, board, class_level, stream, batch_name, subjects_json, photo_url, parent_name, parent_phone, parent_email, admission_date, monthly_fee_amount)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  const s1Id = 'stu-1';
  const s2Id = 'stu-2';
  const s3Id = 'stu-3';
  const s4Id = 'stu-4';

  insertStudent.run(
    s1Id,
    stu1UserId,
    'VV-10-001',
    'CBSE',
    'Class 10',
    'General',
    'Sankalp Board Batch A',
    JSON.stringify(['Mathematics', 'Science', 'Social Science', 'English', 'Hindi', 'Sanskrit']),
    null,
    'Rajesh Sharma',
    '+91 98765 33301',
    'rajesh.parent@vidyaverse.in',
    '2025-04-05',
    1800
  );
  insertStudent.run(
    s2Id,
    stu2UserId,
    'VV-12-002',
    'BSEB',
    'Class 12',
    'Science',
    'Bihar Board Rankers 12',
    JSON.stringify(['Physics', 'Chemistry', 'Mathematics', 'Biology', 'English', 'Hindi']),
    null,
    'Sunita Verma',
    '+91 98765 33302',
    'sunita.parent@vidyaverse.in',
    '2025-04-08',
    2400
  );
  insertStudent.run(
    s3Id,
    stu3UserId,
    'VV-12-003',
    'CBSE',
    'Class 12',
    'Arts / Humanities',
    'Humanities Civil Scholars',
    JSON.stringify(['History', 'Geography', 'Political Science', 'Economics', 'Sociology', 'Psychology', 'Philosophy', 'Hindi', 'English']),
    null,
    'Vikram Singh',
    '+91 98765 33303',
    'vikram.parent@vidyaverse.in',
    '2025-05-02',
    2100
  );
  insertStudent.run(
    s4Id,
    stu4UserId,
    'VV-08-004',
    'CBSE',
    'Class 8',
    'General',
    'Foundation Olympiad 8',
    JSON.stringify(['Mathematics', 'Science', 'Social Science', 'English', 'Hindi', 'Sanskrit']),
    null,
    'Rajesh Sharma',
    '+91 98765 33301',
    'rajesh.parent@vidyaverse.in',
    '2025-04-05',
    1500
  );

  const insertParentLink = db.prepare(
    `INSERT INTO parent_students (id, parent_user_id, student_id, relation) VALUES (?, ?, ?, ?)`
  );
  insertParentLink.run(uuidv4(), par1UserId, s1Id, 'Father');
  insertParentLink.run(uuidv4(), par1UserId, s4Id, 'Father');
  insertParentLink.run(uuidv4(), par2UserId, s2Id, 'Mother');
  insertParentLink.run(uuidv4(), par3UserId, s3Id, 'Father');

  // 4. Academic Syllabus (Class 1–12 • CBSE & BSEB • Science, Commerce, Arts)
  const catalog = buildFullSyllabusCatalog();
  const insSub = db.prepare(
    `INSERT INTO syllabus_subjects (id, board, class_level, stream, subject_name, code, description)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  );
  const insChap = db.prepare(
    `INSERT INTO syllabus_chapters (id, subject_id, chapter_number, title, learning_objectives, estimated_hours, is_completed)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  );
  const insTopic = db.prepare(
    `INSERT INTO syllabus_topics (id, chapter_id, title, summary, key_formulas, study_material_notes, practice_questions_json)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  );
  const insTopicProg = db.prepare(
    `INSERT INTO student_topic_progress (id, student_id, topic_id, completed) VALUES (?, ?, ?, ?)`
  );

  const seededTopicIdsForS1: string[] = [];
  for (const sub of catalog) {
    const subId = `sub-${uuidv4().slice(0, 8)}`;
    insSub.run(subId, sub.board, sub.classLevel, sub.stream, sub.subjectName, sub.code, sub.description);
    for (const ch of sub.chapters) {
      const chapId = `chap-${uuidv4().slice(0, 8)}`;
      const completedFlag = ch.chapterNumber === 1 ? 1 : 0;
      insChap.run(chapId, subId, ch.chapterNumber, ch.title, ch.learningObjectives, ch.estimatedHours, completedFlag);
      for (const top of ch.topics) {
        const topId = `top-${uuidv4().slice(0, 8)}`;
        insTopic.run(
          topId,
          chapId,
          top.title,
          top.summary,
          top.keyFormulas,
          top.studyMaterialNotes,
          JSON.stringify(top.practiceQuestions)
        );
        if (sub.board === 'CBSE' && sub.classLevel === 'Class 10' && ch.chapterNumber === 1) {
          seededTopicIdsForS1.push(topId);
        }
      }
    }
  }
  for (const tid of seededTopicIdsForS1) {
    insTopicProg.run(uuidv4(), s1Id, tid, 1);
  }

  // 5. Class Schedules (Today & Upcoming)
  const insSchedule = db.prepare(
    `INSERT INTO class_schedules (id, class_level, board, batch_name, subject, teacher_id, day_of_week, schedule_date, start_time, end_time, mode, room_or_link, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const today = todayStr();
  const weekday = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  insSchedule.run(uuidv4(), 'Class 10', 'CBSE', 'Sankalp Board Batch A', 'Mathematics', t1Id, weekday, today, '08:00', '09:15', 'Classroom', 'Hall A-101', 'Scheduled');
  insSchedule.run(uuidv4(), 'Class 10', 'CBSE', 'Sankalp Board Batch A', 'Science', t3Id, weekday, today, '09:30', '10:45', 'Classroom', 'Science Pod 2', 'Scheduled');
  insSchedule.run(uuidv4(), 'Class 10', 'CBSE', 'Sankalp Board Batch A', 'English', t2Id, weekday, today, '17:00', '18:00', 'Online', 'https://meet.vidyaverse.in/class10-eng', 'Scheduled');
  insSchedule.run(uuidv4(), 'Class 12', 'BSEB', 'Bihar Board Rankers 12', 'Physics', tAdminId, weekday, today, '10:00', '11:30', 'Classroom', 'Physics Lab 1', 'Scheduled');
  insSchedule.run(uuidv4(), 'Class 12', 'BSEB', 'Bihar Board Rankers 12', 'Chemistry', t3Id, weekday, today, '11:45', '13:00', 'Classroom', 'Hall B-202', 'Scheduled');
  insSchedule.run(uuidv4(), 'Class 12', 'CBSE', 'Humanities Civil Scholars', 'History', t2Id, weekday, today, '14:00', '15:15', 'Classroom', 'Humanities Room 3', 'Scheduled');
  insSchedule.run(uuidv4(), 'Class 8', 'CBSE', 'Foundation Olympiad 8', 'Mathematics', t1Id, weekday, daysAheadStr(1), '16:00', '17:00', 'Classroom', 'Hall A-104', 'Scheduled');
  insSchedule.run(uuidv4(), 'Class 10', 'BSEB', 'BSEB Board Batch', 'Mathematics', t1Id, weekday, daysAheadStr(1), '08:00', '09:15', 'Online', 'https://meet.vidyaverse.in/bseb10-math', 'Scheduled');

  // 6. Student & Teacher Attendance (Month records)
  const insAtt = db.prepare(
    `INSERT INTO attendance_records (id, student_id, class_level, subject, attendance_date, status, marked_by, remarks)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const attStatuses1 = ['Present', 'Present', 'Present', 'Absent', 'Present', 'Present', 'Late', 'Present'];
  for (let i = 1; i <= 8; i++) {
    const dt = daysAgoStr(i);
    insAtt.run(uuidv4(), s1Id, 'Class 10', i % 2 === 0 ? 'Mathematics' : 'Science', dt, attStatuses1[i - 1], teacher1UserId, attStatuses1[i - 1] === 'Absent' ? 'Family trip' : '');
    insAtt.run(uuidv4(), s2Id, 'Class 12', i % 2 === 0 ? 'Physics' : 'Chemistry', dt, i === 3 ? 'Absent' : 'Present', teacher3UserId, '');
    insAtt.run(uuidv4(), s3Id, 'Class 12', i % 2 === 0 ? 'History' : 'Political Science', dt, 'Present', teacher2UserId, '');
    insAtt.run(uuidv4(), s4Id, 'Class 8', 'Mathematics', dt, i === 5 ? 'Leave' : 'Present', teacher1UserId, '');
  }

  const insTchrAtt = db.prepare(
    `INSERT INTO teacher_attendance (id, teacher_id, attendance_date, status, remarks) VALUES (?, ?, ?, ?, ?)`
  );
  insTchrAtt.run(uuidv4(), t1Id, today, 'Present', 'Morning batch on time');
  insTchrAtt.run(uuidv4(), t2Id, today, 'Present', 'On duty');
  insTchrAtt.run(uuidv4(), t3Id, today, 'Present', 'Lab prep complete');

  // 7. NCERT & BSEB Digital Library (All 11 Categories with Real PDFs!)
  const libSpecs = [
    {
      title: 'NCERT Class 10 Mathematics — Quadratic Equations & Trigonometry',
      category: 'NCERT Textbooks',
      board: 'CBSE',
      classLevel: 'Class 10',
      subject: 'Mathematics',
      chapter: 'Ch 4 & 8: Quadratics + Trigonometry',
      year: '2026',
      bullets: [
        'Quadratic standard form ax² + bx + c = 0 (a ≠ 0) and discriminant D = b² - 4ac.',
        'Nature of roots: D > 0 (two distinct real roots), D = 0 (two equal roots), D < 0 (no real roots).',
        'Trigonometric identities: sin²θ + cos²θ = 1, 1 + tan²θ = sec²θ, 1 + cot²θ = cosec²θ.',
      ],
    },
    {
      title: 'BSEB Bihar Board Class 12 Physics — Electrostatics & Current Electricity',
      category: 'BSEB Textbooks',
      board: 'BSEB',
      classLevel: 'Class 12',
      subject: 'Physics',
      chapter: 'Unit 1–2: Gauss Law & Kirchhoff Circuits',
      year: '2026',
      bullets: [
        'Gauss Theorem: Total electric flux through a closed surface Φ = q_enclosed / ε₀.',
        'Kirchhoff Junction Rule (conservation of charge) & Loop Rule (conservation of energy).',
        'Wheatstone Bridge balance condition: R₁/R₂ = R₃/R₄.',
      ],
    },
    {
      title: 'Class 12 Arts History — Harappan Civilization & Ashoka Inscriptions Notes',
      category: 'Class Notes',
      board: 'CBSE',
      classLevel: 'Class 12',
      subject: 'History',
      chapter: 'Theme 1 & 2: Bricks, Beads & Kings',
      year: '2026',
      bullets: [
        'Urban grid planning of Mohenjodaro: Citadel, Lower Town, Great Bath, covered drainage.',
        'James Prinsep deciphered Brahmi and Kharosthi scripts (1830s) revealing Ashoka’s Dhamma edicts.',
      ],
    },
    {
      title: 'Class 10 Science Chapter 1 — Chemical Reactions & Equations Notes',
      category: 'Chapter-wise Notes',
      board: 'CBSE',
      classLevel: 'Class 10',
      subject: 'Science',
      chapter: 'Chapter 1: Chemical Reactions',
      year: '2026',
      bullets: [
        'Combination, Decomposition, Displacement, Double Displacement and Redox reactions.',
        'Oxidation = gain of oxygen / loss of electrons; Reduction = loss of oxygen / gain of electrons.',
      ],
    },
    {
      title: 'Class 11–12 Reference Handbook: Organic Chemistry Mechanisms (GOC)',
      category: 'Reference Books',
      board: 'BSEB',
      classLevel: 'Class 12',
      subject: 'Chemistry',
      chapter: 'Haloalkanes to Aldehydes & Ketones',
      year: '2026',
      bullets: [
        'SN1 follows two-step carbocation intermediate (racemization); SN2 is single-step backside inversion.',
        'Aldol condensation requires α-hydrogen; Cannizzaro occurs in aldehydes lacking α-hydrogen.',
      ],
    },
    {
      title: 'Class 10 Important Board Questions — Light, Electricity & Life Processes',
      category: 'Important Questions',
      board: 'CBSE',
      classLevel: 'Class 10',
      subject: 'Science',
      chapter: 'Physics & Biology High-Weightage',
      year: '2026',
      bullets: [
        'Derive equivalent resistance for 3 resistors connected in parallel: 1/R_eq = 1/R₁ + 1/R₂ + 1/R₃.',
        'Draw a neat labelled diagram of a human nephron and explain ultrafiltration.',
      ],
    },
    {
      title: 'Class 8 Mathematics Practice Worksheet — Algebraic Identities & Mensuration',
      category: 'Practice Worksheets',
      board: 'CBSE',
      classLevel: 'Class 8',
      subject: 'Mathematics',
      chapter: 'Ch 9 & 11: Algebra + Mensuration',
      year: '2026',
      bullets: [
        'Evaluate 103 × 97 using (a+b)(a-b) = a² - b² = 100² - 3² = 9991.',
        'Find the lateral surface area of a cylinder of radius 7 cm and height 10 cm (440 cm²).',
      ],
    },
    {
      title: 'BSEB Class 10 Mathematics Official Pattern Model Paper Set 1',
      category: 'Model Papers',
      board: 'BSEB',
      classLevel: 'Class 10',
      subject: 'Mathematics',
      chapter: 'Full Syllabus',
      year: '2026',
      bullets: [
        'Section A: 100 Objective MCQs (attempt any 50 × 1 mark = 50 marks).',
        'Section B: Short Answer (attempt 15 × 2 marks = 30 marks) + Long Answer (4 × 5 marks = 20 marks).',
      ],
    },
    {
      title: 'CBSE Class 10 Standard Mathematics Sample Question Paper (Solved)',
      category: 'Sample Papers',
      board: 'CBSE',
      classLevel: 'Class 10',
      subject: 'Mathematics',
      chapter: 'Full Syllabus',
      year: '2026',
      bullets: [
        '20 MCQs (1 mark each), 5 VSA (2 marks), 6 SA (3 marks), 4 LA (5 marks), 3 Case-Studies (4 marks).',
        'Includes step-wise CBSE marking scheme hints.',
      ],
    },
    {
      title: 'Class 12 Political Science & Constitution Quick Revision Capsule',
      category: 'Revision Notes',
      board: 'CBSE',
      classLevel: 'Class 12',
      subject: 'Political Science',
      chapter: 'Full Syllabus Revision',
      year: '2026',
      bullets: [
        '1947 Integration of Princely States, States Reorganisation Act 1956, 1975 Emergency & 1990s Coalitions.',
        'UN Security Council structure, ASEAN Way, European Union and multipolar global politics.',
      ],
    },
    {
      title: 'Class 1–5 Foundational Numeracy & NCERT EVS Question Bank',
      category: 'Question Banks',
      board: 'CBSE',
      classLevel: 'Class 5',
      subject: 'Mathematics',
      chapter: 'Fractions, Area, Factors & Multiples',
      year: '2026',
      bullets: [
        'Mental arithmetic practice drills, visual fraction shading, and multi-step word problems.',
        'Includes 40 graded practice questions for Class 1–5 foundational readiness.',
      ],
    },
  ];

  const insLib = db.prepare(
    `INSERT INTO library_resources (id, title, category, board, class_level, subject, chapter, academic_year, file_name, file_path, file_size_kb, uploaded_by, upload_date)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  for (let i = 0; i < libSpecs.length; i++) {
    const item = libSpecs[i];
    const id = `lib-${i + 1}`;
    const fileName = `${id}-${item.board.toLowerCase()}-${item.classLevel.replace(/\s+/g, '').toLowerCase()}.pdf`;
    const absPath = path.join(process.cwd(), 'uploads', 'library', fileName);
    const sizeKb = await ensurePdfExists({
      outputPath: absPath,
      title: item.title,
      subtitle: `${item.board} • ${item.classLevel} • ${item.subject}`,
      badge: item.category,
      metaLines: [
        `Board: ${item.board}   |   Class: ${item.classLevel}   |   Subject: ${item.subject}`,
        `Chapter: ${item.chapter}   |   Academic Year: ${item.year}`,
      ],
      sections: [
        { heading: 'Core Concepts & Study Summary', bullets: item.bullets },
        {
          heading: 'Recommended Practice Workflow',
          bullets: [
            'Read core definitions and derive formulas visually before memorizing.',
            'Solve all NCERT/BSEB solved examples and attempt chapter-wise PYQs under timed conditions.',
          ],
        },
      ],
    });
    insLib.run(
      id,
      item.title,
      item.category,
      item.board,
      item.classLevel,
      item.subject,
      item.chapter,
      item.year,
      fileName,
      `/uploads/library/${fileName}`,
      sizeKb,
      teacher1UserId,
      today
    );
  }

  // 8. Previous Year Question Papers (PYQs across years 2021–2026)
  const pyqSpecs = [
    {
      title: 'BSEB Class 10 Mathematics Annual Board Paper (2025) — Solved',
      paperType: 'BSEB Class 10 PYQs',
      board: 'BSEB',
      classLevel: 'Class 10',
      subject: 'Mathematics',
      chapter: 'Full Syllabus',
      year: '2025',
      solved: 1,
      bullets: [
        'Q1 (1M): If α, β are zeroes of x² - 5x + 6, find α + β. Answer: 5.',
        'Q2 (2M): Prove that 3 + 2√5 is irrational.',
        'Q3 (5M): State and prove Thales Basic Proportionality Theorem (BPT).',
      ],
    },
    {
      title: 'BSEB Class 12 Physics Annual Board Paper (2025) — Solved',
      paperType: 'BSEB Class 12 PYQs',
      board: 'BSEB',
      classLevel: 'Class 12',
      subject: 'Physics',
      chapter: 'Full Syllabus',
      year: '2025',
      solved: 1,
      bullets: [
        'Q1 (1M): SI unit of electric flux is N·m²/C (or V·m).',
        'Q2 (2M): Distinguish between paramagnetic, diamagnetic and ferromagnetic substances.',
        'Q3 (5M): Derive Lens Maker’s Formula 1/f = (n - 1)(1/R₁ - 1/R₂).',
      ],
    },
    {
      title: 'NCERT-Based Chapter-wise PYQ Bank: Class 10 Trigonometry & Circles',
      paperType: 'NCERT-based Practice Questions',
      board: 'CBSE',
      classLevel: 'Class 10',
      subject: 'Mathematics',
      chapter: 'Ch 8 & 10: Trigonometry & Circles',
      year: '2026',
      solved: 1,
      bullets: [
        'Prove: (sinθ - 2sin³θ) / (2cos³θ - cosθ) = tanθ.',
        'Prove that the lengths of tangents drawn from an external point to a circle are equal.',
      ],
    },
    {
      title: 'CBSE Class 12 History Year-wise Board Question Paper (2024)',
      paperType: 'Year-wise Question Papers',
      board: 'CBSE',
      classLevel: 'Class 12',
      subject: 'History',
      chapter: 'Full Syllabus',
      year: '2024',
      solved: 0,
      bullets: [
        'Section A: 21 MCQs covering Harappan Archaeology, Bhakti-Sufi & 1857 Revolt.',
        'Section C: Long Answer (8M) — Evaluate Mahatma Gandhi’s role in the Quit India Movement.',
      ],
    },
    {
      title: 'BSEB Class 10 Science Model Question Paper (2024) — Unsolved Practice',
      paperType: 'Model Question Papers',
      board: 'BSEB',
      classLevel: 'Class 10',
      subject: 'Science',
      chapter: 'Full Syllabus',
      year: '2024',
      solved: 0,
      bullets: [
        '80 Objective MCQs (attempt 40) + Physics, Chemistry, Biology Subjective Section.',
        'Includes Ohm’s Law derivation, Bleaching Powder preparation & Human Heart diagram.',
      ],
    },
    {
      title: 'CBSE Class 10 Science Solved Paper (2023) — Marking Scheme',
      paperType: 'Solved Papers',
      board: 'CBSE',
      classLevel: 'Class 10',
      subject: 'Science',
      chapter: 'Full Syllabus',
      year: '2023',
      solved: 1,
      bullets: [
        'Case Study: Refraction through convex lens — object at 2F gives real, inverted, same-size image at 2F.',
        'Balanced chemical equations for thermal decomposition of FeSO₄ and Pb(NO₃)₂.',
      ],
    },
    {
      title: 'CBSE Class 8 Mathematics Chapter-wise PYQ Set (2022)',
      paperType: 'Chapter-wise PYQs',
      board: 'CBSE',
      classLevel: 'Class 8',
      subject: 'Mathematics',
      chapter: 'Linear Equations & Mensuration',
      year: '2022',
      solved: 1,
      bullets: [
        'Solve: (2x - 3)/4 + (x + 1)/2 = 5 → x = 4.',
        'Find the volume of a cube whose total surface area is 600 cm² (1000 cm³).',
      ],
    },
    {
      title: 'BSEB Class 12 Chemistry Unsolved Question Paper (2021)',
      paperType: 'Unsolved Papers',
      board: 'BSEB',
      classLevel: 'Class 12',
      subject: 'Chemistry',
      chapter: 'Full Syllabus',
      year: '2021',
      solved: 0,
      bullets: [
        'State Raoult’s law for solutions of volatile liquids and derive elevation in boiling point.',
        'Write IUPAC names of [Co(NH₃)₅Cl]Cl₂ and K₄[Fe(CN)₆].',
      ],
    },
  ];

  const insPyq = db.prepare(
    `INSERT INTO pyq_papers (id, title, paper_type, board, class_level, subject, chapter, academic_year, is_solved, file_name, file_path, uploaded_by, upload_date)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  for (let i = 0; i < pyqSpecs.length; i++) {
    const p = pyqSpecs[i];
    const id = `pyq-${i + 1}`;
    const fileName = `${id}-${p.board.toLowerCase()}-${p.year}.pdf`;
    const absPath = path.join(process.cwd(), 'uploads', 'pyqs', fileName);
    await ensurePdfExists({
      outputPath: absPath,
      title: p.title,
      subtitle: `${p.paperType} • ${p.board} ${p.classLevel} (${p.year})`,
      badge: p.solved ? 'SOLVED PYQ PAPER' : 'UNSOLVED PRACTICE PAPER',
      metaLines: [
        `Board: ${p.board}   |   Class: ${p.classLevel}   |   Subject: ${p.subject}`,
        `Category: ${p.paperType}   |   Year: ${p.year}   |   Chapter: ${p.chapter}`,
      ],
      sections: [{ heading: 'Selected Questions & Solution Outline', bullets: p.bullets }],
    });
    insPyq.run(
      id,
      p.title,
      p.paperType,
      p.board,
      p.classLevel,
      p.subject,
      p.chapter,
      p.year,
      p.solved,
      fileName,
      `/uploads/pyqs/${fileName}`,
      teacher1UserId,
      today
    );
  }

  // 9. Study Plans & Homework Assignments
  const insPlan = db.prepare(
    `INSERT INTO study_plans (id, class_level, board, subject, chapter, topic, learning_objectives, homework_text, revision_date, weekly_test_date, plan_date, chapter_completed, teacher_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  insPlan.run(
    uuidv4(),
    'Class 10',
    'CBSE',
    'Mathematics',
    'Quadratic Equations',
    'Discriminant & Nature of Roots',
    'Determine real/equal/complex roots mentally via D = b² - 4ac and solve word problems on speed & area.',
    'Solve NCERT Ex 4.4 Q1–Q5 and upload clear steps.',
    daysAheadStr(2),
    daysAheadStr(5),
    today,
    0,
    t1Id
  );
  insPlan.run(
    uuidv4(),
    'Class 10',
    'CBSE',
    'Science',
    'Chemical Reactions & Equations',
    'Balancing Redox Equations',
    'Identify oxidizing and reducing agents and balance skeletal equations cleanly.',
    'Write 10 balanced equations from Chapter 1.',
    daysAheadStr(3),
    daysAheadStr(6),
    today,
    1,
    t3Id
  );
  insPlan.run(
    uuidv4(),
    'Class 12',
    'BSEB',
    'Physics',
    'Electrostatics',
    'Gauss Law Applications',
    'Derive electric field due to infinite line charge and uniformly charged spherical shell.',
    'Solve BSEB 2022–2025 short answer questions on Gauss Law.',
    daysAheadStr(2),
    daysAheadStr(4),
    today,
    0,
    tAdminId
  );

  const hw1Id = 'hw-1';
  const hw2Id = 'hw-2';
  const hw3Id = 'hw-3';
  const insHw = db.prepare(
    `INSERT INTO homework_assignments (id, title, class_level, board, subject, chapter, description, due_date, attachment_path, teacher_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  insHw.run(hw1Id, 'Quadratic Discriminant & Root Word Problems', 'Class 10', 'CBSE', 'Mathematics', 'Quadratic Equations', 'Solve 8 graded problems on nature of roots and train speed word equations.', daysAheadStr(2), null, t1Id);
  insHw.run(hw2Id, 'Ohm’s Law & Equivalent Resistance Sheet', 'Class 10', 'CBSE', 'Science', 'Electricity', 'Calculate series/parallel equivalent resistance across 5 circuit diagrams.', daysAheadStr(3), null, t3Id);
  insHw.run(hw3Id, 'Gauss Theorem & Electric Flux Practice', 'Class 12', 'BSEB', 'Physics', 'Electrostatics', 'Derive field intensity due to thin infinite plane sheet of charge.', daysAheadStr(2), null, tAdminId);

  db.prepare(
    `INSERT INTO homework_submissions (id, homework_id, student_id, answer_text, status, teacher_feedback, marks)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(uuidv4(), hw2Id, s1Id, 'Solved all 5 circuit problems: R_series = R1+R2, 1/R_parallel = 1/R1 + 1/R2.', 'Reviewed', 'Clean step-by-step derivation!', 19);

  // 10. Tests, Questions & Attempts (MCQ + Descriptive)
  const tId1 = 'test-1';
  const tId2 = 'test-2';
  const insTest = db.prepare(
    `INSERT INTO tests (id, title, test_type, board, class_level, subject, chapter, duration_minutes, total_marks, scheduled_date, created_by, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Published')`
  );
  insTest.run(tId1, 'Class 10 Weekly Math & Trigonometry Sprint', 'Weekly Test', 'CBSE', 'Class 10', 'Mathematics', 'Quadratics & Trigonometry', 25, 15, today, teacher1UserId);
  insTest.run(tId2, 'Class 12 BSEB Physics Electrostatics Mock', 'Mock Examination', 'BSEB', 'Class 12', 'Physics', 'Electrostatics', 30, 14, daysAheadStr(1), adminUserId);

  const insTQ = db.prepare(
    `INSERT INTO test_questions (id, test_id, question_type, question_text, options_json, correct_answer, explanation, marks)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );
  insTQ.run('tq-1', tId1, 'MCQ', 'For what value of k does x² + kx + 9 = 0 have two equal real roots?', JSON.stringify(['±6', '±3', '9', '0']), '±6', 'D = k² - 36 = 0 ⇒ k = ±6.', 3);
  insTQ.run('tq-2', tId1, 'MCQ', 'What is the value of sin²30° + cos²30° + tan45°?', JSON.stringify(['2', '1', '1.5', '0.5']), '2', 'sin²θ + cos²θ = 1 and tan45° = 1 → 1 + 1 = 2.', 3);
  insTQ.run('tq-3', tId1, 'MCQ', 'If sin A = 3/5 (acute angle), what is cos A?', JSON.stringify(['4/5', '3/4', '5/4', '1/5']), '4/5', '3-4-5 right triangle → cos A = 4/5.', 3);
  insTQ.run('tq-4', tId1, 'Descriptive', 'Derive the condition for equal roots of ax² + bx + c = 0 and solve 2x² - 4x + 2 = 0.', JSON.stringify([]), 'D = b² - 4ac = 0; x = 1 (repeated root)', 'Show discriminant derivation and complete the square.', 6);

  insTQ.run('tq-5', tId2, 'MCQ', 'The SI unit of permittivity of free space ε₀ is:', JSON.stringify(['C² N⁻¹ m⁻²', 'N m² C⁻²', 'C N⁻¹ m⁻¹', 'V m⁻¹']), 'C² N⁻¹ m⁻²', 'From F = q₁q₂/(4πε₀r²), ε₀ has units C²/(N·m²).', 4);
  insTQ.run('tq-6', tId2, 'MCQ', 'Electric flux through a closed cube enclosing charge +q is:', JSON.stringify(['q / ε₀', 'q / 6ε₀', '0', '6q / ε₀']), 'q / ε₀', 'By Gauss Law, total flux depends solely on enclosed charge q/ε₀.', 4);
  insTQ.run('tq-7', tId2, 'Descriptive', 'State Gauss Law and derive electric field E near an infinite charged wire of linear density λ.', JSON.stringify([]), 'E = λ / (2πε₀r)', 'Use cylindrical Gaussian surface of radius r and length L.', 6);

  // One graded attempt for Aarav on an earlier quiz & one pending descriptive attempt for Ananya
  db.prepare(
    `INSERT INTO test_attempts (id, test_id, student_id, answers_json, mcq_score, descriptive_score, total_obtained, total_marks, status, teacher_remarks)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    uuidv4(),
    tId2,
    s2Id,
    JSON.stringify({ 'tq-5': 'C² N⁻¹ m⁻²', 'tq-6': 'q / ε₀', 'tq-7': 'By Gauss Law, Φ = E(2πrL) = λL/ε₀ ⇒ E = λ/(2πε₀r).' }),
    8,
    0,
    8,
    14,
    'Pending Review',
    null
  );

  // 11. Fee Records (Admin-only management; Parents & Students view own)
  const insFee = db.prepare(
    `INSERT INTO fee_records (id, student_id, title, fee_type, amount, due_date, status, paid_amount, paid_date, receipt_number, payment_method, managed_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  insFee.run('fee-1', s1Id, 'November 2026 Tuition Fee', 'Monthly Tuition', 1800, daysAgoStr(15), 'Paid', 1800, daysAgoStr(16), 'RCP-2026-1001', 'UPI', adminUserId);
  insFee.run('fee-2', s1Id, 'December 2026 Tuition Fee', 'Monthly Tuition', 1800, daysAheadStr(5), 'Pending', 0, null, null, null, adminUserId);
  insFee.run('fee-3', s4Id, 'November 2026 Tuition Fee', 'Monthly Tuition', 1500, daysAgoStr(15), 'Paid', 1500, daysAgoStr(16), 'RCP-2026-1002', 'UPI', adminUserId);
  insFee.run('fee-4', s2Id, 'December 2026 Rankers Batch Fee', 'Monthly Tuition', 2400, daysAheadStr(4), 'Pending', 0, null, null, null, adminUserId);
  insFee.run('fee-5', s3Id, 'November 2026 Humanities Fee', 'Monthly Tuition', 2100, daysAgoStr(10), 'Paid', 2100, daysAgoStr(11), 'RCP-2026-1003', 'Bank Transfer', adminUserId);

  // 12. Messages, Announcements & Notifications
  const insMsg = db.prepare(
    `INSERT INTO messages (id, sender_user_id, recipient_user_id, batch_scope, subject_tag, body, is_announcement)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  );
  insMsg.run(uuidv4(), teacher1UserId, null, 'Class 10', 'Weekly Test Notice', 'Class 10 Weekly Math & Trigonometry Sprint is scheduled today. Revise Quadratic Discriminant & sin²θ+cos²θ identities!', 1);
  insMsg.run(uuidv4(), adminUserId, null, 'ALL', 'Parent-Teacher Academic Review', 'Monthly Academic & Attendance Reports for December are now live inside the Parent Panel.', 1);
  insMsg.run(uuidv4(), teacher1UserId, stu1UserId, null, 'Mathematics Doubt', 'Aarav, remember to check both +6 and -6 when taking square roots in discriminant equations!', 0);
  insMsg.run(uuidv4(), par1UserId, teacher1UserId, null, 'Aarav Attendance & Progress', 'Good morning sir, please let me know how Aarav is performing in Trigonometry this week.', 0);

  const insNotif = db.prepare(
    `INSERT INTO notifications (id, user_id, category, title, message, link_tab) VALUES (?, ?, ?, ?, ?, ?)`
  );
  insNotif.run(uuidv4(), stu1UserId, 'test', 'Weekly Math Test Live', 'Class 10 Weekly Math & Trigonometry Sprint is now open for attempt.', 'tests');
  insNotif.run(uuidv4(), stu1UserId, 'homework', 'New Homework Assigned', 'Quadratic Discriminant & Root Word Problems due in 2 days.', 'homework');
  insNotif.run(uuidv4(), par1UserId, 'announcement', 'Monthly Report Ready', 'Aarav Sharma and Diya Sharma attendance & marks updated for this month.', 'parent-overview');
  insNotif.run(uuidv4(), par1UserId, 'fee', 'December Tuition Due Soon', 'December 2026 Tuition Fee (₹1,800) due in 5 days.', 'fees');
  insNotif.run(uuidv4(), par2UserId, 'test', 'Test Attempt Submitted', 'Ananya Verma submitted Class 12 BSEB Physics Electrostatics Mock (awaiting descriptive grading).', 'results');

  // 13. Competitive Exam Questions + Leaderboard Attempts
  const insCompQ = db.prepare(
    `INSERT INTO competitive_questions (id, domain, topic, difficulty, question_text, options_json, correct_option, explanation, is_daily_challenge)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  COMPETITIVE_SEED_QUESTIONS.forEach((cq, idx) => {
    insCompQ.run(
      `cq-${idx + 1}`,
      cq.domain,
      cq.topic,
      cq.difficulty,
      cq.questionText,
      JSON.stringify(cq.options),
      cq.correctOption,
      cq.explanation,
      cq.isDailyChallenge ? 1 : 0
    );
  });

  const insCompA = db.prepare(
    `INSERT INTO competitive_attempts (id, student_id, domain, topic, score, total_questions) VALUES (?, ?, ?, ?, ?, ?)`
  );
  insCompA.run(uuidv4(), s1Id, 'Mathematics', 'Vedic Mathematics', 5, 5);
  insCompA.run(uuidv4(), s2Id, 'Reasoning', 'Coding-Decoding', 4, 5);
  insCompA.run(uuidv4(), s3Id, 'General Knowledge', 'Bihar General Knowledge', 5, 5);

  // 14. Activity Log
  db.prepare(
    `INSERT INTO activity_logs (id, actor_user_id, actor_name, actor_role, action, details) VALUES (?, ?, ?, ?, ?, ?)`
  ).run(uuidv4(), adminUserId, 'Dr. Arvind Verma (Director)', 'admin', 'Platform Initialized', 'Seeded Classes 1–12 CBSE & BSEB syllabus, PDF library, PYQs, schedules, and competitive banks.');
}
