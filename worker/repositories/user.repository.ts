/// <reference types="@cloudflare/workers-types" />
import { User, UserPublic } from '../types';

export class UserRepository {
  constructor(private db: D1Database) {}

  async findByEmail(email: string): Promise<User | null> {
    const stmt = this.db.prepare('SELECT * FROM users WHERE email = ?1').bind(email.toLowerCase().trim());
    const result = await stmt.first<User>();
    return result || null;
  }

  async findById(id: string): Promise<UserPublic | null> {
    const stmt = this.db.prepare('SELECT id, email, name, created_at FROM users WHERE id = ?1').bind(id);
    const result = await stmt.first<UserPublic>();
    return result || null;
  }

  async create(id: string, email: string, passwordHash: string, name: string): Promise<UserPublic> {
    const cleanEmail = email.toLowerCase().trim();
    const cleanName = name.trim();
    const now = new Date().toISOString();

    await this.db
      .prepare('INSERT INTO users (id, email, password_hash, name, created_at) VALUES (?1, ?2, ?3, ?4, ?5)')
      .bind(id, cleanEmail, passwordHash, cleanName, now)
      .run();

    return {
      id,
      email: cleanEmail,
      name: cleanName,
      created_at: now
    };
  }
}
