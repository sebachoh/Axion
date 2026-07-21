'use server';

import db from '@/infrastructure/db/sqlite';
import { revalidatePath } from 'next/cache';
import { auth } from '@/auth';

export interface StickyNote {
  id: string;
  title: string;
  body: string | null;
  color: string;
  pos_x: number;
  pos_y: number;
}

export async function getStickyNotes(): Promise<StickyNote[]> {
  const session = await auth();
  const userId = (session?.user as any)?.id;
  if (!userId) return [];

  const stmt = db.prepare('SELECT id, title, body, color, pos_x, pos_y FROM sticky_notes WHERE user_id = ? OR user_id IS NULL');
  const rows = await stmt.all(userId) as any[];
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    body: r.body,
    color: r.color,
    pos_x: r.pos_x,
    pos_y: r.pos_y,
  }));
}

export async function addStickyNote(title: string, body: string, color: string) {
  const session = await auth();
  const userId = (session?.user as any)?.id;
  if (!userId) throw new Error('Unauthorized');

  const id = crypto.randomUUID();
  const stmt = db.prepare('INSERT INTO sticky_notes (id, user_id, title, body, color, pos_x, pos_y) VALUES (?, ?, ?, ?, ?, ?, ?)');
  // Add some random initial offset so they stack nicely
  const spawnX = Math.floor(Math.random() * 50);
  const spawnY = Math.floor(Math.random() * 50);
  await stmt.run(id, userId, title, body, color, spawnX, spawnY);
  revalidatePath('/');
}

export async function deleteStickyNote(id: string) {
  const session = await auth();
  const userId = (session?.user as any)?.id;
  if (!userId) throw new Error('Unauthorized');

  const stmt = db.prepare('DELETE FROM sticky_notes WHERE id = ? AND (user_id = ? OR user_id IS NULL)');
  await stmt.run(id, userId);
  revalidatePath('/');
}

export async function updateStickyNotePosition(id: string, x: number, y: number) {
  const session = await auth();
  const userId = (session?.user as any)?.id;
  if (!userId) throw new Error('Unauthorized');

  const stmt = db.prepare('UPDATE sticky_notes SET pos_x = ?, pos_y = ?, user_id = ? WHERE id = ?');
  await stmt.run(x, y, userId, id);
}

export async function updateStickyNoteContent(id: string, title: string, body: string, color: string) {
  const session = await auth();
  const userId = (session?.user as any)?.id;
  if (!userId) throw new Error('Unauthorized');

  const stmt = db.prepare('UPDATE sticky_notes SET title = ?, body = ?, color = ?, user_id = ? WHERE id = ?');
  await stmt.run(title, body, color, userId, id);
  revalidatePath('/');
}
