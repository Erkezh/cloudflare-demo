/// <reference types="@cloudflare/workers-types" />

export interface Env {
  DB: D1Database;
  STORAGE: R2Bucket;
  ASSETS: Fetcher;
  JWT_SECRET: string;
}

export interface User {
  id: string;
  email: string;
  password_hash: string;
  name: string;
  created_at: string;
}

export interface UserPublic {
  id: string;
  email: string;
  name: string;
  created_at: string;
}

export interface Note {
  id: string;
  user_id: string;
  title: string;
  content: string;
  category: string;
  is_favorite: number; // 0 or 1
  image_key?: string | null;
  image_url?: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateNoteDTO {
  title: string;
  content: string;
  category?: string;
  is_favorite?: boolean;
}

export interface UpdateNoteDTO {
  title?: string;
  content?: string;
  category?: string;
  is_favorite?: boolean;
}

export interface JWTPayload {
  userId: string;
  email: string;
  exp: number;
}
