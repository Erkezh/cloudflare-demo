/// <reference types="@cloudflare/workers-types" />
import { Note } from '../types';

export class NoteRepository {
  constructor(private db: D1Database) {}

  async getAllForUser(userId: string, search?: string, category?: string): Promise<Note[]> {
    let query = 'SELECT * FROM notes WHERE user_id = ?1';
    const params: any[] = [userId];

    if (category && category !== 'All') {
      params.push(category);
      query += ` AND category = ?${params.length}`;
    }

    if (search && search.trim().length > 0) {
      params.push(`%${search.trim()}%`);
      query += ` AND (title LIKE ?${params.length} OR content LIKE ?${params.length})`;
    }

    query += ' ORDER BY is_favorite DESC, updated_at DESC';

    const stmt = this.db.prepare(query).bind(...params);
    const { results } = await stmt.all<Note>();
    return results || [];
  }

  async getById(id: string, userId: string): Promise<Note | null> {
    const stmt = this.db
      .prepare('SELECT * FROM notes WHERE id = ?1 AND user_id = ?2')
      .bind(id, userId);
    return (await stmt.first<Note>()) || null;
  }

  async create(note: Omit<Note, 'created_at' | 'updated_at'>): Promise<Note> {
    const now = new Date().toISOString();
    await this.db
      .prepare(
        `INSERT INTO notes (id, user_id, title, content, category, is_favorite, image_key, image_url, created_at, updated_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)`
      )
      .bind(
        note.id,
        note.user_id,
        note.title,
        note.content,
        note.category || 'General',
        note.is_favorite ? 1 : 0,
        note.image_key || null,
        note.image_url || null,
        now,
        now
      )
      .run();

    return {
      ...note,
      created_at: now,
      updated_at: now
    };
  }

  async update(id: string, userId: string, updates: Partial<Note>): Promise<Note | null> {
    const existing = await this.getById(id, userId);
    if (!existing) return null;

    const updatedNote: Note = {
      ...existing,
      ...updates,
      updated_at: new Date().toISOString()
    };

    await this.db
      .prepare(
        `UPDATE notes
         SET title = ?1, content = ?2, category = ?3, is_favorite = ?4, image_key = ?5, image_url = ?6, updated_at = ?7
         WHERE id = ?8 AND user_id = ?9`
      )
      .bind(
        updatedNote.title,
        updatedNote.content,
        updatedNote.category,
        updatedNote.is_favorite ? 1 : 0,
        updatedNote.image_key || null,
        updatedNote.image_url || null,
        updatedNote.updated_at,
        id,
        userId
      )
      .run();

    return updatedNote;
  }

  async delete(id: string, userId: string): Promise<Note | null> {
    const existing = await this.getById(id, userId);
    if (!existing) return null;

    await this.db
      .prepare('DELETE FROM notes WHERE id = ?1 AND user_id = ?2')
      .bind(id, userId)
      .run();

    return existing;
  }

  async getStats(userId: string) {
    const totalStmt = this.db.prepare('SELECT COUNT(*) as count FROM notes WHERE user_id = ?1').bind(userId);
    const favStmt = this.db.prepare('SELECT COUNT(*) as count FROM notes WHERE user_id = ?1 AND is_favorite = 1').bind(userId);
    const catStmt = this.db.prepare('SELECT DISTINCT category FROM notes WHERE user_id = ?1').bind(userId);

    const batchRes = await this.db.batch<any>([totalStmt, favStmt, catStmt]);
    const totalRes = batchRes[0];
    const favRes = batchRes[1];
    const catRes = batchRes[2];

    const total = totalRes?.results?.[0]?.count || 0;
    const favorites = favRes?.results?.[0]?.count || 0;
    const categories = (catRes?.results || []).map((row: any) => row.category);

    return { total, favorites, categories };
  }
}
