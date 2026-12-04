import type { Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { db } from './db.ts';

interface ClientConn {
  userId: string;
  role: string;
  res: Response;
}

const clients = new Set<ClientConn>();

export function registerSseClient(userId: string, role: string, res: Response) {
  const conn: ClientConn = { userId, role, res };
  clients.add(conn);
  res.write(`event: connected\ndata: ${JSON.stringify({ ok: true, userId, role })}\n\n`);
  return () => {
    clients.delete(conn);
  };
}

export function broadcastEvent(event: string, payload: Record<string, any>, targetUserIds?: string[]) {
  const data = `event: ${event}\ndata: ${JSON.stringify({ ...payload, ts: Date.now() })}\n\n`;
  for (const c of clients) {
    if (!targetUserIds || targetUserIds.includes(c.userId)) {
      try {
        c.res.write(data);
      } catch {
        clients.delete(c);
      }
    }
  }
}

export function createNotificationsForUsers(
  userIds: string[],
  category: string,
  title: string,
  message: string,
  linkTab?: string
) {
  const uniqueIds = Array.from(new Set(userIds.filter(Boolean)));
  if (uniqueIds.length === 0) return;

  const insert = db.prepare(
    `INSERT INTO notifications (id, user_id, category, title, message, link_tab)
     VALUES (?, ?, ?, ?, ?, ?)`
  );

  for (const uid of uniqueIds) {
    const id = uuidv4();
    insert.run(id, uid, category, title, message, linkTab || null);
  }

  broadcastEvent('notification', { category, title, message, linkTab }, uniqueIds);
}

export function getUsersForClassScope(classLevel: string, board?: string) {
  const sql =
    board && board !== 'ALL'
      ? `SELECT s.id as student_id, s.user_id as student_user_id, ps.parent_user_id
         FROM students s
         LEFT JOIN parent_students ps ON ps.student_id = s.id
         WHERE s.class_level = ? AND s.board = ?`
      : `SELECT s.id as student_id, s.user_id as student_user_id, ps.parent_user_id
         FROM students s
         LEFT JOIN parent_students ps ON ps.student_id = s.id
         WHERE s.class_level = ?`;

  const rows = (board && board !== 'ALL'
    ? db.prepare(sql).all(classLevel, board)
    : db.prepare(sql).all(classLevel)) as any[];

  const studentUserIds: string[] = [];
  const parentUserIds: string[] = [];
  for (const r of rows) {
    if (r.student_user_id) studentUserIds.push(r.student_user_id);
    if (r.parent_user_id) parentUserIds.push(r.parent_user_id);
  }
  return {
    studentUserIds: Array.from(new Set(studentUserIds)),
    parentUserIds: Array.from(new Set(parentUserIds)),
    allUserIds: Array.from(new Set([...studentUserIds, ...parentUserIds])),
  };
}

export function getParentsForStudent(studentId: string): string[] {
  const rows = db
    .prepare('SELECT parent_user_id FROM parent_students WHERE student_id = ?')
    .all(studentId) as { parent_user_id: string }[];
  return rows.map((r) => r.parent_user_id);
}

export function logActivity(actor: { id: string; full_name: string; role: string }, action: string, details: string) {
  db.prepare(
    `INSERT INTO activity_logs (id, actor_user_id, actor_name, actor_role, action, details)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(uuidv4(), actor.id, actor.full_name, actor.role, action, details);
}
